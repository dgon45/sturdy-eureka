// node test.js : checks the purchase rules without talking to Google
const assert = require("assert");
const {decide} = require("./logic");
const day = 864e5, now = Date.now();
assert.strictEqual(decide.kindOf("shotcraft_pro_lifetime"), "lifetime");
assert.strictEqual(decide.kindOf("shotcraft_pro_monthly"), "monthly");
assert.strictEqual(decide.kindOf("toString"), null);
assert.strictEqual(decide.kindOf("other"), null);
assert.deepStrictEqual(decide.entitlementPatch({kind: "lifetime", data: {purchaseState: 0}, token: "a"}), {lifetime: true});
assert.strictEqual(decide.entitlementPatch({kind: "lifetime", data: {purchaseState: 1}, token: "a"}), null);
const sub = st => ({kind: "monthly", token: "tok", data: {subscriptionState: st, lineItems: [{productId: "shotcraft_pro_monthly", expiryTime: new Date(now + 10 * day).toISOString()}]}});
const p = decide.entitlementPatch(sub("SUBSCRIPTION_STATE_ACTIVE"));
assert.strictEqual(p.subToken, "tok"); assert.ok(p.subExpiry > now);
assert.ok(decide.subActive(sub("SUBSCRIPTION_STATE_CANCELED").data));
assert.ok(!decide.subActive(sub("SUBSCRIPTION_STATE_EXPIRED").data));
assert.strictEqual(decide.entitlementPatch({kind: "monthly", token: "t", data: {}}), null);
assert.strictEqual(decide.tokenKey("x").length, 64);
console.log("functions logic: all checks passed");
