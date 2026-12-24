import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { access, mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { webcrypto, randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { hashPassword } from "../src/password-hash.js";
import {
  encryptTotpSecret,
  generateRecoveryCodes,
  generateRecoverySalt,
  generateTotpSecret,
  hashRecoveryCode,
  totpCode
} from "../src/admin-mfa.js";

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const config = join(root, "wrangler.mfa-test.toml");
const database = "admin-mfa-local-integration";
const sessionSecret = "admin-mfa-local-test-only-session-secret";
const encryptionKey = randomBytes(32).toString("base64url");
const wrangler = process.env.WRANGLER_BIN || "wrangler";
const stateDirectory = await mkdtemp(join(root, ".mfa-local-d1-"));
const projectWranglerDirectory = join(root, ".wrangler");
let removeProjectWranglerDirectory = false;
try { await access(projectWranglerDirectory); }
catch { removeProjectWranglerDirectory = true; }
const profileDirectory = join(stateDirectory, "profile");
const appDataDirectory = join(stateDirectory, "appdata");
const localDataDirectory = join(stateDirectory, "localappdata");
await Promise.all([profileDirectory, appDataDirectory, localDataDirectory].map(path => mkdir(path, { recursive: true })));

const testUsers = [
  { id: "mfa-enrollment-user", email: "mfa-enrollment@example.invalid", role: "user", permissions: ["pages.manage"], enrollment: true },
  { id: "mfa-totp-user", email: "mfa-totp@example.invalid", role: "user", permissions: ["pages.manage"], mfa: true },
  { id: "mfa-rollback-user", email: "mfa-rollback@example.invalid", role: "user", permissions: ["pages.view"], mfa: true },
  { id: "mfa-recovery-user", email: "mfa-recovery@example.invalid", role: "user", permissions: ["pages.view"], mfa: true, recovery: true },
  { id: "mfa-reset-user", email: "mfa-reset@example.invalid", role: "user", permissions: ["pages.manage"], mfa: true, recovery: true },
  { id: "mfa-viewer-user", email: "mfa-viewer@example.invalid", role: "user", permissions: ["pages.view"], mfa: true },
  ...Array.from({ length: 4 }, (_, index) => ({
    id: `mfa-race-user-${index + 1}`,
    email: `mfa-race-${index + 1}@example.invalid`,
    role: "user",
    permissions: ["pages.view"],
    mfa: true
  }))
];

const users = new Map();
for (const fixture of testUsers) {
  fixture.password = `local-only-${randomBytes(24).toString("hex")}`;
  fixture.passwordHash = await hashPassword(fixture.password);
  if (fixture.mfa || fixture.enrollment) fixture.secret = generateTotpSecret();
  if (fixture.recovery) fixture.recoveryCodes = generateRecoveryCodes(10);
  fixture.recoveryHashes = [];
  if (fixture.recovery) {
    for (const code of fixture.recoveryCodes) {
      const salt = generateRecoverySalt();
      fixture.recoveryHashes.push({ code, salt, hash: await hashRecoveryCode(code, salt) });
    }
  }
  if (fixture.mfa) fixture.secretCiphertext = await encryptTotpSecret(fixture.secret, encryptionKey, fixture.id);
  users.set(fixture.id, fixture);
}

let devProcess;
let log = "";
let ipSequence = 10;
let triggerInstalled = false;

function commandSpec(args) {
  if (/\.m?js$/i.test(wrangler)) return { command: process.execPath, args: [wrangler, ...args], shell: false };
  if (process.platform !== "win32") return { command: wrangler, args, shell: false };
  const command = `"${wrangler}" ${args.map(value => `"${String(value).replaceAll('"', '""')}"`).join(" ")}`;
  return { command, args: [], shell: true };
}

function isolatedEnv() {
  return {
    ...process.env,
    CLOUDFLARE_API_TOKEN: "",
    CLOUDFLARE_ACCOUNT_ID: "",
    CLOUDFLARE_API_KEY: "",
    CLOUDFLARE_EMAIL: "",
    HOME: profileDirectory,
    USERPROFILE: profileDirectory,
    HOMEDRIVE: profileDirectory.slice(0, 2),
    HOMEPATH: profileDirectory.slice(2),
    APPDATA: appDataDirectory,
    LOCALAPPDATA: localDataDirectory,
    XDG_CONFIG_HOME: stateDirectory,
    WRANGLER_SEND_METRICS: "false"
  };
}

function cli(args, label) {
  return new Promise((resolvePromise, reject) => {
    const spec = commandSpec(args);
    const child = spawn(spec.command, spec.args, {
      cwd: stateDirectory,
      shell: spec.shell,
      env: isolatedEnv(),
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    child.stdout.setEncoding("utf8").on("data", chunk => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", chunk => { log += chunk; });
    child.once("error", () => reject(new Error(`Could not start Wrangler for ${label}; verify WRANGLER_BIN points to the pinned CLI.`)));
    child.once("close", code => code === 0
      ? resolvePromise(stdout)
      : reject(new Error(`Wrangler ${label} failed with exit code ${code}. Details are suppressed to keep test data out of logs.`)));
  });
}

function d1Args(tail) {
  return ["d1", "execute", database, "--local", "--config", config, "--persist-to", stateDirectory, ...tail];
}

async function sql(command) {
  return cli(d1Args(["--command", command, "--json"]), "local D1 query");
}

async function sqlFile(path) {
  return cli(d1Args(["--file", path]), "local D1 script");
}

async function rows(command) {
  const output = await sql(command);
  const jsonStart = output.indexOf("[");
  assert.notEqual(jsonStart, -1, "Wrangler did not return local D1 JSON results");
  const result = JSON.parse(output.slice(jsonStart));
  return result.flatMap(item => item.results || []);
}

async function row(command) {
  return (await rows(command))[0] || null;
}

async function count(table, where) {
  const result = await row(`SELECT COUNT(*) AS count FROM ${table} WHERE ${where}`);
  return Number(result?.count || 0);
}

function quote(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

async function prepareSeed() {
  const statements = [];
  for (const fixture of testUsers) {
    statements.push(`INSERT INTO admin_users (id,email,full_name,role,password_hash,permissions_json,is_active,session_version)
      VALUES (${quote(fixture.id)},${quote(fixture.email)},'Local MFA Fixture','user',${quote(fixture.passwordHash)},${quote(JSON.stringify(fixture.permissions))},1,1);`);
    if (fixture.mfa) {
      statements.push(`INSERT INTO admin_mfa_credentials (user_id,secret_ciphertext,last_totp_counter,enabled_at)
        VALUES (${quote(fixture.id)},${quote(fixture.secretCiphertext)},-1,CURRENT_TIMESTAMP);`);
    }
    for (const recovery of fixture.recoveryHashes) {
      statements.push(`INSERT INTO admin_mfa_recovery_codes (user_id,code_hash,code_salt)
        VALUES (${quote(fixture.id)},${quote(recovery.hash)},${quote(recovery.salt)});`);
    }
  }
  const seedFile = join(stateDirectory, "seed-mfa-fixtures.sql");
  await writeFile(seedFile, statements.join("\n"), { mode: 0o600 });
  await sqlFile(seedFile);
}

async function getPort() {
  const server = createServer();
  await new Promise((resolvePromise, reject) => server.listen(0, "127.0.0.1", resolvePromise).once("error", reject));
  const { port } = server.address();
  await new Promise((resolvePromise, reject) => server.close(error => error ? reject(error) : resolvePromise()));
  return port;
}

async function waitForWorker(url) {
  let lastError;
  for (let attempt = 0; attempt < 90; attempt++) {
    if (devProcess.exitCode !== null) throw new Error(`Local Wrangler Worker exited early (${devProcess.exitCode}).`);
    if (/Build failed with|Cannot read directory|Error: Access is denied/i.test(log)) {
      const category = log.match(/Cannot read directory|Error: Access is denied/i)?.[0] || "Build failed";
      throw new Error(`Local Wrangler Worker failed to start (${category}; path details suppressed).`);
    }
    try {
      const response = await fetch(`${url}/api/health`, { signal: AbortSignal.timeout(2000) });
      if (response.ok) return;
      lastError = `health status ${response.status}`;
    } catch (error) { lastError = error.name; }
    await delay(500);
  }
  throw new Error(`Local Wrangler Worker did not become ready (${lastError || "startup timeout"}).`);
}

function nextIp() {
  const suffix = ipSequence++;
  return `198.51.100.${suffix}`;
}

async function request(url, path, { method = "GET", body, cookie, ip = nextIp() } = {}) {
  const headers = { origin: url, "cf-connecting-ip": ip };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (cookie) headers.cookie = cookie;
  return fetch(`${url}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(20000)
  });
}

async function expectStatus(response, expected, label) {
  assert.equal(response.status, expected, `${label}: expected HTTP ${expected}, received ${response.status}`);
}

function responseCookies(response) {
  const values = typeof response.headers.getSetCookie === "function"
    ? response.headers.getSetCookie()
    : [response.headers.get("set-cookie") || ""];
  return values.map(value => value.split(";")[0]).filter(Boolean);
}

function cookieValue(response, prefix) {
  const pair = responseCookies(response).find(value => value.startsWith(`${prefix}=`));
  assert.ok(pair, `Expected ${prefix} cookie was absent`);
  return pair.slice(prefix.length + 1);
}

function challengeData(challengeCookie) {
  const token = challengeCookie.split("=").slice(1).join("=");
  const payload = token.split(".")[0];
  return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
}

async function login(url, fixture) {
  const response = await request(url, "/api/admin/login", {
    method: "POST",
    body: { email: fixture.email, password: fixture.password }
  });
  await expectStatus(response, 200, "password login challenge");
  const body = await response.json();
  const expectedStep = fixture.enrollment ? "enroll_mfa" : "verify_mfa";
  assert.equal(body.step, expectedStep, "password login must return the route's expected restricted MFA step");
  assert.equal(responseCookies(response).some(value => value.startsWith("sr_admin=") && value.length > "sr_admin=".length), false, "password login must not issue a full session");
  return { cookie: responseCookies(response).find(value => value.startsWith("__Host-sr_admin_challenge=")), body };
}

async function freshTotp(fixture, lastCounter = -1) {
  const current = Math.floor(Date.now() / 30000);
  for (const counter of [current, current - 1, current + 1]) {
    if (counter > lastCounter && counter >= 0) return { counter, code: await totpCode(fixture.secret, counter) };
  }
  throw new Error("No valid local TOTP counter was available");
}

async function invalidTotp(fixture) {
  const valid = new Set();
  const current = Math.floor(Date.now() / 30000);
  for (const counter of [current - 1, current, current + 1]) if (counter >= 0) valid.add(await totpCode(fixture.secret, counter));
  for (let value = 0; value < 1_000_000; value++) {
    const candidate = String(value).padStart(6, "0");
    if (!valid.has(candidate)) return candidate;
  }
  throw new Error("Could not derive a nonmatching synthetic OTP");
}

async function mfaVerify(url, challengeCookie, body, ip = nextIp()) {
  return request(url, "/api/admin/mfa/verify", { method: "POST", body, cookie: challengeCookie, ip });
}

async function assertChallenge(fixture, payload, purpose, consumed) {
  assert.equal(payload.purpose, purpose);
  const stored = await row(`SELECT purpose,expires_at,consumed_at,consumed_by FROM admin_mfa_challenges WHERE nonce=${quote(payload.nonce)} AND user_id=${quote(fixture.id)}`);
  assert.ok(stored, "challenge row must persist in local D1");
  assert.equal(stored.purpose, purpose);
  assert.equal(Boolean(stored.consumed_at), consumed);
  assert.equal(Boolean(stored.consumed_by), consumed);
  return stored;
}

async function assertAuditCount(fixture, action, expected) {
  const actual = await count("audit_logs", `entity_id=${quote(fixture.id)} AND action=${quote(action)}`);
  assert.equal(actual, expected, `unexpected audit count for ${action}`);
}

async function auditDetails(fixture) {
  return rows(`SELECT action,details FROM audit_logs WHERE entity_id=${quote(fixture.id)}`);
}

async function assertAuditRedacted(fixture) {
  const secrets = [fixture.password, fixture.secret, ...(fixture.recoveryCodes || [])].filter(Boolean);
  for (const event of await auditDetails(fixture)) {
    for (const secret of secrets) assert.equal(event.details.includes(secret), false, "audit details must not persist fixture secrets");
  }
}

async function startWorker() {
  const port = await getPort();
  const url = `http://127.0.0.1:${port}`;
  const args = ["dev", "--local", "--config", config, "--ip", "127.0.0.1", "--port", String(port), "--persist-to", stateDirectory, "--log-level", "error", "--var", `MFA_ENCRYPTION_KEY:${encryptionKey}`];
  const spec = commandSpec(args);
  devProcess = spawn(spec.command, spec.args, { cwd: root, shell: spec.shell, env: isolatedEnv(), stdio: ["ignore", "pipe", "pipe"] });
  devProcess.stdout.setEncoding("utf8").on("data", chunk => { log += chunk; });
  devProcess.stderr.setEncoding("utf8").on("data", chunk => { log += chunk; });
  await waitForWorker(url);
  return url;
}

async function testEnrollmentAndManagerRbac(url) {
  const fixture = users.get("mfa-enrollment-user");
  const challenge = await login(url, fixture);
  const payload = challengeData(challenge.cookie);
  assert.equal(payload.purpose, "enroll");
  await assertChallenge(fixture, payload, "enroll", false);

  const wrongPurpose = await mfaVerify(url, challenge.cookie, { code: "000000" });
  await expectStatus(wrongPurpose, 401, "enrollment challenge rejected by login verification route");
  await assertChallenge(fixture, payload, "enroll", false);
  await assertAuditCount(fixture, "admin_mfa_verification_failed", 0);

  const setup = await request(url, "/api/admin/mfa/setup", { method: "POST", body: {}, cookie: challenge.cookie });
  await expectStatus(setup, 200, "MFA setup");
  const setupBody = await setup.json();
  fixture.secret = setupBody.secret;
  assert.ok(typeof setupBody.otpauthUri === "string" && setupBody.otpauthUri.startsWith("otpauth://"));
  const pending = await row(`SELECT pending_secret_ciphertext,enabled_at FROM admin_mfa_credentials WHERE user_id=${quote(fixture.id)}`);
  assert.ok(pending?.pending_secret_ciphertext, "setup must persist the encrypted pending secret");
  assert.equal(pending.pending_secret_ciphertext.includes(fixture.secret), false);
  assert.equal(pending.enabled_at, null);

  const firstCode = await freshTotp(fixture);
  const confirm = await request(url, "/api/admin/mfa/confirm", { method: "POST", body: { code: firstCode.code }, cookie: challenge.cookie });
  await expectStatus(confirm, 200, "MFA enrollment confirmation");
  const confirmed = await confirm.json();
  fixture.recoveryCodes = confirmed.recoveryCodes;
  assert.equal(fixture.recoveryCodes.length, 10, "successful enrollment must issue ten recovery codes");
  const credential = await row(`SELECT secret_ciphertext,pending_secret_ciphertext,last_totp_counter,enabled_at FROM admin_mfa_credentials WHERE user_id=${quote(fixture.id)}`);
  assert.ok(credential?.secret_ciphertext && credential.enabled_at);
  assert.equal(credential.pending_secret_ciphertext, null);
  assert.equal(Number(credential.last_totp_counter), firstCode.counter);
  assert.equal(await count("admin_mfa_recovery_codes", `user_id=${quote(fixture.id)}`), 10);
  const storedCodes = await rows(`SELECT code_hash,code_salt FROM admin_mfa_recovery_codes WHERE user_id=${quote(fixture.id)}`);
  for (const code of fixture.recoveryCodes) {
    let matched = false;
    for (const storedCode of storedCodes) {
      if (await hashRecoveryCode(code, storedCode.code_salt) === storedCode.code_hash) { matched = true; break; }
    }
    assert.ok(matched, "every returned recovery code must have a persisted salted hash");
  }
  assert.equal(Number((await row(`SELECT session_version FROM admin_users WHERE id=${quote(fixture.id)}`)).session_version), 2);
  const storedChallenge = await assertChallenge(fixture, payload, "enroll", true);
  assert.equal(await count("admin_mfa_challenges", `nonce=${quote(payload.nonce)} AND consumed_by=${quote(storedChallenge.consumed_by)}`), 1);
  await assertAuditCount(fixture, "admin_mfa_enrollment_required", 1);
  await assertAuditCount(fixture, "admin_mfa_setup_started", 1);
  await assertAuditCount(fixture, "admin_mfa_enabled", 1);
  const session = cookieValue(confirm, "sr_admin");
  const me = await request(url, "/api/admin/me", { cookie: `sr_admin=${session}` });
  await expectStatus(me, 200, "post-enrollment full session");

  const pagesBefore = await count("pages", "1=1");
  const auditBefore = await count("audit_logs", `entity_id=${quote(fixture.id)}`);
  const pageRead = await request(url, "/api/admin/pages", { cookie: `sr_admin=${session}` });
  await expectStatus(pageRead, 200, "pages.manage read authorization");
  const invalidWrite = await request(url, "/api/admin/pages", { method: "POST", body: {}, cookie: `sr_admin=${session}` });
  await expectStatus(invalidWrite, 400, "pages.manage reaches page validation");
  const accountRead = await request(url, "/api/admin/users", { cookie: `sr_admin=${session}` });
  await expectStatus(accountRead, 403, "limited manager denied Admin-only account list");
  assert.equal(await count("pages", "1=1"), pagesBefore);
  assert.equal(await count("audit_logs", `entity_id=${quote(fixture.id)}`), auditBefore);
  await assertAuditRedacted(fixture);
  console.log("PASS enrollment challenge purpose, encryption, factor confirmation, recovery issuance, persistence, audit, and manager RBAC");
  return { fixture, session };
}

async function testTotpAndInvalidChallenges(url) {
  const fixture = users.get("mfa-totp-user");
  const challenge = await login(url, fixture);
  const payload = challengeData(challenge.cookie);
  await assertChallenge(fixture, payload, "login", false);
  await assertAuditCount(fixture, "admin_mfa_challenge_issued", 1);

  const failuresBeforePurposeMismatch = await count("audit_logs", `entity_id=${quote(fixture.id)} AND action='admin_mfa_verification_failed'`);
  const wrongPurpose = await request(url, "/api/admin/mfa/confirm", { method: "POST", body: { code: "000000" }, cookie: challenge.cookie });
  await expectStatus(wrongPurpose, 401, "login challenge rejected by enrollment confirmation route");
  await assertChallenge(fixture, payload, "login", false);
  assert.equal(
    await count("audit_logs", `entity_id=${quote(fixture.id)} AND action='admin_mfa_verification_failed'`),
    failuresBeforePurposeMismatch,
    "purpose mismatch must be rejected before factor verification or failure auditing"
  );

  const token = challenge.cookie.slice("__Host-sr_admin_challenge=".length);
  const [tokenPayload, signature] = token.split(".");
  assert.ok(tokenPayload && signature, "challenge token must contain a payload and signature");
  // Change a significant leading signature bit. Mutating only the final base64url
  // character can alter unused padding bits and decode to the original signature.
  const tamperedSignature = (signature[0] === "A" ? "B" : "A") + signature.slice(1);
  const tampered = `${tokenPayload}.${tamperedSignature}`;
  const failuresBeforeTamperedSignature = await count("audit_logs", `entity_id=${quote(fixture.id)} AND action='admin_mfa_verification_failed'`);
  const invalidChallenge = await mfaVerify(url, `__Host-sr_admin_challenge=${tampered}`, { code: "000000" });
  await expectStatus(invalidChallenge, 401, "invalid signature challenge");
  await assertChallenge(fixture, payload, "login", false);
  assert.equal(
    await count("audit_logs", `entity_id=${quote(fixture.id)} AND action='admin_mfa_verification_failed'`),
    failuresBeforeTamperedSignature,
    "invalid signature must be rejected before factor verification or failure auditing"
  );

  const badCode = await mfaVerify(url, challenge.cookie, { code: await invalidTotp(fixture) });
  await expectStatus(badCode, 401, "invalid TOTP");
  await assertChallenge(fixture, payload, "login", false);
  assert.equal(Number((await row(`SELECT last_totp_counter FROM admin_mfa_credentials WHERE user_id=${quote(fixture.id)}`)).last_totp_counter), -1);
  await assertAuditCount(fixture, "admin_mfa_verification_failed", failuresBeforeTamperedSignature + 1);

  const code = await freshTotp(fixture);
  const success = await mfaVerify(url, challenge.cookie, { code: code.code });
  await expectStatus(success, 200, "TOTP login verification");
  const session = cookieValue(success, "sr_admin");
  const consumed = await assertChallenge(fixture, payload, "login", true);
  assert.equal(Number((await row(`SELECT last_totp_counter FROM admin_mfa_credentials WHERE user_id=${quote(fixture.id)}`)).last_totp_counter), code.counter);
  await assertAuditCount(fixture, "admin_mfa_verified", 1);
  const failuresBeforeReplay = await count("audit_logs", `entity_id=${quote(fixture.id)} AND action='admin_mfa_verification_failed'`);
  const replay = await mfaVerify(url, challenge.cookie, { code: code.code });
  await expectStatus(replay, 401, "sequentially consumed challenge replay");
  assert.equal(await count("admin_mfa_challenges", `nonce=${quote(payload.nonce)} AND consumed_by=${quote(consumed.consumed_by)}`), 1);
  assert.equal(await count("audit_logs", `entity_id=${quote(fixture.id)} AND action='admin_mfa_verification_failed'`), failuresBeforeReplay, "early challenge-reader replay rejection is unaudited by the current implementation");
  const me = await request(url, "/api/admin/me", { cookie: `sr_admin=${session}` });
  await expectStatus(me, 200, "verified TOTP session");

  const expired = await login(url, fixture);
  const expiredPayload = challengeData(expired.cookie);
  await sql(`UPDATE admin_mfa_challenges SET expires_at=0 WHERE nonce=${quote(expiredPayload.nonce)} AND user_id=${quote(fixture.id)}`);
  const expiryResponse = await mfaVerify(url, expired.cookie, { code: code.code });
  await expectStatus(expiryResponse, 401, "expired persisted challenge");
  await assertChallenge(fixture, expiredPayload, "login", false);
  await assertAuditCount(fixture, "admin_mfa_verified", 1);
  await assertAuditCount(fixture, "admin_mfa_verification_failed", 1);
  await assertAuditCount(fixture, "admin_mfa_challenge_issued", 2);
  await assertAuditRedacted(fixture);
  console.log("PASS TOTP success, invalid signature/OTP and expired challenges, purpose binding, single-use replay, and database state assertions");
}

async function testInjectedBatchRollback(url) {
  const fixture = users.get("mfa-rollback-user");
  const challenge = await login(url, fixture);
  const payload = challengeData(challenge.cookie);
  const code = await freshTotp(fixture);
  const triggerName = "inject_mfa_factor_update_failure";
  await sql(`CREATE TRIGGER ${triggerName} BEFORE UPDATE OF last_totp_counter ON admin_mfa_credentials
    WHEN OLD.user_id=${quote(fixture.id)} AND NEW.last_totp_counter>OLD.last_totp_counter
    BEGIN SELECT RAISE(ABORT,'injected local MFA factor update failure'); END`);
  triggerInstalled = true;
  try {
    const failed = await mfaVerify(url, challenge.cookie, { code: code.code });
    assert.ok(failed.status >= 500, `injected D1 failure must surface as a server error, received HTTP ${failed.status}`);
    await assertChallenge(fixture, payload, "login", false);
    assert.equal(Number((await row(`SELECT last_totp_counter FROM admin_mfa_credentials WHERE user_id=${quote(fixture.id)}`)).last_totp_counter), -1);
    await assertAuditCount(fixture, "admin_mfa_verified", 0);
    await assertAuditCount(fixture, "admin_mfa_verification_failed", 0);
  } finally {
    await sql(`DROP TRIGGER IF EXISTS ${triggerName}`);
    triggerInstalled = false;
  }
  const retried = await mfaVerify(url, challenge.cookie, { code: code.code });
  await expectStatus(retried, 200, "retry after D1 rollback and trigger removal");
  await assertChallenge(fixture, payload, "login", true);
  assert.equal(Number((await row(`SELECT last_totp_counter FROM admin_mfa_credentials WHERE user_id=${quote(fixture.id)}`)).last_totp_counter), code.counter);
  await assertAuditCount(fixture, "admin_mfa_verified", 1);
  await assertAuditRedacted(fixture);
  console.log("PASS injected Worker/D1 batch failure rolls back challenge and TOTP factor; retry persists once");
}

async function testRecoveryCodeSingleUse(url) {
  const fixture = users.get("mfa-recovery-user");
  const codeHash = fixture.recoveryHashes[0].hash;
  const firstChallenge = await login(url, fixture);
  const firstPayload = challengeData(firstChallenge.cookie);
  const first = await mfaVerify(url, firstChallenge.cookie, { recoveryCode: fixture.recoveryCodes[0] });
  await expectStatus(first, 200, "first recovery-code use");
  await assertChallenge(fixture, firstPayload, "login", true);
  assert.equal(await count("admin_mfa_recovery_codes", `user_id=${quote(fixture.id)} AND code_hash=${quote(codeHash)} AND used_at IS NOT NULL`), 1);
  await assertAuditCount(fixture, "admin_mfa_recovery_code_used", 1);

  const secondChallenge = await login(url, fixture);
  const secondPayload = challengeData(secondChallenge.cookie);
  const reused = await mfaVerify(url, secondChallenge.cookie, { recoveryCode: fixture.recoveryCodes[0] });
  await expectStatus(reused, 401, "recovery-code reuse on a fresh challenge");
  await assertChallenge(fixture, secondPayload, "login", false);
  assert.equal(await count("admin_mfa_recovery_codes", `user_id=${quote(fixture.id)} AND code_hash=${quote(codeHash)} AND used_at IS NOT NULL`), 1);
  await assertAuditCount(fixture, "admin_mfa_recovery_code_used", 1);
  await assertAuditCount(fixture, "admin_mfa_verification_failed", 1);
  await assertAuditRedacted(fixture);
  console.log("PASS recovery code is consumed once and reuse fails without consuming a second factor");
}

async function testResetAndSessionRevocation(url) {
  const fixture = users.get("mfa-reset-user");
  const firstChallenge = await login(url, fixture);
  const firstCode = await freshTotp(fixture);
  const first = await mfaVerify(url, firstChallenge.cookie, { code: firstCode.code });
  await expectStatus(first, 200, "first reset-fixture session");
  const firstSession = cookieValue(first, "sr_admin");

  const secondChallenge = await login(url, fixture);
  const second = await mfaVerify(url, secondChallenge.cookie, { recoveryCode: fixture.recoveryCodes[0] });
  await expectStatus(second, 200, "second reset-fixture session using a separate factor");
  const secondSession = cookieValue(second, "sr_admin");
  const versionBefore = Number((await row(`SELECT session_version FROM admin_users WHERE id=${quote(fixture.id)}`)).session_version);
  const credentialsBefore = await count("admin_mfa_credentials", `user_id=${quote(fixture.id)} AND enabled_at IS NOT NULL`);
  const recoveryBefore = await count("admin_mfa_recovery_codes", `user_id=${quote(fixture.id)}`);
  assert.equal(credentialsBefore, 1);
  assert.equal(recoveryBefore, 10);

  const unauthenticated = await request(url, "/api/admin/mfa/disable", { method: "POST", body: { password: fixture.password, recoveryCode: fixture.recoveryCodes[1] } });
  await expectStatus(unauthenticated, 401, "MFA reset requires an authenticated full session");
  const wrongPassword = await request(url, "/api/admin/mfa/disable", { method: "POST", body: { password: "incorrect-local-password", recoveryCode: fixture.recoveryCodes[1] }, cookie: `sr_admin=${firstSession}` });
  await expectStatus(wrongPassword, 401, "MFA reset requires the current password");
  const wrongFactor = await request(url, "/api/admin/mfa/disable", { method: "POST", body: { password: fixture.password, code: await invalidTotp(fixture) }, cookie: `sr_admin=${firstSession}` });
  await expectStatus(wrongFactor, 401, "MFA reset requires a fresh valid factor");
  assert.equal(Number((await row(`SELECT session_version FROM admin_users WHERE id=${quote(fixture.id)}`)).session_version), versionBefore);
  assert.equal(await count("admin_mfa_credentials", `user_id=${quote(fixture.id)} AND enabled_at IS NOT NULL`), credentialsBefore);
  assert.equal(await count("admin_mfa_recovery_codes", `user_id=${quote(fixture.id)}`), recoveryBefore);
  await assertAuditCount(fixture, "admin_mfa_reset_verification_failed", 1);

  const reset = await request(url, "/api/admin/mfa/disable", { method: "POST", body: { password: fixture.password, recoveryCode: fixture.recoveryCodes[1] }, cookie: `sr_admin=${firstSession}` });
  await expectStatus(reset, 200, "MFA reset with password and unused recovery factor");
  const resetBody = await reset.json();
  assert.equal(resetBody.reauthenticationRequired, true);
  assert.ok(responseCookies(reset).some(value => value.startsWith("sr_admin=")));
  assert.ok(responseCookies(reset).some(value => value.startsWith("__Host-sr_admin_challenge=")));
  assert.equal(Number((await row(`SELECT session_version FROM admin_users WHERE id=${quote(fixture.id)}`)).session_version), versionBefore + 1);
  assert.equal(await count("admin_mfa_credentials", `user_id=${quote(fixture.id)}`), 0);
  assert.equal(await count("admin_mfa_recovery_codes", `user_id=${quote(fixture.id)}`), 0);
  for (const [label, session] of [["first", firstSession], ["second", secondSession]]) {
    const rejected = await request(url, "/api/admin/me", { cookie: `sr_admin=${session}` });
    await expectStatus(rejected, 401, `${label} pre-reset session revoked`);
  }
  await assertAuditCount(fixture, "admin_mfa_disabled", 1);
  await assertAuditRedacted(fixture);
  console.log("PASS reset authentication/password/factor gates, atomic version increment, factor cleanup, audit, and revocation of both sessions");
}

async function testViewerRbac(url) {
  const fixture = users.get("mfa-viewer-user");
  const challenge = await login(url, fixture);
  const code = await freshTotp(fixture);
  const verified = await mfaVerify(url, challenge.cookie, { code: code.code });
  await expectStatus(verified, 200, "viewer MFA verification");
  const session = cookieValue(verified, "sr_admin");
  const me = await request(url, "/api/admin/me", { cookie: `sr_admin=${session}` });
  await expectStatus(me, 200, "viewer identity");
  const meBody = await me.json();
  assert.deepEqual(meBody.user.permissions, ["pages.view"]);

  const pageCount = await count("pages", "1=1");
  const versionCount = await count("cms_static_content_versions", "1=1");
  const auditCountBefore = await count("audit_logs", `entity_id=${quote(fixture.id)}`);
  const allowed = await request(url, "/api/admin/pages", { cookie: `sr_admin=${session}` });
  await expectStatus(allowed, 200, "pages.view read");
  const deniedWrite = await request(url, "/api/admin/pages", { method: "POST", body: { slug: "must-not-exist", title: "Must not be created" }, cookie: `sr_admin=${session}` });
  await expectStatus(deniedWrite, 403, "pages.view denied page create");
  const deniedSummary = await request(url, "/api/admin/summary", { cookie: `sr_admin=${session}` });
  await expectStatus(deniedSummary, 403, "pages.view denied unrelated dashboard summary");
  const deniedAccounts = await request(url, "/api/admin/users", { cookie: `sr_admin=${session}` });
  await expectStatus(deniedAccounts, 403, "limited viewer denied Admin-only user list");
  assert.equal(await count("pages", "1=1"), pageCount);
  assert.equal(await count("cms_static_content_versions", "1=1"), versionCount);
  assert.equal(await count("audit_logs", `entity_id=${quote(fixture.id)}`), auditCountBefore, "current implementation does not audit RBAC 403 responses");
  console.log("PASS viewer page read allowed; write, unrelated summary, and account management denied without business or audit writes");
}

async function testConcurrentChallengeRaces(url) {
  const fixtures = testUsers.filter(fixture => fixture.id.startsWith("mfa-race-user-"));
  const raceCases = [];
  for (const fixture of fixtures) {
    const challenge = await login(url, fixture);
    const payload = challengeData(challenge.cookie);
    const { code, counter } = await freshTotp(fixture);
    raceCases.push({ fixture, challenge, payload, code, counter });
  }

  const raceOutcomes = await Promise.all(raceCases.map(({ challenge, code }, index) => {
    const pairIp = `203.0.113.${100 + index}`;
    return Promise.all([
      mfaVerify(url, challenge.cookie, { code }, pairIp),
      mfaVerify(url, challenge.cookie, { code }, pairIp)
    ]);
  }));

  const raceResults = [];
  for (const [index, race] of raceCases.entries()) {
    const { fixture, payload, counter } = race;
    const outcomes = raceOutcomes[index];
    const statuses = outcomes.map(response => response.status);
    assert.equal(statuses.filter(status => status === 200).length, 1, "exactly one concurrent request may receive a full session");
    const loser = statuses.find(status => status !== 200);
    assert.ok(loser === 401 || loser === 409, `concurrent loser must follow the implemented early or conditional-batch rejection path (received ${loser})`);
    const challengeRow = await assertChallenge(fixture, payload, "login", true);
    assert.equal(await count("admin_mfa_challenges", `nonce=${quote(payload.nonce)} AND consumed_by=${quote(challengeRow.consumed_by)}`), 1);
    assert.equal(Number((await row(`SELECT last_totp_counter FROM admin_mfa_credentials WHERE user_id=${quote(fixture.id)}`)).last_totp_counter), counter);
    await assertAuditCount(fixture, "admin_mfa_verified", 1);
    await assertAuditCount(fixture, "admin_mfa_verification_failed", loser === 409 ? 1 : 0);
    raceResults.push(loser);
  }
  assert.ok(raceResults.includes(409), "parallel local Worker/D1 requests must exercise conditional-batch race rejection in at least one fixture pair");
  console.log(`PASS concurrent HTTP challenge races: ${raceResults.filter(status => status === 409).length} conditional-batch loser(s), ${raceResults.filter(status => status === 401).length} early-reader loser(s); one factor and session per challenge`);
}

try {
  const configText = await readFile(config, "utf8");
  assert.match(configText, /database_name\s*=\s*"admin-mfa-local-integration"/);
  assert.match(configText, /database_id\s*=\s*"00000000-0000-0000-0000-000000000001"/);
  assert.match(configText, /ENVIRONMENT\s*=\s*"test"/);
  assert.doesNotMatch(configText, /consulting-(?:preview-)?db|e0317397|3a4f765a|workers\.dev/i, "local MFA config must not reference remote resources");
  assert.ok(process.env.WRANGLER_BIN, "WRANGLER_BIN must point to the pinned Wrangler 4.169.0 CLI");

  await cli(["d1", "migrations", "apply", database, "--local", "--config", config, "--persist-to", stateDirectory, "--force"], "local migration apply");
  await prepareSeed();
  const url = await startWorker();

  const enrolled = await testEnrollmentAndManagerRbac(url);
  assert.equal(enrolled.fixture.id, "mfa-enrollment-user");
  await testTotpAndInvalidChallenges(url);
  await testInjectedBatchRollback(url);
  await testRecoveryCodeSingleUse(url);
  await testResetAndSessionRevocation(url);
  await testViewerRbac(url);
  await testConcurrentChallengeRaces(url);

  console.log("All MFA Worker/local D1 integration scenarios passed. The HTTP requests ran through the actual Worker on Wrangler local D1 with migrations 0001–0020.");
} finally {
  if (triggerInstalled) {
    try { await sql("DROP TRIGGER IF EXISTS inject_mfa_factor_update_failure"); } catch { /* isolated D1 is removed below */ }
  }
  if (devProcess && devProcess.exitCode === null) {
    if (process.platform === "win32" && devProcess.pid) {
      const exited = new Promise(resolvePromise => devProcess.once("exit", resolvePromise));
      spawnSync("taskkill", ["/PID", String(devProcess.pid), "/T", "/F"], { stdio: "ignore" });
      await Promise.race([exited, delay(10000)]);
    } else {
      devProcess.kill("SIGTERM");
      await Promise.race([new Promise(resolvePromise => devProcess.once("exit", resolvePromise)), delay(5000)]);
      if (devProcess.exitCode === null) devProcess.kill("SIGKILL");
    }
  }
  let cleanupError;
  const resolvedRoot = resolve(root).replace(/[\\/]+$/, "");
  const resolvedState = resolve(stateDirectory).replace(/[\\/]+$/, "");
  if (!resolvedState.toLowerCase().startsWith(`${resolvedRoot.toLowerCase()}${process.platform === "win32" ? "\\" : "/"}`) || !/^\.mfa-local-d1-[A-Za-z0-9_-]+$/.test(resolvedState.slice(resolvedRoot.length + 1))) {
    throw new Error("Refusing to remove an unexpected MFA integration test path");
  }
  for (let attempt = 0; attempt < 24; attempt++) {
    try { await rm(stateDirectory, { recursive: true, force: true }); cleanupError = null; break; }
    catch (error) { cleanupError = error; await delay(500); }
  }
  if (cleanupError) {
    console.error(`CLEANUP FAILED for disposable local MFA D1 state (${cleanupError.code || "filesystem error"}).`);
    process.exitCode = 1;
  } else {
    console.log(`CLEANUP removed disposable local MFA D1 state and synthetic fixtures: ${stateDirectory}`);
  }
  if (removeProjectWranglerDirectory) {
    try { await rm(projectWranglerDirectory, { recursive: true, force: true }); }
    catch { console.error("CLEANUP FAILED for the Wrangler project cache created by this isolated test."); process.exitCode = 1; }
  }
}
