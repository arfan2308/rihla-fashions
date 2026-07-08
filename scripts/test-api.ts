/**
 * End-to-end API test for registration and login flows.
 * Run with: npx tsx scripts/test-api.ts
 */

const BASE = "http://localhost:3001";

async function post(path: string, body: unknown, cookie?: string) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (cookie) headers["Cookie"] = cookie;
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json: unknown;
  try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, headers: res.headers, json };
}

async function get(path: string, cookie?: string) {
  const headers: Record<string, string> = {};
  if (cookie) headers["Cookie"] = cookie;
  const res = await fetch(`${BASE}${path}`, { headers });
  const text = await res.text();
  let json: unknown;
  try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, headers: res.headers, json };
}

function log(label: string, result: { status: number; json: unknown }) {
  const ok = result.status >= 200 && result.status < 300;
  console.log(`\n${ok ? "✅" : "❌"} ${label} → HTTP ${result.status}`);
  console.log("   ", JSON.stringify(result.json, null, 2).slice(0, 400));
}

async function main() {
  console.log("=== ETHNIQO End-to-End API Tests ===\n");

  // ── 1. Register new user ──────────────────────────────────────────────────
  const regEmail = `test_${Date.now()}@example.com`;
  const regResult = await post("/api/auth/register", {
    name: "Test Customer",
    email: regEmail,
    phone: "9888888888",
    password: "Test@123",
    confirmPassword: "Test@123",
  });
  log("POST /api/auth/register (new user)", regResult);

  // ── 2. Login with new user ────────────────────────────────────────────────
  const loginResult = await post("/api/auth/login", {
    email: regEmail,
    password: "Test@123",
  });
  log("POST /api/auth/login", loginResult);

  // Extract access token from response body and cookie
  const loginData = loginResult.json as { success?: boolean; data?: { accessToken?: string } };
  const accessToken = loginData?.data?.accessToken;
  const setCookie = loginResult.headers.get("set-cookie") ?? "";
  const refreshTokenCookie = setCookie.split(";").find(p => p.includes("refreshToken")) ?? "";
  console.log(`   Access token present: ${!!accessToken}`);
  console.log(`   Refresh cookie present: ${!!refreshTokenCookie}`);

  // ── 3. Login with pre-created test customer ────────────────────────────────
  const testLoginResult = await post("/api/auth/login", {
    email: "testcustomer@example.com",
    password: "Test@123",
  });
  log("POST /api/auth/login (testcustomer@example.com)", testLoginResult);

  const testData = testLoginResult.json as { success?: boolean; data?: { accessToken?: string } };
  const testAccessToken = testData?.data?.accessToken;
  const testSetCookie = testLoginResult.headers.get("set-cookie") ?? "";
  console.log(`   Access token present: ${!!testAccessToken}`);

  // ── 4. GET /api/auth/me (authenticated) ───────────────────────────────────
  const meResult = await get("/api/auth/me", `accessToken=${testAccessToken ?? ""}`);
  log("GET /api/auth/me", meResult);

  // ── 5. GET /api/cart ──────────────────────────────────────────────────────
  const cartResult = await get("/api/cart", `accessToken=${testAccessToken ?? ""}`);
  log("GET /api/cart", cartResult);

  // ── 6. GET /api/addresses ─────────────────────────────────────────────────
  const addrResult = await get("/api/addresses", `accessToken=${testAccessToken ?? ""}`);
  log("GET /api/addresses", addrResult);

  // ── 7. POST /api/addresses ────────────────────────────────────────────────
  const newAddrResult = await post("/api/addresses", {
    name: "Test Customer",
    phone: "9999999999",
    line1: "123 Test Lane",
    city: "Surat",
    state: "Gujarat",
    pincode: "395001",
    country: "India",
    isDefault: true,
  }, `accessToken=${testAccessToken ?? ""}`);
  log("POST /api/addresses", newAddrResult);

  console.log("\n=== Test Summary ===");
  const results = [regResult, loginResult, testLoginResult, meResult, cartResult, addrResult, newAddrResult];
  const passed = results.filter(r => r.status >= 200 && r.status < 300).length;
  console.log(`${passed}/${results.length} tests passed`);
}

main().catch(console.error);
