import json
import sqlite3
import tempfile
from pathlib import Path

TEMP = tempfile.TemporaryDirectory(prefix="page-builder-")
DB_PATH = Path(TEMP.name) / "page-builder.sqlite"

def connect():
    db = sqlite3.connect(DB_PATH, timeout=10, isolation_level=None)
    db.execute("PRAGMA foreign_keys=ON")
    db.execute("PRAGMA busy_timeout=10000")
    return db

db = connect()
db.executescript("""
CREATE TABLE pages (
 id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
 language TEXT NOT NULL DEFAULT 'en' CHECK(language IN ('en','bn')),
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')),
 draft_json TEXT NOT NULL, published_json TEXT,
 seo_title TEXT NOT NULL DEFAULT '', seo_description TEXT NOT NULL DEFAULT '',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, published_at TEXT
);
CREATE TABLE cms_content (
 page_key TEXT NOT NULL, language TEXT NOT NULL, content_key TEXT NOT NULL,
 content_type TEXT NOT NULL DEFAULT 'text', draft_value TEXT NOT NULL,
 published_value TEXT, is_deleted INTEGER NOT NULL DEFAULT 0,
 updated_by TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(page_key,language,content_key)
);
CREATE TABLE cms_static_content_versions (
 id INTEGER PRIMARY KEY AUTOINCREMENT, page_key TEXT NOT NULL, language TEXT NOT NULL,
 content_key TEXT NOT NULL, content_type TEXT NOT NULL, value TEXT NOT NULL,
 version_type TEXT NOT NULL CHECK(version_type IN ('draft','published')),
 created_by TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE audit_logs (
 id TEXT PRIMARY KEY, admin_email TEXT NOT NULL, action TEXT NOT NULL,
 entity_type TEXT NOT NULL, entity_id TEXT, details TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
""")

def batch(statements):
    conn = connect()
    try:
        conn.execute("BEGIN IMMEDIATE")
        results=[]
        for sql, params in statements:
            cur=conn.execute(sql,params)
            results.append(cur.rowcount if cur.rowcount >= 0 else conn.execute("SELECT changes()").fetchone()[0])
        conn.execute("COMMIT")
        return results
    except Exception:
        if conn.in_transaction:
            conn.execute("ROLLBACK")
        raise
    finally:
        conn.close()

def scalar(sql, params=()):
    return db.execute(sql,params).fetchone()[0]

def seed_page(slug="sample", language="en"):
    draft=json.dumps({"sections":[{"id":"hero","type":"hero","heading":"Draft title"}]})
    db.execute("INSERT INTO pages(id,slug,title,language,draft_json) VALUES(?,?,?,?,?)",
               ("page-"+slug,slug,"Sample",language,draft))
    db.execute("INSERT INTO cms_content(page_key,language,content_key,content_type,draft_value,updated_by) VALUES(?,?,?,?,?,?)",
               (slug,language,"page.title","text","Draft title","owner"))
    db.execute("INSERT INTO cms_static_content_versions(page_key,language,content_key,content_type,value,version_type,created_by) VALUES(?,?,?,?,?,?,?)",
               (slug,language,"page.title","text","Draft title","draft","owner"))

def page(slug="sample"):
    return db.execute("SELECT status,draft_json,published_json,published_at FROM pages WHERE slug=?",(slug,)).fetchone()

def update_page(slug, publish, title, sections):
    draft=json.dumps({"sections":sections},separators=(",",":"))
    statements=[
      ("UPDATE pages SET title=?,language=?,seo_title=?,seo_description=?,draft_json=?,published_json=CASE WHEN ?=1 THEN ? ELSE published_json END,status=CASE WHEN ?=1 THEN 'published' ELSE status END,published_at=CASE WHEN ?=1 THEN CURRENT_TIMESTAMP ELSE published_at END,updated_at=CURRENT_TIMESTAMP WHERE slug=? AND language=?",
       (title,"en","SEO","Description",draft,1 if publish else 0,draft,1 if publish else 0,1 if publish else 0,slug,"en")),
      ("INSERT INTO audit_logs(id,admin_email,action,entity_type,entity_id,details) SELECT ?,?,?, 'page',?,? WHERE EXISTS(SELECT 1 FROM pages WHERE slug=?)",
       ("audit-"+slug+"-"+("publish" if publish else "draft"),"admin@example.test","page_published" if publish else "page_draft_saved",slug,"1 section",slug))
    ]
    results=batch(statements)
    return results[0]

def delete_page(slug):
    return batch([
      ("DELETE FROM pages WHERE slug=?",(slug,)),
      ("INSERT INTO audit_logs(id,admin_email,action,entity_type,entity_id,details) SELECT ?,?,'page_deleted','page',?,'Page, active CMS records and associated version history deleted' WHERE changes()>0",
       ("audit-delete-"+slug,"admin@example.test",slug)),
      ("DELETE FROM cms_content WHERE page_key=?",(slug,)),
      ("DELETE FROM cms_static_content_versions WHERE page_key=?",(slug,))
    ])[0]

# Draft save must retain the previously published snapshot and publication timestamp.
seed_page()
published=json.dumps({"sections":[{"id":"hero","type":"hero","heading":"Published title"}]})
db.execute("UPDATE pages SET status='published',published_json=?,published_at='2026-01-01 00:00:00' WHERE slug='sample'",(published,))
new_sections=[{"id":"hero","type":"hero","heading":"New draft"}]
assert update_page("sample",False,"Updated draft",new_sections)==1
state=page()
assert state[0]=="published" and state[2]==published and state[3]=="2026-01-01 00:00:00"
assert json.loads(state[1])=={"sections":new_sections}
assert scalar("SELECT action FROM audit_logs WHERE id='audit-sample-draft'")=="page_draft_saved"
print("PASS draft save preserves published snapshot and timestamp while updating draft")

# Publish promotes the sanitized draft snapshot and records published status/time.
publish_sections=[{"id":"hero","type":"hero","heading":"Release title"}]
assert update_page("sample",True,"Release title",publish_sections)==1
state=page()
assert state[0]=="published" and state[2]==state[1]
assert json.loads(state[2])=={"sections":publish_sections} and state[3] is not None
assert scalar("SELECT action FROM audit_logs WHERE id='audit-sample-publish'")=="page_published"
print("PASS publish copies the current draft into published snapshot and records publication state")

# Missing page update must not report a changed row or create an audit event.
audit_before=scalar("SELECT COUNT(*) FROM audit_logs")
assert update_page("missing",True,"Missing",[])==0
assert scalar("SELECT COUNT(*) FROM audit_logs")==audit_before
print("PASS missing page update reports zero changes and creates no audit")

# Deletion removes page, active CMS content and version history in one transaction.
assert scalar("SELECT COUNT(*) FROM cms_content WHERE page_key='sample'")==1
assert scalar("SELECT COUNT(*) FROM cms_static_content_versions WHERE page_key='sample'")>=1
assert delete_page("sample")==1
assert scalar("SELECT COUNT(*) FROM pages WHERE slug='sample'")==0
assert scalar("SELECT COUNT(*) FROM cms_content WHERE page_key='sample'")==0
assert scalar("SELECT COUNT(*) FROM cms_static_content_versions WHERE page_key='sample'")==0
assert scalar("SELECT COUNT(*) FROM audit_logs WHERE id='audit-delete-sample'")==1
print("PASS page deletion removes CMS rows and history and writes one audit record")

# Missing-page delete returns zero; conditional audit insert is suppressed.
seed_page("orphan")
db.execute("DELETE FROM pages WHERE slug='orphan'")
assert delete_page("orphan")==0
assert scalar("SELECT COUNT(*) FROM audit_logs WHERE id='audit-delete-orphan'")==0
assert scalar("SELECT COUNT(*) FROM cms_content WHERE page_key='orphan'")==0
assert scalar("SELECT COUNT(*) FROM cms_static_content_versions WHERE page_key='orphan'")==0
print("PASS missing page deletion creates no audit and cleans any orphaned CMS rows")

# Inject a history-delete failure: the page delete, audit and CMS delete must all roll back.
seed_page("rollback")
db.execute("""CREATE TRIGGER fail_history_delete BEFORE DELETE ON cms_static_content_versions
WHEN OLD.page_key='rollback' BEGIN SELECT RAISE(ABORT,'injected history cleanup failure'); END""")
before_audit=scalar("SELECT COUNT(*) FROM audit_logs")
try:
    delete_page("rollback")
    raise AssertionError("Expected injected history cleanup failure")
except sqlite3.IntegrityError:
    pass
assert scalar("SELECT COUNT(*) FROM pages WHERE slug='rollback'")==1
assert scalar("SELECT COUNT(*) FROM cms_content WHERE page_key='rollback'")==1
assert scalar("SELECT COUNT(*) FROM cms_static_content_versions WHERE page_key='rollback'")==1
assert scalar("SELECT COUNT(*) FROM audit_logs")==before_audit
print("PASS failure injection rolls back page, CMS, history and audit deletion together")

# Duplicate slug insertion must leave the existing page unchanged.
before=page("rollback")
try:
    db.execute("INSERT INTO pages(id,slug,title,language,draft_json) VALUES('duplicate','rollback','Duplicate','en','{}')")
    raise AssertionError("Expected duplicate slug rejection")
except sqlite3.IntegrityError:
    pass
assert page("rollback")==before
print("PASS unique slug constraint rejects duplicate page creation without changing existing row")

db.close()
TEMP.cleanup()
print("All Page Builder SQLite lifecycle tests passed. This is an isolated SQLite model of the D1 statement/transaction contract, not a live Cloudflare D1 test.")
