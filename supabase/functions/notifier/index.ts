// @ts-nocheck
// Coin des Voisins : la fonction « notifier ».
// Elle envoie les notifications aux appareils qui ont dit oui. Aucun mot de passe ni clé à coller ici :
// elle fabrique ses clés d'envoi la première fois et les garde dans la base, où le site ne peut pas les lire.
// Réglage dans Supabase : « Verify JWT » à OFF (elle vérifie la connexion elle-même).

const env = (k) => (globalThis.Deno ? Deno.env.get(k) : process.env[k]) || "";
const ORIGINE = env("ORIGINE_SITE") || "https://darkgptsadrift240.github.io";
const CONTACT = "https://darkgptsadrift240.github.io/coins-des-voisins/";
const SORTES = ["alerte", "message", "rdv", "rdvrep", "compte", "bogue", "essai"];
const SERVICES = /^https:\/\/(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;

// ---------- petits outils ----------
const texte = (t) => new TextEncoder().encode(t);
export const b64 = (o) => btoa(String.fromCharCode(...new Uint8Array(o))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const deb64 = (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const coller = (...l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length } return r };
async function hkdf(sel, secret, info, octets) {
  const k = await crypto.subtle.importKey("raw", secret, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sel, info }, k, octets * 8));
}

// ---------- le contenu est brouillé pour cet appareil seulement (RFC 8291, aes128gcm) ----------
export async function chiffrer(corps, p256dh, auth, essai) {
  const lui = deb64(p256dh), secret = deb64(auth);
  const paire = (essai && essai.paire) || await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const moi = new Uint8Array(await crypto.subtle.exportKey("raw", paire.publicKey));
  const luiCle = await crypto.subtle.importKey("raw", lui, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const commun = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: luiCle }, paire.privateKey, 256));
  const base = await hkdf(secret, commun, coller(texte("WebPush: info\0"), lui, moi), 32);
  const sel = (essai && essai.sel) || crypto.getRandomValues(new Uint8Array(16));
  const cle = await crypto.subtle.importKey("raw", await hkdf(sel, base, texte("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(sel, base, texte("Content-Encoding: nonce\0"), 12);
  const brouille = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cle, coller(texte(corps), new Uint8Array([2]))));
  return coller(sel, new Uint8Array([0, 0, 16, 0, moi.length]), moi, brouille);
}

// ---------- la base, avec la clé de service que Supabase donne à la fonction ----------
function cleService() {
  try { const k = JSON.parse(env("SUPABASE_SECRET_KEYS")); const v = k.default || Object.values(k)[0]; if (v) return v } catch (_) { /* ancien genre de clé */ }
  return env("SUPABASE_SERVICE_ROLE_KEY");
}
async function base(fonction, corps) {
  const k = cleService(), h = { apikey: k, "Content-Type": "application/json" };
  if (k.startsWith("eyJ")) h.Authorization = "Bearer " + k;
  const r = await fetch(env("SUPABASE_URL") + "/rest/v1/rpc/" + fonction, { method: "POST", headers: h, body: JSON.stringify(corps) });
  if (!r.ok) throw new Error(fonction + " " + r.status);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

// ---------- les clés d'envoi (VAPID) ----------
let clesPretes = null;
async function cles() {
  if (clesPretes) return clesPretes;
  let c = await base("push_cles", {});
  if (!c) {
    const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    c = await base("push_cles", { p_publique: b64(await crypto.subtle.exportKey("raw", p.publicKey)), p_privee: await crypto.subtle.exportKey("jwk", p.privateKey) });
  }
  const signer = await crypto.subtle.importKey("jwk", c.privee, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return clesPretes = { publique: c.publique, signer, jetons: c.jetons || {} };
}
// un laissez-passer par service, gardé 11 heures (Apple ne veut pas qu'on en refasse un à chaque envoi)
async function laissezPasser(origine) {
  const c = await cles(), n = Math.floor(Date.now() / 1000), garde = c.jetons[origine];
  if (garde && garde.exp - n > 3600) return garde.t;
  const exp = n + 12 * 3600;
  const tete = b64(texte(JSON.stringify({ typ: "JWT", alg: "ES256" }))) + "." + b64(texte(JSON.stringify({ aud: origine, exp, sub: CONTACT })));
  const t = tete + "." + b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, c.signer, texte(tete)));
  c.jetons[origine] = { t, exp };
  await base("push_jeton", { p_origine: origine, p_jeton: { t, exp } }).catch(() => {});
  return t;
}

// ---------- l'envoi ----------
async function envoyerUn(cible, contenu, duree) {
  try {
    if (!SERVICES.test(cible.endpoint)) return "mort";
    const corps = await chiffrer(contenu, cible.p256dh, cible.auth);
    const r = await fetch(cible.endpoint, {
      method: "POST", body: corps, redirect: "manual", signal: AbortSignal.timeout(10000),
      headers: { "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(duree), Urgency: "high",
        Authorization: "vapid t=" + await laissezPasser(new URL(cible.endpoint).origin) + ", k=" + (await cles()).publique },
    });
    if (r.ok) return "ok";
    if (r.status === 404 || r.status === 410) return "mort";
    console.log("refus du service", new URL(cible.endpoint).host, r.status, (await r.text().catch(() => "")).slice(0, 120));
    return "refus";
  } catch (e) { console.log("envoi raté", String(e && e.message).slice(0, 120)); return "refus" }
}
async function envoyerTous(m) {
  const contenu = JSON.stringify({ titre: m.titre, corps: m.corps, tag: m.tag, n: m.n }), file = m.cibles.slice(), morts = [], compte = { ok: 0, mort: 0, refus: 0 };
  // un laissez-passer par service avant de partir tout le monde en même temps
  for (const o of new Set(file.map((c) => new URL(c.endpoint).origin))) await laissezPasser(o);
  const ouvrier = async () => { for (let c; (c = file.pop());) { const r = await envoyerUn(c, contenu, m.duree); compte[r]++; if (r === "mort") morts.push(c.endpoint) } };
  await Promise.all(Array.from({ length: 10 }, ouvrier));
  if (morts.length) await base("push_morts", { p_endpoints: morts }).catch(() => {});
  return compte;
}

// ---------- les demandes du site ----------
const CODES = { pas_encore: 409, deja: 200, trop: 429, abonnement: 410, membre: 403, demande: 400 };
export async function traiter(req) {
  const h = { "Access-Control-Allow-Origin": ORIGINE, Vary: "Origin", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "86400" };
  const dire = (statut, o) => new Response(JSON.stringify(o), { status: statut, headers: { ...h, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  const venu = req.headers.get("origin");
  if (venu && venu !== ORIGINE) return dire(403, { erreur: "origine" });
  try {
    if (req.method === "GET") return dire(200, { cle: (await cles()).publique });
    if (req.method !== "POST") return dire(405, { erreur: "methode" });
    const brut = await req.text();
    if (brut.length > 4000) return dire(413, { erreur: "demande" });
    let d; try { d = JSON.parse(brut) } catch (_) { return dire(400, { erreur: "demande" }) }
    if (!d || !SORTES.includes(d.sorte) || typeof d.ref !== "string" || d.ref.length > 1000) return dire(400, { erreur: "demande" });
    let uid = null;
    if (d.sorte !== "bogue") { // tout le reste demande une vraie connexion, vérifiée par Supabase
      const jeton = req.headers.get("authorization") || "";
      const r = jeton && await fetch(env("SUPABASE_URL") + "/auth/v1/user", { headers: { Authorization: jeton, apikey: req.headers.get("apikey") || env("SUPABASE_ANON_KEY") } });
      uid = r && r.ok ? (await r.json()).id : null;
      if (!uid) return dire(401, { erreur: "connexion" });
    }
    const m = await base("push_preparer", { p_uid: uid, p_sorte: d.sorte, p_ref: d.ref });
    if (m.refus) return dire(CODES[m.refus] || 400, { erreur: m.refus });
    const travail = envoyerTous(m);
    if (globalThis.EdgeRuntime && EdgeRuntime.waitUntil) EdgeRuntime.waitUntil(travail); // finit même si la page se ferme
    const c = await travail;
    return dire(200, d.sorte === "bogue" || d.sorte === "compte" ? { ok: true } : { ok: true, envoyes: c.ok, morts: c.mort, refus: c.refus });
  } catch (e) {
    console.error("notifier", String(e && e.message).slice(0, 200));
    return dire(500, { erreur: "panne" });
  }
}
if (globalThis.Deno) Deno.serve(traiter);
