import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { createHmac } from "node:crypto";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const config = join(root, "wrangler.test.toml");
const database = "page-builder-local-integration";
const sessionSecret = "page-builder-local-test-only-session-secret";
const testUser = { id: "page-builder-local-test-admin", email: "page-builder-local@example.test" };
const wrangler = process.env.WRANGLER_BIN || "wrangler";
const stateDirectory = await mkdtemp(join(tmpdir(), "sohel-page-builder-d1-"));
const projectWranglerDirectory = join(root, ".wrangler");
let removeProjectWranglerDirectory = false;
try { await access(projectWranglerDirectory); }
catch { removeProjectWranglerDirectory = true; }
const seedFile = join(stateDirectory, "seed.sql");
const faultFile = join(stateDirectory, "failure-triggers.sql");
const faultCleanupFile = join(stateDirectory, "drop-failure-triggers.sql");
let devProcess;
let log = "";

function commandSpec(args) {
  if (process.platform !== "win32") return { command: wrangler, args, shell: false };
  const command = `"${wrangler}" ${args.map(value => `"${String(value).replaceAll('"', '""')}"`).join(" ")}`;
  return { command, args: [], shell: true };
}

function cli(args, { quiet = false } = {}) {
  return new Promise((resolvePromise, reject) => {
    const spec = commandSpec(args);
    const child = spawn(spec.command, spec.args, {
      cwd: stateDirectory,
      shell: spec.shell,
      env: { ...process.env, CLOUDFLARE_API_TOKEN: "", CLOUDFLARE_ACCOUNT_ID: "", XDG_CONFIG_HOME: stateDirectory, WRANGLER_SEND_METRICS: "false" },
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "", stderr = "";
    child.stdout.setEncoding("utf8").on("data", chunk => { stdout += chunk; if (!quiet) process.stdout.write(chunk); });
    child.stderr.setEncoding("utf8").on("data", chunk => { stderr += chunk; if (!quiet) process.stderr.write(chunk); });
    child.once("error", reject);
    child.once("close", code => code === 0
      ? resolvePromise(stdout)
      : reject(new Error(`Wrangler exited ${code}: ${stderr || stdout}`)));
  });
}

function d1Args(tail) {
  return ["d1", "execute", database, "--local", "--config", config, "--persist-to", stateDirectory, ...tail];
}

async function sql(command) {
  return cli(d1Args(["--command", command, "--json"]), { quiet: true });
}

async function rows(command) {
  const output = await sql(command);
  const jsonStart = output.indexOf("[");
  assert.notEqual(jsonStart, -1, `Wrangler JSON output was missing: ${output}`);
  const response = JSON.parse(output.slice(jsonStart));
  return response.flatMap(result => result.results || []);
}

async function count(table, where) {
  const result = await rows(`SELECT COUNT(*) AS count FROM ${table} WHERE ${where}`);
  return Number(result[0].count);
}

async function page(slug) {
  return (await rows(`SELECT id,slug,title,language,status,draft_json,published_json,published_at FROM pages WHERE slug='${slug}'`))[0] || null;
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
    if (devProcess.exitCode !== null) throw new Error(`Local Worker exited early (${devProcess.exitCode}).\n${log}`);
    if (/Build failed with|Cannot read directory|Error: Access is denied/i.test(log)) throw new Error(`Local Worker startup failed.\n${log}`);
    try {
      const response = await fetch(`${url}/api/health`, { signal: AbortSignal.timeout(2000) });
      if (response.ok) return;
      lastError = new Error(`Health endpoint returned ${response.status}`);
    } catch (error) { lastError = error; }
    await delay(500);
  }
  throw new Error(`Local Wrangler Worker did not become ready: ${lastError?.message}\n${log}`);
}

function sessionCookie() {
  const payload = Buffer.from(JSON.stringify({ userId: testUser.id, email: testUser.email, sessionVersion: 1, exp: Date.now() + 60 * 60 * 1000 })).toString("base64url");
  const signature = createHmac("sha256", sessionSecret).update(payload).digest("base64url");
  return `sr_admin=${payload}.${signature}`;
}

async function request(url, path, method, body, { sameOrigin = true } = {}) {
  const headers = { cookie: sessionCookie(), "content-type": "application/json" };
  if (sameOrigin) headers.origin = url;
  return fetch(`${url}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
}

async function expectStatus(response, status, label) {
  const body = await response.text();
  assert.equal(response.status, status, `${label}: expected HTTP ${status}, received ${response.status}: ${body}`);
  return body ? JSON.parse(body) : null;
}

async function createPage(url, slug, language = "en", title = `Title ${slug}`) {
  const response = await request(url, "/api/admin/pages", "POST", { slug, language, title, seoTitle: `SEO ${slug}`, seoDescription: `Description ${slug}` });
  const body = await expectStatus(response, 201, `create ${slug}`);
  assert.equal(body.slug, slug);
  assert.equal(body.language, language);
  return body;
}

async function assertNoMutationsForMissingSlug(slug, url) {
  const auditBefore = await count("audit_logs", `entity_id='${slug}'`);
  const cmsBefore = await count("cms_content", `page_key='${slug}'`);
  const versionsBefore = await count("cms_static_content_versions", `page_key='${slug}'`);
  const body = { title: "Missing", language: "en", sections: [], publish: false };
  await expectStatus(await request(url, `/api/admin/pages/${slug}`, "PUT", body), 404, "missing-page update");
  await expectStatus(await request(url, `/api/admin/pages/${slug}`, "DELETE", {}), 404, "missing-page deletion");
  assert.equal(await count("audit_logs", `entity_id='${slug}'`), auditBefore);
  assert.equal(await count("cms_content", `page_key='${slug}'`), cmsBefore);
  assert.equal(await count("cms_static_content_versions", `page_key='${slug}'`), versionsBefore);
  assert.equal(await page(slug), null);
  console.log("PASS missing-page update/delete return 404 without page, CMS, version, or audit writes");
}

try {
  const configText = await readFile(config, "utf8");
  assert.match(configText, /database_name\s*=\s*"page-builder-local-integration"/);
  assert.match(configText, /database_id\s*=\s*"00000000-0000-0000-0000-000000000001"/);
  assert.doesNotMatch(configText, /consulting-(?:preview-)?db|e0317397|3a4f765a/i, "test config must not reference a remote database");

  await cli(["d1", "migrations", "apply", database, "--local", "--config", config, "--persist-to", stateDirectory, "--force"], { quiet: true });
  await writeFile(seedFile, `
    INSERT INTO admin_users (id,email,full_name,role,password_hash,permissions_json,is_active,session_version)
    VALUES ('${testUser.id}','${testUser.email}','Local Integration Test','admin','unused-test-hash','[]',1,1);
    INSERT INTO admin_mfa_credentials (user_id,secret_ciphertext,enabled_at)
    VALUES ('${testUser.id}','local-test-only','${new Date().toISOString()}');
  `);
  await cli(d1Args(["--file", seedFile]), { quiet: true });

  const port = await getPort();
  const url = `http://127.0.0.1:${port}`;
  const devArgs = ["dev", "--local", "--config", config, "--ip", "127.0.0.1", "--port", String(port), "--persist-to", stateDirectory, "--log-level", "error"];
  const devSpec = commandSpec(devArgs);
  devProcess = spawn(devSpec.command, devSpec.args, {
    cwd: stateDirectory,
    shell: devSpec.shell,
    env: { ...process.env, CLOUDFLARE_API_TOKEN: "", CLOUDFLARE_ACCOUNT_ID: "", XDG_CONFIG_HOME: stateDirectory, WRANGLER_SEND_METRICS: "false" },
    stdio: ["ignore", "pipe", "pipe"]
  });
  devProcess.stdout.setEncoding("utf8").on("data", chunk => { log += chunk; });
  devProcess.stderr.setEncoding("utf8").on("data", chunk => { log += chunk; });
  await waitForWorker(url);
  const whoami = await request(url, "/api/admin/me", "GET");
  assert.equal(whoami.status, 200, "signed test session is checked against the migrated local D1 state");

  const created = await createPage(url, "integration-draft");
  let stored = await page(created.slug);
  assert.ok(stored);
  assert.equal(stored.status, "draft");
  assert.deepEqual(JSON.parse(stored.draft_json), { sections: [] });
  assert.equal(stored.published_json, null);
  assert.ok(await count("cms_content", "page_key='integration-draft'") >= 3);
  assert.equal(await count("audit_logs", "action='page_created' AND entity_id='" + created.id + "'"), 1);
  console.log("PASS actual Worker draft creation persists page, CMS keys, and audit row in local D1");

  const sectionsA = [{ id: "hero", type: "hero", heading: "Saved draft heading", body: "Saved draft body" }];
  await expectStatus(await request(url, "/api/admin/pages/integration-draft", "PUT", {
    title: "Saved draft", language: "en", seoTitle: "Saved SEO", seoDescription: "Saved description", sections: sectionsA, publish: false
  }), 200, "save draft");
  stored = await page("integration-draft");
  assert.equal(stored.title, "Saved draft");
  assert.equal(JSON.parse(stored.draft_json).sections[0].heading, "Saved draft heading");
  assert.equal(JSON.parse(stored.draft_json).sections[0].body, "Saved draft body");
  assert.equal(JSON.parse(stored.draft_json).sections[0].layout.fontFamily, "inherit", "Worker sanitizer persists layout defaults");
  assert.equal(stored.published_json, null);
  assert.equal(await count("audit_logs", "action='page_draft_saved' AND entity_id='integration-draft'"), 1);
  console.log("PASS actual Worker draft save persists draft JSON and leaves published snapshot empty");

  const sectionsPublished = [{ id: "hero", type: "hero", heading: "Published heading", body: "Published body" }];
  await expectStatus(await request(url, "/api/admin/pages/integration-draft", "PUT", {
    title: "Published title", language: "en", seoTitle: "Published SEO", seoDescription: "Published description", sections: sectionsPublished, publish: true
  }), 200, "publish draft");
  stored = await page("integration-draft");
  assert.equal(stored.status, "published");
  assert.equal(JSON.parse(stored.published_json).sections[0].heading, "Published heading");
  assert.equal(JSON.parse(stored.published_json).sections[0].body, "Published body");
  assert.equal(stored.published_json, stored.draft_json);
  assert.ok(stored.published_at);
  assert.equal(await count("audit_logs", "action='page_published' AND entity_id='integration-draft'"), 1);
  console.log("PASS actual Worker publish persists published snapshot/status/timestamp in local D1");

  const duplicateBefore = await page("integration-draft");
  const duplicateCmsBefore = await count("cms_content", "page_key='integration-draft'");
  const duplicateVersionsBefore = await count("cms_static_content_versions", "page_key='integration-draft'");
  const duplicateAuditBefore = await count("audit_logs", "entity_id='integration-draft'");
  const duplicate = await request(url, "/api/admin/pages", "POST", { slug: "integration-draft", title: "Duplicate", language: "en" });
  await expectStatus(duplicate, 409, "duplicate slug");
  assert.deepEqual(await page("integration-draft"), duplicateBefore);
  assert.equal(await count("cms_content", "page_key='integration-draft'"), duplicateCmsBefore);
  assert.equal(await count("cms_static_content_versions", "page_key='integration-draft'"), duplicateVersionsBefore);
  assert.equal(await count("audit_logs", "entity_id='integration-draft'"), duplicateAuditBefore);
  console.log("PASS duplicate slug returns 409 and leaves the existing page unchanged");

  const immutable = await createPage(url, "language-fixed-bn", "bn", "বাংলা পৃষ্ঠা");
  const languageBefore = await page(immutable.slug);
  const languageAuditBefore = await count("audit_logs", "entity_id='language-fixed-bn'");
  await expectStatus(await request(url, "/api/admin/pages/language-fixed-bn", "PUT", {
    title: "Attempted language change", language: "en", sections: [{ id: "hero", type: "hero", heading: "No change" }]
  }), 409, "immutable language");
  assert.deepEqual(await page(immutable.slug), languageBefore);
  assert.equal(await count("audit_logs", "entity_id='language-fixed-bn'"), languageAuditBefore);
  console.log("PASS actual Worker rejects language change and preserves the original language/content");

  const concurrent = await createPage(url, "concurrent-edits");
  const editBodies = ["Editor A", "Editor B"].map(title => ({ title, language: "en", sections: [{ id: "hero", type: "hero", heading: title }], publish: false }));
  const concurrentResponses = await Promise.all(editBodies.map(body => request(url, "/api/admin/pages/concurrent-edits", "PUT", body)));
  for (const [index, response] of concurrentResponses.entries()) await expectStatus(response, 200, `concurrent edit ${index + 1}`);
  const finalConcurrent = await page("concurrent-edits");
  const finalSections = JSON.parse(finalConcurrent.draft_json).sections;
  const winningEdit = editBodies.find(body => body.title === finalConcurrent.title);
  assert.ok(winningEdit, "final title must match one submitted edit");
  assert.equal(finalSections.length, winningEdit.sections.length);
  assert.equal(finalSections[0].heading, winningEdit.sections[0].heading, "section content must come from the same winning edit");
  assert.equal(finalSections[0].type, winningEdit.sections[0].type);
  assert.equal(await count("audit_logs", "action='page_draft_saved' AND entity_id='concurrent-edits'"), 2);
  console.log("PASS concurrent actual Worker edits both succeed; serialized D1 state is one complete edit (implemented last-write-wins contract, no conflict token)");

  const failedCreateSlug = "atomic-create-failure";
  await writeFile(faultFile, `CREATE TRIGGER fail_page_version_insert BEFORE INSERT ON cms_static_content_versions WHEN NEW.page_key='${failedCreateSlug}' BEGIN SELECT RAISE(ABORT,'injected local D1 version failure'); END;`);
  await cli(d1Args(["--file", faultFile]), { quiet: true });
  await expectStatus(await request(url, "/api/admin/pages", "POST", { slug: failedCreateSlug, title: "Must rollback", language: "en" }), 409, "injected create failure");
  assert.equal(await page(failedCreateSlug), null);
  assert.equal(await count("cms_content", `page_key='${failedCreateSlug}'`), 0);
  assert.equal(await count("cms_static_content_versions", `page_key='${failedCreateSlug}'`), 0);
  assert.equal(await count("audit_logs", `entity_id='${failedCreateSlug}'`), 0);
  await writeFile(faultCleanupFile, "DROP TRIGGER fail_page_version_insert;");
  await cli(d1Args(["--file", faultCleanupFile]), { quiet: true });
  console.log("PASS injected real D1 create failure rolls back page, CMS, version, and audit statements");

  const failingPage = await createPage(url, "atomic-delete-failure");
  await expectStatus(await request(url, `/api/admin/pages/${failingPage.slug}`, "PUT", {
    title: "Has history", language: "en", sections: [{ id: "hero", type: "hero", heading: "History" }], publish: false
  }), 200, "prepare page for delete rollback");
  const deletePageBefore = await page(failingPage.slug);
  const deleteCmsBefore = await count("cms_content", `page_key='${failingPage.slug}'`);
  const deleteVersionsBefore = await count("cms_static_content_versions", `page_key='${failingPage.slug}'`);
  const deleteAuditBefore = await count("audit_logs", `entity_id='${failingPage.slug}'`);
  await writeFile(faultFile, `CREATE TRIGGER fail_page_version_delete BEFORE DELETE ON cms_static_content_versions WHEN OLD.page_key='${failingPage.slug}' BEGIN SELECT RAISE(ABORT,'injected local D1 history cleanup failure'); END;`);
  await cli(d1Args(["--file", faultFile]), { quiet: true });
  let deleteFailureResponse;
  let deleteFailed = false;
  try { deleteFailureResponse = await request(url, `/api/admin/pages/${failingPage.slug}`, "DELETE", {}); }
  catch { deleteFailed = true; }
  if (deleteFailureResponse) assert.ok(deleteFailureResponse.status >= 500, `injected D1 delete failure should return a server error, received ${deleteFailureResponse.status}`);
  assert.ok(deleteFailureResponse || deleteFailed, "injected D1 delete failure reaches the failing D1 batch");
  assert.deepEqual(await page(failingPage.slug), deletePageBefore);
  assert.equal(await count("cms_content", `page_key='${failingPage.slug}'`), deleteCmsBefore);
  assert.equal(await count("cms_static_content_versions", `page_key='${failingPage.slug}'`), deleteVersionsBefore);
  assert.equal(await count("audit_logs", `entity_id='${failingPage.slug}'`), deleteAuditBefore);
  await writeFile(faultCleanupFile, "DROP TRIGGER fail_page_version_delete;");
  await cli(d1Args(["--file", faultCleanupFile]), { quiet: true });
  console.log("PASS injected real D1 delete failure rolls back page, CMS, versions, and audit statements");

  await assertNoMutationsForMissingSlug("missing-page", url);

  const deleteTarget = await createPage(url, "delete-with-history");
  await expectStatus(await request(url, `/api/admin/pages/${deleteTarget.slug}`, "PUT", {
    title: "Delete me", language: "en", sections: [{ id: "hero", type: "hero", heading: "Delete" }], publish: false
  }), 200, "prepare delete history");
  assert.ok(await count("cms_content", `page_key='${deleteTarget.slug}'`) > 0);
  assert.ok(await count("cms_static_content_versions", `page_key='${deleteTarget.slug}'`) > 0);
  await expectStatus(await request(url, `/api/admin/pages/${deleteTarget.slug}`, "DELETE", {}), 200, "delete page");
  assert.equal(await page(deleteTarget.slug), null);
  assert.equal(await count("cms_content", `page_key='${deleteTarget.slug}'`), 0);
  assert.equal(await count("cms_static_content_versions", `page_key='${deleteTarget.slug}'`), 0);
  assert.equal(await count("audit_logs", `action='page_deleted' AND entity_id='${deleteTarget.slug}'`), 1);
  console.log("PASS actual Worker page deletion removes CMS content/version rows and writes deletion audit");

  console.log("\nAll Page Builder local Worker/D1 integration scenarios passed. Requests ran through Wrangler local Worker and persisted to a disposable local D1 only.");
} finally {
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
  for (let attempt = 0; attempt < 8; attempt++) {
    try { await rm(stateDirectory, { recursive: true, force: true }); cleanupError = null; break; }
    catch (error) { cleanupError = error; await delay(250); }
  }
  if (cleanupError) throw cleanupError;
  if (removeProjectWranglerDirectory) {
    for (let attempt = 0; attempt < 8; attempt++) {
      try { await rm(projectWranglerDirectory, { recursive: true, force: true }); break; }
      catch (error) { if (attempt === 7) throw error; await delay(250); }
    }
  }
  console.log(`CLEANUP removed disposable local D1 state and test fixtures: ${stateDirectory}`);
}
