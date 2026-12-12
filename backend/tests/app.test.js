import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_secret_key";
process.env.NODE_ENV = "test";

const { default: app } = await import("../src/app.js");
const { signToken, verifyToken } = await import("../src/utils/token.js");
const { authorize } = await import("../src/middleware/authMiddleware.js");

let server;
let baseUrl;

describe("Fanverse Express App & RBAC", () => {
  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, "127.0.0.1", () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("responds on /api/health and /api/about", async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthData = await healthRes.json();
    assert.equal(healthData.status, "ok");

    const aboutRes = await fetch(`${baseUrl}/api/about`);
    assert.equal(aboutRes.status, 200);
    const aboutData = await aboutRes.json();
    assert.equal(aboutData.project, "Fanverse: The Ultimate Fan Page");
  });

  it("returns 404 for unknown routes", async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.message, "route not found");
  });

  it("blocks unauthenticated requests to protected routes", async () => {
    const endpoints = [
      { method: "GET", path: "/api/auth/me" },
      { method: "POST", path: "/api/groups" },
      { method: "GET", path: "/api/favorites" },
      { method: "GET", path: "/api/notifications" },
      { method: "GET", path: "/api/admin/overview" },
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(res.status, 401, `${ep.method} ${ep.path} should return 401`);
    }
  });

  it("signs and verifies JWT payloads", () => {
    const token = signToken({ id: 42, role: "group_owner" });
    const decoded = verifyToken(token);
    assert.equal(decoded.id, 42);
    assert.equal(decoded.role, "group_owner");
  });

  it("enforces role-based access in authorize middleware", () => {
    const adminOnly = authorize("admin");
    assert.throws(
      () => adminOnly({ userRole: "user" }, {}, () => {}),
      (err) => err.status === 403,
    );

    let passed = false;
    adminOnly({ userRole: "admin" }, {}, () => {
      passed = true;
    });
    assert.equal(passed, true);

    const ownerOrAdmin = authorize("group_owner", "admin");
    let ownerPassed = false;
    ownerOrAdmin({ userRole: "group_owner" }, {}, () => {
      ownerPassed = true;
    });
    assert.equal(ownerPassed, true);
  });
});
