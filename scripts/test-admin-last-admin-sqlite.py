#!/usr/bin/env python3
"""Exercise the last-active-Admin conditional UPDATE against real SQLite."""
import sqlite3
import concurrent.futures
import tempfile
import threading
from pathlib import Path

GUARD = """EXISTS (
  SELECT 1 FROM admin_users AS remaining
  WHERE remaining.role='admin'
    AND remaining.is_active=1
    AND remaining.id<>admin_users.id
)"""


def database():
    db = sqlite3.connect(":memory:")
    db.execute("""CREATE TABLE admin_users (
        id TEXT PRIMARY KEY, role TEXT NOT NULL, is_active INTEGER NOT NULL,
        session_version INTEGER NOT NULL DEFAULT 1
    )""")
    db.executemany("INSERT INTO admin_users(id,role,is_active) VALUES(?,?,?)", [
        ("admin-a", "admin", 1), ("admin-b", "admin", 1)
    ])
    return db


def test_two_removals_cannot_remove_both():
    db = database()
    patch = db.execute(
        "UPDATE admin_users SET role='user',is_active=1,session_version=session_version+1 "
        "WHERE id=? AND role=? AND is_active=? AND " + GUARD,
        ("admin-a", "admin", 1),
    )
    assert patch.rowcount == 1
    delete = db.execute(
        "UPDATE admin_users SET is_active=0,session_version=session_version+1 "
        "WHERE id=? AND role=? AND is_active=? AND " + GUARD,
        ("admin-b", "admin", 1),
    )
    assert delete.rowcount == 0
    assert db.execute(
        "SELECT COUNT(*) FROM admin_users WHERE role='admin' AND is_active=1"
    ).fetchone()[0] == 1


def test_single_admin_is_preserved_for_patch_and_delete():
    for statement, params in [
        ("UPDATE admin_users SET role='user' WHERE id=? AND role=? AND is_active=? AND " + GUARD,
         ("admin-a", "admin", 1)),
        ("UPDATE admin_users SET is_active=0 WHERE id=? AND role=? AND is_active=? AND " + GUARD,
         ("admin-a", "admin", 1)),
    ]:
        db = sqlite3.connect(":memory:")
        db.execute("CREATE TABLE admin_users(id TEXT PRIMARY KEY, role TEXT, is_active INTEGER)")
        db.execute("INSERT INTO admin_users VALUES('admin-a','admin',1)")
        result = db.execute(statement, params)
        assert result.rowcount == 0


def test_concurrent_patch_and_delete_preserve_one_admin():
    """Competing write transactions must not remove both active Admins."""
    for attempt in range(5):
        with tempfile.TemporaryDirectory(prefix="admin-guard-") as directory:
            path = str(Path(directory) / "admin-guard.sqlite")
            setup = sqlite3.connect(path)
            setup.execute("""CREATE TABLE admin_users (
                id TEXT PRIMARY KEY, role TEXT NOT NULL, is_active INTEGER NOT NULL,
                session_version INTEGER NOT NULL DEFAULT 1
            )""")
            setup.executemany(
                "INSERT INTO admin_users(id,role,is_active) VALUES(?,?,?)",
                [("admin-a", "admin", 1), ("admin-b", "admin", 1)],
            )
            setup.commit()
            setup.close()

            barrier = threading.Barrier(2)

            def remove_admin(user_id, action):
                connection = sqlite3.connect(path, timeout=10, isolation_level=None)
                try:
                    connection.execute("PRAGMA busy_timeout=10000")
                    barrier.wait(timeout=5)
                    # SQLite serializes these competing write transactions. The
                    # conditional UPDATE is evaluated only after each lock is held.
                    connection.execute("BEGIN IMMEDIATE")
                    if action == "patch":
                        sql = (
                            "UPDATE admin_users SET role='user',is_active=1,"
                            "session_version=session_version+1 WHERE id=? AND role=? "
                            "AND is_active=? AND " + GUARD
                        )
                    else:
                        sql = (
                            "UPDATE admin_users SET is_active=0,"
                            "session_version=session_version+1 WHERE id=? AND role=? "
                            "AND is_active=? AND " + GUARD
                        )
                    changed = connection.execute(sql, (user_id, "admin", 1)).rowcount
                    connection.commit()
                    return changed
                except Exception:
                    if connection.in_transaction:
                        connection.rollback()
                    raise
                finally:
                    connection.close()

            with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
                patch = pool.submit(remove_admin, "admin-a", "patch")
                delete = pool.submit(remove_admin, "admin-b", "delete")
                outcomes = [patch.result(timeout=15), delete.result(timeout=15)]

            assert sorted(outcomes) == [0, 1], (
                f"exactly one competing removal must succeed; got {outcomes}"
            )
            verify = sqlite3.connect(path)
            remaining = verify.execute(
                "SELECT COUNT(*) FROM admin_users WHERE role='admin' AND is_active=1"
            ).fetchone()[0]
            assert remaining == 1, "one active Admin must remain after concurrent attempts"
            verify.close()




if __name__ == "__main__":
    test_two_removals_cannot_remove_both()
    test_single_admin_is_preserved_for_patch_and_delete()
    test_concurrent_patch_and_delete_preserve_one_admin()
    print("Admin last-active guard SQLite tests passed (including 5 competing PATCH/DELETE transaction rounds).")
