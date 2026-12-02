// ShotCraft purchase server (Firebase Cloud Functions, Seoul region).
// The app sends a Google Play purchase token here; this checks it with Google Play,
// acknowledges it (Play refunds purchases that are not acknowledged within 3 days)
// and writes what the user owns to entitlements/{uid}, which only this server can write.
const {onCall, HttpsError} = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const {google} = require("googleapis");
const {decide} = require("./logic");

admin.initializeApp();
const db = admin.firestore();
const PACKAGE = "io.github.dgon45.shotcraft";
const OPTS = {region: "asia-northeast3", maxInstances: 5};

let playApi = null;
async function play() {
  if (!playApi) {
    const auth = new google.auth.GoogleAuth({scopes: ["https://www.googleapis.com/auth/androidpublisher"]});
    playApi = google.androidpublisher({version: "v3", auth: await auth.getClient()});
  }
  return playApi;
}

// ask Google Play about one purchase and acknowledge it if needed
async function checkWithPlay(itemId, token) {
  const api = await play();
  if (decide.kindOf(itemId) === "lifetime") {
    const {data} = await api.purchases.products.get({packageName: PACKAGE, productId: itemId, token});
    if (data.purchaseState === 0 && data.acknowledgementState === 0) {
      await api.purchases.products.acknowledge({packageName: PACKAGE, productId: itemId, token, requestBody: {}});
    }
    return {kind: "lifetime", data, token};
  }
  const {data} = await api.purchases.subscriptionsv2.get({packageName: PACKAGE, token});
  if (data.acknowledgementState === "ACKNOWLEDGEMENT_STATE_PENDING" && decide.subActive(data)) {
    await api.purchases.subscriptions.acknowledge({packageName: PACKAGE, subscriptionId: itemId, token, requestBody: {}});
  }
  return {kind: "monthly", data, token};
}

async function apply(uid, itemId, token) {
  const tokenRef = db.collection("purchases").doc(decide.tokenKey(token));
  const owner = await tokenRef.get();
  // one purchase can only ever unlock one Google account
  if (owner.exists && owner.data().uid !== uid) throw new HttpsError("permission-denied", "used-by-another-account");
  const res = await checkWithPlay(itemId, token);
  const patch = decide.entitlementPatch(res);
  if (!patch) throw new HttpsError("failed-precondition", "not-paid");
  await tokenRef.set({uid, itemId, token, t: Date.now()}, {merge: true});
  const entRef = db.collection("entitlements").doc(uid);
  await entRef.set({...patch, t: Date.now()}, {merge: true});
  return (await entRef.get()).data();
}

// called right after a purchase, and when the app restores purchases on the phone
exports.verifyPurchase = onCall(OPTS, async req => {
  if (!req.auth) throw new HttpsError("unauthenticated", "sign-in");
  const {itemId, purchaseToken} = req.data || {};
  if (!decide.kindOf(itemId) || typeof purchaseToken !== "string" || purchaseToken.length > 4096) {
    throw new HttpsError("invalid-argument", "bad-item");
  }
  try {
    return await apply(req.auth.uid, itemId, purchaseToken);
  } catch (e) {
    if (e instanceof HttpsError) throw e;
    console.error("verifyPurchase", e && e.message);
    throw new HttpsError("unavailable", "play-check-failed");
  }
});

// on the PC (no Play Store there) the app asks here when a monthly plan looks expired:
// the stored subscription is checked again so renewals show up everywhere
exports.refreshPro = onCall(OPTS, async req => {
  if (!req.auth) throw new HttpsError("unauthenticated", "sign-in");
  const uid = req.auth.uid;
  const entRef = db.collection("entitlements").doc(uid);
  const ent = (await entRef.get()).data() || {};
  if (!ent.subToken || !ent.subItem) return ent;
  try {
    return await apply(uid, ent.subItem, ent.subToken);
  } catch (e) {
    console.error("refreshPro", e && e.message);
    return ent;
  }
});
