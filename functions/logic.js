// Plain rules with no Google calls, so they can be tested on their own.
const crypto = require("crypto");
const PRODUCTS = {shotcraft_pro_lifetime: "lifetime", shotcraft_pro_monthly: "monthly"};
const decide = {
  kindOf: id => (typeof id === "string" && Object.prototype.hasOwnProperty.call(PRODUCTS, id)) ? PRODUCTS[id] : null,
  tokenKey: token => crypto.createHash("sha256").update(token).digest("hex"),
  // a subscription counts while Google says it is active, in its grace period, or cancelled but not yet ended
  subActive: d => ["SUBSCRIPTION_STATE_ACTIVE", "SUBSCRIPTION_STATE_IN_GRACE_PERIOD", "SUBSCRIPTION_STATE_CANCELED"].includes(d.subscriptionState) &&
    decide.subExpiry(d) > Date.now(),
  subExpiry: d => Math.max(0, ...((d.lineItems || []).map(li => Date.parse(li.expiryTime) || 0))),
  // what to write to entitlements/{uid}; null = nothing paid
  entitlementPatch(res) {
    if (res.kind === "lifetime") {
      // purchaseState 0 = paid (1 = cancelled, 2 = pending)
      return res.data.purchaseState === 0 ? {lifetime: true} : null;
    }
    const exp = decide.subExpiry(res.data);
    if (!exp) return null;
    const item = ((res.data.lineItems || [])[0] || {}).productId || "shotcraft_pro_monthly";
    return {subExpiry: exp, subItem: item, subToken: res.token, subState: res.data.subscriptionState || ""};
  },
};
module.exports = {decide, PRODUCTS};
