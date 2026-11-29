import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

if (!globalThis.crypto) globalThis.crypto = webcrypto;
const { default: worker } = await import("../src/worker.js");

const secret = "page-builder-worker-integration-secret";
const admin = {
  id: "page-builder-admin",
  email: "builder@example.test",
  full_name: "Builder Test",
  role: "admin",
  permissions_json: "[]",
  is_active: 1,
  session_version: 1
};

function signedCookie() {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"])
    .then(async key => {
      const payload = Buffer.from(JSON.stringify({
        userId: admin.id, email: admin.email, sessionVersion: 1, exp: Date.now() + 60_000
      })).toString("base64url");
      const signature = Buffer.from(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))).toString("base64url");
      return `sr_admin=${payload}.${signature}`;
    });
}

function createDb() {
  const state = { pages: new Map(), cms: new Map(), versions: [], audit: [], batches: [] };
  function statement(sql, values) { return { sql, values, bind(...args) { this.values=args; return this; } }; }
  return {
    state,
    prepare(sql) {
      const item=statement(sql,[]);
      item.first=async()=>{
        if(sql.includes("FROM admin_users WHERE id=?")) return valuesMatch(item.values[0],admin.id)?admin:null;
        if(sql.includes("FROM admin_mfa_credentials WHERE user_id=?")) return {enabled_at:"2026-01-01T00:00:00Z"};
        if(sql.includes("SELECT language FROM pages WHERE slug=?")) {
          const page=state.pages.get(item.values[0]); return page?{language:page.language}:null;
        }
        throw new Error("Unexpected first query: "+sql);
      };
      item.run=async()=>({meta:{changes:1}});
      return item;
    },
    async batch(items) {
      state.batches.push(items.map(x=>x.sql));
      const results=[];
      let changes=0;
      for(const item of items){
        const sql=item.sql, v=item.values;
        if(sql.startsWith("UPDATE pages SET")){
          const page=state.pages.get(v[9]);
          changes=page&&page.language===v[10]?1:0;
          if(changes){
            page.title=v[0]; page.seo_title=v[2]; page.seo_description=v[3]; page.draft_json=v[4];
            if(v[5]===1){page.published_json=v[6];page.status="published";page.published_at="published-now";}
          }
        } else if(sql.startsWith("INSERT OR IGNORE INTO cms_content")){
          const key=[v[0],v[1],v[2]].join(":");
          const page=state.pages.get(v[0]);
          changes=page&&!state.cms.has(key)?1:0;
          if(changes)state.cms.set(key,{page_key:v[0],language:v[1],content_key:v[2],content_type:v[3],draft_value:v[4],published_value:null});
        } else if(sql.startsWith("INSERT INTO cms_static_content_versions")){
          const key=[v[1],v[2],v[3]].join(":");
          changes=state.cms.has(key)&&results.at(-1)?.meta?.changes===1?1:0;
          if(changes)state.versions.push({key,value:state.cms.get(key).draft_value,version_type:"draft",created_by:v[0]});
        } else if(sql.startsWith("INSERT INTO audit_logs")){
          changes=sql.includes("WHERE EXISTS")?Number(state.pages.has(v.at(-1))):sql.includes("WHERE changes()>0")?Number(results.at(-1)?.meta?.changes===1):1;
          if(changes)state.audit.push({action:sql.includes("'page_deleted'")?"page_deleted":sql.includes("'page_created'")?"page_created":v[2],entity_id:sql.includes("'page_deleted'")?v[2]:sql.includes("'page_created'")?v[2]:v[3]});
        } else if(sql.startsWith("DELETE FROM pages")){
          changes=state.pages.delete(v[0])?1:0;
        } else if(sql.startsWith("DELETE FROM cms_content")){
          for(const [key,row] of state.cms)if(row.page_key===v[0])state.cms.delete(key);
          changes=1;
        } else if(sql.startsWith("DELETE FROM cms_static_content_versions")){
          const before=state.versions.length;state.versions=state.versions.filter(x=>!x.key.startsWith(v[0]+":"));
          changes=before-state.versions.length;
        } else {
          throw new Error("Unexpected batch SQL: "+sql);
        }
        results.push({meta:{changes}});
      }
      return results;
    }
  };
}
function valuesMatch(a,b){return a===b;}
async function call(db,cookie,path,method,body){
  return worker.fetch(new Request("https://example.test"+path,{
    method,headers:{cookie,origin:"https://example.test","content-type":"application/json"},body:JSON.stringify(body)
  }),{DB:db,SESSION_SECRET:secret});
}

const cookie=await signedCookie();
const db=createDb();

// Seed the test-only page as if it had been created through the Worker.
db.state.pages.set("integration-page",{
  slug:"integration-page",language:"en",title:"Initial",draft_json:'{"sections":[]}',
  published_json:'{"sections":[{"type":"hero","heading":"Published baseline"}]}',
  status:"published",published_at:"baseline-time"
});

const draftBody={
  title:"Draft title",language:"en",seoTitle:"Draft SEO",seoDescription:"Draft description",publish:false,
  sections:[{id:"intro",type:"hero",heading:"Draft heading",body:"Draft body"}]
};
const draft=await call(db,cookie,"/api/admin/pages/integration-page","PUT",draftBody);
assert.equal(draft.status,200,"actual Worker accepts a valid draft save");
assert.deepEqual(await draft.json(),{ok:true,published:false});
const page=db.state.pages.get("integration-page");
assert.equal(page.title,"Draft title");
assert.match(page.draft_json,/Draft heading/);
assert.match(page.published_json,/Published baseline/,"draft save preserves the published snapshot");
assert.equal(page.published_at,"baseline-time");
assert.ok(db.state.cms.has("integration-page:en:page.title"));
assert.ok(db.state.cms.has("integration-page:en:section.intro.heading"));
assert.ok(db.state.versions.length>0,"CMS registrations create draft history rows");
assert.ok(db.state.audit.some(x=>x.action==="page_draft_saved"),"draft save is audited");

const publish=await call(db,cookie,"/api/admin/pages/integration-page","PUT",{...draftBody,title:"Published title",publish:true});
assert.equal(publish.status,200,"actual Worker accepts publish");
assert.deepEqual(await publish.json(),{ok:true,published:true});
assert.equal(page.status,"published");
assert.equal(page.published_json,page.draft_json,"publish copies the sanitized draft to the published snapshot");
assert.equal(page.published_at,"published-now");
assert.ok(db.state.audit.some(x=>x.action==="page_published"),"publish is audited");

const remove=await call(db,cookie,"/api/admin/pages/integration-page","DELETE",{});
assert.equal(remove.status,200,"actual Worker accepts page deletion");
assert.deepEqual(await remove.json(),{ok:true});
assert.equal(db.state.pages.has("integration-page"),false);
assert.equal(db.state.cms.size,0,"deletion removes page CMS records");
assert.equal(db.state.versions.length,0,"deletion removes associated version history");
assert.ok(db.state.audit.some(x=>x.action==="page_deleted"),"deletion is audited");
assert.ok(db.state.batches.some(x=>x.length>3),"page update and delete use multi-statement D1 batches");

console.log("PASS actual Worker Page Builder draft-save handler");
console.log("PASS actual Worker Page Builder publish handler");
console.log("PASS CMS field registration and draft history persistence");
console.log("PASS published snapshot preservation and promotion");
console.log("PASS page deletion, CMS cleanup, history cleanup and audit");
console.log("\nAll Page Builder Worker integration scenarios passed (test-only in-memory D1 mock; no Preview or Production writes).");
