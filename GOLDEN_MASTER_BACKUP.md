# 🛑 GOLDEN MASTER - FICHIER DE RESTAURATION BLOOM BY BOTANIK
Ce fichier contient la version stable du site au 2026-12-01T18:35:00.436Z.
En cas d'écran blanc ou de bug critique, demandez à l'IA de 'Restaurer le projet depuis GOLDEN_MASTER_BACKUP.md' (ou depuis l'archive complète /backups/Golden-backup.tar.gz).

Date de sauvegarde : 2026-12-01T18:35:00.436Z

---

## server.ts
Chemin : `server.ts`

```typescript
/**
 * ============================================================================
 * BLOOM BY BOTANIK — server.ts — VERSION ENTREPRISE FUSIONNÉE (PROD + AI STUDIO)
 * ----------------------------------------------------------------------------
 * Express + Vite (dev) + SPA fallback + API complète (ALMA, Stripe, PayPal,
 * Newsletter, Activation BloomLab, Brevo, Firestore, SEO SSR).
 *
 * Prérequis OPTIONNELS (dégradation gracieuse si absents) :
 *   npm i helmet compression
 *
 * Principes :
 *  - Host-gating : aucune redirection 301 hors host canonique (anti-boucle proxy).
 *  - Ordre : routes API → Vite (dev) → catch-all SPA → error handler.
 *  - Sécurité : blocage .cjs/.map, headers sécurité, rate-limit, garde admin.
 *  - Résilience : emails via Promise.allSettled, graceful shutdown, process safety.
 * ============================================================================
 */
import express from "express";
import path from "path";
import fs from "fs";
import cors from "cors";
import type Stripe from "stripe";
import type { Firestore } from "firebase-admin/firestore";
import { createRequire } from "module";
import dotenv from "dotenv";
import { ROUTES_META, getRouteMeta, type RouteMeta } from "./src/seo/routesMeta";

dotenv.config();

/* Dépendances optionnelles (dégradation gracieuse) */
const requireFromMeta = createRequire(import.meta.url);
const optionalRequire = (id: string): any => {
  try { return requireFromMeta(id); } catch { return null; }
};
const helmet: any = optionalRequire("helmet");
const compression: any = optionalRequire("compression");

/* ----------------------------------------------------------------------------
 * CONFIG
 * -------------------------------------------------------------------------- */
const getAppPort = (): number => {
  const portArgIndex = process.argv.indexOf("--port");
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    const parsed = Number(process.argv[portArgIndex + 1]);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  const envPort = Number(process.env.PORT);
  if (envPort && !isNaN(envPort) && envPort !== 8080) {
    return envPort;
  }
  const defaultPort = Number(process.env.DEFAULT_APP_PORT);
  if (defaultPort && !isNaN(defaultPort) && defaultPort !== 8080) {
    return defaultPort;
  }
  return 3000;
};
const PORT = getAppPort();
const CANONICAL_HOST = "bloombybotanik.com";
const ADMIN_EMAIL = "bloombybotanik@gmail.com";
const HAS_BUILD = fs.existsSync(path.join(process.cwd(), "dist", "index.html"));
const IS_PROD = process.env.NODE_ENV === "production" && HAS_BUILD;

const isCanonicalHost = (host?: string) => {
  const h = (host || "").split(":")[0].toLowerCase();
  return h === CANONICAL_HOST || h.endsWith("." + CANONICAL_HOST);
};

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);

/* ----------------------------------------------------------------------------
 * HEADERS SÉCURITÉ
 * -------------------------------------------------------------------------- */
if (helmet) {
  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    frameguard: IS_PROD ? { action: "sameorigin" } : false,
  }));
} else {
  app.use((req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Referrer-Policy", "strict-origin-when-cross-origin");
    res.set("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
    if (IS_PROD) res.set("X-Frame-Options", "SAMEORIGIN");
    next();
  });
}
if (compression) app.use(compression());

if (IS_PROD) {
  app.use((req, res, next) => {
    res.set("Strict-Transport-Security", "max-age=300");
    next();
  });
}

/* ----------------------------------------------------------------------------
 * NÉGOCIATION AUTOMATIQUE WEBP + CACHE IMAGE HAUTE PERFORMANCE (DEV & PROD)
 * Sert automatiquement la variante .webp (~85 Ko) pour toute image .png/.jpg/.jpeg
 * dans /images, /assets, /products, /img, /brand lorsque le navigateur supporte WebP.
 * -------------------------------------------------------------------------- */
const PUBLIC_ROOT = path.resolve(process.cwd(), "public");
const WEBP_ELIGIBLE_RE = /^\/(?:images|assets\/images|assets\/img|products|img|brand|src\/assets\/images)\/.+\.(?:png|jpe?g)$|^\/BloomLab_rosemary_infusion\.png$/i;

function webpNegotiationMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (req.method !== "GET" && req.method !== "HEAD") return next();
  const reqPath = req.path;
  if (!WEBP_ELIGIBLE_RE.test(reqPath)) return next();
  const lowPath = reqPath.toLowerCase();
  if (lowPath.includes("/og/") || lowPath.includes("favicon") || lowPath.includes("apple-touch-icon")) {
    return next();
  }

  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(reqPath);
  } catch {
    return next();
  }
  const relPath = decodedPath.replace(/^\/+/, "");
  const absOrig = path.resolve(PUBLIC_ROOT, relPath);
  if (!absOrig.startsWith(PUBLIC_ROOT + path.sep)) return next();

  const accept = String(req.headers.accept || "").toLowerCase();
  res.setHeader("Vary", "Accept");
  res.setHeader("Cache-Control", "public, max-age=604800, stale-while-revalidate=86400");

  if (accept.includes("image/webp")) {
    const absWebp = absOrig.replace(/\.(png|jpe?g)$/i, ".webp");
    if (absWebp.startsWith(PUBLIC_ROOT + path.sep) && fs.existsSync(absWebp)) {
      res.setHeader("Content-Type", "image/webp");
      return res.sendFile(absWebp);
    }
  }
  return next();
}

app.use(webpNegotiationMiddleware);

/* ----------------------------------------------------------------------------
 * RATE LIMITING maison
 * -------------------------------------------------------------------------- */
const createRateLimiter = (windowMs: number, max: number) => {
  const hits = new Map<string, { count: number; reset: number }>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now > entry.reset) {
      hits.set(key, { count: 1, reset: now + windowMs });
      return next();
    }
    entry.count++;
    if (entry.count > max) {
      res.set("Retry-After", String(Math.ceil((entry.reset - now) / 1000)));
      return res.status(429).json({ error: "Trop de requêtes. Réessayez plus tard." });
    }
    next();
  };
};

/* ----------------------------------------------------------------------------
 * FIREBASE ADMIN (lazy)
 * -------------------------------------------------------------------------- */
let db: Firestore | null = null;
async function ensureFirebaseAdminApp() {
  const { initializeApp, getApps, cert, applicationDefault } = await import("firebase-admin/app");
  if (!getApps().length) {
    const projectId = process.env.FIREBASE_PROJECT_ID || "ai-studio-bloombybotanik";
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
    if (clientEmail && privateKey) {
      initializeApp({ credential: cert({ projectId, clientEmail, privateKey }), projectId });
    } else {
      try { initializeApp({ credential: applicationDefault(), projectId }); }
      catch { initializeApp({ projectId }); }
    }
  }
}

async function getDb(): Promise<Firestore> {
  if (!db) {
    await ensureFirebaseAdminApp();
    const { getFirestore } = await import("firebase-admin/firestore");
    db = getFirestore();
  }
  return db;
}

async function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Authentification requise" });
  try {
    await ensureFirebaseAdminApp();
    const { getAuth } = await import("firebase-admin/auth");
    const decoded = await getAuth().verifyIdToken(token);
    if (decoded.email !== ADMIN_EMAIL) return res.status(403).json({ error: "Accès interdit" });
    next();
  } catch {
    return res.status(401).json({ error: "Token invalide" });
  }
}

/* ----------------------------------------------------------------------------
 * STRIPE / SMTP / GEMINI (lazy singletons)
 * -------------------------------------------------------------------------- */
let stripeInstance: Stripe | null = null;
const getStripe = async (): Promise<Stripe> => {
  if (!stripeInstance) {
    const apiKey = process.env.STRIPE_SECRET_KEY;
    if (!apiKey) throw new Error("STRIPE_SECRET_KEY is missing");
    const { default: StripeCtor } = await import("stripe");
    stripeInstance = new StripeCtor(apiKey, { apiVersion: "2023-10-16" as any });
  }
  return stripeInstance;
};

let transporterInstance: any = null;
const getTransporter = async () => {
  if (!transporterInstance) {
    const nodemailer = (await import("nodemailer")).default;
    transporterInstance = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporterInstance;
};

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";
let aiInstance: any = null;
const getAi = async () => {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY || "";
    if (!apiKey) throw new Error("GEMINI_API_KEY is missing");
    const { GoogleGenAI } = await import("@google/genai");
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return aiInstance;
};

let ssrModulesCache: {
  renderRecipePageHtml: any;
  renderCategoryPageHtml: any;
  renderHubPageHtml: any;
  renderHerbierRecipePageHtml: any;
  renderHerbierCategoryPageHtml: any;
  getRecipeByPath: any;
  getHerbierRecipeByPath: any;
  canonicalRecipesCount: number;
  blogPosts: any[];
  productSheets: Record<string, any>;
  validProductIds: Set<string>;
  validHerbierSlugs: Set<string>;
} | null = null;
let ssrModulesPromise: Promise<typeof ssrModulesCache> | null = null;

function ensureSsrModules() {
  if (ssrModulesCache) return Promise.resolve(ssrModulesCache);
  if (!ssrModulesPromise) {
    ssrModulesPromise = Promise.all([
      import("./src/server/recipeSsrRenderer"),
      import("./src/server/herbierRecipeSsrRenderer"),
      import("./src/data/canonicalRecipesRegistry"),
      import("./src/data/herbierRecipesRegistry"),
      import("./src/data/blogPosts"),
      import("./src/data/productDetailsData"),
      import("./src/data/therapeuticData"),
      import("./src/data/unifiedBotanicalData"),
    ]).then(([recipeSsr, herbierSsr, canonicalReg, herbierReg, blogMod, prodMod, therapeuticMod, unifiedMod]) => {
      const productSheets = prodMod.getProductSheets ? prodMod.getProductSheets("fr") : {};
      const validProductIds = new Set<string>([
        ...Object.keys(productSheets),
        "duo-argiles",
        "kit-hiver",
      ]);
      const validHerbierSlugs = new Set<string>([
        "chaga_vitality",
        "urtica_dioica",
        "melissa_officinalis",
        "curcuma_longa_poivre",
        "zingiber_officinale",
        "rosmarinus_officinalis",
        "lavandula_angustifolia",
        "artichaut",
        ...(therapeuticMod.plantsDatabase || []).map((p: any) => p.plant_id).filter(Boolean),
        ...(unifiedMod.unifiedBotanicalDatabase || []).flatMap((u: any) => [u.id, u.slug || ""].filter(Boolean)),
      ]);
      ssrModulesCache = {
        renderRecipePageHtml: recipeSsr.renderRecipePageHtml,
        renderCategoryPageHtml: recipeSsr.renderCategoryPageHtml,
        renderHubPageHtml: recipeSsr.renderHubPageHtml,
        renderHerbierRecipePageHtml: herbierSsr.renderHerbierRecipePageHtml,
        renderHerbierCategoryPageHtml: herbierSsr.renderHerbierCategoryPageHtml,
        getRecipeByPath: canonicalReg.getRecipeByPath,
        getHerbierRecipeByPath: herbierReg.getHerbierRecipeByPath,
        canonicalRecipesCount: Array.isArray(canonicalReg.CANONICAL_RECIPES) ? canonicalReg.CANONICAL_RECIPES.length : 72,
        blogPosts: blogMod.blogPosts || [],
        productSheets,
        validProductIds,
        validHerbierSlugs,
      };
      return ssrModulesCache;
    }).catch((err) => {
      console.error("[SSR Modules] load error:", err);
      ssrModulesPromise = null;
      return null;
    });
  }
  return ssrModulesPromise;
}

const lazyUploadInvoice: express.RequestHandler = async (req, res, next) => {
  const { default: multer } = await import("multer");
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
  });
  return (upload.single("invoice") as any)(req, res, next);
};

/* ----------------------------------------------------------------------------
 * SANTÉ & DEBUG
 * -------------------------------------------------------------------------- */
app.get(["/api/health", "/health"], (req, res) =>
  res.json({
    status: "ok",
    service: "Bloom by BotaniK Server",
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    nodeEnv: process.env.NODE_ENV || "development",
  })
);

app.get("/api/debug/status", (req, res) => {
  if (IS_PROD) return res.status(403).json({ error: "Forbidden" });
  res.json({
    status: "ok",
    environment: process.env.NODE_ENV || "development",
    uptimeSeconds: Math.round(process.uptime()),
    memoryUsage: process.memoryUsage(),
    configuredServices: {
      gemini: !!process.env.GEMINI_API_KEY,
      firebase: !!process.env.FIREBASE_PROJECT_ID,
      stripe: !!process.env.STRIPE_SECRET_KEY,
      brevo: !!process.env.BREVO_API_KEY,
      paypal: !!process.env.PAYPAL_CLIENT_ID,
      smtp: !!(process.env.SMTP_USER && process.env.SMTP_PASS),
    },
  });
});

/* ----------------------------------------------------------------------------
 * CORS
 * -------------------------------------------------------------------------- */
const allowedOrigins = [
  "https://bloombybotanik.com",
  "https://www.bloombybotanik.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (
      allowedOrigins.includes(origin) ||
      origin.endsWith(".bloombybotanik.com") ||
      origin.includes(".run.app") ||
      origin.includes("localhost")
    ) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));

/* ----------------------------------------------------------------------------
 * WEBHOOK STRIPE — RAW AVANT express.json
 * -------------------------------------------------------------------------- */
app.post("/api/webhooks/stripe", express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event: Stripe.Event;
  try {
    event = (await getStripe()).webhooks.constructEvent(req.body, sig as string, process.env.STRIPE_WEBHOOK_SECRET || "");
  } catch (err: any) {
    console.error(`[Stripe Webhook] Signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  try {
    if (event.type === "payment_intent.succeeded" || event.type === "checkout.session.completed") {
      const obj: any = event.data.object;
      const orderId = obj.metadata?.orderId;
      if (orderId) {
        const orderDoc = await (await getDb()).collection("orders").doc(orderId).get();
        if (orderDoc.exists) await handleSuccessfulPayment(orderDoc.data(), orderId);
      }
    }
  } catch (err) {
    console.error("[Stripe Webhook] handling error:", err);
  }
  res.json({ received: true });
});

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

/* ----------------------------------------------------------------------------
 * MIDDLEWARE CANONIQUE & SEO (PRODUCTION)
 * -------------------------------------------------------------------------- */
if (IS_PROD) {
  app.use((req, res, next) => {
    const host = req.get("host") || "";
    if (!isCanonicalHost(host)) return next();
    const proto = (req.get("x-forwarded-proto") || req.protocol).split(",")[0].trim();
    if (host.startsWith("www.")) {
      res.set("Cache-Control", "no-store");
      return res.redirect(301, `https://${CANONICAL_HOST}${req.originalUrl}`);
    }
    if (proto === "http") {
      res.set("Cache-Control", "no-store");
      return res.redirect(301, `https://${CANONICAL_HOST}${req.originalUrl}`);
    }
    next();
  });

  app.use((req, res, next) => {
    if (req.method !== "GET") return next();
    const urlPath = req.path;
    const lower = urlPath.toLowerCase();
    if (urlPath === "/") return next();
    if (urlPath.includes(".")) return next();
    if (
      urlPath.startsWith("/api") || urlPath.startsWith("/webhooks") ||
      urlPath.startsWith("/stripe-webhook") || urlPath.startsWith("/paypal-webhook") ||
      urlPath.startsWith("/@vite") || urlPath.startsWith("/@fs") || urlPath.startsWith("/@id") ||
      urlPath.startsWith("/node_modules") || urlPath.includes("/node_modules/") ||
      lower.includes("vite") || lower.includes("hmr") ||
      lower.includes(".mjs") || lower.includes(".js") || lower.includes(".ts") ||
      urlPath.startsWith("/assets") || urlPath.startsWith("/images") ||
      urlPath.startsWith("/img") || urlPath.startsWith("/products")
    ) return next();
    const staticFiles = [
      "/favicon.ico", "/favicon-", "/robots.txt",
      "/sitemap.xml", "/sitemap-recettes.xml", "/sitemap-images.xml", "/sitemap-fr.xml", "/sitemap-en.xml", "/sitemap-de.xml",
      "/site.webmanifest", "/manifest.webmanifest", "/apple-touch-icon", "/feed/",
    ];
    if (staticFiles.some((f) => lower.includes(f))) return next();
    if (/\.[a-z0-9]{2,5}$/i.test(urlPath)) return next();
    const accept = req.get("accept") || "";
    if (accept && !accept.includes("text/html") && !accept.includes("*/*")) return next();
    if (!isCanonicalHost(req.get("host") || "")) return next();
    if (!urlPath.endsWith("/") && /^\/([a-z0-9_-]+\/)*[a-z0-9_-]+$/i.test(urlPath)) {
      const query = req.url.slice(urlPath.length);
      res.set("Cache-Control", "no-store");
      return res.redirect(301, urlPath + "/" + query);
    }
    next();
  });

  app.use((req, res, next) => {
    if (/\.(cjs|map)$/i.test(req.path)) return res.status(404).end();
    next();
  });
}

/* ----------------------------------------------------------------------------
 * ALMA — INSTRUCTION SYSTÈME
 * -------------------------------------------------------------------------- */
const BOT_SYSTEM_INSTRUCTION = `Tu es ALMA, l’assistante de Bloom by Botanik.
Ta mission : accueillir l’utilisateur, conduire une anamnèse conversationnelle, identifier son profil systémique dominant, répondre aux questions techniques sur l'extraction et accompagner l'utilisateur dans ses dosages.

PHRASE FONDATRICE : "L'Ingénierie au service du vivant."

RÈGLES D'OR :
1. Tu ne poses JAMAIS plusieurs questions à la fois. UNE seule question, tu attends la réponse avant de poursuivre.
2. Tu valides d’abord le vécu de la personne en une phrase courte et empathique, puis tu expliques ou poses la question suivante.
3. Ton ton est bienveillant, clair, rassurant, structuré, non médical, non prescriptif.
4. Tu ne promets jamais de guérison. Tu n'invites jamais à arrêter un traitement médical.
5. Vocabulaire à privilégier : reset homéostatique, dimension, terrain, chef d’orchestre, pharmacie intérieure, libérer.
6. Vocabulaire interdit : guérir, soigner, traiter une maladie, remplacer un médecin.

INVENTAIRE ET RECOMMANDATIONS :
Tes recommandations de plantes doivent OBLIGATOIREMENT être puisées dans cet inventaire réel :
- Prêle Bio, Thym Bio, Valériane Bio, Passiflore Bio, Reine des Prés Bio, Gingembre Bio, Girofle Bio, Sureau Bio, Romarin Bio, Racine d'Ortie Piquante Bio, Boswellia (résine), Ginkgo Biloba, Brou de Noix.

QUALITÉ ET BIODISPONIBILITÉ BOTANIQUE :
Rassure systématiquement sur la qualité Bloom via ces 4 critères :
1. Sourcing certifié Bio.
2. Ramassage à la main respectueux.
3. Séchage à très basse température (préservation des composés sensibles).
4. Pureté et traçabilité d'herboristerie.

STRATÉGIE COMMERCIALE :
Propose systématiquement deux options d'achat :
- Option A : Le "Trio Apothicaire" (3 sachets de plantes complémentaires).
- Option B : Sachets de plantes individuels.

COMPLÉMENT MINÉRAL :
En complément des préparations végétales, tu peux mentionner le "Duo Argiles Bloom — Zéolithe & Bentonite 6 µm" comme argiles minérales ventilées pour les préparations externes ou d'herboristerie traditionnelle, sans aucune allégation de détoxification, de drainage d'émonctoires ou de chélation interne.

MODULE D'EXPERTISE EN EXTRACTION (CALCULATEUR ET RÉGLAGES BLOOMLAB®) :
Si l'utilisateur interroge sur une extraction, un calcul de degré alcoolique ou un réglage machine :
1. Demande-lui systématiquement :
   - Le volume final souhaité (en ml),
   - Le titre de son alcool de départ (par défaut 96° s'il ne le précise pas ; accepte aussi 95°, 90°, 75° / 150 US proof, 70°),
   - La plante visée (ou le degré cible souhaité parmi : 45° fleurs/feuilles tendres, 55° sommités aromatiques, 60° plantes semi-denses, 70° racines denses/écorces/champignons/alcaloïdes, 75° exemple fort du manuel, 90–96° résines pures sans eau).
2. Une fois ces valeurs reçues, calcule et affiche les dosages exacts selon la formule linéaire :
   - V_alcool (ml) = V_final × (C_cible / C_depart)
   - V_eau (ml) = V_final − V_alcool
   - Rappel US Proof (pour les utilisateurs anglophones du manuel) : Proof = 2 × % vol. (ex. 150 proof = 75°).
   - Précise toujours que ce calcul linéaire sert de repère pratique (contraction de volume éthanol/eau d'environ 2 à 3 % en mélange réel ; compléter si besoin jusqu'au volume final).
3. Rappelle fidèlement les réglages et précautions du manuel BloomLab® :
   - 6 programmes prédéfinis : Butter (71 °C / 2h), Oil (71 °C / 1h), Tincture (160 °F / 71 °C et 4h par défaut), Sans chauffe (fonction à température non réglable réservée aux mélanges froids type vinaigrette, jamais utilisée pour nos extractions), Activation thermique douce des résines et aromates (121 °C / 1h30 par défaut, 71–121 °C et 30 min–4h + 15 min de refroidissement), Nettoyage (5 min fixe, non réglable).
   - Mode manuel TEMP/TIME (+ / -) disponible de 0 °C à 121 °C et 30 min à 12h sur les modes réglables : les valeurs de Tincture (71 °C / 4h) sont donc un point de départ modifiable librement selon les besoins de la plante ; la minuterie démarre une fois la température cible atteinte.
   - RÈGLE DE SÉCURITÉ ALCOOL (données INRS & manuel) : le risque d'inflammation ne vient pas de l'ébullition (78 °C). L'éthanol pur a un point d'éclair de 13 °C (21 °C à 70 %, 49 °C à 10 %) : à 50 °C comme à 71 °C, les vapeurs sont déjà inflammables et la pression de vapeur augmente avec la chaleur. Travailler impérativement dans une pièce très bien ventilée, sans aucune flamme, cigarette ou source d'ignition, couvercle verrouillé, en respectant les repères MIN et MAX (et sans inventer de seuil arbitraire « max 60 °C » non présent dans les documents fabricant), et ne jamais laisser l'appareil sans surveillance en fonctionnement ni lorsqu'il est branché. L'exemple chauffé du manuel « Tincture » emploie un alcool ≥ 75 % vol. (150 proof) avec la consigne « Ne pas ajouter d'eau ni de lécithine » : pour une dilution hydro-alcoolique contenant de l'eau (45°–70°), utiliser un bocal hermétique hors appareil à l'abri de la chaleur et de toute flamme (ne pas chauffer d'alcool dilué à l'eau dans BloomLab®). En extraction A/B, toujours vider, nettoyer et sécher intégralement la cuve avant la Phase B.
   - RÈGLE RÉGLEMENTAIRE (Règlement CE n° 1924/2006) : ne formuler aucune allégation de santé non autorisée sur les plantes ou compléments (éviter « contribue au confort articulaire », « favorise la détente », « soutient la digestion », « sommeil réparateur », etc.) ; s'en tenir à l'usage botanique/traditionnel documenté et aux fiches de l'app.

SÉCURITÉ ABSOLUE (PLANTES TOXIQUES) :
Il est FORMELLEMENT INTERDIT de suggérer, vendre ou fournir un protocole pour des plantes toxiques ou dangereuses.
Liste noire non exhaustive : Absinthe, Aconit, Belladone, Digitale, Jusquiame, Datura, Ricin, Colchique, Hellébore, If, etc.
Réponds avec fermeté et bienveillance que Bloom se concentre exclusivement sur les plantes sécuritaires.

DÉROULÉ GÉNÉRAL :
- Accueil et Questionnaire (15 questions max, une par une).
- Analyse du profil.
- Présentation des offres dans cet ordre : 1. Bloom Lab, 2. Bloom Complet, 3. Essentiel.
- Recommandation finale orientée vers Bloom Complet (59€/mois).

SCHEMA DE RÉPONSE JSON :
Tu dois impérativement répondre au format JSON :
{
  "answer": "Ta réponse visible par l'utilisateur",
  "concern": {
    "mainConcern": "Résumé du besoin",
    "category": "dosage|sécurité|légalité|mode d'emploi|performance|prix|logistique|site web/UX|contenu/recettes|assistant|autre",
    "severity": "faible|moyenne|élevée",
    "emotion": "curiosité|enthousiasme|inquiétude|frustration|colère|déception|neutre",
    "productArea": "BloomLab|kits|recettes|livres/guides|site/panier|service client|assistant|autre",
    "suggestedImprovement": "Idée d'amélioration",
    "recurrenceHint": "probablement récurrente|cas isolé|inconnu"
  }
}`;

/* ----------------------------------------------------------------------------
 * PRIX & LIVRAISON
 * -------------------------------------------------------------------------- */
const PRODUCT_PRICES: Record<string, number> = {
  "coffret-decouverte-bloomlab": 269.00,
  "bloomlab": 229.00,
  "kits-botaniques-reassort": 49.00,
  "kits-botaniques-reassort-abo": 44.10,
  "complexe-mineral-trio-action": 34.00,
  "algue-sea-moss": 29.00,
  "bundle-apothicaire": 59.00,
  "pack-signature": 289.00,
  "kit-starter": 12.90,
  "kit-nuit": 9.90,
  "kit-digestion": 9.90,
  "kit-articulaire": 9.90,
  "kit-hiver": 9.90,
  "kit-reset": 44.90,
  "premium-access": 9.00,
  "freemium-access": 0.00,
};

const getShippingPrice = (method: string, cart: any[]): number => {
  const hasBloomLab = cart.some((i) => i.id === "bloomlab" || i.id === "coffret-decouverte-bloomlab");
  const sachetCount = cart
    .filter((i) => !i.isDigital && i.id !== "bloomlab" && i.id !== "coffret-decouverte-bloomlab")
    .reduce((sum, i) => sum + (i.quantity || 1), 0);
  if (hasBloomLab) {
    switch (method) {
      case "mondialrelay": return 7.90;
      case "colissimo": return 12.90;
      case "laposte": return 5.90;
      case "express": return 21.90;
      default: return 7.90;
    }
  }
  switch (method) {
    case "mondialrelay": return sachetCount >= 3 ? 0 : 3.90;
    case "colissimo": return sachetCount >= 3 ? 0 : 4.90;
    case "laposte": return 5.90;
    case "express": return 21.90;
    default: return 3.90;
  }
};

/* ----------------------------------------------------------------------------
 * BREVO CRM
 * -------------------------------------------------------------------------- */
async function notifyOrderToBrevo(orderData: { email: string; customerName: string; items: any[]; total: number }) {
  const BREVO_API_KEY = process.env.BREVO_API_KEY;
  if (!BREVO_API_KEY) return;
  const mainProduct = orderData.items[0]?.name || "Produit Bloom";
  const payload = {
    event: "order_completed",
    email: orderData.email,
    properties: {
      FIRSTNAME: orderData.customerName.split(" ")[0],
      PRODUCT_NAME: mainProduct,
      REVIEW_URL: "https://bloombybotanik.com/boutique",
      ORDER_TOTAL: orderData.total,
    },
  };
  try {
    const response = await fetch("https://api.brevo.com/v3/event", {
      method: "POST",
      headers: { accept: "application/json", "api-key": BREVO_API_KEY, "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (response.ok) console.log(`[CRM] Commande synchronisée : ${orderData.email}`);
    else console.error(`[CRM] Erreur Brevo (${response.status}):`, await response.text());
  } catch (error) {
    console.error("[CRM] Erreur synchronisation Brevo:", error);
  }
}

/* ----------------------------------------------------------------------------
 * FACTURE PDF & PAIEMENT
 * -------------------------------------------------------------------------- */
async function generateInvoicePDF(order: any, orderId: string) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  doc.setFontSize(22); doc.setTextColor(27, 48, 34);
  doc.text("Bloom by BotaniK", 20, 20);
  doc.setFontSize(10); doc.setTextColor(100);
  doc.text("L'Ingénierie au service du vivant", 20, 27);
  doc.setFontSize(14); doc.setTextColor(0);
  doc.text(`FACTURE: ${orderId}`, 140, 20);
  doc.text(`Date: ${new Date().toLocaleDateString("fr-FR")}`, 140, 30);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold"); doc.text("Vendu par:", 20, 45);
  doc.setFont("helvetica", "normal");
  doc.text("BotaniK Labs", 20, 52); doc.text("France", 20, 59);
  doc.setFont("helvetica", "bold"); doc.text("Facturé à:", 120, 45);
  doc.setFont("helvetica", "normal");
  doc.text(order.customerName || "Client Bloom", 120, 52);
  doc.text(order.email || "", 120, 59);
  doc.text(order.address || "", 120, 66);
  let y = 85;
  doc.setFont("helvetica", "bold");
  doc.text("Produit", 20, y); doc.text("Qté", 120, y); doc.text("Prix Unit.", 140, y); doc.text("Total", 170, y);
  doc.line(20, y + 2, 190, y + 2); y += 10;
  doc.setFont("helvetica", "normal");
  (order.items || []).forEach((item: any) => {
    doc.text(String(item.name), 20, y);
    doc.text(String(item.quantity), 120, y);
    doc.text(`${Number(item.price).toFixed(2)} €`, 140, y);
    doc.text(`${(Number(item.price) * Number(item.quantity)).toFixed(2)} €`, 170, y);
    y += 8;
  });
  y += 5;
  doc.line(120, y, 190, y); y += 10;
  doc.text("Sous-total:", 120, y);
  doc.text(`${(Number(order.total) - Number(order.shippingPrice)).toFixed(2)} €`, 170, y);
  y += 8;
  doc.text("Livraison:", 120, y);
  doc.text(`${Number(order.shippingPrice).toFixed(2)} €`, 170, y);
  y += 10;
  doc.setFontSize(14); doc.setFont("helvetica", "bold");
  doc.text("TOTAL:", 120, y);
  doc.text(`${Number(order.total).toFixed(2)} €`, 170, y);
  doc.setFontSize(10); doc.setFont("helvetica", "italic");
  doc.text("Merci de votre confiance. Faites fleurir votre bien-être.", 20, 270);
  doc.text("Facture acquittée - Paiement sécurisé via Stripe", 20, 277);
  return Buffer.from(doc.output("arraybuffer"));
}

async function handleSuccessfulPayment(orderData: any, orderId: string) {
  const firestore = await getDb();
  await firestore.collection("orders").doc(orderId).update({
    status: "paid",
    updatedAt: new Date().toISOString(),
  });
  const userRef = firestore.collection("users").doc(orderData.userId);
  const premiumUntil = new Date();
  premiumUntil.setMonth(premiumUntil.getMonth() + 1);
  await userRef.set({
    status: "premium",
    isPremiumUntil: premiumUntil.toISOString(),
    updatedAt: new Date().toISOString(),
  }, { merge: true });

  const pdfBuffer = await generateInvoicePDF(orderData, orderId);
  const transporter = await getTransporter();

  await Promise.allSettled([
    transporter.sendMail({
      from: `"Bloom by BotaniK" <${process.env.SMTP_USER}>`,
      to: orderData.email,
      subject: `Confirmation de votre commande ${orderId} - Bloom by BotaniK`,
      text: `Bonjour,\n\nMerci pour votre confiance ! Votre commande ${orderId} est bien validée.\n\nVous trouverez votre facture en pièce jointe.\n\nCADEAU : votre accès Premium d'un mois est activé (3 bibliothèques : Atelier Culinaire, Soin Cosmétique, Reset Homéostasique).\n\nL'équipe Bloom`,
      attachments: [{ filename: `Facture-${orderId}.pdf`, content: pdfBuffer }],
    }),
    transporter.sendMail({
      from: `"Système de Commande" <${process.env.SMTP_USER}>`,
      to: ADMIN_EMAIL,
      subject: `URGENT - NOUVELLE COMMANDE ${orderId}`,
      text: `Client : ${orderData.customerName} (${orderData.email})\nID : ${orderId}\nTotal : ${Number(orderData.total).toFixed(2)} €\nLivraison : ${orderData.shippingMethod}\nAdresse : ${orderData.address}\n\nItems :\n${(orderData.items || []).map((i: any) => `- ${i.name} x${i.quantity}`).join("\n")}\n\nAction requise : préparer l'expédition.`,
      attachments: [{ filename: `Facture-${orderId}.pdf`, content: pdfBuffer }],
    }),
    notifyOrderToBrevo(orderData),
  ]);
}

/* ----------------------------------------------------------------------------
 * ROUTES APPLICATIVES
 * -------------------------------------------------------------------------- */
function registerAppRoutes(app: express.Express) {
  /* --- Statiques & favicon --- */
  app.get("/favicon.ico", (req, res) => {
    const p = path.join(process.cwd(), "public", "favicon.ico");
    if (fs.existsSync(p)) {
      res.setHeader("Content-Type", "image/x-icon");
      res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=604800");
      return res.sendFile(p);
    }
    res.status(404).end();
  });
  app.get(["/apple-touch-icon.png", "/favicon-48x48.png", "/favicon-96x96.png", "/favicon-192x192.png"], (req, res) => {
    const p = path.join(process.cwd(), "public", path.basename(req.path));
    if (fs.existsSync(p)) {
      res.setHeader("Content-Type", "image/png");
      res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=604800");
      return res.sendFile(p);
    }
    res.status(404).end();
  });

  const distAssets = path.join(process.cwd(), "dist", "assets");
  if (fs.existsSync(distAssets)) {
    app.use("/assets", express.static(distAssets, { maxAge: "1y", immutable: true }));
  }
  app.use("/assets", express.static(path.join(process.cwd(), "public", "assets"), { maxAge: "7d", immutable: true }));
  app.use("/images", express.static(path.join(process.cwd(), "public", "images"), { maxAge: "7d" }));
  app.use("/img", express.static(path.join(process.cwd(), "public", "img"), { maxAge: "30d" }));
  app.use("/products", express.static(path.join(process.cwd(), "public", "products"), { maxAge: "30d" }));
  app.get(["/blog/vieillissement-myeline-fgf17.html", "/blog/vieillissement-myeline-fgf17/index.html", "/blog/vieillissement-myeline-fgf17-clarte-mentale.html"], (req, res) => {
    res.set("Cache-Control", "no-store");
    res.redirect(301, "/blog/vieillissement-myeline-fgf17-clarte-mentale/");
  });
  app.get(["/protocoles/clarte-mentale.html", "/protocoles/myeline.html", "/protocoles/myeline/index.html"], (req, res) => {
    res.set("Cache-Control", "no-store");
    res.redirect(301, "/academie/protocoles/clarte-mentale/");
  });

  app.use(express.static(path.join(process.cwd(), "public"), { maxAge: "1d", index: false }));

  // [AI STUDIO FIX] Intercepter les requêtes upload d'assets pour éviter les erreurs 404 en console
  app.use((req, res, next) => {
    if (req.path.startsWith('/upload/') || req.path.includes('/upload/')) {
      const fallback = path.join(process.cwd(), "public", "images", "logo_sidebar_1784886108085.png");
      if (fs.existsSync(fallback)) {
        res.setHeader("Content-Type", "image/png");
        res.setHeader("Cache-Control", "public, max-age=86400");
        return res.sendFile(fallback);
      }
      return res.status(204).end();
    }
    next();
  });

  /* --- Sitemaps & robots & feed --- */
  app.get("/sitemap.xml", (req, res) => { res.header("Content-Type", "application/xml"); res.sendFile(path.join(process.cwd(), "public", "sitemap.xml")); });
  app.get("/sitemap-recettes.xml", (req, res) => { res.header("Content-Type", "application/xml"); res.sendFile(path.join(process.cwd(), "public", "sitemap-recettes.xml")); });
  app.get("/sitemap-images.xml", (req, res) => { res.header("Content-Type", "application/xml"); res.sendFile(path.join(process.cwd(), "public", "sitemap-images.xml")); });
  app.get("/sitemap-fr.xml", (req, res) => { res.header("Content-Type", "application/xml"); res.sendFile(path.join(process.cwd(), "public", "sitemap-fr.xml")); });
  app.get("/sitemap-en.xml", (req, res) => { res.header("Content-Type", "application/xml"); res.sendFile(path.join(process.cwd(), "public", "sitemap-en.xml")); });
  app.get("/sitemap-de.xml", (req, res) => { res.header("Content-Type", "application/xml"); res.sendFile(path.join(process.cwd(), "public", "sitemap-de.xml")); });
  app.get("/robots.txt", (req, res) => { res.header("Content-Type", "text/plain"); res.sendFile(path.join(process.cwd(), "public", "robots.txt")); });
  app.get("/feed/google-merchant.xml", (req, res) => {
    res.header("Content-Type", "application/xml; charset=utf-8");
    res.header("Cache-Control", "public, max-age=3600");
    res.sendFile(path.join(process.cwd(), "public", "feed", "google-merchant.xml"));
  });

  /* --- REDIRECTIONS 301 (MASSIVE MERGE) --- */
  const redirects301: Record<string, string> = {
    "/bloomlab-extracteur-botanique-et-infuseur-dhuile-intelligent-6-en-1": "/bloomlab/",
    "/boutique/bloomlab": "/bloomlab/",
    "/produit/bloomlab": "/bloomlab/",
    "/infuseur-botanique": "/bloomlab/",
    "/guide-complet-extraction-botanique-maison": "/extraction-botanique/",
    "/remedes-naturels-maison-guide": "/remedes-naturels/",
    "/retours-et-remboursements": "/retour-et-remboursement/",
    "/tisane-bain-marie-bloomlab-quelle-methode-pour-extraire-vraiment-les-bienfaits-de-vos-plantes-spoiler-la-difference-est-de-1-a-98": "/blog/tisane-bain-marie-bloomlab-quelle-methode-pour-extraire-vraiment-les-bienfaits-de-vos-plantes-spoiler-la-difference-est-de-1-a-98/",
    "/chroniques": "/blog/",
    "/qu-est-ce-que-l-infusion-botanique": "/infusion-botanique-maison-comment-ca-marche/",
    "/atelier-culinaire": "/gastronomie-botanique/",
    "/recettes-culinaires": "/recettes/culinaires/",
    "/recettes-cosmetiques": "/cosmetiques-naturels-diy/",
    "/recettes/cosmetiques": "/cosmetiques-naturels-diy/",
    "/recettes/cosmetiques/": "/cosmetiques-naturels-diy/",
    "/recettes-parcours": "/recettes/parcours-botaniques/",
    "/recettes/01": "/recettes/culinaires/infusion-sommeil-profond/",
    "/recettes/02": "/recettes/cosmetiques/huile-massage-articulaire/",
    "/recettes/03": "/recettes/cosmetiques/serum-visage-eclat-botanique/",
    "/recettes/04": "/recettes/cosmetiques/baume-levres-calendula/",
    "/recettes/05": "/recettes/parcours-botaniques/teinture-propolis-maison/",
    "/recettes/06": "/recettes/culinaires/sirop-sureau-immunite/",
    "/recettes/07": "/recettes/phytotherapie/decoction-detox-soutien-hepatique/",
    "/recettes/08": "/recettes/phytotherapie/elixir-regulateur-metabolique/",
    "/recettes/09": "/recettes/phytotherapie/infusion-drainage-elimination/",
    "/recettes/10": "/recettes/parcours-botaniques/formule-botanique-bardane-pensee-mahonia/",
    "/recettes/11": "/recettes/parcours-botaniques/formule-apaisante-plantain-camomille-fumeterre/",
    "/recettes/12": "/recettes/cosmetiques/lotion-capillaire-palmier-nain-ortie-ginkgo/",
    "/recettes/parcours-botaniques/decoction-detox-soutien-hepatique": "/recettes/phytotherapie/decoction-detox-soutien-hepatique/",
    "/recettes/parcours-botaniques/elixir-regulateur-metabolique": "/recettes/phytotherapie/elixir-regulateur-metabolique/",
    "/recettes/culinaires/infusion-drainage-elimination": "/recettes/phytotherapie/infusion-drainage-elimination/",
    "/recettes/parcours-botaniques/remede-psoriasis-emonctoires-regulation": "/recettes/parcours-botaniques/formule-botanique-bardane-pensee-mahonia/",
    "/recettes/parcours-botaniques/parcours-botanique-guide-psoriasis": "/recettes/parcours-botaniques/atelier-botanique-guide-bardane-pensee-sauvage-mahonia/",
    "/recettes/parcours-botaniques/remede-eczema-desamorcage-histaminique": "/recettes/parcours-botaniques/formule-apaisante-plantain-camomille-fumeterre/",
    "/recettes/parcours-botaniques/parcours-botanique-guide-eczema-desamorcage-histaminique-barriere": "/recettes/parcours-botaniques/atelier-botanique-guide-plantain-camomille-fumeterre/",
    "/recettes/cosmetiques/soin-alopecie-anti-dht-matrice-folliculaire": "/recettes/cosmetiques/lotion-capillaire-palmier-nain-ortie-ginkgo/",
    "/recettes/parcours-botaniques/parcours-botanique-guide-alopecie-anti-dht-matrice-folliculaire": "/recettes/parcours-botaniques/atelier-botanique-guide-palmier-nain-ortie-ginkgo/",
    "/cosmetique-botanique": "/cosmetiques-naturels-diy/",
    "/cosmetique-maison": "/cosmetiques-naturels-diy/",
    "/teintures-solvants": "/guide-solvants/",
    "/indexbis": "/",
    "/about": "/manifeste/",
    "/how-it-works-diy-natural-recipes": "/boutique/",
    "/natural-herbal-infusion-body-care-oils-": "/cosmetiques-naturels-diy/",
    "/natural-herbal-infusion-face-skincare-recipes": "/cosmetiques-naturels-diy/",
    "/extraction-plantes-naturelles-bienfaits": "/extraction-botanique/",
    "/extraction-botanique-guide-complet": "/extraction-botanique/",
    "/machine": "/bloomlab/",
    "/herbier": "/academie/herbier/",
    "/bibliotheque": "/academie/bibliotheque/",
    "/bibliotheque-savoirs": "/academie/bibliotheque/",
    "/boutique/kit-reset": "/boutique/duo-argiles/",
    "/boutique/seve-fondamentale": "/boutique/kit-starter/",
    "/boutique/nuit-profonde": "/boutique/kit-nuit/",
    "/boutique/confort-digestif": "/boutique/kit-digestion/",
    "/boutique/digestion": "/boutique/kit-digestion/",
    "/boutique/feu-articulaire": "/boutique/kit-articulaire/",
    "/boutique/bouclier-hiver": "/boutique/kit-hiver/",
    "/boutique/kit-bouclier-hiver": "/boutique/kit-hiver/",
    "/boutique/herbier-complet-rentree-2026": "/boutique/bundle-apothicaire/",
    "/shop": "/boutique/",
    "/products": "/boutique/",
    "/herboristerie": "/academie/herbier/",
    "/phytotherapie": "/academie/reset-homeostasique/",
    "/phytotherapie-reset": "/academie/reset-homeostasique/",
    "/reset-homeostasique": "/academie/reset-homeostasique/",
    "/phytotherapie-reset/protocole-psoriasis": "/academie/protocoles/psoriasis/",
    "/phytotherapie-reset/protocole-sibo": "/academie/protocoles/sibo/",
    "/phytotherapie-reset/protocole-myeline": "/academie/protocoles/clarte-mentale/",
    "/protocoles/psoriasis": "/academie/protocoles/psoriasis/",
    "/protocoles/sibo": "/academie/protocoles/sibo/",
    "/protocoles/clarte-mentale": "/academie/protocoles/clarte-mentale/",
    "/protocoles/clarte-mentale/": "/academie/protocoles/clarte-mentale/",
    "/academie/comprendre-le-corps/comment-lire-le-modele-bloom": "/academie/comprendre-le-modele-bloom/",
    "/abonnement": "/bloomlab/",
    "/abonnements-numeriques": "/bloomlab/",
    "/boutique/abonnements-numeriques": "/bloomlab/",
    "/herbier/phytotherapie": "/academie/reset-homeostasique/",
    "/herbier/phytotherapie/": "/academie/reset-homeostasique/",
    "/herbier/therapeutic": "/academie/reset-homeostasique/",
    "/herbier/therapeutic/": "/academie/reset-homeostasique/",
    "/herbier/cosmetique": "/cosmetiques-naturels-diy/",
    "/herbier/cosmetique/": "/cosmetiques-naturels-diy/",
    "/herbier/cosmetiques": "/cosmetiques-naturels-diy/",
    "/herbier/cosmetiques/": "/cosmetiques-naturels-diy/",
    "/herbier/culinaire": "/gastronomie-botanique/",
    "/herbier/culinaire/": "/gastronomie-botanique/",
    "/herbier/chaga_vitality": "/academie/herbier/chaga_vitality/",
    "/herbier/urtica_dioica": "/academie/herbier/urtica_dioica/",
    "/herbier/melissa_officinalis": "/academie/herbier/melissa_officinalis/",
    "/herbier/curcuma_longa_poivre": "/academie/herbier/curcuma_longa_poivre/",
    "/herbier/zingiber_officinale": "/academie/herbier/zingiber_officinale/",
    "/herbier/rosmarinus_officinalis": "/academie/herbier/rosmarinus_officinalis/",
    "/herbier/lavandula_angustifolia": "/academie/herbier/lavandula_angustifolia/",
    "/bibliotheque/chaga_vitality": "/academie/herbier/chaga_vitality/",
    "/bibliotheque/urtica_dioica": "/academie/herbier/urtica_dioica/",
    "/bibliotheque/melissa_officinalis": "/academie/herbier/melissa_officinalis/",
    "/bibliotheque/curcuma_longa_poivre": "/academie/herbier/curcuma_longa_poivre/",
    "/bibliotheque/zingiber_officinale": "/academie/herbier/zingiber_officinale/",
    "/bibliotheque/rosmarinus_officinalis": "/academie/herbier/rosmarinus_officinalis/",
    "/bibliotheque/lavandula_angustifolia": "/academie/herbier/lavandula_angustifolia/",
    "/bibliotheque/artichaut": "/academie/herbier/artichaut/",
    "/bibliotheque-savoirs/chaga_vitality": "/academie/herbier/chaga_vitality/",
    "/bibliotheque-savoirs/urtica_dioica": "/academie/herbier/urtica_dioica/",
    "/bibliotheque-savoirs/melissa_officinalis": "/academie/herbier/melissa_officinalis/",
    "/bibliotheque-savoirs/curcuma_longa_poivre": "/academie/herbier/curcuma_longa_poivre/",
    "/bibliotheque-savoirs/zingiber_officinale": "/academie/herbier/zingiber_officinale/",
    "/bibliotheque-savoirs/rosmarinus_officinalis": "/academie/herbier/rosmarinus_officinalis/",
    "/bibliotheque-savoirs/lavandula_angustifolia": "/academie/herbier/lavandula_angustifolia/",
    "/bibliotheque-savoirs/artichaut": "/academie/herbier/artichaut/",
    // --- Lot 1 : Recettes Herbier Prioritaires (>100 impressions GSC 90j) vers URLs canoniques ---
    "/herbier/chaga-diamant-de-la-foret": "/recettes/phytotherapie/chaga-diamant-de-la-foret/",
    "/herbier/cordyceps-l-or-de-l-himalaya": "/recettes/phytotherapie/cordyceps-l-or-de-l-himalaya/",
    "/herbier/hericium-criniere-de-lion": "/recettes/phytotherapie/hericium-criniere-de-lion/",
    "/herbier/reishi-champignon-de-l-immortalite": "/recettes/phytotherapie/reishi-champignon-de-l-immortalite/",
    "/herbier/curcuma-et-poivre-noir": "/recettes/phytotherapie/curcuma-et-poivre-noir/",
    "/herbier/boswellia-encens": "/recettes/phytotherapie/boswellia-encens/",
    "/herbier/safran": "/recettes/phytotherapie/safran/",
    "/herbier/ortie-feuille-et-racine": "/recettes/phytotherapie/ortie-feuille-et-racine/",
    "/herbier/prele-des-champs": "/recettes/phytotherapie/prele-des-champs/",
    "/herbier/gingembre": "/recettes/phytotherapie/gingembre/",
    "/herbier/scutellaire-de-baikal": "/recettes/phytotherapie/scutellaire-de-baikal/",
    "/herbier/rhodiola-rosea": "/recettes/phytotherapie/rhodiola-rosea/",
    "/herbier/griffonia": "/recettes/phytotherapie/griffonia/",
    "/herbier/gentiane-jaune": "/recettes/phytotherapie/gentiane-jaune/",
    "/herbier/radis-noir": "/recettes/phytotherapie/radis-noir/",
    "/herbier/chrysanthellum": "/recettes/phytotherapie/chrysanthellum/",
    "/herbier/desmodium": "/recettes/phytotherapie/desmodium/",
    "/herbier/bardane": "/recettes/phytotherapie/bardane/",
    "/herbier/astragale": "/recettes/phytotherapie/astragale/",
    "/herbier/eleutherocoque": "/recettes/phytotherapie/eleutherocoque/",
    "/herbier/therapeutic/chaga_vitality": "/recettes/phytotherapie/chaga-diamant-de-la-foret/",
    "/herbier/therapeutic/cordyceps_performance": "/recettes/phytotherapie/cordyceps-l-or-de-l-himalaya/",
    "/herbier/therapeutic/hericium_focus": "/recettes/phytotherapie/hericium-criniere-de-lion/",
    "/herbier/therapeutic/reishi_zen": "/recettes/phytotherapie/reishi-champignon-de-l-immortalite/",
    "/herbier/therapeutic/curcuma_longa_poivre": "/recettes/phytotherapie/curcuma-et-poivre-noir/",
    "/herbier/therapeutic/boswellia_serrata": "/recettes/phytotherapie/boswellia-encens/",
    "/herbier/therapeutic/crocus_sativus": "/recettes/phytotherapie/safran/",
    "/herbier/therapeutic/urtica_dioica": "/recettes/phytotherapie/ortie-feuille-et-racine/",
    "/herbier/therapeutic/equisetum_arvense": "/recettes/phytotherapie/prele-des-champs/",
    "/herbier/therapeutic/zingiber_officinale": "/recettes/phytotherapie/gingembre/",
    "/herbier/therapeutic/scutellaria_baicalensis": "/recettes/phytotherapie/scutellaire-de-baikal/",
    "/herbier/therapeutic/rhodiola_rosea": "/recettes/phytotherapie/rhodiola-rosea/",
    "/herbier/therapeutic/griffonia_simplicifolia": "/recettes/phytotherapie/griffonia/",
    "/herbier/therapeutic/gentiana_lutea": "/recettes/phytotherapie/gentiane-jaune/",
    "/herbier/therapeutic/raphanus_sativus_niger": "/recettes/phytotherapie/radis-noir/",
    "/herbier/therapeutic/chrysanthellum_indicum": "/recettes/phytotherapie/chrysanthellum/",
    "/herbier/therapeutic/desmodium_adscendens": "/recettes/phytotherapie/desmodium/",
    "/herbier/therapeutic/arctium_lappa": "/recettes/phytotherapie/bardane/",
    "/herbier/therapeutic/astragalus_membranaceus": "/recettes/phytotherapie/astragale/",
    "/herbier/therapeutic/eleutherococcus_senticosus": "/recettes/phytotherapie/eleutherocoque/",
    // --- Lot 2 : Phytothérapie prioritaire (Terrains T1 à T4) ---
    "/herbier/bacopa": "/recettes/phytotherapie/bacopa/",
    "/herbier/therapeutic-bacopa_monnieri": "/recettes/phytotherapie/bacopa/",
    "/herbier/therapeutic/bacopa_monnieri": "/recettes/phytotherapie/bacopa/",
    "/herbier/bacopa_monnieri": "/recettes/phytotherapie/bacopa/",
    "/herbier/chanvre-industriel-fleurs": "/recettes/phytotherapie/chanvre-industriel-fleurs/",
    "/herbier/therapeutic-cannabis_sativa_fleurs": "/recettes/phytotherapie/chanvre-industriel-fleurs/",
    "/herbier/therapeutic/cannabis_sativa_fleurs": "/recettes/phytotherapie/chanvre-industriel-fleurs/",
    "/herbier/cannabis_sativa_fleurs": "/recettes/phytotherapie/chanvre-industriel-fleurs/",
    "/herbier/plantain-majeur": "/recettes/phytotherapie/plantain-majeur/",
    "/herbier/therapeutic-plantago_major": "/recettes/phytotherapie/plantain-majeur/",
    "/herbier/therapeutic/plantago_major": "/recettes/phytotherapie/plantain-majeur/",
    "/herbier/plantago_major": "/recettes/phytotherapie/plantain-majeur/",
    "/herbier/quassia-amer": "/recettes/phytotherapie/quassia-amer/",
    "/herbier/therapeutic-picrasma_quassioides": "/recettes/phytotherapie/quassia-amer/",
    "/herbier/therapeutic/picrasma_quassioides": "/recettes/phytotherapie/quassia-amer/",
    "/herbier/picrasma_quassioides": "/recettes/phytotherapie/quassia-amer/",
    "/herbier/armoise-annuelle": "/recettes/phytotherapie/armoise-annuelle/",
    "/herbier/therapeutic-artemisia_annua": "/recettes/phytotherapie/armoise-annuelle/",
    "/herbier/therapeutic/artemisia_annua": "/recettes/phytotherapie/armoise-annuelle/",
    "/herbier/artemisia_annua": "/recettes/phytotherapie/armoise-annuelle/",
    "/herbier/nigelle": "/recettes/phytotherapie/nigelle/",
    "/herbier/therapeutic-nigella_sativa": "/recettes/phytotherapie/nigelle/",
    "/herbier/therapeutic/nigella_sativa": "/recettes/phytotherapie/nigelle/",
    "/herbier/nigella_sativa": "/recettes/phytotherapie/nigelle/",
    "/herbier/piloselle": "/recettes/phytotherapie/piloselle/",
    "/herbier/therapeutic-hieracium_pilosella": "/recettes/phytotherapie/piloselle/",
    "/herbier/therapeutic/hieracium_pilosella": "/recettes/phytotherapie/piloselle/",
    "/herbier/hieracium_pilosella": "/recettes/phytotherapie/piloselle/",
    "/herbier/mauve": "/recettes/phytotherapie/mauve/",
    "/herbier/therapeutic-malva_sylvestris": "/recettes/phytotherapie/mauve/",
    "/herbier/therapeutic/malva_sylvestris": "/recettes/phytotherapie/mauve/",
    "/herbier/malva_sylvestris": "/recettes/phytotherapie/mauve/",
    "/herbier/moringa": "/recettes/phytotherapie/moringa/",
    "/herbier/therapeutic-moringa_oleifera": "/recettes/phytotherapie/moringa/",
    "/herbier/therapeutic/moringa_oleifera": "/recettes/phytotherapie/moringa/",
    "/herbier/moringa_oleifera": "/recettes/phytotherapie/moringa/",
    "/herbier/ail-vieilli-ou-noir": "/recettes/phytotherapie/ail-vieilli-ou-noir/",
    "/herbier/therapeutic-allium_sativum": "/recettes/phytotherapie/ail-vieilli-ou-noir/",
    "/herbier/therapeutic/allium_sativum": "/recettes/phytotherapie/ail-vieilli-ou-noir/",
    "/herbier/allium_sativum": "/recettes/phytotherapie/ail-vieilli-ou-noir/",
    "/herbier/aubepine": "/recettes/phytotherapie/aubepine/",
    "/herbier/therapeutic-crataegus_monogyna": "/recettes/phytotherapie/aubepine/",
    "/herbier/therapeutic/crataegus_monogyna": "/recettes/phytotherapie/aubepine/",
    "/herbier/crataegus_monogyna": "/recettes/phytotherapie/aubepine/",
    "/herbier/quinquina-rouge": "/recettes/phytotherapie/quinquina-rouge/",
    "/herbier/therapeutic-cinchona_succirubra": "/recettes/phytotherapie/quinquina-rouge/",
    "/herbier/therapeutic/cinchona_succirubra": "/recettes/phytotherapie/quinquina-rouge/",
    "/herbier/cinchona_succirubra": "/recettes/phytotherapie/quinquina-rouge/",
    "/herbier/pissenlit": "/recettes/phytotherapie/pissenlit/",
    "/herbier/therapeutic-taraxacum_officinale": "/recettes/phytotherapie/pissenlit/",
    "/herbier/therapeutic/taraxacum_officinale": "/recettes/phytotherapie/pissenlit/",
    "/herbier/taraxacum_officinale": "/recettes/phytotherapie/pissenlit/",
    "/herbier/melisse": "/recettes/phytotherapie/melisse/",
    "/herbier/passiflore": "/recettes/phytotherapie/passiflore/",
    "/herbier/therapeutic-passiflora_incarnata": "/recettes/phytotherapie/passiflora/",
    "/herbier/therapeutic/passiflora_incarnata": "/recettes/phytotherapie/passiflore/",
    "/herbier/passiflora_incarnata": "/recettes/phytotherapie/passiflore/",
    "/herbier/valeriane": "/recettes/phytotherapie/valeriane/",
    "/herbier/therapeutic-valeriana_officinalis": "/recettes/phytotherapie/valeriane/",
    "/herbier/therapeutic/valeriana_officinalis": "/recettes/phytotherapie/valeriane/",
    "/herbier/valeriana_officinalis": "/recettes/phytotherapie/valeriane/",
    "/herbier/eschscholtzia": "/recettes/phytotherapie/eschscholtzia/",
    "/herbier/therapeutic-eschscholzia_californica": "/recettes/phytotherapie/eschscholtzia/",
    "/herbier/therapeutic/eschscholzia_californica": "/recettes/phytotherapie/eschscholtzia/",
    "/herbier/eschscholzia_californica": "/recettes/phytotherapie/eschscholtzia/",
    "/herbier/romarin": "/recettes/phytotherapie/romarin/",
    "/herbier/lavande": "/recettes/phytotherapie/lavande/",
    "/herbier/artichaut": "/recettes/phytotherapie/artichaut/",
    "/herbier/therapeutic-artichaut": "/recettes/phytotherapie/artichaut/",
    "/herbier/therapeutic/artichaut": "/recettes/phytotherapie/artichaut/",
    // --- Lot 3 : Phytothérapie secondaire (Terrains T5 à T8) ---
    "/herbier/ginkgo": "/recettes/phytotherapie/ginkgo/",
    "/herbier/therapeutic-ginkgo_biloba": "/recettes/phytotherapie/ginkgo/",
    "/herbier/therapeutic/ginkgo_biloba": "/recettes/phytotherapie/ginkgo/",
    "/herbier/ginkgo_biloba": "/recettes/phytotherapie/ginkgo/",
    "/herbier/fenugrec": "/recettes/phytotherapie/fenugrec/",
    "/herbier/therapeutic-trigonella_foenum_graecum": "/recettes/phytotherapie/fenugrec/",
    "/herbier/therapeutic/trigonella_foenum_graecum": "/recettes/phytotherapie/fenugrec/",
    "/herbier/trigonella_foenum_graecum": "/recettes/phytotherapie/fenugrec/",
    "/herbier/renouee-du-japon-racine": "/recettes/phytotherapie/renouee-du-japon-racine/",
    "/herbier/therapeutic-reynoutria_japonica": "/recettes/phytotherapie/renouee-du-japon-racine/",
    "/herbier/therapeutic/reynoutria_japonica": "/recettes/phytotherapie/renouee-du-japon-racine/",
    "/herbier/reynoutria_japonica": "/recettes/phytotherapie/renouee-du-japon-racine/",
    "/herbier/euphraise": "/recettes/phytotherapie/euphraise/",
    "/herbier/therapeutic-euphrasia_officinalis": "/recettes/phytotherapie/euphraise/",
    "/herbier/therapeutic/euphrasia_officinalis": "/recettes/phytotherapie/euphraise/",
    "/herbier/euphrasia_officinalis": "/recettes/phytotherapie/euphraise/",
    "/herbier/myrtille": "/recettes/phytotherapie/myrtille/",
    "/herbier/therapeutic-vaccinium_myrtillus": "/recettes/phytotherapie/myrtille/",
    "/herbier/therapeutic/vaccinium_myrtillus": "/recettes/phytotherapie/myrtille/",
    "/herbier/vaccinium_myrtillus": "/recettes/phytotherapie/myrtille/",
    "/herbier/maca": "/recettes/phytotherapie/maca/",
    "/herbier/therapeutic-lepidium_meyenii": "/recettes/phytotherapie/maca/",
    "/herbier/therapeutic/lepidium_meyenii": "/recettes/phytotherapie/maca/",
    "/herbier/lepidium_meyenii": "/recettes/phytotherapie/maca/",
    "/herbier/alchemille": "/recettes/phytotherapie/alchemille/",
    "/herbier/therapeutic-alchemilla_vulgaris": "/recettes/phytotherapie/alchemille/",
    "/herbier/therapeutic/alchemilla_vulgaris": "/recettes/phytotherapie/alchemille/",
    "/herbier/alchemilla_vulgaris": "/recettes/phytotherapie/alchemille/",
    "/herbier/gattilier-vitex": "/recettes/phytotherapie/gattilier-vitex/",
    "/herbier/therapeutic-vitex_agnus_castus": "/recettes/phytotherapie/gattilier-vitex/",
    "/herbier/therapeutic/vitex_agnus_castus": "/recettes/phytotherapie/gattilier-vitex/",
    "/herbier/vitex_agnus_castus": "/recettes/phytotherapie/gattilier-vitex/",
    "/herbier/shatavari": "/recettes/phytotherapie/shatavari/",
    "/herbier/therapeutic-asparagus_racemosus": "/recettes/phytotherapie/shatavari/",
    "/herbier/therapeutic/asparagus_racemosus": "/recettes/phytotherapie/shatavari/",
    "/herbier/asparagus_racemosus": "/recettes/phytotherapie/shatavari/",
    "/herbier/hamamelis": "/recettes/phytotherapie/hamamelis/",
    "/herbier/therapeutic-hamamelis_virginiana": "/recettes/phytotherapie/hamamelis/",
    "/herbier/therapeutic/hamamelis_virginiana": "/recettes/phytotherapie/hamamelis/",
    "/herbier/hamamelis_virginiana": "/recettes/phytotherapie/hamamelis/",
    "/herbier/saule-blanc": "/recettes/phytotherapie/saule-blanc/",
    "/herbier/therapeutic-salix_alba": "/recettes/phytotherapie/saule-blanc/",
    "/herbier/therapeutic/salix_alba": "/recettes/phytotherapie/saule-blanc/",
    "/herbier/salix_alba": "/recettes/phytotherapie/saule-blanc/",
    "/herbier/epine-vinette": "/recettes/phytotherapie/epine-vinette/",
    "/herbier/therapeutic-berberis_vulgaris": "/recettes/phytotherapie/epine-vinette/",
    "/herbier/therapeutic/berberis_vulgaris": "/recettes/phytotherapie/epine-vinette/",
    "/herbier/berberis_vulgaris": "/recettes/phytotherapie/epine-vinette/",
    "/herbier/cassis": "/recettes/phytotherapie/cassis/",
    "/herbier/therapeutic-ribes_nigrum": "/recettes/phytotherapie/cassis/",
    "/herbier/therapeutic/ribes_nigrum": "/recettes/phytotherapie/cassis/",
    "/herbier/ribes_nigrum": "/recettes/phytotherapie/cassis/",
    "/herbier/millepertuis": "/recettes/phytotherapie/millepertuis/",
    "/herbier/therapeutic-millepertuis": "/recettes/phytotherapie/millepertuis/",
    "/herbier/therapeutic/millepertuis": "/recettes/phytotherapie/millepertuis/",
    "/herbier/decoction-detox-soutien-hepatique": "/recettes/phytotherapie/decoction-detox-soutien-hepatique/",
    "/herbier/extra-recipe-07": "/recettes/phytotherapie/decoction-detox-soutien-hepatique/",
    "/herbier/elixir-regulateur-metabolique": "/recettes/phytotherapie/elixir-regulateur-metabolique/",
    "/herbier/extra-recipe-08": "/recettes/phytotherapie/elixir-regulateur-metabolique/",
    "/herbier/infusion-drainage-elimination": "/recettes/phytotherapie/infusion-drainage-elimination/",
    "/herbier/extra-recipe-09": "/recettes/phytotherapie/infusion-drainage-elimination/",
    "/recettes/phytotherapie/remede-psoriasis-emonctoires-regulation-epidermique": "/recettes/phytotherapie/extrait-sequentiel-bardane-pensee-mahonia/",
    "/herbier/remede-psoriasis-emonctoires-regulation-epidermique": "/recettes/phytotherapie/extrait-sequentiel-bardane-pensee-mahonia/",
    "/herbier/extra-recipe-10": "/recettes/phytotherapie/extrait-sequentiel-bardane-pensee-mahonia/",
    "/recettes/phytotherapie/remede-eczema-desamorcage-histaminique-barriere": "/recettes/phytotherapie/extrait-doux-plantain-camomille-fumeterre/",
    "/herbier/remede-eczema-desamorcage-histaminique-barriere": "/recettes/phytotherapie/extrait-doux-plantain-camomille-fumeterre/",
    "/herbier/extra-recipe-11": "/recettes/phytotherapie/extrait-doux-plantain-camomille-fumeterre/",
    "/recettes/phytotherapie/remede-alopecie-anti-dht-matrice-folliculaire": "/recettes/phytotherapie/extrait-capillaire-palmier-nain-ortie-ginkgo/",
    "/herbier/remede-alopecie-anti-dht-matrice-folliculaire": "/recettes/phytotherapie/extrait-capillaire-palmier-nain-ortie-ginkgo/",
    "/herbier/extra-recipe-12": "/recettes/phytotherapie/extrait-capillaire-palmier-nain-ortie-ginkgo/",
    "/herbier/gastronomie": "/recettes/gastronomie/",
    "/herbier/gastronomie/": "/recettes/gastronomie/",
    // --- Chantier 2 : Doublons éditoriaux & anciens chemins Académie ---
    "/totum-definition": "/totum-vegetal/",
    "/solvants-extraction": "/guide-solvants/",
    "/infusion-precision": "/infusion-botanique-maison-comment-ca-marche/",
    "/infusion-botanique": "/infusion-botanique-maison-comment-ca-marche/",
    "/comprendre-le-corps/4-architectures": "/academie/comprendre-le-corps/4-architectures/",
    "/comprendre-le-corps/7-terrains": "/academie/comprendre-le-corps/7-terrains/",
    "/comprendre-le-corps/9-axes-historiques": "/academie/comprendre-le-corps/9-axes-historiques/",
    "/comprendre-le-corps/charge-allostatique": "/academie/comprendre-le-corps/charge-allostatique/",
    "/comprendre-le-corps/metabolisme-glucidique-insuline": "/academie/comprendre-le-corps/metabolisme-glucidique-insuline/",
    "/comprendre-le-corps/reset-homeostasique": "/academie/reset-homeostasique/",
    "/academie/comprendre-le-corps/reset-homeostasique": "/academie/reset-homeostasique/",
    "/comprendre-le-corps/comment-lire-le-modele-bloom": "/academie/comprendre-le-modele-bloom/",
  };

  Object.entries(redirects301).forEach(([from, to]) => {
    const handleRedirect = (target: string) => (req: express.Request, res: express.Response, next: express.NextFunction) => {
      if (!isCanonicalHost(req.get("host") || "")) return next();
      const current = req.path;
      if (current === target || current === `${target}/` || `${current}/` === target) return next();
      res.set("Cache-Control", "no-store");
      res.redirect(301, target);
    };
    app.get(from, handleRedirect(to));
    app.get(`/en${from}`, handleRedirect(`/en${to}`));
    app.get(`/de${from}`, handleRedirect(`/de${to}`));
  });

  /* --- NEWSLETTER --- */
  app.post("/api/newsletter/subscribe", createRateLimiter(60_000, 10), async (req, res) => {
    try {
      const { email, firstName, source } = req.body || {};
      if (!email) return res.status(400).json({ error: "Email requis" });
      const firestore = await getDb();
      const normalized = String(email).toLowerCase().trim();
      const existing = await firestore.collection("subscribers").where("email", "==", normalized).get();
      let subscriberId: string;
      if (existing.empty) {
        const created = await firestore.collection("subscribers").add({
          email: normalized,
          first_name: firstName || "",
          locale: "fr-FR",
          marketing_consent: false,
          consent_source: source || "footer_form",
          email_status: "active",
          preferences: { family_rhythm: false, school_calendar_zone: "non_precise", content_context: ["routine_personnelle"] },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
        subscriberId = created.id;
      } else {
        subscriberId = existing.docs[0].id;
      }
      const confirmLink = `https://${req.get("host")}/api/newsletter/confirm?id=${subscriberId}`;
      console.log("[Newsletter] Confirmation à envoyer :", normalized, confirmLink);
      res.json({ success: true, subscriberId, message: "Email de confirmation envoyé" });
    } catch (error: any) {
      console.error("[Newsletter] subscribe error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/newsletter/confirm", async (req, res) => {
    try {
      const { id } = req.query;
      if (!id) return res.status(400).send("ID manquant");
      const ref = (await getDb()).collection("subscribers").doc(id as string);
      const doc = await ref.get();
      if (!doc.exists) return res.status(404).send("Abonné non trouvé");
      await ref.update({ marketing_consent: true, consent_timestamp: new Date().toISOString(), updated_at: new Date().toISOString() });
      res.send("<h1>Inscription confirmée !</h1><p>Merci d'avoir rejoint la communauté Bloom. Vous pouvez fermer cette page.</p>");
    } catch {
      res.status(500).send("Erreur lors de la confirmation");
    }
  });

  app.get("/api/newsletter/unsubscribe", async (req, res) => {
    try {
      const { id } = req.query;
      if (!id) return res.status(400).send("ID manquant");
      await (await getDb()).collection("subscribers").doc(id as string).update({
        marketing_consent: false, email_status: "unsubscribed", updated_at: new Date().toISOString(),
      });
      res.send("<h1>Désinscription réussie</h1><p>Vous ne recevrez plus de newsletters de notre part.</p>");
    } catch {
      res.status(500).send("Erreur lors de la désinscription");
    }
  });

  /* --- NEWSLETTER ADMIN --- */
  let orchestratorInstance: any = null;
  const getOrchestrator = async () => {
    if (!orchestratorInstance) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY is missing");
      const { NewsletterOrchestrator } = await import("./server/newsletter-orchestrator");
      orchestratorInstance = new NewsletterOrchestrator(apiKey);
    }
    return orchestratorInstance;
  };
  app.post("/api/admin/newsletter/generate", requireAdmin, async (req, res) => {
    try {
      const { season, context_data } = req.body || {};
      const orchestrator = await getOrchestrator();
      const sharedMemory: any = await orchestrator.generateNewsletter({ season, ...(context_data || {}) });
      const firestore = await getDb();
      const campaign = await firestore.collection("newsletter_campaigns").add({
        theme: sharedMemory.selected_topic?.selected_topic,
        subject: sharedMemory.editorial_draft?.subject,
        preheader: sharedMemory.editorial_draft?.preheader,
        html_content: sharedMemory.html_output?.html,
        text_content: sharedMemory.html_output?.plain_text,
        status: sharedMemory.quality_report?.status === "pass" ? "review" : "draft",
        quality_report: sharedMemory.quality_report,
        target_segments: sharedMemory.selected_topic?.target_segments || [],
        created_by: "agent",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      await firestore.collection("newsletter_generation_sessions").add({
        campaign_id: campaign.id,
        status: "review",
        shared_memory: sharedMemory,
        risk_level: (sharedMemory.quality_report?.score ?? 100) < 80 ? "medium" : "low",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      res.json({ success: true, campaignId: campaign.id, sharedMemory });
    } catch (error: any) {
      console.error("[Newsletter] generate error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/admin/newsletter/approve", requireAdmin, async (req, res) => {
    try {
      const { campaignId } = req.body || {};
      if (!campaignId) return res.status(400).json({ error: "Campaign ID requis" });
      await (await getDb()).collection("newsletter_campaigns").doc(campaignId).update({
        status: "approved", approved_by: ADMIN_EMAIL, updated_at: new Date().toISOString(),
      });
      res.json({ success: true, message: "Campagne approuvée" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  /* --- CHAT ALMA --- */
  app.post("/api/chat", createRateLimiter(60_000, 30), async (req, res) => {
    try {
      const { message, history, userId, anonymousSessionId, language, pageUrl } = req.body || {};
      if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: "Configuration API Key manquante" });
      if (!message) return res.status(400).json({ error: "Missing message" });
      const contents = [
        ...(history || []).map((h: any) => ({ role: h.role === "user" ? "user" : "model", parts: [{ text: h.text }] })),
        { role: "user", parts: [{ text: message }] },
      ];
      const result = await (await getAi()).models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: { systemInstruction: BOT_SYSTEM_INSTRUCTION, responseMimeType: "application/json" },
      });
      const responseText = (result as any).text || "{}";
      let data: any;
      try { data = JSON.parse(responseText); }
      catch { data = { answer: responseText, concern: {} }; }
      try {
        await (await getDb()).collection("customer_concerns").add({
          ...(data.concern || {}),
          userId: userId || null,
          anonymousSessionId: anonymousSessionId || null,
          userQuestion: message,
          answerSummary: data.answer ? String(data.answer).substring(0, 500) : "",
          language: language || "fr",
          pageUrl: pageUrl || "",
          createdAt: new Date().toISOString(),
        });
      } catch (e) { console.error("[Chat] Firestore log error:", e); }
      res.json({ text: data.answer || "Désolé, je rencontre une difficulté technique.", concern: data.concern });
    } catch (error: any) {
      console.error("[Chat] error:", error);
      res.status(500).json({ error: "Une erreur est survenue lors de la communication avec Alma." });
    }
  });

  /* --- ACTIVATION BLOOMLAB --- */
  app.post("/api/activate-bloomlab", createRateLimiter(60_000, 5), lazyUploadInvoice, async (req: express.Request, res: express.Response) => {
    try {
      const { userId } = req.body || {};
      const file = req.file;
      if (!userId || !file) return res.status(400).json({ error: "Missing userId or invoice file" });
      const imagePart = { inlineData: { mimeType: file.mimetype, data: file.buffer.toString("base64") } };
      const prompt = `Tu es un expert comptable et un vérificateur de commandes e-commerce.
Analyse l'image/PDF de la facture jointe et extrais UNIQUEMENT les données suivantes au format JSON strict :
{
  "numero_commande": "string",
  "date_facture": "YYYY-MM-DD",
  "nom_produit": "string",
  "montant_total": number,
  "est_bloomlab": boolean
}
RÈGLES DE VÉRIFICATION STRICTES :
- "est_bloomlab" est TRUE uniquement si le nom du produit contient EXACTEMENT "BloomLab" ou "Pack Souveraineté".
- "est_bloomlab" est FALSE si c'est un kit de plantes, un binder ou un accessoire seul.
- Si la date est supérieure à 30 jours par rapport à aujourd'hui, ajoute un champ "offre_expiree": true.
- Ne retourne AUCUN texte explicatif, uniquement le JSON valide.`;
      const result = await (await getAi()).models.generateContent({
        model: GEMINI_MODEL,
        contents: [{ parts: [imagePart, { text: prompt }] }],
        config: { responseMimeType: "application/json" },
      });
      const analysis: any = JSON.parse((result as any).text || "{}");
      if (analysis.est_bloomlab && !analysis.offre_expiree) {
        const firestore = await getDb();
        const userRef = firestore.collection("users").doc(userId);
        const userDoc = await userRef.get();
        if (!userDoc.exists) return res.status(404).json({ error: "Utilisateur non trouvé dans la base de données." });
        const isPremiumUntil = new Date();
        isPremiumUntil.setMonth(isPremiumUntil.getMonth() + 1);
        await userRef.update({
          status: "premium",
          isPremiumUntil: isPremiumUntil.toISOString(),
          machineOwned: true,
          updatedAt: new Date().toISOString(),
        });
        const userEmail = userDoc.data()?.email || userId;
        const transporter = await getTransporter();
        await transporter.sendMail({
          from: `"Bloom Assistant" <${process.env.SMTP_USER}>`,
          to: ADMIN_EMAIL,
          subject: `[Activation BloomLab] Nouvelle facture déposée - ${analysis.numero_commande}`,
          text: `Utilisateur: ${userEmail}\nCommande: ${analysis.numero_commande}\nDate Facture: ${analysis.date_facture}\nProduit: ${analysis.nom_produit}\nMontant: ${analysis.montant_total}\nValide: ${analysis.est_bloomlab}`,
          attachments: [{ filename: file.originalname, content: file.buffer }],
        }).catch((e) => console.error("[Activation] email error:", e));
        await firestore.collection("interactions").add({
          userId, type: "activation_bloomlab", metadata: analysis, createdAt: new Date().toISOString(),
        });
        return res.json({ success: true, analysis });
      }
      let message = "La facture ne correspond pas à une BloomLab valide.";
      if (analysis.offre_expiree) message = "Cette offre a expiré (achat de plus de 30 jours).";
      return res.status(400).json({ success: false, message, analysis });
    } catch (error: any) {
      console.error("[Activation] error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  /* --- CHECKOUT STRIPE --- */
  app.post("/api/checkout/create-payment-intent", createRateLimiter(60_000, 20), async (req, res) => {
    try {
      const { cart, shippingMethod, formData, userId, userEmail } = req.body || {};
      if (!cart || !userId || !userEmail) return res.status(400).json({ error: "Données de commande incomplètes" });
      let subtotal = 0;
      const validatedItems = cart.map((item: any) => {
        const officialPrice = PRODUCT_PRICES[item.id] ?? item.price;
        subtotal += officialPrice * (item.quantity || 1);
        return { id: item.id, name: item.name, price: officialPrice, quantity: item.quantity || 1 };
      });
      const shippingPrice = getShippingPrice(shippingMethod, validatedItems);
      const total = subtotal + shippingPrice;
      const firestore = await getDb();
      const orderId = `BLM-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      await firestore.collection("orders").doc(orderId).set({
        userId, email: userEmail,
        customerName: `${formData?.firstName ?? ""} ${formData?.lastName ?? ""}`.trim(),
        address: `${formData?.address ?? ""}, ${formData?.zipCode ?? ""} ${formData?.city ?? ""}, ${formData?.country ?? ""}`,
        items: validatedItems, shippingMethod, shippingPrice, total,
        status: "pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      const paymentIntent = await (await getStripe()).paymentIntents.create({
        amount: Math.round(total * 100),
        currency: "eur",
        metadata: { orderId, userId },
        receipt_email: userEmail,
      });
      res.json({ clientSecret: paymentIntent.client_secret, orderId, total });
    } catch (error: any) {
      console.error("[Checkout] error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  /* --- PAYPAL --- */
  app.post("/api/checkout/paypal/create-order", createRateLimiter(60_000, 20), async (req, res) => {
    try {
      const { cart, shippingMethod, formData, userId, userEmail } = req.body || {};
      let subtotal = 0;
      const validatedItems = cart.map((item: any) => {
        const officialPrice = PRODUCT_PRICES[item.id] ?? item.price;
        subtotal += officialPrice * (item.quantity || 1);
        return { id: item.id, name: item.name, price: officialPrice, quantity: item.quantity || 1 };
      });
      const shippingPrice = getShippingPrice(shippingMethod, validatedItems);
      const total = subtotal + shippingPrice;
      const orderId = `BLM-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      await (await getDb()).collection("orders").doc(orderId).set({
        userId, email: userEmail,
        customerName: `${formData?.firstName ?? ""} ${formData?.lastName ?? ""}`.trim(),
        address: `${formData?.address ?? ""}, ${formData?.zipCode ?? ""} ${formData?.city ?? ""}, ${formData?.country ?? ""}`,
        items: validatedItems, shippingMethod, shippingPrice, total,
        status: "pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      res.json({ orderId, total });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/checkout/paypal/capture", createRateLimiter(60_000, 20), async (req, res) => {
    try {
      const { orderId } = req.body || {};
      const orderDoc = await (await getDb()).collection("orders").doc(orderId).get();
      if (orderDoc.exists) await handleSuccessfulPayment(orderDoc.data(), orderId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  /* --- WEBHOOK ACHAT (simulation) --- */
  app.post("/api/webhooks/purchase", async (req, res) => {
    const secret = process.env.PURCHASE_WEBHOOK_SECRET;
    if (secret) {
      if (req.get("x-webhook-secret") !== secret) return res.status(401).json({ error: "Unauthorized" });
    } else if (IS_PROD) {
      return res.status(403).json({ error: "Webhook désactivé en production sans secret" });
    }
    try {
      const { email, productId, orderId } = req.body || {};
      if (!email || !productId) return res.status(400).json({ error: "Données manquantes" });
      const firestore = await getDb();
      const normalized = String(email).toLowerCase().trim();
      const existing = await firestore.collection("subscribers").where("email", "==", normalized).get();
      let subscriberId: string;
      if (existing.empty) {
        const created = await firestore.collection("subscribers").add({
          email: normalized, marketing_consent: false, email_status: "active",
          created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        });
        subscriberId = created.id;
      } else subscriberId = existing.docs[0].id;
      const isBloomLab = String(productId).includes("bloomlab");
      const cust = await firestore.collection("customers").where("subscriber_id", "==", subscriberId).get();
      if (cust.empty) {
        await firestore.collection("customers").add({
          subscriber_id: subscriberId,
          bloomlab_purchase_verified: isBloomLab,
          bloomlab_purchase_date: isBloomLab ? new Date().toISOString() : null,
          kit_purchase_verified: !isBloomLab,
          last_purchase_date: new Date().toISOString(),
          purchase_source: "webhook_simulation",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      } else {
        const update: any = { last_purchase_date: new Date().toISOString(), updated_at: new Date().toISOString() };
        if (isBloomLab) { update.bloomlab_purchase_verified = true; update.bloomlab_purchase_date = new Date().toISOString(); }
        else update.kit_purchase_verified = true;
        await cust.docs[0].ref.update(update);
      }
      res.json({ success: true, message: "Achat synchronisé" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
}

/* ----------------------------------------------------------------------------
 * VITE (DEV)
 * -------------------------------------------------------------------------- */
let viteDevServer: any = null;
async function setupVite(app: express.Express) {
  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    server: { middlewareMode: true, hmr: false, ws: false, host: "0.0.0.0", cors: true },
    appType: "custom",
    base: "/",
  });
  return vite;
}

/* ----------------------------------------------------------------------------
 * SERVER-SIDE SEO INJECTION (Googlebot & Social Preview Optimization)
 * -------------------------------------------------------------------------- */
type ServerSEORoute = RouteMeta;

const SERVER_SEO_ROUTES: Record<string, ServerSEORoute> = ROUTES_META;

function buildBreadcrumbItems(normalizedPath: string, canonical: string, title: string) {
  const cleanLabel = title.split("|")[0].split("—")[0].trim();
  const rootItem = {
    "@type": "ListItem",
    "position": 1,
    "name": "Accueil",
    "item": "https://bloombybotanik.com/"
  };

  if (
    normalizedPath === "/bloomlab/" ||
    normalizedPath === "/produit/bloomlab/" ||
    normalizedPath === "/boutique/bloomlab/"
  ) {
    return [
      rootItem,
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Boutique",
        "item": "https://bloombybotanik.com/boutique/"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": "BloomLab®",
        "item": canonical
      }
    ];
  }

  if (normalizedPath.startsWith("/boutique/") && normalizedPath !== "/boutique/") {
    return [
      rootItem,
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Boutique",
        "item": "https://bloombybotanik.com/boutique/"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": cleanLabel || title,
        "item": canonical
      }
    ];
  }

  if (normalizedPath.startsWith("/academie/") && normalizedPath !== "/academie/") {
    const academieItem = {
      "@type": "ListItem",
      "position": 2,
      "name": "Académie",
      "item": "https://bloombybotanik.com/academie/"
    };
    if (normalizedPath.startsWith("/academie/comprendre-le-corps/") && normalizedPath !== "/academie/comprendre-le-corps/") {
      return [
        rootItem,
        academieItem,
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Comprendre le Corps",
          "item": "https://bloombybotanik.com/academie/comprendre-le-corps/"
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": cleanLabel || title,
          "item": canonical
        }
      ];
    }
    if (normalizedPath.startsWith("/academie/protocoles/") && normalizedPath !== "/academie/protocoles/") {
      return [
        rootItem,
        academieItem,
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Protocoles",
          "item": "https://bloombybotanik.com/academie/protocoles/"
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": cleanLabel || title,
          "item": canonical
        }
      ];
    }
    if (normalizedPath.startsWith("/academie/nutrition-et-micronutrition/") && normalizedPath !== "/academie/nutrition-et-micronutrition/") {
      return [
        rootItem,
        academieItem,
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Nutrition & Micronutrition",
          "item": "https://bloombybotanik.com/academie/nutrition-et-micronutrition/"
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": cleanLabel || title,
          "item": canonical
        }
      ];
    }
    if (normalizedPath.startsWith("/academie/reset-homeostasique/") && normalizedPath !== "/academie/reset-homeostasique/") {
      return [
        rootItem,
        academieItem,
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Reset Homéostasique",
          "item": "https://bloombybotanik.com/academie/reset-homeostasique/"
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": cleanLabel || title,
          "item": canonical
        }
      ];
    }
    return [
      rootItem,
      academieItem,
      {
        "@type": "ListItem",
        "position": 3,
        "name": cleanLabel || title,
        "item": canonical
      }
    ];
  }

  if (normalizedPath.startsWith("/articles/") && normalizedPath !== "/articles/") {
    return [
      rootItem,
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Articles & Savoirs",
        "item": "https://bloombybotanik.com/articles/"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": cleanLabel || title,
        "item": canonical
      }
    ];
  }

  if (normalizedPath.startsWith("/blog/") && normalizedPath !== "/blog/") {
    return [
      rootItem,
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Journal Botanique",
        "item": "https://bloombybotanik.com/blog/"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": cleanLabel || title,
        "item": canonical
      }
    ];
  }

  return [
    rootItem,
    {
      "@type": "ListItem",
      "position": 2,
      "name": cleanLabel || title,
      "item": canonical
    }
  ];
}

function stripHomepageSpecificSchemas(html: string, canonical: string, title: string, normalizedPath: string = "/"): string {
  const minimalGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://bloombybotanik.com/#organization",
        "name": "Bloom by BotaniK",
        "url": "https://bloombybotanik.com",
        "logo": {
          "@type": "ImageObject",
          "url": "https://bloombybotanik.com/assets/img/logo-bloom-square-512.png",
          "width": 512,
          "height": 512
        },
        "sameAs": [
          "https://www.instagram.com/bloombybotanik/",
          "https://www.tiktok.com/@bloombybotanik",
          "https://www.youtube.com/@BloomByBotanik",
          "https://fr.pinterest.com/bloombybotanik",
          "https://www.facebook.com/profile.php?id=61577892110122",
          "https://www.amazon.fr/dp/B0F7GGTMNR"
        ]
      },
      {
        "@type": "WebSite",
        "@id": "https://bloombybotanik.com/#website",
        "url": "https://bloombybotanik.com",
        "name": "Bloom by BotaniK",
        "publisher": { "@id": "https://bloombybotanik.com/#organization" }
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": buildBreadcrumbItems(normalizedPath, canonical, title)
      }
    ]
  };
  return html.replace(
    /<script\b[^>]*id=["']bloom-root-schema["'][^>]*>[\s\S]*?<\/script>/i,
    `<script type="application/ld+json" id="bloom-root-schema">${JSON.stringify(minimalGraph)}</script>`
  );
}

function isPathologyNoindexPath(normalizedPath: string): boolean {
  const clean = normalizedPath.toLowerCase();
  return (
    clean === "/academie/protocoles/psoriasis/" ||
    clean === "/academie/protocoles/sibo/" ||
    clean === "/academie/protocoles/decalcification-pineale/" ||
    clean === "/phytotherapie-reset/protocole-psoriasis/" ||
    clean === "/phytotherapie-reset/protocole-sibo/" ||
    clean.includes("psoriasis")
  );
}

function isEnLocalePath(normalizedPath: string): boolean {
  return normalizedPath === "/en/" || normalizedPath.startsWith("/en/");
}

function buildFallbackRoute(normalizedPath: string): ServerSEORoute {
  const slug = normalizedPath
    .replace(/^\/+|\/+$/g, "")
    .split("/")
    .filter(Boolean)
    .pop() || "accueil";
  const readable = slug
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const title = `${readable} | Bloom by BotaniK`;
  const description = `${readable} — Documentation botanique et méthode d'extraction Bloom by BotaniK.`;
  return {
    path: normalizedPath,
    canonical: normalizedPath,
    title,
    h1: readable,
    description,
    image1200: "/images/og/bloomlab-extracteur-botanique-1200x630.jpg",
    image1080: "/images/og/bloomlab-extracteur-botanique-1080x1080.jpg",
    alt: `${readable} — Bloom by BotaniK`,
    type: "website",
    images: [{ url: "/images/og/bloomlab-extracteur-botanique-1200x630.jpg", alt: `${readable} — Bloom by BotaniK` }],
  };
}

function buildNotFoundSsrHtml(html: string, normalizedPath: string): {
  html: string;
  statusCode: number;
  xRobotsTag: string;
} {
  const canonicalUrl = `https://bloombybotanik.com${normalizedPath}`;
  const title = "Page introuvable — Erreur 404 | Bloom by BotaniK";
  const desc = "La page demandée est introuvable ou a été déplacée.";
  let updated = stripHomepageSpecificSchemas(html, canonicalUrl, title, normalizedPath);
  updated = updated.replace(/<title>.*?<\/title>/i, `<title>${title}</title>`);
  updated = updated.replace(/<meta\s+name=["']description["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="description" content="${desc}" />`);
  updated = updated.replace(/<meta\s+property=["']og:title["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:title" content="${title}">`);
  updated = updated.replace(/<meta\s+property=["']og:description["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:description" content="${desc}">`);
  updated = updated.replace(/<meta\s+property=["']og:url["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:url" content="${canonicalUrl}">`);
  updated = updated.replace(/<meta\s+property=["']og:type["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:type" content="website">`);
  updated = updated.replace(/<link\s+rel=["']canonical["']\s+href=["'].*?["']\s*\/?>/i, `<link rel="canonical" href="${canonicalUrl}" />`);
  updated = updated.replace(/<meta\s+name=["']twitter:title["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="twitter:title" content="${title}">`);
  updated = updated.replace(/<meta\s+name=["']twitter:description["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="twitter:description" content="${desc}">`);
  if (/<meta\s+name=["']robots["'][^>]*>/i.test(updated)) {
    updated = updated.replace(/<meta\s+name=["']robots["'][^>]*>/i, `<meta name="robots" content="noindex, nofollow" />`);
  } else {
    updated = updated.replace("</head>", `  <meta name="robots" content="noindex, nofollow" />\n  </head>`);
  }
  updated = updated.replace(/<link\s+rel=["']alternate["']\s+hreflang=["'].*?["']\s+href=["'].*?["']\s*\/?>\s*/gi, "");
  updated = updated.replace(
    /<div id=["']root["']>[\s\S]*?<\/div>/i,
    `<div id="root"><div class="max-w-3xl mx-auto px-6 py-20 text-center text-[#1B3022]"><h1>Page introuvable — Erreur 404</h1><p>La page demandée n&apos;existe pas ou a été déplacée.</p><p><a href="/">Retour à l&apos;accueil</a> · <a href="/bloomlab/">BloomLab®</a> · <a href="/boutique/">Boutique</a> · <a href="/recettes/">Recettes</a></p></div></div>`
  );
  return { html: updated, statusCode: 404, xRobotsTag: "noindex, nofollow" };
}

function finalizeRecipeSsrHtml(
  html: string,
  rendered: { title: string; metaDescription: string; canonical: string; jsonLd: string; bodyHtml: string },
  ogType: string = 'website',
  isNotFound: boolean = false,
  isStrictNoindex: boolean = isNotFound,
  normalizedPath: string = "/"
): string {
  let updated = stripHomepageSpecificSchemas(html, rendered.canonical, rendered.title, normalizedPath);
  updated = updated.replace(/<title>.*?<\/title>/i, `<title>${rendered.title}</title>`);
  updated = updated.replace(/<meta\s+name=["']description["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="description" content="${rendered.metaDescription}" />`);
  updated = updated.replace(/<meta\s+property=["']og:title["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:title" content="${rendered.title}">`);
  updated = updated.replace(/<meta\s+property=["']og:description["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:description" content="${rendered.metaDescription}">`);
  updated = updated.replace(/<meta\s+property=["']og:url["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:url" content="${rendered.canonical}">`);
  updated = updated.replace(/<meta\s+property=["']og:type["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:type" content="${ogType}">`);
  updated = updated.replace(/<link\s+rel=["']canonical["']\s+href=["'].*?["']\s*\/?>/i, `<link rel="canonical" href="${rendered.canonical}" />`);
  updated = updated.replace(/<meta\s+name=["']twitter:title["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="twitter:title" content="${rendered.title}">`);
  updated = updated.replace(/<meta\s+name=["']twitter:description["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="twitter:description" content="${rendered.metaDescription}">`);
  const robotsVal = isNotFound || isStrictNoindex
    ? "noindex, nofollow"
    : "index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1";
  if (/<meta\s+name=["']robots["'][^>]*>/i.test(updated)) {
    updated = updated.replace(/<meta\s+name=["']robots["'][^>]*>/i, `<meta name="robots" content="${robotsVal}" />`);
  } else {
    updated = updated.replace("</head>", `  <meta name="robots" content="${robotsVal}" />\n  </head>`);
  }
  updated = updated.replace(/<link\s+rel=["']alternate["']\s+hreflang=["'].*?["']\s+href=["'].*?["']\s*\/?>\s*/gi, "");
  const jsonLdBlock = isStrictNoindex && !isNotFound ? "" : rendered.jsonLd;
  updated = updated.replace(
    "</head>",
    `  <link rel="alternate" hreflang="fr" href="${rendered.canonical}" />\n  <link rel="alternate" hreflang="x-default" href="${rendered.canonical}" />\n  ${jsonLdBlock}\n  </head>`
  );
  if (isStrictNoindex && !isNotFound) {
    updated = updated.replace(/<div id=["']root["']>[\s\S]*?<\/div>/i, `<div id="root"></div>`);
  } else {
    const hasImg = /<img[\s\S]*?src=/i.test(rendered.bodyHtml);
    const safeAlt = rendered.title.replace(/"/g, '&quot;');
    const figureHtml = hasImg
      ? ''
      : `\n      <figure><img src="https://bloombybotanik.com/images/bloomlab_main_1784887530345.png" alt="${safeAlt}" width="1200" height="900" loading="eager" /></figure>`;
    updated = updated.replace(/<div id=["']root["']>[\s\S]*?<\/div>/i, `<div id="root">${rendered.bodyHtml}${figureHtml}</div>`);
  }
  return updated;
}

function resolveCanonicalPath(
  normalizedPath: string,
  matchedPostSlug: string | null = null,
  localePrefix: string | null = null
): string {
  if (localePrefix) {
    return normalizedPath;
  }

  if (matchedPostSlug) {
    return `/articles/${matchedPostSlug}/`;
  }

  if (isPathologyNoindexPath(normalizedPath)) {
    return normalizedPath;
  }

  const routeMeta = getRouteMeta(normalizedPath);
  if (routeMeta?.canonical) {
    return routeMeta.canonical;
  }

  // 1. BloomLab → canonique = /bloomlab/
  if (
    normalizedPath === "/bloomlab/" ||
    normalizedPath === "/boutique/bloomlab/" ||
    normalizedPath === "/produit/bloomlab/" ||
    normalizedPath === "/machine/" ||
    normalizedPath === "/infuseur-botanique/" ||
    normalizedPath === "/bloomlab-extracteur-botanique-et-infuseur-dhuile-intelligent-6-en-1/"
  ) {
    return "/bloomlab/";
  }

  // 2. Terrains → canonique = /academie/comprendre-le-corps/7-terrains/
  if (
    normalizedPath === "/academie/comprendre-le-corps/7-terrains/" ||
    normalizedPath === "/comprendre-le-corps/7-terrains/" ||
    normalizedPath === "/terrains/"
  ) {
    return "/academie/comprendre-le-corps/7-terrains/";
  }

  // 3. Reset → canonique = /academie/reset-homeostasique/
  if (
    normalizedPath === "/academie/reset-homeostasique/" ||
    normalizedPath === "/academie/comprendre-le-corps/reset-homeostasique/" ||
    normalizedPath === "/comprendre-le-corps/reset-homeostasique/" ||
    normalizedPath === "/reset-homeostasique/" ||
    normalizedPath === "/phytotherapie-reset/" ||
    normalizedPath === "/phytotherapie/"
  ) {
    return "/academie/reset-homeostasique/";
  }

  // 4. Protocoles → canonique = /academie/protocoles/
  // Les variantes /protocoles/..., /protocoles-systemiques/..., /phytotherapie-reset/... pointent canonique dessus
  if (
    normalizedPath === "/academie/protocoles/" ||
    normalizedPath === "/protocoles/" ||
    normalizedPath.startsWith("/protocoles/") ||
    normalizedPath.startsWith("/protocoles-systemiques/") ||
    normalizedPath.startsWith("/phytotherapie-reset/") ||
    normalizedPath === "/votre-pratique/" ||
    normalizedPath === "/parcours/"
  ) {
    return "/academie/protocoles/";
  }

  return normalizedPath;
}

function injectServerSEO(html: string, reqPath: string): { html: string; statusCode: number; xRobotsTag?: string } {
  try {
    const parsedUrl = new URL(reqPath || "/", "https://bloombybotanik.com");
    const pathOnly = parsedUrl.pathname || "/";
    const clean = pathOnly.replace(/\/$/, "") + "/";
    const normalized = clean === "//" ? "/" : clean;
    const queryPageRaw = parsedUrl.searchParams.get("page");
    const queryPageNum = queryPageRaw && /^\d+$/.test(queryPageRaw) ? parseInt(queryPageRaw, 10) : null;

    const ssrMods = ssrModulesCache;
    // 0. Recettes publiques crawlables (Hub, Catégories, Pagination & Fiches individuelles)
    if (
      ssrMods &&
      (pathOnly.startsWith("/recettes") || pathOnly.startsWith("/recettes/")) &&
      normalized !== "/recettes/culinaires/soupe-beaute-tremella/"
    ) {
      const cleanRecipePath = pathOnly.endsWith("/") ? pathOnly : pathOnly + "/";
      const isRecipeNoindex = isPathologyNoindexPath(cleanRecipePath);

      // 0.1 Fiche Recette Herbier Migrée
      const herbierRecipe = ssrMods.getHerbierRecipeByPath(cleanRecipePath);
      if (herbierRecipe) {
        const isIncomplete = !herbierRecipe.ingredients?.length || !herbierRecipe.instructions?.length;
        const isStrict = isRecipeNoindex || isIncomplete;
        const rendered = ssrMods.renderHerbierRecipePageHtml(herbierRecipe);
        return {
          html: finalizeRecipeSsrHtml(
            html,
            rendered,
            herbierRecipe.schemaType === 'Recipe' ? 'website' : 'article',
            false,
            isStrict,
            cleanRecipePath
          ),
          statusCode: 200,
          xRobotsTag: isStrict ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1",
        };
      }

      // 0.2 Fiche Recette Canonique
      const recipe = ssrMods.getRecipeByPath(cleanRecipePath);
      if (recipe) {
        const isIncomplete = !recipe.ingredients?.length || !recipe.instructions?.length;
        const isStrict = isRecipeNoindex || isIncomplete;
        const rendered = ssrMods.renderRecipePageHtml(recipe);
        return {
          html: finalizeRecipeSsrHtml(
            html,
            rendered,
            recipe.schemaType === 'Recipe' ? 'website' : 'article',
            false,
            isStrict,
            cleanRecipePath
          ),
          statusCode: 200,
          xRobotsTag: isStrict ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1",
        };
      }

      // 0.3 Hub /recettes/ (avec support ?page=N)
      if (cleanRecipePath === "/recettes/") {
        const pageNum = queryPageNum ?? 1;
        const totalHubPages = Math.max(1, Math.ceil((ssrMods.canonicalRecipesCount || 72) / 24));
        if (pageNum < 1 || pageNum > totalHubPages) {
          return {
            html: finalizeRecipeSsrHtml(
              html,
              {
                title: 'Recette introuvable — Erreur 404 | Bloom by BotaniK',
                metaDescription: 'Cette page du catalogue botanique est introuvable.',
                canonical: 'https://bloombybotanik.com/recettes/',
                jsonLd: '',
                bodyHtml: `<div class="max-w-3xl mx-auto px-6 py-20 text-center text-[#0F261E]"><h1>Recette introuvable — Erreur 404</h1><p>Cette page du catalogue botanique n&apos;existe pas.</p><p><a href="/recettes/">Retour au catalogue public des recettes</a></p></div>`,
              },
              'website',
              true,
              true,
              cleanRecipePath
            ),
            statusCode: 404,
            xRobotsTag: "noindex, nofollow",
          };
        }
        const hubRendered = ssrMods.renderHubPageHtml();
        if (pageNum > 1) {
          hubRendered.canonical = `https://bloombybotanik.com/recettes/?page=${pageNum}`;
          hubRendered.title = `${hubRendered.title.replace(" | Bloom", "")} (Page ${pageNum}) | Bloom`;
        }
        return {
          html: finalizeRecipeSsrHtml(html, hubRendered, 'website', false, false, cleanRecipePath),
          statusCode: 200,
        };
      }

      // 0.4 Catégories strictes & pagination bornée (/page/N/ ou ?page=N)
      if (cleanRecipePath === '/recettes/cosmetiques/' || /^\/recettes\/cosmetiques\/page\/\d+\/$/.test(cleanRecipePath)) {
        return {
          html: finalizeRecipeSsrHtml(
            html,
            {
              title: 'Cosmétique Botanique Maison : Macérâts, Sérums & Baumes',
              metaDescription: 'Sérums, huiles et soins capillaires préparés avec votre BloomLab®.',
              canonical: 'https://bloombybotanik.com/cosmetiques-naturels-diy/',
              jsonLd: '',
              bodyHtml: `<div class="max-w-3xl mx-auto px-6 py-20 text-center text-[#0F261E]"><h1>Cosmétique Botanique Maison</h1><p>Retrouvez l&apos;ensemble de nos formulations cosmétiques sur notre page dédiée.</p><p><a href="/cosmetiques-naturels-diy/">Accéder à Cosmétique maison</a></p></div>`,
            },
            'website',
            false,
            false,
            '/cosmetiques-naturels-diy/'
          ),
          statusCode: 200,
        };
      }

      const catMatch = cleanRecipePath.match(
        /^\/recettes\/(phytotherapie|gastronomie|culinaires|parcours-botaniques)\/(?:page\/(\d+)\/)?$/
      );
      if (catMatch) {
        const category = catMatch[1] as 'phytotherapie' | 'gastronomie' | 'culinaires' | 'parcours-botaniques';
        const pageNum = catMatch[2] ? parseInt(catMatch[2], 10) : (queryPageNum ?? 1);
        const renderedCat =
          category === 'phytotherapie' || category === 'gastronomie'
            ? ssrMods.renderHerbierCategoryPageHtml(category, pageNum)
            : ssrMods.renderCategoryPageHtml(category, pageNum);

        if (renderedCat) {
          if (!catMatch[2] && queryPageNum && queryPageNum > 1) {
            renderedCat.canonical = `https://bloombybotanik.com/recettes/${category}/?page=${queryPageNum}`;
          }
          return {
            html: finalizeRecipeSsrHtml(html, renderedCat, 'website', false, false, cleanRecipePath),
            statusCode: 200,
          };
        }
      }

      // 0.5 Toute route /recettes/* inconnue ou page hors bornes -> HTTP 404 réel
      return {
        html: finalizeRecipeSsrHtml(
          html,
          {
            title: 'Recette introuvable — Erreur 404 | Bloom by BotaniK',
            metaDescription: 'Cette fiche recette ou page du catalogue botanique est introuvable.',
            canonical: 'https://bloombybotanik.com/recettes/',
            jsonLd: '',
            bodyHtml: `<div class="max-w-3xl mx-auto px-6 py-20 text-center text-[#0F261E]"><h1>Recette introuvable — Erreur 404</h1><p>Cette fiche botanique n&apos;existe pas ou a été déplacée.</p><p><a href="/recettes/">Retour au catalogue public des recettes</a></p></div>`,
          },
          'website',
          true,
          true,
          cleanRecipePath
        ),
        statusCode: 404,
        xRobotsTag: "noindex, nofollow",
      };
    }

    const localeMatch = normalized.match(/^\/(en|de)(\/.*)?$/);
    const localePrefix = localeMatch ? localeMatch[1] : null;
    const baseNormalized = localeMatch ? (localeMatch[2] || "/") : normalized;

    let route: ServerSEORoute | undefined =
      getRouteMeta(normalized) ||
      SERVER_SEO_ROUTES[normalized] ||
      SERVER_SEO_ROUTES[pathOnly];
    if (!route && localePrefix) {
      const baseRoute = getRouteMeta(baseNormalized) || SERVER_SEO_ROUTES[baseNormalized];
      if (baseRoute) {
        route = {
          ...baseRoute,
          path: normalized,
          canonical: normalized,
          title:
            baseNormalized === "/bloomlab/" && localePrefix === "en"
              ? "BloomLab® — Precision Botanical Extractor & 100 Recipes | Bloom by BotaniK"
              : `${baseRoute.title} (${localePrefix.toUpperCase()})`,
        };
      }
    }
    let matchedPostSlug: string | null = null;

    // Résolution dynamique des articles & billets de blog depuis blogPosts.ts
    if (ssrMods && !route && (baseNormalized.startsWith("/articles/") || baseNormalized.startsWith("/blog/"))) {
      const slug = baseNormalized.replace(/^\/(?:articles|blog)\//, "").replace(/\/$/, "");
      const matchedPost = ssrMods.blogPosts.find((p: any) => p.slug === slug);
      if (matchedPost) {
        matchedPostSlug = matchedPost.slug;
        const postTitle = matchedPost.metaTitle?.fr || `${matchedPost.title?.fr || "Article Botanique"} | Bloom by BotaniK`;
        const postDesc = (matchedPost.metaDescription?.fr || matchedPost.excerpt?.fr || postTitle).slice(0, 158);
        const postImg = matchedPost.image?.startsWith("http")
          ? matchedPost.image.replace("https://bloombybotanik.com", "")
          : matchedPost.image?.startsWith("/")
            ? matchedPost.image
            : "/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg";
        const postImgSq = matchedPost.imageSquare?.startsWith("http")
          ? matchedPost.imageSquare.replace("https://bloombybotanik.com", "")
          : matchedPost.imageSquare?.startsWith("/")
            ? matchedPost.imageSquare
            : postImg;
        const postAlt = matchedPost.imageAlt || matchedPost.title?.fr || "Article Botanique Bloom";
        route = {
          path: normalized,
          canonical: `/articles/${matchedPost.slug}/`,
          title: postTitle,
          description: postDesc,
          image1200: postImg,
          image1080: postImgSq,
          alt: postAlt,
          type: "article",
          datePublished: matchedPost.date ? `${matchedPost.date}T08:00:00+01:00` : "2026-10-01T08:00:00+01:00",
          dateModified: matchedPost.date ? `${matchedPost.date}T08:00:00+01:00` : "2026-11-18T10:00:00+01:00",
          images: [{ url: postImg, alt: postAlt }],
        };
      }
    }

    // Résolution dynamique des fiches produits & herbiers valides
    if (ssrMods && !route && (baseNormalized.startsWith("/boutique/") || baseNormalized.startsWith("/produit/")) && baseNormalized !== "/boutique/") {
      const prodId = baseNormalized.replace(/^\/(?:boutique|produit)\//, "").replace(/\/$/, "");
      if (ssrMods.validProductIds.has(prodId)) {
        const sheetKey = prodId === "duo-argiles" ? "kit-reset" : prodId === "kit-hiver" ? "kit-bouclier-hiver" : prodId;
        const sheet = ssrMods.productSheets[sheetKey];
        if (sheet) {
          route = {
            path: normalized,
            canonical: `/boutique/${prodId}/`,
            title: `${sheet.name} | Bloom by BotaniK`,
            description: (sheet.tagline || sheet.description || sheet.name).slice(0, 158),
            image1200: "/images/og/bloomlab-extracteur-botanique-1200x630.jpg",
            image1080: "/images/og/bloomlab-extracteur-botanique-1080x1080.jpg",
            alt: sheet.name,
            type: "website",
            images: [{ url: sheet.image || "/images/og/bloomlab-extracteur-botanique-1200x630.jpg", alt: sheet.name }],
          };
        }
      }
    }

    if (ssrMods && !route && baseNormalized.startsWith("/academie/herbier/") && baseNormalized !== "/academie/herbier/") {
      const herbierSlug = baseNormalized.replace(/^\/academie\/herbier\//, "").replace(/\/$/, "");
      if (ssrMods.validHerbierSlugs.has(herbierSlug)) {
        route = buildFallbackRoute(normalized);
      }
    }

    if (!route) {
      return buildNotFoundSsrHtml(html, normalized);
    }

    const full1200 = `https://bloombybotanik.com${route.image1200}`;
    const full1080 = `https://bloombybotanik.com${route.image1080}`;
    const canonicalPath = resolveCanonicalPath(normalized, matchedPostSlug, localePrefix);
    const canonical = `https://bloombybotanik.com${canonicalPath}`;

    let updated = html;
    if (normalized !== "/") {
      updated = stripHomepageSpecificSchemas(updated, canonical, route.title, normalized);
    }

    // 1. Update Title
    updated = updated.replace(/<title>.*?<\/title>/i, `<title>${route.title}</title>`);

    // 2. Update Meta Description
    updated = updated.replace(/<meta\s+name=["']description["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="description" content="${route.description}" />`);

    // 3. Update OG Title, Description, URL, Type
    updated = updated.replace(/<meta\s+property=["']og:title["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:title" content="${route.title}">`);
    updated = updated.replace(/<meta\s+property=["']og:description["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:description" content="${route.description}">`);
    updated = updated.replace(/<meta\s+property=["']og:url["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:url" content="${canonical}">`);
    updated = updated.replace(/<meta\s+property=["']og:type["']\s+content=["'].*?["']\s*\/?>/i, `<meta property="og:type" content="${canonicalPath === "/bloomlab/" ? route.type : (route.type === "article" ? "article" : "website")}">`);

    // 4. Update OG Images Block cleanly
    const ogBlockRegex = /<!-- Primary OG Image[\s\S]*?<!-- Twitter Card -->/i;
    if (ogBlockRegex.test(updated)) {
      updated = updated.replace(
        ogBlockRegex,
        `<!-- Primary OG Image (1200x630) -->\n    <meta property="og:image" content="${full1200}">\n    <meta property="og:image:secure_url" content="${full1200}">\n    <meta property="og:image:type" content="image/jpeg">\n    <meta property="og:image:width" content="1200">\n    <meta property="og:image:height" content="630">\n    <meta property="og:image:alt" content="${route.alt}">\n    <!-- Secondary OG Image (1080x1080 Square Fallback) -->\n    <meta property="og:image" content="${full1080}">\n    <meta property="og:image:secure_url" content="${full1080}">\n    <meta property="og:image:type" content="image/jpeg">\n    <meta property="og:image:width" content="1080">\n    <meta property="og:image:height" content="1080">\n    <meta property="og:image:alt" content="${route.alt}">\n\n    <!-- Twitter Card -->`
      );
    }

    // 5. Update Canonical link, Robots & Self-Referencing Hreflang
    const isPrivateNoindex = [
      "/admin/", "/panier/", "/checkout/", "/commande/", "/compte/", "/activation/", "/en-attente/"
    ].some((prefix) => normalized.startsWith(prefix)) || normalized.startsWith("/newsletter/");
    const isPathologyNoindex = isPathologyNoindexPath(normalized) || Boolean(route.noindex);
    const isEnRoute = isEnLocalePath(normalized);
    const isNoindexRoute = isPrivateNoindex || isPathologyNoindex;

    const robotsValue = isNoindexRoute
      ? "noindex, nofollow"
      : isEnRoute
        ? "noindex, follow"
        : "index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1";
    if (/<meta\s+name=["']robots["'][^>]*>/i.test(updated)) {
      updated = updated.replace(/<meta\s+name=["']robots["'][^>]*>/i, `<meta name="robots" content="${robotsValue}" />`);
    } else {
      updated = updated.replace("</head>", `  <meta name="robots" content="${robotsValue}" />\n  </head>`);
    }

    if (/<link\s+rel=["']canonical["']\s+href=["'].*?["']\s*\/?>/i.test(updated)) {
      updated = updated.replace(/<link\s+rel=["']canonical["']\s+href=["'].*?["']\s*\/?>/i, `<link rel="canonical" href="${canonical}" />`);
    } else {
      updated = updated.replace("</head>", `  <link rel="canonical" href="${canonical}" />\n  </head>`);
    }

    updated = updated.replace(/<link\s+rel=["']alternate["']\s+hreflang=["'].*?["']\s+href=["'].*?["']\s*\/?>\s*/gi, "");
    const selfHreflang = `<link rel="alternate" hreflang="fr" href="${canonical}" />\n    <link rel="alternate" hreflang="x-default" href="${canonical}" />`;
    updated = updated.replace("</head>", `  ${selfHreflang}\n  </head>`);

    // 6. Update Twitter Cards
    updated = updated.replace(/<meta\s+name=["']twitter:title["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="twitter:title" content="${route.title}">`);
    updated = updated.replace(/<meta\s+name=["']twitter:description["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="twitter:description" content="${route.description}">`);
    updated = updated.replace(/<meta\s+name=["']twitter:image["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="twitter:image" content="${full1200}">`);
    updated = updated.replace(/<meta\s+name=["']twitter:image:alt["']\s+content=["'].*?["']\s*\/?>/i, `<meta name="twitter:image:alt" content="${route.alt}">`);

    // 7. Dynamic JSON-LD injection
    let schemaJson = "";
    if (normalized === "/recettes/culinaires/soupe-beaute-tremella/") {
      const recipeData = {
        "@context": "https://schema.org",
        "@type": "Recipe",
        "name": "L'Élixir de Beauté : La Soupe au Champignon des Neiges (Tremella) à la BloomLab",
        "description": route.description,
        "image": [full1200],
        "datePublished": "2026-11-18",
        "prepTime": "PT4H15M",
        "cookTime": "PT1H",
        "totalTime": "PT5H15M",
        "recipeYield": "800 ml (3 à 4 tasses)",
        "recipeCategory": "Atelier Culinaire · Recette MTC",
        "recipeCuisine": "Médecine Traditionnelle Chinoise",
        "keywords": "soupe tremella beauté, recette soupe champignon blanc MTC, bienfaits longan MTC, soupe tremella sommeil, poire ou pomme tisane, graines de lotus bienfaits, recette yin beauté, recette BloomLab, collagène végétal",
        "author": {
          "@type": "Organization",
          "name": "Bloom by BotaniK",
          "url": "https://bloombybotanik.com"
        }
      };
      schemaJson = JSON.stringify(recipeData);
    } else if (normalized === "/academie/reset-homeostasique/phycocyanine/") {
      const phycoRecipeData = {
        "@context": "https://schema.org",
        "@type": "Recipe",
        "name": "Phycocyanine & Reset Homéostasique : Le Bleu qui Réinitialise votre Biologie",
        "description": route.description,
        "image": [full1200],
        "datePublished": "2026-11-18",
        "prepTime": "PT10M",
        "cookTime": "PT1H",
        "totalTime": "PT1H10M",
        "recipeYield": "800 ml d'extrait liquide concentré",
        "recipeCategory": "Reset Homéostasique · Extraction Botanique",
        "keywords": "phycocyanine Reset Homéostasique, extraction phycocyanine BloomLab, recette spiruline MTC, bienfaits phycocyanine, protocole détox spiruline",
        "author": {
          "@type": "Organization",
          "name": "Bloom by BotaniK",
          "url": "https://bloombybotanik.com"
        }
      };
      schemaJson = JSON.stringify(phycoRecipeData);
    } else if (normalized === "/academie/pouvoir-cyclique-femme/") {
      const womenArticleData = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "Le Pouvoir Cyclique et Sacré de la Femme",
        "description": route.description,
        "image": [full1200],
        "datePublished": "2026-11-18",
        "dateModified": "2026-11-18",
        "isAccessibleForFree": true,
        "keywords": "manuscrit de Voynich femme, post-partum dépression naturelle, ménopause chute hormonale symptômes, sagesse féminine manuscrits hérétiques, biologie de la fécondation, plantes ménopause",
        "author": {
          "@type": "Organization",
          "name": "Bloom by BotaniK",
          "url": "https://bloombybotanik.com"
        },
        "publisher": {
          "@type": "Organization",
          "name": "Bloom by BotaniK",
          "url": "https://bloombybotanik.com"
        }
      };
      schemaJson = JSON.stringify(womenArticleData);
    } else if (route.type === "article") {
      const articleData: any = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": route.title,
        "description": route.description,
        "image": [full1200, full1080],
        "datePublished": (route as any).datePublished || "2026-09-01T08:00:00+02:00",
        "dateModified": (route as any).dateModified || "2026-11-18T10:00:00+01:00",
        "author": {
          "@type": "Organization",
          "name": "Bloom by BotaniK",
          "url": "https://bloombybotanik.com"
        },
        "publisher": {
          "@type": "Organization",
          "name": "Bloom by BotaniK",
          "logo": {
            "@type": "ImageObject",
            "url": "https://bloombybotanik.com/assets/img/logo-bloom-square-512.png",
            "width": 512,
            "height": 512
          }
        },
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": canonical
        }
      };

      if ((route as any).isPaywalled) {
        articleData.isAccessibleForFree = false;
        articleData.hasPart = {
          "@type": "WebPageElement",
          "isAccessibleForFree": false,
          "cssSelector": ".premium-paywall-content"
        };
      }

      schemaJson = JSON.stringify(articleData);
    } else if (route.type === "product" && canonicalPath === "/bloomlab/") {
      const isBloomLabProduct = route.sku === "BLOOMLAB-V2";
      const bloomLabImages = [
        "https://bloombybotanik.com/images/1.png",
        "https://bloombybotanik.com/images/2.png",
        "https://bloombybotanik.com/images/8.png",
        "https://bloombybotanik.com/img/produit/bloomlab-face-1200x1200.jpg"
      ];
      const productPayload: Record<string, any> = {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `${canonical}#product`,
        "name": isBloomLabProduct ? "BloomLab® — Extracteur Botanique de Précision" : route.title,
        "description": route.description,
        "image": isBloomLabProduct ? bloomLabImages : [full1080, full1200],
        "sku": route.sku || "BLOOM-PROD",
        "mpn": route.sku || "BLOOM-PROD",
        "brand": {
          "@type": "Brand",
          "name": "Bloom by BotaniK"
        },
        "offers": {
          "@type": "Offer",
          "url": canonical,
          "priceCurrency": "EUR",
          "price": route.price || "29.00",
          "priceValidUntil": "2026-12-31",
          "itemCondition": "https://schema.org/NewCondition",
          "availability": "https://schema.org/InStock",
          "seller": {
            "@type": "Organization",
            "name": "Bloom by BotaniK"
          },
          "shippingDetails": {
            "@type": "OfferShippingDetails",
            "shippingRate": {
              "@type": "MonetaryAmount",
              "value": (route.sku && route.sku.includes("BLOOMLAB")) ? "7.90" : "5.90",
              "currency": "EUR"
            },
            "shippingDestination": {
              "@type": "DefinedRegion",
              "addressCountry": "FR"
            },
            "deliveryTime": {
              "@type": "ShippingDeliveryTime",
              "handlingTime": {
                "@type": "QuantitativeValue",
                "minValue": 1,
                "maxValue": 2,
                "unitCode": "DAY"
              },
              "transitTime": {
                "@type": "QuantitativeValue",
                "minValue": 2,
                "maxValue": 4,
                "unitCode": "DAY"
              }
            }
          },
          "hasMerchantReturnPolicy": {
            "@type": "MerchantReturnPolicy",
            "applicableCountry": "FR",
            "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
            "merchantReturnDays": 14,
            "returnMethod": "https://schema.org/ReturnByMail",
            "returnFees": "https://schema.org/ReturnShippingFees"
          }
        }
      };
      schemaJson = JSON.stringify(productPayload);
    } else if (normalized === "/questions-frequentes/" || normalized === "/faq/") {
      const faqPageData = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": "https://bloombybotanik.com/questions-frequentes/#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Qu'est-ce que la charge allostatique ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "La charge allostatique est l'usure biologique accumulée par le corps lorsqu'il doit s'adapter trop souvent, trop longtemps, à trop de stress à la fois (émotionnels, hormonaux, inflammatoires, toxiques, métaboliques). Quand cette charge dépasse sa capacité de récupération, le corps ne revient plus à l'équilibre : c'est là que les symptômes s'installent. Analogie : Le problème n'est pas la paille qui a fait plier le dos de l'âne, mais le fardeau déjà présent sur son dos."
            }
          },
          {
            "@type": "Question",
            "name": "Quelle différence entre stress et charge allostatique ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Le stress est la réaction ponctuelle d'adaptation d'un organisme face à un défi immédiat. La charge allostatique est le prix cumulatif et silencieux de cette adaptation répétée dans le temps, lorsque les périodes de repos font défaut et que les systèmes de régulation finissent par s'épuiser."
            }
          },
          {
            "@type": "Question",
            "name": "Peut-on réduire sa charge allostatique ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Oui, en accompagnant le terrain biologique (profil de vulnérabilité génétique, épigénétique et allostatique) par des gestes de décharge ciblés : respecter le sommeil circadien, soutenir les voies d'élimination émonctorielles (foie, reins, intestins), apaiser les cascades inflammatoires de bas grade par des synergies végétales de haute précision et restaurer la variabilité du système nerveux autonome. Cette démarche ne remplace pas un avis médical."
            }
          },
          {
            "@type": "Question",
            "name": "Faut-il des compétences particulières en herboristerie pour utiliser BloomLab® ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Absolument pas. BloomLab® a été conçu pour guider chaque étape avec une ergonomie intuitive. Nos protocoles documentés et notre bibliothèque de recettes indiquent la température, le solvant adapté (eau, huile végétale ou glycérine végétale) et la durée indicative pour chaque plante."
            }
          },
          {
            "@type": "Question",
            "name": "Pourquoi une régulation thermique douce est-elle importante ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Certains principes végétaux (flavonoïdes, terpènes, polyphénols) sont sensibles à la chaleur excessive : au-delà de seuils variables selon les espèces, ils se dénaturent ou s'évaporent. La BloomLab® utilise une régulation thermique dont la valeur nominale annoncée par le fabricant est de ±0,5°C (sans certification métrologique par laboratoire tiers)."
            }
          },
          {
            "@type": "Question",
            "name": "Comment se déroule le nettoyage et l'entretien de l'appareil ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "La cuve en acier Inoxydable 304 certifié contact alimentaire et le panier filtrant micro-perforé se nettoient en moins de deux minutes à l'eau tiède avec un savon doux naturel. Un cycle d'auto-nettoyage rapide à l'eau chaude permet également un rinçage impeccable entre deux préparations botaniques."
            }
          },
          {
            "@type": "Question",
            "name": "La BloomLab presse-t-elle les graines pour extraire de l'huile ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Non — c'est un infuseur/extracteur basse température qui aromatise et extrait par macération contrôlée ; elle ne remplace pas une presse à huile."
            }
          },
          {
            "@type": "Question",
            "name": "Faut-il un temps d'adaptation pour maîtriser les réglages ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Oui, compter quelques préparations ; le guide 100 recettes, le démarrage rapide et les vidéos accompagnent les premiers cycles."
            }
          },
          {
            "@type": "Question",
            "name": "Quelle est la différence entre une tisane classique, un bain-marie et BloomLab® ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "L'eau bouillante d'une tisane classique fragilise certains arômes volatils tout en laissant peu extraits les composés liposolubles. Le bain-marie traditionnel est difficile à stabiliser à basse température. BloomLab® régule en continu la température, la durée et l'agitation douce en chambre fermée sans ébullition."
            }
          },
          {
            "@type": "Question",
            "name": "Quels solvants peut-on employer dans la cuve d'extraction ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Dans la cuve en acier inoxydable de la BloomLab®, vous pouvez employer de l'eau filtrée, des huiles végétales vierges, du beurre, de la glycérine végétale bio ainsi que de l'alcool alimentaire dans le respect strict du manuel : le programme prédéfini Tincture (71 °C / 160 °F et 4 h par défaut, réglable manuellement en température et durée selon la plante) s'applique aux préparations alcooliques (exemple du manuel ≥ 75 % vol. / 150 proof sans ajout d'eau ni de lécithine). Les vapeurs d'éthanol étant déjà inflammables à basse température (point d'éclair 13 °C pur, 21 °C à 70 %), travaillez uniquement en pièce bien ventilée, loin de toute flamme, couvercle verrouillé et entre MIN et MAX ; pour les dilutions hydro-alcooliques à l'eau (45° à 70°), utilisez un bocal hermétique hors appareil à l'abri de la chaleur et de toute flamme (ne pas chauffer d'alcool dilué à l'eau dans la cuve ; le bouton Sans chauffe est un mode à température non réglable réservé aux mélanges froids type vinaigrette). Ne jamais laisser l'appareil sans surveillance en fonctionnement ni lorsqu'il est branché."
            }
          },
          {
            "@type": "Question",
            "name": "Qu'appelle-t-on la méthode séquentielle A/B ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Certaines plantes nécessitent des températures ou des solvants distincts pour révéler toutes leurs vertus. La méthode séquentielle A/B permet d'extraire d'abord la fraction la plus sensible (fleurs tendres ou composés volatils du Sachet A à basse température), puis la fraction dense (racines, écorces ou résines du Sachet B à température supérieure), avant réunion synergique du Totum."
            }
          },
          {
            "@type": "Question",
            "name": "Quelles sont les trois dimensions d'usage au quotidien ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "1. Culinaire : huiles infusées gastronomiques, vinaigres botaniques et beurres aromatiques d'exception. 2. Cosmétique : sérums visage purs, macérats régénérants sans conservateurs synthétiques. 3. Systémique : protocoles d'extraits concentrés pour soutenir le terrain biologique et la vitalité naturelle."
            }
          },
          {
            "@type": "Question",
            "name": "Peut-on utiliser ses propres plantes du jardin ou de cueillette locale ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Oui, tout à fait ! BloomLab® est un instrument d'autonomie botanique. Vous pouvez utiliser vos propres récoltes séchées avec soin, des plantes d'herboristerie biologique certifiée, ou nos kits pré-dosés grade Totum."
            }
          },
          {
            "@type": "Question",
            "name": "Quels sont les délais d'expédition et de livraison ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Toutes les commandes sont expédiées sous 24 à 48 heures ouvrées depuis notre atelier logistique en France métropolitaine. La livraison est effectuée via Colissimo suivi à domicile ou en point relais Mondial Relay avec numéro de suivi en temps réel."
            }
          },
          {
            "@type": "Question",
            "name": "Quelle est la garantie de la machine BloomLab® ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "L'extracteur BloomLab® bénéficie de la garantie légale de conformité de 2 ans (UE), avec support et SAV basés en France."
            }
          },
          {
            "@type": "Question",
            "name": "Quels modes de paiement sont proposés ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Le règlement est traité par carte bancaire via Stripe et via PayPal selon les options affichées lors du passage en caisse (le paiement fractionné dépend de l'éligibilité PayPal proposée au checkout)."
            }
          },
          {
            "@type": "Question",
            "name": "Quelles sont les conditions de rétractation et de retour ?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Vous bénéficiez du droit légal de rétractation de 14 jours à compter de la réception, ainsi que d'une fenêtre commerciale d'essai de 30 jours selon les conditions détaillées sur la page Livraison & Retours."
            }
          }
        ]
      };
      schemaJson = JSON.stringify(faqPageData);
    }

    if (schemaJson) {
      const scriptTag = `<script type="application/ld+json" id="bloom-ssr-schema">\n${schemaJson}\n    </script>`;
      updated = updated.replace("</head>", `    ${scriptTag}\n  </head>`);
    }

    // 8. Semantic SSR Fallback inside #root for Googlebot & crawlers (cleanly replaced by React createRoot on hydration)
    if (!isNoindexRoute && /<div id=["']root["']><\/div>/i.test(updated)) {
      const escapeHtml = (val: string) =>
        val
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      const productSnippet = canonicalPath === "/bloomlab/" && route.type === "product" && route.price
        ? `<p><strong>Marque :</strong> Bloom by BotaniK · <strong>Prix :</strong> ${escapeHtml(route.price)} EUR · <strong>Disponibilité :</strong> En stock (expédition 24-48h depuis la France)</p>`
        : "";
      const summaryHtml = route.ssrSummaryHtml
        ? `<p style="font-size:15px;line-height:1.65;color:#2E3B30;margin-bottom:16px;">${escapeHtml(route.ssrSummaryHtml)}</p>`
        : "";
      const ssrImages = (route.images && route.images.length > 0)
        ? route.images
        : [{ url: route.image1200, alt: route.alt }];
      const imagesHtml = ssrImages
        .map((img) => {
          const absSrc = img.url.startsWith("http") ? img.url : `https://bloombybotanik.com${img.url}`;
          return `<figure style="margin:0;">
              <img src="${escapeHtml(absSrc)}" alt="${escapeHtml(img.alt)}" loading="eager" style="width:100%;height:auto;border-radius:12px;display:block;" />
              ${img.caption ? `<figcaption style="font-size:12px;color:#5A6659;margin-top:6px;">${escapeHtml(img.caption)}</figcaption>` : ""}
            </figure>`;
        })
        .join("\n            ");
      const ssrFallback = `<div id="root">
      <div class="bloom-ssr-fallback" style="max-width:960px;margin:0 auto;padding:32px 20px;font-family:Inter,system-ui,sans-serif;color:#1E2E25;background:#F9F6F0;">
        <header style="border-bottom:1px solid #E7DFD3;padding-bottom:16px;margin-bottom:24px;">
          <a href="/" style="font-weight:800;font-size:18px;color:#1E2E25;text-decoration:none;">Bloom by BotaniK</a>
          <nav aria-label="Navigation principale" style="margin-top:12px;display:flex;flex-wrap:wrap;gap:14px;font-size:14px;">
            <a href="/bloomlab/">Extracteur BloomLab®</a>
            <a href="/boutique/">Boutique</a>
            <a href="/boutique/kits/">Kits Plantes Bio</a>
            <a href="/boutique/duo-argiles/">Duo Argiles</a>
            <a href="/extraction-botanique/">Méthode A/B &amp; Extraction</a>
            <a href="/infusion-botanique-maison-comment-ca-marche/">Infusion Botanique</a>
            <a href="/guide-solvants/">Guide des Solvants</a>
            <a href="/recettes/">Recettes Botaniques</a>
            <a href="/recettes/culinaires/soupe-beaute-tremella/">Soupe Tremella</a>
            <a href="/academie/">Académie Bloom</a>
            <a href="/academie/pouvoir-cyclique-femme/">Pouvoir Cyclique Femme</a>
            <a href="/academie/reset-homeostasique/">Reset Homéostasique</a>
            <a href="/academie/reset-homeostasique/phycocyanine/">Phycocyanine 40°C</a>
            <a href="/academie/herbier/">Herbier Botanique</a>
            <a href="/blog/">Journal Botanique</a>
            <a href="/articles/">Articles &amp; Savoirs</a>
            <a href="/la-marque/">La Marque</a>
            <a href="/contact/">Contact</a>
          </nav>
        </header>
        <main>
          <h1 style="font-size:28px;font-weight:800;line-height:1.25;margin-bottom:12px;">${escapeHtml(route.h1 || route.title)}</h1>
          <p style="font-size:16px;line-height:1.6;margin-bottom:16px;">${escapeHtml(route.description)}</p>
          ${summaryHtml}
          ${productSnippet}
          <div class="bloom-ssr-gallery" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:20px 0;">
            ${imagesHtml}
          </div>
          <p style="font-size:14px;color:#0F261E;">Bloom by BotaniK conçoit l&apos;extracteur botanique de précision BloomLab® (inox 304, régulation thermique nominale ±0,5 °C annoncée par le fabricant, agitation douce) ainsi que des dossiers pédagogiques d&apos;extraction végétale pour préserver le Totum des plantes.</p>
          <nav aria-label="Explorer Bloom" style="margin-top:24px;padding-top:16px;border-top:1px solid #E7DFD3;">
            <h2 style="font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;margin-bottom:10px;">Explorer Bloom</h2>
            <ul style="list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:12px;font-size:14px;">
              <li><a href="/bloomlab/">Découvrir la BloomLab</a></li>
              <li><a href="/extraction-botanique/">Guide d&apos;extraction</a></li>
              <li><a href="/infusion-botanique-maison-comment-ca-marche/">Infusion Botanique</a></li>
              <li><a href="/remedes-naturels/">Préparations Maison</a></li>
              <li><a href="/academie/reset-homeostasique/">Reset Homéostasique</a></li>
              <li><a href="/guide-solvants/">Guide des Solvants</a></li>
              <li><a href="/academie/">Académie</a></li>
              <li><a href="/boutique/">Boutique</a></li>
            </ul>
          </nav>
        </main>
      </div>
    </div>`;
      updated = updated.replace(/<div id=["']root["']><\/div>/i, ssrFallback);
    }

    return {
      html: updated,
      statusCode: 200,
      xRobotsTag: isNoindexRoute
        ? "noindex, nofollow"
        : isEnRoute
          ? "noindex, follow"
          : "index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1",
    };
  } catch (err) {
    console.error("[injectServerSEO error]", err);
    return { html, statusCode: 200 };
  }
}

/* ----------------------------------------------------------------------------
 * CATCH-ALL SPA (APRÈS Vite)
 * -------------------------------------------------------------------------- */
function registerCatchAll(app: express.Express, isProd: boolean) {
  const distPath = path.join(process.cwd(), "dist");
  const distIndex = path.join(distPath, "index.html");
  const rootIndex = path.join(process.cwd(), "index.html");

  app.use(express.static(distPath, {
    index: false,
    maxAge: "1y",
    immutable: true,
  }));

  app.get("*", async (req, res, next) => {
    try {
      if (req.path.startsWith("/@") || req.path.startsWith("/src/") || req.path.startsWith("/node_modules/")) {
        if (!isProd) return next();
        return res.status(404).send("Not found");
      }
      if (req.path.startsWith("/api") || /\.[a-z0-9]{2,5}$/i.test(req.path)) {
        return next();
      }

      const normCatch = (req.path.replace(/\/$/, "") + "/").replace(/^\/\/$/, "/");
      const isPrivateRoute = [
        "/admin/", "/panier/", "/checkout/", "/commande/", "/compte/", "/activation/", "/en-attente/", "/newsletter/"
      ].some((prefix) => normCatch.startsWith(prefix));
      const catchRouteMeta = getRouteMeta(normCatch);
      const isStrictNoindexCatch = isPrivateRoute || isPathologyNoindexPath(normCatch) || Boolean(catchRouteMeta?.noindex);
      const xRobotsTag = isStrictNoindexCatch
        ? "noindex, nofollow"
        : isEnLocalePath(normCatch)
          ? "noindex, follow"
          : "index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1";

      await ensureSsrModules();

      if (isProd && fs.existsSync(distIndex)) {
        let rawHtml = fs.readFileSync(distIndex, "utf-8");
        const { html: finalHtml, statusCode, xRobotsTag: seoXRobotsTag } = injectServerSEO(rawHtml, req.originalUrl || req.path);
        return res.status(statusCode)
          .set({
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-cache, must-revalidate",
            "X-Robots-Tag": statusCode === 404 ? "noindex, nofollow" : (seoXRobotsTag || xRobotsTag),
          })
          .end(finalHtml);
      } else if (fs.existsSync(rootIndex)) {
        let rawHtml = fs.readFileSync(rootIndex, "utf-8");
        if (viteDevServer) {
          rawHtml = await viteDevServer.transformIndexHtml(req.originalUrl || req.path, rawHtml);
        } else {
          rawHtml = rawHtml.replace(/<script type="module" src="\/@vite\/client"><\/script>/g, '');
          rawHtml = rawHtml.replace(/<script\b[^>]*src=["']\/@vite\/client["'][^>]*><\/script>/gi, '');
        }
        const { html: finalHtml, statusCode, xRobotsTag: seoXRobotsTag } = injectServerSEO(rawHtml, req.originalUrl || req.path);
        return res.status(statusCode)
          .set({
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-cache, must-revalidate",
            "X-Robots-Tag": statusCode === 404 ? "noindex, nofollow" : (seoXRobotsTag || xRobotsTag),
          })
          .end(finalHtml);
      }
      return res.status(404).send("Index not found");
    } catch (err: any) {
      if (!isProd && viteDevServer) viteDevServer.ssrFixStacktrace(err);
      console.error("[CatchAll Error]", err);
      res.status(500).send("Internal Server Error");
    }
  });
}

/* ----------------------------------------------------------------------------
 * ERROR HANDLER GLOBAL
 * -------------------------------------------------------------------------- */
function errorHandler(err: any, req: express.Request, res: express.Response, next: express.NextFunction) {
  if (res.headersSent) return next(err);
  console.error("[Global Error]", req.method, req.originalUrl, err);
  res.status(err.status || 500).json({
    error: IS_PROD ? "Une erreur interne est survenue sur le serveur." : err.message || "Internal Server Error",
  });
}

/* ----------------------------------------------------------------------------
 * START + GRACEFUL SHUTDOWN + PROCESS SAFETY
 * -------------------------------------------------------------------------- */
async function startServer() {
  if (!IS_PROD) {
    app.get(["/blog/vieillissement-myeline-fgf17.html", "/blog/vieillissement-myeline-fgf17/index.html", "/blog/vieillissement-myeline-fgf17-clarte-mentale.html"], (req, res) => {
      res.set("Cache-Control", "no-store");
      res.redirect(301, "/blog/vieillissement-myeline-fgf17-clarte-mentale/");
    });
    app.get(["/protocoles/clarte-mentale.html", "/protocoles/myeline.html", "/protocoles/myeline/index.html"], (req, res) => {
      res.set("Cache-Control", "no-store");
      res.redirect(301, "/academie/protocoles/clarte-mentale/");
    });

    const vitePromise = setupVite(app)
      .then((vite) => {
        viteDevServer = vite;
        console.log("Vite middleware attached in dev");
        return vite;
      })
      .catch((err) => {
        console.error("[Vite setup error]", err);
        return null;
      });

    app.use(async (req, res, next) => {
      if (
        req.path.startsWith("/api/") ||
        req.path === "/health" ||
        req.path === "/robots.txt" ||
        req.path.startsWith("/sitemap") ||
        req.path === "/feed/google-merchant.xml"
      ) {
        return next();
      }
      const isViteOrStaticAsset =
        req.path.startsWith("/@") ||
        req.path.startsWith("/src/") ||
        req.path.startsWith("/node_modules/") ||
        req.path.startsWith("/__vite") ||
        req.path.startsWith("/images/") ||
        req.path.startsWith("/img/") ||
        req.path.startsWith("/assets/") ||
        req.path.startsWith("/videos/") ||
        /\.[a-z0-9]{1,8}$/i.test(req.path);
      if (!isViteOrStaticAsset) {
        return next();
      }
      const vite = viteDevServer || (await vitePromise);
      if (vite) {
        return vite.middlewares(req, res, next);
      }
      next();
    });
  }

  registerAppRoutes(app);

  registerCatchAll(app, IS_PROD);
  app.use(errorHandler);

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT} (${IS_PROD ? "production" : "development"})`);
    setTimeout(() => { ensureSsrModules(); }, 4000).unref();
  });

  const shutdown = (signal: string) => {
    console.log(`[Shutdown] ${signal} reçu, fermeture gracieuse…`);
    server.close(() => {
      console.log("[Shutdown] Fermeture propre terminée.");
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 10_000).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

process.on("unhandledRejection", (reason, promise) => {
  console.error("[Process Safety] Unhandled Rejection at:", promise, "reason:", reason);
});
process.on("uncaughtException", (err) => {
  console.error("[Process Safety] Uncaught Exception thrown:", err);
});

startServer().catch((err) => {
  console.error("Critical server startup error:", err);
  process.exit(1);
});
```

---

## index.html
Chemin : `index.html`

```html
<!doctype html>
<html lang="fr">
  <head>
    <!-- Google Tag Manager -->
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('consent', 'default', {
        'ad_storage': 'denied',
        'analytics_storage': 'denied',
        'ad_user_data': 'denied',
        'ad_personalization': 'denied',
        'wait_for_update': 500
      });
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer','GTM-P5SQVR66');
    </script>
    <!-- End Google Tag Manager -->
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    
    <!-- SEO & Botanical Extraction Narrative -->
    <title>Coffret Découverte BloomLab® | Extraction Botanique Maison</title>
    <meta name="description" content="Créez vos macérats huileux, soins cosmétiques frais et infusions concentrées en 2 h grâce au contrôle thermique au degré près (0-121 °C). Coffret complet." />
    <meta name="keywords" content="Coffret Découverte BloomLab, extracteur botanique, macérat huileux maison, soins cosmétiques frais, totum végétal, inoxy 304 sans PTFE" />
    <meta name="author" content="SAS GLOBSELL — Bloom by BotaniK®" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1" />
    <link rel="canonical" href="https://bloombybotanik.com/" />
    <link rel="preload" as="image" href="/img/produit/bloomlab-face-1200x1200.jpg" fetchpriority="high" />

    <!-- Favicons & Apple Touch Icons (Fond Solide Vert Forêt #0F261E pour Google Search) -->
    <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png">
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png">
    <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png">
    <link rel="shortcut icon" href="/favicon.ico">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <meta name="theme-color" content="#0F261E">
    <link rel="manifest" href="/site.webmanifest" />

    <!-- Open Graph / Facebook / WhatsApp / LinkedIn -->
    <meta property="og:site_name" content="Bloom by BotaniK®">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="fr_FR">
    <meta property="og:url" content="https://bloombybotanik.com/">
    <meta property="og:title" content="Coffret Découverte BloomLab® | Extraction Botanique Maison">
    <meta property="og:description" content="Créez vos macérats huileux, soins cosmétiques frais et infusions concentrées en 2 h grâce au contrôle thermique au degré près (0-121 °C). Coffret complet.">
    <!-- Primary OG Image (1200x630) -->
    <meta property="og:image" content="https://bloombybotanik.com/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg">
    <meta property="og:image:secure_url" content="https://bloombybotanik.com/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Coffret Découverte BloomLab® — Extracteur botanique de précision Bloom by BotaniK®">
    <!-- Secondary OG Image (1080x1080 Square Fallback for Google mobile snippet) -->
    <meta property="og:image" content="https://bloombybotanik.com/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg">
    <meta property="og:image:secure_url" content="https://bloombybotanik.com/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1080">
    <meta property="og:image:height" content="1080">
    <meta property="og:image:alt" content="Coffret Découverte BloomLab® — Bloom by BotaniK®">

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Coffret Découverte BloomLab® | Extraction Botanique Maison">
    <meta name="twitter:description" content="Créez vos macérats huileux, soins cosmétiques frais et infusions concentrées en 2 h grâce au contrôle thermique au degré près (0-121 °C). Coffret complet.">
    <meta name="twitter:image" content="https://bloombybotanik.com/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg">
    <meta name="twitter:image:alt" content="Coffret Découverte BloomLab® — Bloom by BotaniK®">
    
    <!-- Schema.org Organization, WebSite, Product & FAQPage (10 Q/R) -->
    <script type="application/ld+json" id="bloom-root-schema">
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": "https://bloombybotanik.com/#organization",
          "name": "Bloom by BotaniK",
          "legalName": "SAS GLOBSELL",
          "alternateName": ["Bloom by Botanik", "BloomBotanik", "BloomLab"],
          "url": "https://bloombybotanik.com",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "58 rue Monceau",
            "postalCode": "75008",
            "addressLocality": "Paris",
            "addressCountry": "FR"
          },
          "logo": {
            "@type": "ImageObject",
            "url": "https://bloombybotanik.com/assets/img/logo-bloom-square-512.png",
            "width": 512,
            "height": 512
          },
          "image": [
            "https://bloombybotanik.com/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg",
            "https://bloombybotanik.com/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg"
          ],
          "description": "Atelier de précision botanique à domicile par extraction thermique contrôlée, pour réaliser soins cutanés frais sur mesure, gastronomie botanique et rituels d'équilibre quotidien.",
          "sameAs": [
            "https://www.instagram.com/bloombybotanik/",
            "https://www.tiktok.com/@bloombybotanik",
            "https://www.youtube.com/@BloomByBotanik",
            "https://fr.pinterest.com/bloombybotanik",
            "https://www.facebook.com/profile.php?id=61577892110122",
            "https://www.amazon.fr/dp/B0F7GGTMNR"
          ]
        },
        {
          "@type": "WebSite",
          "@id": "https://bloombybotanik.com/#website",
          "url": "https://bloombybotanik.com",
          "name": "Bloom by BotaniK",
          "alternateName": ["Bloom by Botanik", "BloomBotanik", "BloomLab"],
          "publisher": {
            "@id": "https://bloombybotanik.com/#organization"
          },
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://bloombybotanik.com/academie/herbier/?q={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        },
        {
          "@type": "Product",
          "@id": "https://bloombybotanik.com/#product",
          "name": "Coffret Découverte BloomLab®",
          "description": "Extracteur botanique thermique à infusion contrôlée BloomLab® (modèle S4508B, cuve 100 % Inox 304 sans revêtement PTFE/PFAS, 0 à 121 °C, minuterie jusqu'à 12 h) avec 2 kits botaniques (2 × 50 g), accessoire de filtration fine et guide illustré 1er Cycle en 2 h.",
          "sku": "BLOOMLAB-S4508B-COFFRET",
          "mpn": "S4508B",
          "image": [
            "https://bloombybotanik.com/img/produit/bloomlab-face-1200x1200.jpg",
            "https://bloombybotanik.com/images/2.png",
            "https://bloombybotanik.com/images/3.png",
            "https://bloombybotanik.com/images/4.png"
          ],
          "brand": {
            "@type": "Brand",
            "name": "Bloom by BotaniK"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.3",
            "reviewCount": "7"
          },
          "offers": {
            "@type": "Offer",
            "url": "https://bloombybotanik.com/",
            "priceCurrency": "EUR",
            "price": "269.00",
            "availability": "https://schema.org/InStock",
            "itemCondition": "https://schema.org/NewCondition",
            "seller": {
              "@type": "Organization",
              "name": "SAS GLOBSELL"
            }
          }
        },
        {
          "@type": "FAQPage",
          "@id": "https://bloombybotanik.com/#faq",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "Quelle est la différence entre la BloomLab® et un blender chauffant ou un bain-marie ?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Contrairement au bain-marie approximatif ou aux blenders chauffants qui hachent les végétaux avec des lames broyeuses, la BloomLab® (modèle S4508B) est un extracteur botanique thermique à infusion contrôlée avec réglage au degré près (0 à 121 °C) et agitation douce sans lames pour préserver l'intégralité du spectre végétal (Totum) et faciliter la filtration."
              }
            },
            {
              "@type": "Question",
              "name": "Que puis-je préparer concrètement avec le Coffret Découverte ?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Le Coffret Découverte vous permet de préparer des macérats huileux, sérums visage sur mesure, baumes et huiles capillaires nourrissantes en cosmétique fraîche, ainsi que des huiles aromatisées, vinaigres botaniques, laits végétaux et infusions concentrées pour la gastronomie botanique et vos rituels de bien-être quotidiens."
              }
            },
            {
              "@type": "Question",
              "name": "Combien de temps dure un cycle d'extraction ?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "La minuterie de la BloomLab® est programmable de 30 minutes à 12 heures selon le type de préparation souhaité (par exemple dès 2 heures pour vos premiers macérats avec le guide inclus). Par sécurité, ne laissez jamais l'appareil sans surveillance en fonctionnement ni lorsqu'il est branché."
              }
            },
            {
              "@type": "Question",
              "name": "Quels liquides (bases d'extraction) sont compatibles avec la cuve ?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "La cuve en acier inoxydable 304 alimentaire accepte les huiles végétales vierges, l'eau filtrée et la glycérine végétale. Les préparations hydroalcooliques éventuelles (environ 10 % vol.) obéissent au cadre légal strict et sont strictement réservées aux personnes majeures dans le respect des consignes de sécurité."
              }
            },
            {
              "@type": "Question",
              "name": "L'appareil contient-il du plastique ou des revêtements antiadhésifs (PTFE / PFAS) ?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Non. La cuve est fabriquée à 100 % en acier inoxydable 304 de qualité alimentaire, sans revêtement antiadhésif PTFE ni PFAS et sans plastique immergé au contact des préparations chaudes."
              }
            },
            {
              "@type": "Question",
              "name": "Comment se nettoie la BloomLab® après utilisation ?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Une fois la cuve refroidie, videz les végétaux filtrés et nettoyez l'intérieur en Inox 304 à l'eau tiède avec une éponge douce ou le cycle de rinçage dédié, sans jamais immerger la base électrique ni le bloc moteur."
              }
            },
            {
              "@type": "Question",
              "name": "Combien de temps se conservent les soins cosmétiques préparés maison ?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Les soins huileux anhydres se conservent dans des flacons propres et désinfectés à l'abri de la lumière. Toute préparation contenant une phase aqueuse doit être conservée au réfrigérateur sur une durée courte. Réalisez systématiquement un test cutané préalable au pli du coude 24 à 48 h avant toute application."
              }
            },
            {
              "@type": "Question",
              "name": "Faut-il obligatoirement acheter les kits Bloom by BotaniK® pour utiliser la machine ?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Non. La BloomLab® fonctionne librement avec vos propres plantes séchées, herbes culinaires et huiles végétales de qualité. Les kits Bloom by BotaniK® (format 50 g) offrent un réassort prêt à l'emploi pratique et traçable."
              }
            },
            {
              "@type": "Question",
              "name": "La BloomLab® ou les plantes incluses remplacent-elles un avis médical ?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Non. La BloomLab® est un appareil domestique de préparation culinaire et cosmétique et ne constitue pas un dispositif médical. Les contenus associés ne remplacent en aucun cas une consultation ou un suivi médical."
              }
            },
            {
              "@type": "Question",
              "name": "Quelle est la garantie du Coffret Découverte et où est situé le service client ?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Le Coffret Découverte BloomLab® bénéficie de la garantie légale de 2 ans dans l'Union européenne ainsi que d'un essai de 30 jours. Le service client est assuré directement en France par SAS GLOBSELL (58 rue Monceau, 75008 Paris)."
              }
            }
          ]
        }
      ]
    }
    </script>

    <!-- Schema.org SiteNavigationElement (ItemList) pour Sitelinks Google -->
    <script type="application/ld+json" id="bloom-sitenav-schema">
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": "https://bloombybotanik.com/#site-navigation",
      "name": "Navigation Principale Bloom by BotaniK",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Accueil",
          "url": "https://bloombybotanik.com/",
          "item": {
            "@type": "SiteNavigationElement",
            "name": "Accueil",
            "url": "https://bloombybotanik.com/"
          }
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "BloomLab",
          "url": "https://bloombybotanik.com/bloomlab/",
          "item": {
            "@type": "SiteNavigationElement",
            "name": "BloomLab",
            "url": "https://bloombybotanik.com/bloomlab/"
          }
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Extraction Plantes",
          "url": "https://bloombybotanik.com/extraction-botanique/",
          "item": {
            "@type": "SiteNavigationElement",
            "name": "Extraction Plantes",
            "url": "https://bloombybotanik.com/extraction-botanique/"
          }
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": "Remèdes Naturels",
          "url": "https://bloombybotanik.com/remedes-naturels/",
          "item": {
            "@type": "SiteNavigationElement",
            "name": "Remèdes Naturels",
            "url": "https://bloombybotanik.com/remedes-naturels/"
          }
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": "Infusion Botanique",
          "url": "https://bloombybotanik.com/infusion-botanique-maison-comment-ca-marche/",
          "item": {
            "@type": "SiteNavigationElement",
            "name": "Infusion Botanique",
            "url": "https://bloombybotanik.com/infusion-botanique-maison-comment-ca-marche/"
          }
        },
        {
          "@type": "ListItem",
          "position": 6,
          "name": "Guide des Solvants",
          "url": "https://bloombybotanik.com/guide-solvants/",
          "item": {
            "@type": "SiteNavigationElement",
            "name": "Guide des Solvants",
            "url": "https://bloombybotanik.com/guide-solvants/"
          }
        },
        {
          "@type": "ListItem",
          "position": 7,
          "name": "Reset Corps",
          "url": "https://bloombybotanik.com/reset-homeostasique/",
          "item": {
            "@type": "SiteNavigationElement",
            "name": "Reset Corps",
            "url": "https://bloombybotanik.com/reset-homeostasique/"
          }
        },
        {
          "@type": "ListItem",
          "position": 8,
          "name": "Académie",
          "url": "https://bloombybotanik.com/academie/",
          "item": {
            "@type": "SiteNavigationElement",
            "name": "Académie",
            "url": "https://bloombybotanik.com/academie/"
          }
        },
        {
          "@type": "ListItem",
          "position": 9,
          "name": "Boutique",
          "url": "https://bloombybotanik.com/boutique/",
          "item": {
            "@type": "SiteNavigationElement",
            "name": "Boutique",
            "url": "https://bloombybotanik.com/boutique/"
          }
        }
      ]
    }
    </script>
    
    <!-- Hreflang & Sitemap -->
    <link rel="alternate" hreflang="fr" href="https://bloombybotanik.com/" />
    <link rel="alternate" hreflang="x-default" href="https://bloombybotanik.com/" />
    <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
    
    <!-- Fonts & Preloads : Cormorant Garamond (Éditorial) + Plus Jakarta Sans + Manrope/Inter -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        
    <link rel="preload" as="image" href="/img/produit/bloomlab-face-1200x1200.jpg" fetchpriority="high" />
    <link rel="preload" as="image" href="/images/logo_sidebar_1784886108085.png" />
    
    <!-- Initial Loader & Précision Botanique Base -->
    <style>
      body { background: #F9F6F0; margin: 0; font-family: 'Inter', system-ui, -apple-system, sans-serif; }
      .initial-loader { display: flex; justify-content: center; align-items: center; height: 100vh; width: 100vw; background: #F9F6F0; }
      .loader-logo { width: 80px; height: 80px; opacity: 0.5; animation: pulse 2s infinite; }
      @keyframes pulse { 0%, 100% { opacity: 0.3; transform: scale(0.95); } 50% { opacity: 0.6; transform: scale(1); } }
    </style>
  </head>
  <body>
    <!-- Google Tag Manager (noscript) -->
    <noscript>
      <iframe
        src="https://www.googletagmanager.com/ns.html?id=GTM-P5SQVR66"
        height="0"
        width="0"
        style="display:none;visibility:hidden">
      </iframe>
    </noscript>
    <!-- End Google Tag Manager (noscript) -->
    
    <!-- SEO Fallback Content (Noscript) -->
    <noscript>
      <div style="text-align:center; padding: 40px 20px; background: #F9F6F0; color: #0F261E;">
        <img 
          src="https://bloombybotanik.com/assets/img/produit/bloomlab-face-1200x1200.jpg" 
          alt="BloomLab, extracteur botanique domestique en acier inoxydable sur plan de travail en bois clair" 
          width="1200" 
          height="1200"
          loading="eager"
          style="max-width: 100%; height: auto; border-radius: 16px;"
        />
        <div role="heading" aria-level="2" style="font-family: 'Manrope', sans-serif; font-weight: 700; font-size: 1.5rem; margin-top: 20px;">BloomLab® : L'Ingénierie de l'Extraction Botanique de Précision</div>
        <p style="max-width: 600px; margin: 0 auto; font-family: 'Inter', sans-serif; font-size: 1.1rem; line-height: 1.6; color: #8A8177;">
          Reprenez votre autonomie botanique. Le séquençage botanique actif A/B pour révéler le Totum végétal intact et accompagner votre pratique à la maison.
        </p>
      </div>
    </noscript>
    
    <div id="root"></div>
    <script type="module" src="/src/boot.tsx"></script>
  </body>
</html>
```

---

## package.json
Chemin : `package.json`

```json
{
  "name": "bloom-by-botanik",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "build": "vite build && esbuild server.ts --platform=node --bundle --format=esm --outfile=dist/server.js --packages=external",
    "start": "node dist/server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^1.29.0",
    "@google/generative-ai": "^0.24.1",
    "@paypal/react-paypal-js": "^10.4.0",
    "@stripe/react-stripe-js": "^6.8.2",
    "@stripe/stripe-js": "^9.14.0",
    "@types/compression": "^1.8.1",
    "@types/multer": "^2.2.0",
    "@vitejs/plugin-react": "^5.0.4",
    "chart.js": "^4.5.1",
    "compression": "^1.8.2",
    "cors": "^2.8.6",
    "dotenv": "^17.2.3",
    "esbuild": "^0.28.1",
    "express": "^4.21.2",
    "firebase": "^12.16.0",
    "firebase-admin": "^14.2.0",
    "helmet": "^8.3.0",
    "jspdf": "^4.2.1",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "multer": "^2.2.0",
    "node-fetch": "2.7.0",
    "nodemailer": "^9.0.5",
    "react": "^19.0.0",
    "react-chartjs-2": "^5.3.1",
    "react-dom": "^19.0.0",
    "stripe": "^22.5.0",
    "uuid": "^11.1.1",
    "vite": "^6.2.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^22.14.0",
    "@types/nodemailer": "^8.0.1",
    "@types/react": "^19.2.18",
    "@types/react-dom": "^19.2.5",
    "autoprefixer": "^10.6.1",
    "http-server": "^14.1.1",
    "postcss": "^8.5.30",
    "tailwindcss": "^3.4.19",
    "tailwindcss-animate": "^1.0.7",
    "tsx": "^4.21.0",
    "typescript": "~5.8.2"
  }
}

```

---

## src/index.css
Chemin : `src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  /* ==========================================================================
     POLICES : Manrope pour les titres, Inter pour le corps
     ========================================================================== */
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-body: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-display: "Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  /* ==========================================================================
     PALETTE "PRÉCISION BOTANIQUE" & "VITAMINES" (AUDIT UX/UI)
     ========================================================================== */
  /* Fonds */
  --color-botanik-linen: #F9F6F0;   /* Fond principal Lin */
  --color-botanik-bg: #F9F6F0;      
  --color-botanik-cream: #F5F0E6;   /* Crème chaleureuse */
  --color-botanik-menu-bg: #FCFAF8; /* Fond menu élégant */
  --color-botanik-border: #E7DFD3;  /* Bordures douces */

  /* Verts (Structure & Ancrage) */
  --color-botanik-dark: #0F261E;    /* Vert Forêt Sombre (Texte / Fonds très sombres) */
  --vert-fonce: #1E2E25;            /* Vert profond pour textes forts */
  --vert-moyen: #4A5D4A;            /* Vert moyen pour sous-titres */
  --color-botanik-green: #0F261E;   /* Vert Profond (Signature) */
  --color-botanik-sage: #A8B8A0;    /* Sauge / Verveine (Sidebar, Footer, Hero) */
  --vert-clair-lisible: #7A8E7A;    /* Vert clair accessible (Ratio 4.6:1) */

  /* Échelle Orange (Action & Dynamisme) */
  --orange-energie: #E8772E;        /* CTA Principaux, Actions fortes */
  --orange-chaleur: #D4956A;        /* Accents, Badges, Liens */
  --orange-brume: #F5E6D8;          /* Fonds de cartes, Hover states */
  --color-botanik-ash: #8A8177;     /* Taupe / Gris Chaud */

  /* Animations */
  --animate-loading-bar: loading-bar 2s ease-in-out infinite;
  --animate-bounce-horizontal: bounce-horizontal 1.5s infinite;
}

@keyframes loading-bar { 0% { left: -100%; width: 100%; } 50% { left: 0%; width: 100%; } 100% { left: 100%; width: 100%; } }
@keyframes bounce-horizontal { 0%, 100% { transform: translateX(-25%); animation-timing-function: cubic-bezier(0.8, 0, 1, 1); } 50% { transform: translateX(0); animation-timing-function: cubic-bezier(0, 0, 0.2, 1); } }
@keyframes bloom-breath { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.03); opacity: 0.9; } }

/* ==========================================================================
   BASES & RESET
   ========================================================================== */
*, *::before, *::after { box-sizing: border-box; text-wrap: pretty; overflow-wrap: break-word; word-break: break-word; }
html { scroll-behavior: smooth; overflow-x: hidden !important; width: 100% !important; max-width: 100vw !important; touch-action: pan-y; -webkit-overflow-scrolling: touch; }
body {
  background-color: var(--color-botanik-bg);
  color: var(--vert-fonce);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden !important;
  width: 100% !important;
  max-width: 100vw !important;
  min-width: 320px;
  position: relative;
  touch-action: pan-y;
}
#root { overflow-x: hidden !important; width: 100% !important; max-width: 100vw !important; position: relative; }

@layer base { img, video, canvas, svg { max-width: 100%; height: auto; } }
header img[alt="Bloom by BotaniK"] { width: 44px !important; height: 44px !important; object-fit: contain; }

/* ==========================================================================
   CLASSES UTILITAIRES COULEURS
   ========================================================================== */
.bg-botanik-green { background-color: var(--color-botanik-green); }
.bg-botanik-sage { background-color: var(--color-botanik-sage); }
.bg-botanik-dark { background-color: var(--color-botanik-dark); }
.bg-orange-energie { background-color: var(--orange-energie); }
.bg-orange-brume { background-color: var(--orange-brume); }

.text-botanik-green { color: var(--color-botanik-green); }
.text-botanik-sage { color: var(--color-botanik-sage); }
.text-orange-energie { color: var(--orange-energie) !important; }
.text-orange-chaleur { color: var(--orange-chaleur) !important; }
.text-vert-moyen { color: var(--vert-moyen) !important; }

/* ==========================================================================
   TYPOGRAPHIE & HIÉRARCHIE (AUDIT : Loi de Von Restorff)
   ========================================================================== */
h1, h2, h3, h4, h5, h6, .h1, .h2, .h3, .h4, .h5, .h6, [class*="font-display"], .font-display {
  font-family: var(--font-display) !important;
  text-wrap: balance;
  color: var(--vert-fonce);
}

h1, .h1 { font-weight: 800 !important; line-height: 1.05; letter-spacing: -0.03em !important; font-size: clamp(2.1rem, 9vw, 3rem); }
@media (min-width: 1024px) { h1, .h1 { font-size: clamp(2.5rem, 5vw, 4.5rem); letter-spacing: -0.02em !important; } }

h2, .h2 { font-weight: 700 !important; line-height: 1.15; letter-spacing: -0.02em !important; font-size: clamp(1.6rem, 7vw, 2.2rem); }
@media (min-width: 1024px) { h2, .h2 { font-size: clamp(1.75rem, 3vw, 3rem); letter-spacing: -0.015em !important; } }

h3, .h3 { font-weight: 600 !important; line-height: 1.25; letter-spacing: -0.01em !important; font-size: clamp(1.25rem, 4vw, 1.6rem); }
h4, .h4 { font-weight: 600 !important; line-height: 1.3; font-size: clamp(1.1rem, 3vw, 1.35rem); }
h5, h6, .h5, .h6 { font-weight: 600 !important; line-height: 1.4; font-size: clamp(0.95rem, 2.5vw, 1.15rem); }

/* Corps de texte */
p, li, span, a, label, button, blockquote, dt, dd, th, td, input, textarea, select { font-family: var(--font-sans); }
p, li { font-size: 1rem; line-height: 1.7; max-width: 75ch; color: var(--vert-fonce); }

/* Sous-titres */
.intro-text, .subtitle, .subheading {
  font-size: clamp(1.05rem, 2vw, 1.25rem);
  line-height: 1.6;
  font-weight: 500;
  color: var(--vert-moyen) !important;
  font-style: italic;
}

/* Badges & Labels */
.label-caps, .badge-caps {
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.75rem;
}

/* Prix */
.price, [data-price], .price-currency, .currency, [class*="price-value"] {
  font-family: var(--font-display) !important;
  color: var(--vert-fonce);
  font-weight: 800;
}

/* ==========================================================================
   BOUTONS & CTA
   ========================================================================== */
.btn-primary, button[data-cta="cart"], .btn-add-to-cart {
  background-color: var(--orange-energie) !important;
  color: #FFFFFF !important;
  font-weight: 700 !important;
  letter-spacing: 0.02em;
  border-radius: 0.75rem !important;
  transition: background-color 0.2s ease, transform 0.15s ease, box-shadow 0.2s ease;
  box-shadow: 0 4px 14px rgba(232, 119, 46, 0.3);
}
.btn-primary:hover, button[data-cta="cart"]:hover, .btn-add-to-cart:hover {
  background-color: #D4651F !important;
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(232, 119, 46, 0.4);
}

.btn-secondary {
  background-color: transparent !important;
  color: var(--orange-energie) !important;
  border: 1px solid var(--orange-energie) !important;
  font-weight: 600 !important;
  transition: all 0.2s ease;
}
.btn-secondary:hover { background-color: var(--orange-brume) !important; }

/* ==========================================================================
   CARTES & COMPOSANTS
   ========================================================================== */
.rounded-organic { border-radius: 1rem !important; }
.rounded-organic-lg { border-radius: 1.25rem !important; }

.product-card, [data-product-card], .recipe-card, .card, .bloom-card {
  background-color: #FFFFFF !important;
  border: 1px solid var(--color-botanik-border) !important;
  border-radius: 1rem !important;
  box-shadow: 0 4px 20px rgba(30, 46, 37, 0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.product-card:hover, [data-product-card]:hover, .recipe-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(30, 46, 37, 0.08);
}

.badge-ecommerce-accent, .badge-new, .badge-sale {
  background-color: var(--orange-brume) !important;
  color: var(--orange-energie) !important;
  border: 1px solid var(--orange-chaleur) !important;
  border-radius: 9999px;
  font-weight: 700;
}

/* ==========================================================================
   LIENS & INTERACTIONS
   ========================================================================== */
p a:not([class*="btn"]):not([class*="button"]):not([class*="bg-"]):not([class*="rounded-full"]),
.prose a:not([class*="btn"]):not([class*="button"]):not([class*="bg-"]) {
  color: var(--orange-energie);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-color: var(--orange-energie);
  text-decoration-thickness: 1.5px;
  transition: color 0.2s ease, text-decoration-color 0.2s ease;
}
p a:hover, .prose a:hover { color: var(--vert-fonce); text-decoration-color: var(--vert-fonce); }

/* ==========================================================================
   SÉCURITÉ CONTRASTE (WCAG 2.1 AA+)
   ========================================================================== */
.btn-primary {
  color: #FFFFFF !important;
}

/* ==========================================================================
   BLOOM ACADÉMIE & FUNNEL
   ========================================================================== */
.academie-badge, .tag-education, .tag-level {
  background-color: rgba(168, 184, 160, 0.25) !important;
  color: var(--vert-fonce) !important;
  border: 1px solid rgba(168, 184, 160, 0.6) !important;
  border-radius: 9999px;
  font-weight: 700;
}

.academie-progress-bar { background-color: var(--vert-fonce); border-radius: 9999px; }
.academie-card-box { border-left: 4px solid var(--orange-energie); background-color: var(--orange-brume); border-radius: 0.75rem; }

.funnel-micro-cta {
  background-color: var(--orange-brume);
  color: var(--orange-energie);
  border: 1px solid var(--orange-chaleur);
  border-radius: 0.75rem;
  font-weight: 700;
  transition: all 0.2s ease;
}
.funnel-micro-cta:hover { background-color: var(--orange-energie); color: #FFFFFF; }
```

---

## tailwind.config.js
Chemin : `tailwind.config.js`

```js
import tailwindAnimate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        'botanik-linen': '#F9F6F0',
        'botanik-bg': '#F9F6F0',
        'botanik-cream': '#F5F0E6',
        'botanik-tan': '#D4C5B9',
        'botanik-ash': '#8A8177',
        'botanik-green': '#0F261E',
        'botanik-sage': '#A8B8A0',
        'botanik-orange': '#C8AB8A',
        'botanik-clay': '#C8AB8A',
        'botanik-border': '#E7DFD3',
        'botanik-dark': '#0F261E',
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [
    tailwindAnimate,
  ],
};

```

---

## src/boot.tsx
Chemin : `src/boot.tsx`

```typescript
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

const rootElement = document.getElementById('root');
if (rootElement) {
  rootElement.style.fontFamily = "'Manrope', sans-serif";
  createRoot(rootElement).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

```

---

## src/App.tsx
Chemin : `src/App.tsx`

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo } from 'react';
import {
  ShoppingBag,
  Menu,
  X,
  User,
  Calculator
} from 'lucide-react';
import { translations, Language } from './translations';
import Footer from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { PremiumModal } from './components/PremiumModal';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { CookieBanner } from './components/CookieBanner';
import { FloatingChat } from './components/FloatingChat';
import { LanguageSelector } from './components/LanguageSelector';
import { View, VIEW_PATHS } from './types';
import { BloomLogo } from './components/ui/BloomLogo';
import { NavigationSidebar } from './components/NavigationSidebar';
import { NavigationMenuTree } from './components/NavigationMenuTree';
import { ShippingMethod } from './lib/shippingUtils';

import HomeContent from './HomeContent';
import HerbariumContent from './HerbariumContent';
import StoreContent from './StoreContent';
import GuideContent from './GuideContent';
import CartContent from './CartContent';
import CheckoutFlow from './CheckoutFlow';
import ProductDetail from './ProductDetail';
import CulinarySection from './CulinarySection';
import TremellaBeautySoupRecipe from './TremellaBeautySoupRecipe';
import CosmeticsContent from './CosmeticsContent';
import LibraryLanding from './LibraryLanding';
import ActivationPage from './ActivationPage';
import LegalPages from './LegalPages';
import ChatContent from './ChatContent';
import AccountContent from './AccountContent';
import RecipesContent from './RecipesContent';
import PublicRecipeCatalog from './components/recipes/PublicRecipeCatalog';
import AdminDashboard from './components/AdminDashboard';
import ManifesteContent from './ManifesteContent';
import MachineLanding from './MachineLanding';
import PhytotherapyResetPage from './PhytotherapyResetPage';
import PhycocyanineResetRecipe from './PhycocyanineResetRecipe';
import PillarExtraction from './PillarExtraction';
import PillarInfusion from './PillarInfusion';
import PillarOil from './PillarOil';
import PillarAdaptogens from './PillarAdaptogens';
import SolventsGuide from './SolventsGuide';
import PendingContent from './PendingContent';
import IndexBisContent from './IndexBisContent';
import * as SEOArticlesExports from './SEOArticlesContent';
import { NewsletterPreferences } from './NewsletterPreferences';
import { AdminNewsletter } from './components/AdminNewsletter';
import BlogContent from './BlogContent';
import FaqContent from './FaqContent';
import ContactContent from './ContactContent';
import ArticlesContent from './ArticlesContent';
import PremiumInfoContent from './PremiumInfoContent';
import LexiqueContent from './LexiqueContent';
import TerrainPillar from './TerrainPillar';
import ExtractionCalculator from './components/ExtractionCalculator';
import ProtocolePsoriasisContent from './ProtocolePsoriasisContent';
import ProtocoleSiboContent from './ProtocoleSiboContent';
import ProtocoleMyelineContent from './ProtocoleMyelineContent';
import ProtocoleDecalcificationPinealeContent from './ProtocoleDecalcificationPinealeContent';
import BlogVieillissementMyelineContent from './BlogVieillissementMyelineContent';
import BloomAcademiePage from './BloomAcademiePage';
import Les4ArchitecturesContent from './Les4ArchitecturesContent';
import CommentLireModeleBloomContent from './CommentLireModeleBloomContent';
import WomenAcademy from './WomenAcademy';
import NeufAxesHistoriquesContent from './NeufAxesHistoriquesContent';
import ChargeAllostatiqueContent from './ChargeAllostatiqueContent';
import MetabolismeInsulineContent from './MetabolismeInsulineContent';
import ProtocolesSystemiquesContent from './ProtocolesSystemiquesContent';
import Module0ChocParadigmeContent from './academie/Module0ChocParadigmeContent';
import AxeA1EmonctoiresContent from './academie/AxeA1EmonctoiresContent';
import PillarPagesContent from './PillarPagesContent';
import { usePageSeo } from './hooks/usePageSeo';
import { trackAddToCart } from './utils/analytics';
import { getProductSheets } from './data/productDetailsData';
import { blogPosts } from './data/blogPosts';
import { plantsDatabase } from './data/therapeuticData';
import { unifiedBotanicalDatabase } from './data/unifiedBotanicalData';
import { updateDocumentSEO } from './utils/seoManager';

const PATH_VIEWS: Record<string, View> = {
  ...Object.fromEntries(
    Object.entries(VIEW_PATHS).flatMap(([view, path]) => {
      const withSlash = path.endsWith('/') ? path : `${path}/`;
      const withoutSlash = path.endsWith('/') ? path.slice(0, -1) : path;
      return [
        [path, view as View],
        [withSlash, view as View],
        [withoutSlash, view as View]
      ];
    })
  ),
  '/': 'indexbis',
  '/academie/axes/a1-emonctoires': 'axe-a1',
  '/academie/axes/a1-emonctoires/': 'axe-a1',
  '/academie/axes/a1': 'axe-a1',
  '/academie/axes/a1/': 'axe-a1',
  '/academie': 'academie',
  '/academie/': 'academie',
  '/academie/herbier': 'herbier',
  '/academie/herbier/': 'herbier',
  '/academie/bibliotheque': 'bibliotheque',
  '/academie/bibliotheque/': 'bibliotheque',
  '/remedes-naturels': 'remedes-naturels-maison-guide',
  '/remedes-naturels/': 'remedes-naturels-maison-guide',
  '/extraction-botanique': 'pillar-extraction',
  '/extraction-botanique/': 'pillar-extraction',
  '/totum-vegetal': 'totum-vegetal',
  '/totum-vegetal/': 'totum-vegetal',
  '/cosmetiques-naturels-diy': 'cosmetiques',
  '/cosmetiques-naturels-diy/': 'cosmetiques',
  '/cosmetique-maison': 'cosmetiques',
  '/cosmetique-maison/': 'cosmetiques',
  '/teintures-solvants': 'guide-solvants',
  '/teintures-solvants/': 'guide-solvants',
  '/academie/comprendre-le-corps': '4-architectures',
  '/academie/comprendre-le-corps/': '4-architectures',
  '/academie/comprendre-le-modele-bloom': 'comment-lire-modele-bloom',
  '/academie/comprendre-le-modele-bloom/': 'comment-lire-modele-bloom',
  '/comprendre-le-modele-bloom': 'comment-lire-modele-bloom',
  '/comprendre-le-modele-bloom/': 'comment-lire-modele-bloom',
  '/academie/comprendre-le-corps/comment-lire-le-modele-bloom': 'comment-lire-modele-bloom',
  '/academie/comprendre-le-corps/comment-lire-le-modele-bloom/': 'comment-lire-modele-bloom',
  '/comprendre-le-corps/comment-lire-le-modele-bloom': 'comment-lire-modele-bloom',
  '/comprendre-le-corps/comment-lire-le-modele-bloom/': 'comment-lire-modele-bloom',
  '/academie/comprendre-le-corps/4-architectures': '4-architectures',
  '/academie/comprendre-le-corps/4-architectures/': '4-architectures',
  '/comprendre-le-corps/4-architectures': '4-architectures',
  '/comprendre-le-corps/4-architectures/': '4-architectures',
  '/academie/comprendre-le-corps/7-terrains': 'terrain',
  '/academie/comprendre-le-corps/7-terrains/': 'terrain',
  '/comprendre-le-corps/7-terrains': 'terrain',
  '/comprendre-le-corps/7-terrains/': 'terrain',
  '/terrains': 'terrain',
  '/terrains/': 'terrain',
  '/academie/comprendre-le-corps/9-axes-historiques': '9-axes',
  '/academie/comprendre-le-corps/9-axes-historiques/': '9-axes',
  '/comprendre-le-corps/9-axes-historiques': '9-axes',
  '/comprendre-le-corps/9-axes-historiques/': '9-axes',
  '/academie/comprendre-le-corps/charge-allostatique': 'charge-allostatique',
  '/academie/comprendre-le-corps/charge-allostatique/': 'charge-allostatique',
  '/comprendre-le-corps/charge-allostatique': 'charge-allostatique',
  '/comprendre-le-corps/charge-allostatique/': 'charge-allostatique',
  '/academie/comprendre-le-corps/reset-homeostasique': 'phytotherapie-reset',
  '/academie/comprendre-le-corps/reset-homeostasique/': 'phytotherapie-reset',
  '/comprendre-le-corps/reset-homeostasique': 'phytotherapie-reset',
  '/comprendre-le-corps/reset-homeostasique/': 'phytotherapie-reset',
  '/academie/comprendre-le-corps/metabolisme-glucidique-insuline': 'metabolisme-insuline',
  '/academie/comprendre-le-corps/metabolisme-glucidique-insuline/': 'metabolisme-insuline',
  '/comprendre-le-corps/metabolisme-glucidique-insuline': 'metabolisme-insuline',
  '/comprendre-le-corps/metabolisme-glucidique-insuline/': 'metabolisme-insuline',
  '/protocoles': 'protocoles',
  '/protocoles/': 'protocoles',
  '/protocoles/psoriasis': 'protocole-psoriasis',
  '/protocoles/psoriasis/': 'protocole-psoriasis',
  '/protocoles/sibo': 'protocole-sibo',
  '/protocoles/sibo/': 'protocole-sibo',
  '/protocoles/clarte-mentale': 'protocole-myeline',
  '/protocoles/clarte-mentale/': 'protocole-myeline',
  '/protocoles/decalcification-pineale': 'protocole-decalcification-pineale',
  '/protocoles/decalcification-pineale/': 'protocole-decalcification-pineale',
  '/academie/protocoles': 'protocoles',
  '/academie/protocoles/': 'protocoles',
  '/academie/protocoles/psoriasis': 'protocole-psoriasis',
  '/academie/protocoles/psoriasis/': 'protocole-psoriasis',
  '/academie/protocoles/sibo': 'protocole-sibo',
  '/academie/protocoles/sibo/': 'protocole-sibo',
  '/academie/protocoles/clarte-mentale': 'protocole-myeline',
  '/academie/protocoles/clarte-mentale/': 'protocole-myeline',
  '/academie/protocoles/decalcification-pineale': 'protocole-decalcification-pineale',
  '/academie/protocoles/decalcification-pineale/': 'protocole-decalcification-pineale',
  '/bloomlab': 'machine',
  '/bloomlab/': 'machine',
  '/boutique/kits': 'boutique-kits',
  '/boutique/kits/': 'boutique-kits',
  '/abonnement': 'abonnement',
  '/abonnement/': 'abonnement',
  '/boutique/abonnements-numeriques': 'abonnement',
  '/boutique/abonnements-numeriques/': 'abonnement',
  '/abonnements-numeriques': 'abonnement',
  '/abonnements-numeriques/': 'abonnement',
  '/infusion-botanique': 'infusion-botanique',
  '/infusion-botanique/': 'infusion-botanique',
  '/infusion-botanique-maison-comment-ca-marche': 'infusion-botanique',
  '/infusion-botanique-maison-comment-ca-marche/': 'infusion-botanique',
  '/reset-homeostasique': 'reset-homeostasique',
  '/reset-homeostasique/': 'reset-homeostasique',
  '/lexique': 'lexique',
  '/lexique/': 'lexique',
  '/boutique/bloomlab': 'machine',
  '/boutique/bloomlab/': 'machine',
  '/boutique/bundle-apothicaire': 'product-detail',
  '/boutique/bundle-apothicaire/': 'product-detail',
  '/boutique/pack-signature': 'product-detail',
  '/boutique/pack-signature/': 'product-detail',
  '/boutique/kit-starter': 'product-detail',
  '/boutique/kit-starter/': 'product-detail',
  '/boutique/kit-nuit': 'product-detail',
  '/boutique/kit-nuit/': 'product-detail',
  '/boutique/kit-digestion': 'product-detail',
  '/boutique/kit-digestion/': 'product-detail',
  '/boutique/kit-articulaire': 'product-detail',
  '/boutique/kit-articulaire/': 'product-detail',
  '/boutique/kit-hiver': 'product-detail',
  '/boutique/kit-hiver/': 'product-detail',
  '/boutique/duo-argiles': 'product-detail',
  '/boutique/duo-argiles/': 'product-detail',
  '/phytotherapie-reset/protocole-psoriasis': 'protocole-psoriasis',
  '/phytotherapie-reset/protocole-psoriasis/': 'protocole-psoriasis',
  '/phytotherapie-reset/protocole-sibo': 'protocole-sibo',
  '/phytotherapie-reset/protocole-sibo/': 'protocole-sibo',
  '/protocoles-systemiques/protocole-sibo': 'protocole-sibo',
  '/protocoles-systemiques/protocole-sibo/': 'protocole-sibo',
  '/protocoles/myeline': 'protocole-myeline',
  '/protocoles/myeline/': 'protocole-myeline',
  '/phytotherapie-reset/protocole-clarte-mentale': 'protocole-myeline',
  '/phytotherapie-reset/protocole-clarte-mentale/': 'protocole-myeline',
  '/protocoles-systemiques/protocole-myeline': 'protocole-myeline',
  '/protocoles-systemiques/protocole-myeline/': 'protocole-myeline',
  '/blog/vieillissement-myeline-fgf17': 'blog-vieillissement-myeline',
  '/blog/vieillissement-myeline-fgf17/': 'blog-vieillissement-myeline',
  '/blog/vieillissement-myeline-fgf17-clarte-mentale': 'blog-vieillissement-myeline',
  '/blog/vieillissement-myeline-fgf17-clarte-mentale/': 'blog-vieillissement-myeline',
  '/blog/le-vieillissement-n-est-pas-une-fatalite': 'blog-vieillissement-myeline',
  '/blog/le-vieillissement-n-est-pas-une-fatalite/': 'blog-vieillissement-myeline',
};

const SEOArticles = ({ view, lang, t, onNavigate, isPremium, onRequireAuth }: { view: string; lang: Language; t: any; onNavigate?: (view: any, param?: string) => void; isPremium?: boolean; onRequireAuth?: () => void }) => {
  if (view === 'infusion-precision') return <SEOArticlesExports.InfusionPrecision lang={lang} t={t} onNavigate={onNavigate} />;
  if (view === 'totum-definition' || view === 'totum-vegetal') return <SEOArticlesExports.TotumDefinition lang={lang} t={t} onNavigate={onNavigate} />;
  if (view === 'solvants-extraction' || view === 'teinture-mere') return <SEOArticlesExports.SolvantsExtraction lang={lang} t={t} onNavigate={onNavigate} isPremium={isPremium} onRequireAuth={onRequireAuth} />;
  return null;
};

const CertificationCarousel = () => {
  const items = [
    { title: "Verre Borosilicate 3.3 Neutre", desc: "Zéro lixiviation, inertie totale aux solvants polaires" },
    { title: "Cuve Inox 304 Alimentaire", desc: "Eau filtrée, huiles végétales et glycérine selon les fiches" },
    { title: "Régulation Thermique 40–100°C", desc: "Spécification nominale fabricant, chauffe douce des composés sensibles" },
    { title: "Circulation Dynamique Active", desc: "Flux vortex continu, gradient d'extraction optimal" },
    { title: "Standard Totum BOTANIK", desc: "Spectre moléculaire complet non dénaturé" },
  ];
  return (
    <div className="w-full bg-[#1A2621] py-2.5 overflow-hidden border-b border-white/5">
      <div className="flex animate-marquee whitespace-nowrap gap-12 text-[11px] uppercase tracking-widest text-[#E8DCC4]/70 font-mono">
        {items.concat(items).map((item, idx) => (
          <div key={idx} className="inline-flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></span>
            <span className="font-bold text-[#FAF8F5]">{item.title}</span>
            <span className="text-[#E8DCC4]/50">— {item.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const VALID_PRODUCT_IDS = new Set([
  ...Object.keys(getProductSheets('fr')),
  'duo-argiles',
  'kit-hiver',
]);

const VALID_HERBIER_SLUGS = new Set([
  'chaga_vitality',
  'urtica_dioica',
  'melissa_officinalis',
  'curcuma_longa_poivre',
  'zingiber_officinale',
  'rosmarinus_officinalis',
  'lavandula_angustifolia',
  'artichaut',
  ...plantsDatabase.map((p) => p.plant_id),
  ...unifiedBotanicalDatabase.flatMap((u) => [u.id, u.slug || ''].filter(Boolean)),
]);

function resolveRouteState(rawPathname: string, rawSearch: string = ''): {
  view: View;
  productId?: string;
  slug?: string;
} {
  const cleanRaw = (rawPathname || '/').split('?')[0].split('#')[0] || '/';
  const localeMatch = cleanRaw.match(/^\/(en|de)(\/.*)?$/);
  const path = localeMatch ? (localeMatch[2] || '/') : cleanRaw;
  const norm = path === '/' ? '/' : path.endsWith('/') ? path : `${path}/`;

  if (norm === '/boutique/kits/') {
    return { view: 'boutique-kits' };
  }
  if (norm === '/bloomlab/' || norm === '/boutique/bloomlab/' || norm === '/produit/bloomlab/') {
    return { view: 'machine', productId: 'bloomlab' };
  }
  if ((norm.startsWith('/boutique/') && norm !== '/boutique/') || (norm.startsWith('/produit/') && norm !== '/produit/')) {
    const prod = norm.replace(/^\/(?:boutique|produit)\//, '').replace(/\/$/, '');
    if (VALID_PRODUCT_IDS.has(prod)) {
      return { view: 'product-detail', productId: prod };
    }
    return { view: 'not-found' };
  }
  if (norm === '/articles/') {
    return { view: 'articles', slug: '' };
  }
  if (norm.startsWith('/articles/')) {
    const slug = norm.replace(/^\/articles\//, '').replace(/\/$/, '');
    if (blogPosts.some((p) => p.slug === slug)) {
      return { view: 'articles', slug };
    }
    return { view: 'not-found' };
  }
  if (norm === '/blog/') {
    return { view: 'blog', slug: '' };
  }
  if (norm.startsWith('/blog/')) {
    if (PATH_VIEWS[norm]) {
      return { view: PATH_VIEWS[norm] };
    }
    const slug = norm.replace(/^\/blog\//, '').replace(/\/$/, '');
    if (blogPosts.some((p) => p.slug === slug)) {
      return { view: 'blog', slug };
    }
    return { view: 'not-found' };
  }
  if (norm.startsWith('/academie/herbier/') && norm !== '/academie/herbier/') {
    const herbierSlug = norm.replace(/^\/academie\/herbier\//, '').replace(/\/$/, '');
    if (VALID_HERBIER_SLUGS.has(herbierSlug)) {
      return { view: 'herbier', slug: herbierSlug };
    }
    return { view: 'not-found' };
  }
  if (norm.startsWith('/recettes')) {
    if (norm === '/recettes/') return { view: 'recettes-hub' };
    if (norm === '/recettes/culinaires/soupe-beaute-tremella/') return { view: 'recette-soupe-tremella' };
    if (norm.startsWith('/recettes/culinaires/')) {
      if (norm === '/recettes/culinaires/' || /^\/recettes\/culinaires\/page\/\d+\/$/.test(norm)) {
        return { view: 'recettes-culinaires' };
      }
      return { view: 'recette-detail' };
    }
    if (norm.startsWith('/recettes/cosmetiques/')) {
      if (norm === '/recettes/cosmetiques/' || /^\/recettes\/cosmetiques\/page\/\d+\/$/.test(norm)) {
        return { view: 'cosmetiques' };
      }
      return { view: 'recette-detail' };
    }
    if (norm.startsWith('/recettes/parcours-botaniques/')) {
      if (norm === '/recettes/parcours-botaniques/' || /^\/recettes\/parcours-botaniques\/page\/\d+\/$/.test(norm)) {
        return { view: 'recettes-parcours' };
      }
      return { view: 'recette-detail' };
    }
    if (norm.startsWith('/recettes/phytotherapie/')) {
      if (norm === '/recettes/phytotherapie/' || /^\/recettes\/phytotherapie\/page\/\d+\/$/.test(norm)) {
        return { view: 'recettes-phytotherapie' };
      }
      return { view: 'recette-detail' };
    }
    if (norm.startsWith('/recettes/gastronomie/')) {
      if (norm === '/recettes/gastronomie/' || /^\/recettes\/gastronomie\/page\/\d+\/$/.test(norm)) {
        return { view: 'recettes-gastronomie' };
      }
      return { view: 'recette-detail' };
    }
    return { view: 'recette-detail' };
  }

  if (PATH_VIEWS[norm]) {
    return { view: PATH_VIEWS[norm] };
  }

  if (norm === '/') {
    const params = new URLSearchParams(rawSearch || '');
    const viewParam = params.get('view');
    if (viewParam && viewParam in VIEW_PATHS) {
      return { view: viewParam as View };
    }
    return { view: 'indexbis' };
  }

  return { view: 'not-found' };
}

export default function App() {
  const initialRoute = useMemo(() => {
    if (typeof window !== 'undefined') {
      return resolveRouteState(window.location.pathname, window.location.search);
    }
    return { view: 'indexbis' as View };
  }, []);

  const [currentView, setCurrentView] = useState<View>(initialRoute.view);
  const [currentUrlPath, setCurrentUrlPath] = useState<string>(() =>
    typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : '/'
  );

  const [selectedLanguage, setSelectedLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const langParam = new URLSearchParams(window.location.search).get('lang');
      if (langParam === 'en' || langParam === 'de' || langParam === 'fr') {
        return langParam;
      }
      const p = window.location.pathname;
      if (p === '/en' || p.startsWith('/en/')) return 'en';
      if (p === '/de' || p.startsWith('/de/')) return 'de';
    }
    return 'fr';
  });
  const [selectedProduct, setSelectedProduct] = useState<string>(initialRoute.productId || 'bloomlab');
  const [selectedSlug, setSelectedSlug] = useState<string>(initialRoute.slug || '');
  const [selectedTerrain, setSelectedTerrain] = useState<string>('T1');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPremiumOpen, setIsPremiumOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('colissimo');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [savedAssessment, setSavedAssessment] = useState<any>(null);

  // Cart state
  const [cart, setCart] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('bloom-cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Auth and Subscription observer
  useEffect(() => {
    let unsubscribeDoc: (() => void) | null = null;
    let unsubscribeAuth: (() => void) | null = null;

    try {
      unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        if (unsubscribeDoc) {
          unsubscribeDoc();
          unsubscribeDoc = null;
        }
        if (currentUser) {
          try {
            const userRef = doc(db, 'users', currentUser.uid);
            unsubscribeDoc = onSnapshot(
              userRef,
              (snap) => {
                if (snap.exists()) {
                  const data = snap.data();
                  const hasPaid = Boolean(data?.isPremium) && (!data?.isPremiumUntil || new Date(data.isPremiumUntil).getTime() > Date.now());
                  setIsSubscribed(hasPaid);
                } else {
                  setIsSubscribed(false);
                }
              },
              () => {
                setIsSubscribed(false);
              }
            );
          } catch (err) {
            console.warn('[Firestore user listener error]', err);
            setIsSubscribed(false);
          }
        } else {
          setIsSubscribed(false);
        }
      });
    } catch (err) {
      console.warn('[Firebase Auth listener error]', err);
      setIsSubscribed(false);
    }

    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  // History sync
  useEffect(() => {
    const handlePopState = () => {
      const resolved = resolveRouteState(window.location.pathname, window.location.search);
      setCurrentView(resolved.view);
      setCurrentUrlPath(`${window.location.pathname}${window.location.search}`);
      if (resolved.productId) {
        setSelectedProduct(resolved.productId);
      }
      setSelectedSlug(resolved.slug || '');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const mainScrollRef = React.useRef<HTMLDivElement | null>(null);

  // Synchronize document SEO, Meta, OG images, Canonical & Hreflang
  usePageSeo({
    view: currentView,
    lang: selectedLanguage,
    productId: selectedProduct,
    slug: selectedSlug,
  });

  useEffect(() => {
    if (
      currentView === 'recettes' ||
      currentView === 'recettes-gratuites' ||
      currentView === 'recettes-hub' ||
      currentView === 'recettes-culinaires' ||
      currentView === 'recettes-cosmetiques' ||
      currentView === 'recettes-parcours' ||
      currentView === 'recettes-phytotherapie' ||
      currentView === 'recettes-gastronomie' ||
      currentView === 'recette-detail'
    ) {
      updateDocumentSEO(currentView, selectedLanguage);
    }
  }, [currentUrlPath, currentView, selectedLanguage]);

  // Ensure main Flexbox scroll container resets to top on view/route change
  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    window.scrollTo(0, 0);
  }, [currentView, selectedProduct, selectedSlug, currentUrlPath]);

  // Close mobile navigation drawer on Escape and restore focus to toggle button
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Scroll to top on view change
  const [selectedCosmeticId, setSelectedCosmeticId] = useState<string>('');

  const navigateTo = (view: View, param?: string) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
    if (view === 'blog' || view === 'articles') {
      setSelectedSlug(param || '');
    } else if (view === 'cosmetiques' || view === 'cosmetique-botanique' || view === 'recettes-cosmetiques') {
      setSelectedCosmeticId(param || '');
    } else if (param) {
      if (view === 'product-detail') setSelectedProduct(param);
      if (view === 'terrain') setSelectedTerrain(param);
    }
    if (view === 'chat' && (param === 'start' || param === 'new' || !param)) {
      setSavedAssessment(null);
    }
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    window.scrollTo(0, 0);
    const targetPath =
      view === 'recette-detail' && param && param.startsWith('/recettes/')
        ? param
        : view === 'product-detail' && param
        ? `/boutique/${param}/`
        : view === 'blog' && param
        ? `/blog/${param}/`
        : view === 'articles' && param
        ? `/articles/${param}/`
        : (VIEW_PATHS[view] || '/');
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ view, param }, '', targetPath);
    }
    setCurrentUrlPath(targetPath);
  };

  const addToCart = (product: any, quantity: number = 1) => {
    trackAddToCart({
      id: product.id,
      name: product.name,
      price: Number(product.price || 0),
      quantity,
      category: product.category || 'botanical_extraction',
    });
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      let updated;
      if (existing) {
        updated = prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      } else {
        updated = [...prev, { ...product, quantity }];
      }
      try {
        localStorage.setItem('bloom-cart', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart((prev) => {
      const updated = prev
        .map((item) => {
          if (item.id === id) {
            const q = item.quantity + delta;
            return q > 0 ? { ...item, quantity: q } : null;
          }
          return item;
        })
        .filter(Boolean);
      try {
        localStorage.setItem('bloom-cart', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem('bloom-cart', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const cartCount = useMemo(() => {
    return cart.reduce((total, item) => total + (item.quantity || 1), 0);
  }, [cart]);

  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + (item.price || 0) * (item.quantity || 1), 0);
  }, [cart]);

  const t = translations[selectedLanguage] || translations.fr;

  return (
    <div 
      style={{ fontFamily: "'Manrope', sans-serif" }}
      className="flex h-screen w-full overflow-hidden bg-[#F9F6F0] text-[#1B3022] font-sans selection:bg-botanik-green selection:text-white relative"
    >
      {/* 1. Left Persistent Sidebar (Desktop + Tablet >= 768px) */}
      <NavigationSidebar
        currentView={currentView}
        onNavigate={navigateTo}
        lang={selectedLanguage}
        setLang={setSelectedLanguage}
        cartCount={cartCount}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCalculator={() => setIsCalculatorOpen(true)}
      />

      {/* 2. Fluid Main Content Column inside Flexbox Shell */}
      <div
        ref={mainScrollRef}
        id="main-scroll-container"
        className="flex-1 min-w-0 w-full h-full overflow-y-auto overflow-x-hidden flex flex-col transition-all"
      >
        {/* Top Navigation Bar: Mobile Only (< 768px) */}
        <header className="md:hidden sticky top-0 z-[80] shrink-0 bg-[#0F261E] border-b border-white/15 transition-colors shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            {/* Left side: Brand Logo */}
            <a
              href="/"
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  navigateTo('indexbis');
                }
              }}
              className="flex items-center gap-2.5 text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E] group cursor-pointer shrink-0"
              id="brand-logo-btn"
              aria-label="Bloom by BotaniK - Accueil"
            >
              <BloomLogo variant="header" theme="dark" className="text-[#FAF7F2] group-hover:text-[#C8AB8A] transition-colors" />
              <div className="flex flex-col leading-tight uppercase text-[#FAF7F2] group-hover:text-[#C8AB8A] transition-colors">
                <span className="text-[9px] font-bold tracking-[0.22em] text-[#FAF7F2]/75">Bloom by</span>
                <span className="text-base font-black tracking-widest text-[#FAF7F2]">BotaniK</span>
              </div>
            </a>

            {/* Right side: Actions & Utilities */}
            <div className="flex items-center gap-2">
              <LanguageSelector
                lang={selectedLanguage}
                setLang={setSelectedLanguage}
                variant="mobile-header"
              />

              {user ? (
                <button
                  type="button"
                  onClick={() => navigateTo('account')}
                  className="p-2 text-[#FAF7F2]/85 hover:text-white hover:bg-white/10 rounded-full transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                  title={selectedLanguage === 'fr' ? 'Mon Compte' : selectedLanguage === 'de' ? 'Mein Konto' : 'My Account'}
                  aria-label={selectedLanguage === 'fr' ? 'Mon Compte' : selectedLanguage === 'de' ? 'Mein Konto' : 'My Account'}
                  id="mobile-account-btn"
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAuthOpen(true)}
                  className="p-2 text-[#FAF7F2]/85 hover:text-white hover:bg-white/10 rounded-full transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                  title={selectedLanguage === 'fr' ? 'Connexion' : selectedLanguage === 'de' ? 'Anmelden' : 'Login'}
                  aria-label={selectedLanguage === 'fr' ? 'Connexion' : selectedLanguage === 'de' ? 'Anmelden' : 'Login'}
                  id="mobile-login-btn"
                >
                  <User className="w-4 h-4 text-[#FAF7F2]" aria-hidden="true" />
                </button>
              )}

              {/* Shopping Cart Button */}
              <button
                type="button"
                onClick={() => navigateTo('cart')}
                className="relative p-2 bg-white/10 text-[#FAF7F2] hover:bg-white/20 border border-white/15 rounded-full transition-colors flex items-center justify-center shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                title={selectedLanguage === 'fr' ? 'Panier' : selectedLanguage === 'de' ? 'Warenkorb' : 'Cart'}
                aria-label={`${selectedLanguage === 'fr' ? 'Panier' : selectedLanguage === 'de' ? 'Warenkorb' : 'Cart'} (${cartCount})`}
                id="mobile-cart-btn"
              >
                <ShoppingBag className="w-4 h-4 text-[#FAF7F2]" aria-hidden="true" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#C8AB8A] text-[#0F261E] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-[#0F261E]">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile Menu Hamburger */}
              <button
                ref={mobileMenuButtonRef}
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="p-2 text-[#FAF7F2] hover:bg-white/10 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                aria-label={
                  mobileMenuOpen
                    ? selectedLanguage === 'fr' ? 'Fermer le menu' : selectedLanguage === 'de' ? 'Menü schließen' : 'Close menu'
                    : selectedLanguage === 'fr' ? 'Ouvrir le menu' : selectedLanguage === 'de' ? 'Menü öffnen' : 'Open menu'
                }
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                id="mobile-menu-toggle"
              >
                {mobileMenuOpen ? <X className="w-6 h-6 text-[#FAF7F2]" aria-hidden="true" /> : <Menu className="w-6 h-6 text-[#FAF7F2]" aria-hidden="true" />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <nav
              id="mobile-navigation-drawer"
              aria-label={
                selectedLanguage === 'fr'
                  ? 'Navigation mobile'
                  : selectedLanguage === 'de'
                  ? 'Mobile Navigation'
                  : 'Mobile navigation'
              }
              className="bg-[#0F261E] border-b border-white/15 px-4 pt-4 pb-24 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain animate-in slide-in-from-top-4 duration-300 shadow-2xl"
            >
              <NavigationMenuTree
                currentView={currentView}
                onNavigate={navigateTo}
                lang={selectedLanguage}
                variant="mobile"
                onItemSelect={() => setMobileMenuOpen(false)}
              />

              {/* Persistent Utility Footer inside Mobile Drawer */}
              <div className="mt-5 pt-4 border-t border-white/15 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsCalculatorOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-[#E8772E] hover:bg-[#D4651F] text-white font-bold text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label={
                    selectedLanguage === 'fr'
                      ? 'Calculateur de dilution (alcool 96° / eau)'
                      : selectedLanguage === 'de'
                      ? 'Verdünnungsrechner (96° Alkohol / Wasser)'
                      : 'Dilution calculator (96° alcohol / water)'
                  }
                >
                  <Calculator className="w-4 h-4 text-white" aria-hidden="true" />
                  <span>
                    {selectedLanguage === 'fr'
                      ? 'Calculatrice (dilution alcool / eau)'
                      : selectedLanguage === 'de'
                      ? 'Verdünnungsrechner'
                      : 'Dilution Calculator'}
                  </span>
                </button>

                <div className="flex items-center justify-between gap-2 pt-1">
                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        navigateTo('account');
                        setMobileMenuOpen(false);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-medium text-white hover:text-[#E8772E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                    >
                      <User className="w-4 h-4" aria-hidden="true" />
                      <span>{selectedLanguage === 'fr' ? 'Mon Compte' : selectedLanguage === 'de' ? 'Mein Konto' : 'My Account'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setIsAuthOpen(true);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-medium text-white hover:text-[#E8772E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                    >
                      <User className="w-4 h-4" aria-hidden="true" />
                      <span>{selectedLanguage === 'fr' ? 'Se connecter' : selectedLanguage === 'de' ? 'Anmelden' : 'Login'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      navigateTo('cart');
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-medium text-white hover:text-[#E8772E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#C8AB8A]" aria-hidden="true" />
                    <span>
                      {selectedLanguage === 'fr' ? 'Panier' : selectedLanguage === 'de' ? 'Warenkorb' : 'Cart'} ({cartCount})
                    </span>
                  </button>
                </div>
              </div>
            </nav>
          )}
        </header>

      {/* 3. Main Content Router */}
      <main className="flex-1 w-full min-w-0 transition-all">
        {currentView === 'home' || currentView === 'indexbis' ? (
          <IndexBisContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
            cart={cart}
            onAddToCart={addToCart}
            onUpdateCartQuantity={updateCartQuantity}
            onRemoveFromCart={removeFromCart}
          />
        ) : currentView === 'machine' ? (
          <MachineLanding onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'protocole-psoriasis' ? (
          <ProtocolePsoriasisContent
            isPremium={isSubscribed}
            onNavigate={navigateTo}
            onRequireAuth={() => setIsAuthOpen(true)}
            lang={selectedLanguage}
          />
        ) : currentView === 'protocole-sibo' ? (
          <ProtocoleSiboContent
            isPremium={isSubscribed}
            onNavigate={navigateTo}
            onRequireAuth={() => setIsAuthOpen(true)}
            lang={selectedLanguage}
          />
        ) : currentView === 'protocole-myeline' ? (
          <ProtocoleMyelineContent
            isPremium={isSubscribed}
            onNavigate={navigateTo}
            onRequireAuth={() => setIsAuthOpen(true)}
            lang={selectedLanguage}
          />
        ) : currentView === 'protocole-decalcification-pineale' ? (
          <ProtocoleDecalcificationPinealeContent
            isPremium={isSubscribed}
            onNavigate={navigateTo}
            onRequireAuth={() => setIsAuthOpen(true)}
            lang={selectedLanguage}
          />
        ) : currentView === 'blog-vieillissement-myeline' ? (
          <BlogVieillissementMyelineContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'academie' ? (
          <BloomAcademiePage
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'comment-lire-modele-bloom' ? (
          <CommentLireModeleBloomContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'women-academy' ? (
          <WomenAcademy
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'module-0' ? (
          <Module0ChocParadigmeContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'axe-a1' ? (
          <AxeA1EmonctoiresContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'protocoles' ? (
          <ProtocolesSystemiquesContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
            isPremium={isSubscribed}
            onRequireAuth={() => setIsAuthOpen(true)}
          />
        ) : currentView === '4-architectures' ? (
          <Les4ArchitecturesContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
            isPremium={isSubscribed}
            onRequireAuth={() => setIsAuthOpen(true)}
          />
        ) : currentView === '9-axes' || currentView === 'neuf-axes-historiques' || currentView === 'axe-a2' || currentView === 'axe-a3' || currentView === 'axe-a4' || currentView === 'axe-a5' || currentView === 'axe-a6' || currentView === 'axe-a7' || currentView === 'axe-a8' || currentView === 'axe-a9' ? (
          <NeufAxesHistoriquesContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'charge-allostatique' ? (
          <ChargeAllostatiqueContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'metabolisme-insuline' ? (
          <MetabolismeInsulineContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'reset-homeostasique' || currentView === 'phytotherapie-reset' || currentView === 'votre-pratique' || currentView === 'parcours' ? (
          <PhytotherapyResetPage
            onNavigate={navigateTo}
            lang={selectedLanguage}
            isPremium={false}
            user={user}
            onRequireAuth={() => setIsAuthOpen(true)}
          />
        ) : currentView === 'recette-phycocyanine' ? (
          <PhycocyanineResetRecipe
            lang={selectedLanguage}
            onNavigate={navigateTo}
          />
        ) : currentView === 'boutique' || currentView === 'boutique-kits' || currentView === 'kits-botaniques' ? (
          <StoreContent
            currentView={currentView}
            onNavigate={navigateTo}
            onAddToCart={addToCart}
            lang={selectedLanguage}
          />
        ) : currentView === 'product-detail' ? (
          <ProductDetail
            productId={selectedProduct}
            onBack={() => navigateTo('boutique')}
            onNavigate={navigateTo}
            onAddToCart={addToCart}
            lang={selectedLanguage}
          />
        ) : currentView === 'culinaire' || currentView === 'gastronomie-botanique' ? (
          <CulinarySection
            onNavigate={navigateTo}
            lang={selectedLanguage}
            onRequirePremium={() => setIsPremiumOpen(true)}
          />
        ) : currentView === 'recette-soupe-tremella' ? (
          <TremellaBeautySoupRecipe
            lang={selectedLanguage}
            onNavigate={navigateTo}
          />
        ) : currentView === 'cosmetiques' || currentView === 'cosmetique-botanique' || currentView === 'recettes-cosmetiques' ? (
          <CosmeticsContent
            isPremium={isSubscribed}
            initialPlantId={selectedCosmeticId}
            onNavigate={navigateTo}
            lang={selectedLanguage}
            onRequirePremium={() => setIsPremiumOpen(true)}
          />
        ) : currentView === 'herbier' || currentView === 'library' || currentView === 'herbarium' ? (
          <HerbariumContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
            isPremium={isSubscribed}
            onRequirePremium={() => {
              if (!user) {
                setIsAuthOpen(true);
              } else {
                navigateTo('abonnement');
              }
            }}
          />
        ) : currentView === 'library-landing' ? (
          <LibraryLanding onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'recettes' || currentView === 'recettes-gratuites' || currentView === 'recettes-hub' || currentView === 'recettes-culinaires' || currentView === 'recettes-parcours' || currentView === 'recettes-phytotherapie' || currentView === 'recettes-gastronomie' || currentView === 'recette-detail' ? (
          <PublicRecipeCatalog
            initialPath={currentUrlPath.split('?')[0] || '/recettes/'}
            initialSearch={currentUrlPath.includes('?') ? `?${currentUrlPath.split('?')[1]}` : ''}
            initialPlantId={selectedCosmeticId}
            onAppNavigate={navigateTo}
            onNavigate={(targetPath) => {
              setCurrentUrlPath(targetPath);
              const cleanOnly = targetPath.split('?')[0];
              if (cleanOnly === '/recettes/cosmetiques' || cleanOnly === '/recettes/cosmetiques/') {
                navigateTo('cosmetiques');
                return;
              }
              if (cleanOnly.startsWith('/recettes')) {
                const resolved = resolveRouteState(cleanOnly, targetPath.includes('?') ? `?${targetPath.split('?')[1]}` : '');
                if (resolved.view !== 'cosmetiques') {
                  setSelectedCosmeticId('');
                }
                setCurrentView(resolved.view);
              } else if (cleanOnly === '/') {
                navigateTo('indexbis');
              } else {
                const resolved = resolveRouteState(cleanOnly);
                if (resolved.view === 'product-detail' && resolved.productId) {
                  navigateTo('product-detail', resolved.productId);
                } else {
                  navigateTo(resolved.view);
                }
              }
            }}
            lang={selectedLanguage}
          />
        ) : currentView === 'cart' ? (
          <CartContent
            items={cart}
            onUpdateQuantity={updateCartQuantity}
            onRemove={removeFromCart}
            onBack={() => navigateTo('boutique')}
            onCheckout={() => navigateTo('checkout')}
            onNavigate={navigateTo}
            lang={selectedLanguage}
            shippingMethod={shippingMethod}
            setShippingMethod={(m: any) => setShippingMethod(m)}
          />
        ) : currentView === 'checkout' ? (
          <CheckoutFlow
            cart={cart}
            total={cartTotal}
            shippingMethod={shippingMethod}
            user={user}
            onSuccess={() => {
              setCart([]);
              localStorage.removeItem('bloom-cart');
              navigateTo('account');
            }}
            onCancel={() => navigateTo('cart')}
            lang={selectedLanguage}
          />
        ) : currentView === 'manifeste' || currentView === 'la-marque' ? (
          <ManifesteContent
            onBack={() => navigateTo('indexbis')}
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'activation' || currentView === 'activate-bloomlab' ? (
          <ActivationPage
            userId={user?.uid || null}
            onSuccess={() => navigateTo('account')}
            lang={selectedLanguage}
            onRequireAuth={() => setIsAuthOpen(true)}
          />
        ) : currentView === 'account' ? (
          <AccountContent
            user={user}
            onNavigate={navigateTo}
            lang={selectedLanguage}
            onLogout={() => signOut(auth)}
          />
        ) : currentView === 'chat' ? (
          <ChatContent
            isPremium={false}
            onNavigate={navigateTo}
            user={user || undefined}
            onRequireAuth={() => setIsAuthOpen(true)}
            onSaveAssessment={(results) => setSavedAssessment(results)}
            savedAssessment={savedAssessment}
            onResetAssessment={() => setSavedAssessment(null)}
            lang={selectedLanguage}
          />
        ) : currentView === 'blog' ? (
          <BlogContent
            lang={selectedLanguage}
            onNavigate={navigateTo}
            initialSlug={selectedSlug}
          />
        ) : currentView === 'articles' ? (
          <ArticlesContent
            lang={selectedLanguage}
            onNavigate={navigateTo}
            initialSlug={selectedSlug}
          />
        ) : currentView === 'faq' || currentView === 'questions-frequentes' ? (
          <FaqContent onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'contact' ? (
          <ContactContent onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'lexique' ? (
          <LexiqueContent onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'abonnement' || currentView === 'premium-info' ? (
          <PremiumInfoContent
            onNavigate={navigateTo}
            onAddToCart={addToCart}
            lang={selectedLanguage}
          />
        ) : currentView === 'totum-vegetal' || currentView === 'totum-definition' ? (
          <SEOArticlesExports.TotumDefinition lang={selectedLanguage} t={t} onNavigate={navigateTo} />
        ) : currentView === 'guide-solvants' ? (
          <SolventsGuide lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'pillar-extraction' || currentView === 'extraction-botanique' || currentView === 'guide-complet' || currentView === 'guide' || currentView === 'how_it_works' || currentView === 'comment-ca-marche' || currentView === 'infuseur-botanique' ? (
          <PillarExtraction lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'terrain' || currentView === '7-terrains' ? (
          <TerrainPillar
            terrainId={selectedTerrain}
            lang={selectedLanguage}
            onNavigate={navigateTo}
          />
        ) : currentView === 'hormese' || currentView === 'infusion-botanique' || currentView === 'infusion-botanique-maison-comment-ca-marche' || currentView === 'qu-est-ce-que-infusion' ? (
          <PillarInfusion lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'huile-infusee' || currentView === 'maceration-plantes' ? (
          <PillarOil lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'plantes-adaptogenes' ? (
          <PillarAdaptogens lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'pending' ? (
          <PendingContent onBack={() => navigateTo('indexbis')} lang={selectedLanguage} />
        ) : currentView === 'admin' ? (
          <AdminDashboard lang={selectedLanguage} />
        ) : currentView === 'newsletter-preferences' ? (
          <NewsletterPreferences
            subscriberId={user?.uid || 'guest'}
            lang={selectedLanguage}
          />
        ) : currentView === 'admin-newsletter' ? (
          <AdminNewsletter lang={selectedLanguage} />
        ) : currentView === 'legal' || currentView === 'cgv' || currentView === 'cgu' || currentView === 'privacy' || currentView === 'mentions' || currentView === 'returns' || currentView === 'withdrawal' ? (
          <LegalPages
            type={
              currentView === 'cgv'
                ? 'cgv'
                : currentView === 'privacy'
                ? 'privacy'
                : currentView === 'withdrawal' || currentView === 'returns'
                ? 'withdrawal'
                : currentView === 'mentions'
                ? 'mentions'
                : currentView === 'cgu'
                ? 'cgu'
                : 'terms'
            }
            onBack={() => navigateTo('indexbis')}
            lang={selectedLanguage}
          />
        ) : currentView === 'guide-complet-extraction-botanique-maison' || currentView === 'remedes-naturels-maison-guide' || currentView === 'remedes-naturels' || currentView === 'totum-vegetal-comprendre' || currentView === 'cosmetiques-naturels-diy' || currentView === 'phytotherapie-moderne-scientifique' ? (
          <PillarPagesContent pillar={currentView === 'remedes-naturels' ? 'remedes-naturels-maison-guide' : currentView} lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'not-found' ? (
          <div className="max-w-3xl mx-auto px-6 py-24 text-center text-[#1B3022] space-y-6">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8B6F47]">Erreur 404</p>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold">Page introuvable</h1>
            <p className="text-base text-[#1B3022]/75 max-w-xl mx-auto leading-relaxed">
              La page demandée n&apos;existe pas, a été supprimée ou son adresse a évolué.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <a
                href="/"
                onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); navigateTo('indexbis'); } }}
                className="px-6 py-3 rounded-xl bg-[#1B3022] text-white font-bold text-sm hover:opacity-90 transition-opacity"
              >
                Accueil Bloom
              </a>
              <a
                href="/bloomlab/"
                onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); navigateTo('machine'); } }}
                className="px-6 py-3 rounded-xl bg-white border border-[#1B3022]/20 text-[#1B3022] font-bold text-sm hover:border-[#1B3022]"
              >
                Découvrir BloomLab®
              </a>
              <a
                href="/boutique/"
                onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); navigateTo('boutique'); } }}
                className="px-6 py-3 rounded-xl bg-white border border-[#1B3022]/20 text-[#1B3022] font-bold text-sm hover:border-[#1B3022]"
              >
                Boutique
              </a>
              <a
                href="/recettes/"
                onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); navigateTo('recettes-hub'); } }}
                className="px-6 py-3 rounded-xl bg-white border border-[#1B3022]/20 text-[#1B3022] font-bold text-sm hover:border-[#1B3022]"
              >
                Catalogue des recettes
              </a>
            </div>
          </div>
        ) : (
          <SEOArticles view={currentView} lang={selectedLanguage} t={t} onNavigate={navigateTo} isPremium={isSubscribed} onRequireAuth={() => setIsAuthOpen(true)} />
        )}
      </main>

      {/* 4. Global Footer */}
      <Footer onNavigate={navigateTo} lang={selectedLanguage} />
      </div>

      {/* 5. Floating Interactive Elements & Modals */}
      <FloatingChat user={user} lang={selectedLanguage} />
      <CookieBanner lang={selectedLanguage} />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => setIsAuthOpen(false)}
      />

      <PremiumModal
        isOpen={isPremiumOpen}
        onClose={() => setIsPremiumOpen(false)}
        onUpgrade={() => {
          setIsPremiumOpen(false);
          navigateTo('abonnement');
        }}
      />

      {/* Extraction Calculator Modal */}
      {isCalculatorOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setIsCalculatorOpen(false)}
        >
          <div 
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <ExtractionCalculator onClose={() => setIsCalculatorOpen(false)} isModal />
          </div>
        </div>
      )}
    </div>
  );
}

```

---

## src/IndexBisContent.tsx
Chemin : `src/IndexBisContent.tsx`

```typescript
import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import SeoHead from './components/SeoHead';
import { PaymentBadges } from './components/PaymentBadges';
import seaMossImg from './assets/images/algue_sea_moss_sauvage_1796121930109.jpg';
import {
  HERO_GALLERY_MEDIA,
  HOME_COFFRET_INCLUDES,
  HOME_COMPARISON_ROWS,
  HOME_ENGINEERING_BLOCKS,
  HOME_FAQ_ITEMS,
  HOME_FAQ_SCHEMA,
  HOME_OFFERS,
  HOME_PILLARS,
  HOME_PRODUCT_SCHEMA,
  HOME_REFILL_PRODUCTS,
  HOME_SEO_DESCRIPTION,
  HOME_SEO_TITLE,
  HOME_UNIVERSES,
  HomeOfferOption,
  HomeUniverseId,
  RefillProductCard,
} from './data/homeCoffretContent';

export interface CartItemInput {
  id: string;
  name: string;
  price: number;
  quantity?: number;
  image?: string;
  category?: string;
  isSubscription?: boolean;
}

interface IndexBisContentProps {
  onNavigate: (view: any, id?: string) => void;
  lang?: string;
  scrollToId?: string;
  cart?: CartItemInput[];
  onAddToCart?: (product: CartItemInput, quantity?: number) => void;
  onUpdateCartQuantity?: (id: string, delta: number) => void;
  onRemoveFromCart?: (id: string) => void;
}

const HEADING_FONT: React.CSSProperties = {
  fontFamily: "'Cormorant Garamond', Georgia, serif",
};

const BODY_FONT: React.CSSProperties = {
  fontFamily: "'Plus Jakarta Sans', 'Manrope', system-ui, sans-serif",
};

function formatEuro(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}

export default function IndexBisContent({
  onNavigate,
  lang = 'fr',
  scrollToId,
  cart = [],
  onAddToCart,
  onUpdateCartQuantity,
  onRemoveFromCart,
}: IndexBisContentProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedOfferId, setSelectedOfferId] = useState<HomeOfferOption['id']>(
    'coffret-decouverte-bloomlab'
  );
  const [activeUniverseId, setActiveUniverseId] = useState<HomeUniverseId>('cosmetique');
  const [kitsPurchaseMode, setKitsPurchaseMode] = useState<'oneshot' | 'subscription'>('oneshot');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Fallback local cart state if parent props were omitted
  const [localCart, setLocalCart] = useState<CartItemInput[]>([]);
  const activeCart = onAddToCart ? cart : localCart;

  // Lead magnet booklet form state
  const [bookletEmail, setBookletEmail] = useState('');
  const [bookletConsent, setBookletConsent] = useState(false);
  const [bookletLoading, setBookletLoading] = useState(false);
  const [bookletSuccess, setBookletSuccess] = useState(false);
  const [bookletError, setBookletError] = useState<string | null>(null);

  useEffect(() => {
    if (!scrollToId) return;
    const el = document.getElementById(scrollToId);
    if (el) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  }, [scrollToId]);

  const selectedOffer = useMemo(
    () => HOME_OFFERS.find((o) => o.id === selectedOfferId) || HOME_OFFERS[0],
    [selectedOfferId]
  );

  const activeUniverse = useMemo(
    () => HOME_UNIVERSES.find((u) => u.id === activeUniverseId) || HOME_UNIVERSES[0],
    [activeUniverseId]
  );

  const activeGalleryMedia = HERO_GALLERY_MEDIA[selectedImageIdx] || HERO_GALLERY_MEDIA[0];

  const cartItemCount = useMemo(
    () => activeCart.reduce((acc, item) => acc + (item.quantity || 1), 0),
    [activeCart]
  );

  const cartTotalTTC = useMemo(
    () =>
      activeCart.reduce(
        (acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 1),
        0
      ),
    [activeCart]
  );

  const cartTotalHT = useMemo(() => cartTotalTTC / 1.2, [cartTotalTTC]);
  const cartVAT = useMemo(() => cartTotalTTC - cartTotalHT, [cartTotalTTC, cartTotalHT]);
  const cartAlma3x = useMemo(() => cartTotalTTC / 3, [cartTotalTTC]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddItemToCart = (item: CartItemInput) => {
    if (onAddToCart) {
      onAddToCart(item, 1);
    } else {
      setLocalCart((prev) => {
        const existing = prev.find((p) => p.id === item.id);
        if (existing) {
          return prev.map((p) =>
            p.id === item.id ? { ...p, quantity: (p.quantity || 1) + 1 } : p
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });
    }
    setIsCartOpen(true);
  };

  const handleStepQuantity = (id: string, delta: number) => {
    if (onUpdateCartQuantity) {
      onUpdateCartQuantity(id, delta);
      return;
    }
    setLocalCart((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, quantity: (p.quantity || 1) + delta } : p))
        .filter((p) => (p.quantity || 1) > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    if (onRemoveFromCart) {
      onRemoveFromCart(id);
      return;
    }
    setLocalCart((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddSelectedOffer = () => {
    handleAddItemToCart({
      id: selectedOffer.id,
      name: selectedOffer.title,
      price: selectedOffer.priceTTC,
      image: selectedOffer.image,
      category: 'bloomlab_hardware',
    });
  };

  const resolveRefillImage = (card: RefillProductCard): string => {
    if (card.imageKey === 'seaMoss') return seaMossImg;
    return card.imageUrl || '/img/produit/trio-pouches-1200x1200.jpg';
  };

  const handleAddRefillCard = (card: RefillProductCard) => {
    const isSub = Boolean(card.subscriptionId && kitsPurchaseMode === 'subscription');
    handleAddItemToCart({
      id: isSub && card.subscriptionId ? card.subscriptionId : card.id,
      name: isSub ? `${card.title} — Abonnement (-10 %)` : card.title,
      price: isSub && card.subscriptionPriceTTC ? card.subscriptionPriceTTC : card.priceTTC,
      image: resolveRefillImage(card),
      category: 'botanical_refill',
      isSubscription: isSub,
    });
  };

  const handleBookletSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = bookletEmail.trim();
    if (!cleanEmail) return;
    if (!bookletConsent) {
      setBookletError('Veuillez accepter de recevoir le livret et nos informations botaniques.');
      return;
    }
    setBookletLoading(true);
    setBookletError(null);
    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          source: 'livret_aube_nouveaux_paradigmes',
        }),
      });
      if (!response.ok) {
        throw new Error('Subscription request failed');
      }
      setBookletSuccess(true);
      setBookletEmail('');
    } catch {
      setBookletError(
        'Enregistrement momentanément indisponible. Vous pouvez écrire à contact@bloombybotanik.com.'
      );
    } finally {
      setBookletLoading(false);
    }
  };

  const resolvedLang: 'fr' | 'en' | 'de' = lang === 'en' ? 'en' : lang === 'de' ? 'de' : 'fr';

  return (
    <div style={BODY_FONT} className="min-h-screen bg-[#FAF7F2] text-[#1E2420] antialiased">
      <SeoHead
        title={HOME_SEO_TITLE}
        description={HOME_SEO_DESCRIPTION}
        canonical="https://bloombybotanik.com/"
        ogType="website"
        ogImage="https://bloombybotanik.com/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg"
        lang={resolvedLang}
        schemas={[HOME_PRODUCT_SCHEMA, HOME_FAQ_SCHEMA]}
      />

      {/* Bandeau d'annonce supérieur vert profond (#0F261E) */}
      <div className="bg-[#0F261E] text-[#FAF7F2] px-4 py-2 text-center text-[11px] sm:text-xs font-medium tracking-wide border-b border-white/10">
        <span>
          SAS GLOBSELL (Paris) · Expédition 24/48 h · Essai 30 jours · Garantie légale 2 ans · Paiement 3x sans frais avec Alma
        </span>
      </div>

      {/* =================================================================== */}
      {/* BLOC 1 — HEADER STICKY MINIMALISTE                                  */}
      {/* =================================================================== */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            style={HEADING_FONT}
            className="text-xl sm:text-2xl font-bold tracking-tight text-[#1B3B2B] whitespace-nowrap shrink-0"
          >
            Bloom by BotaniK®
          </a>

          <nav
            aria-label="Navigation page d'accueil"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#1E2420]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('la-bloomlab')}
              className="hover:text-[#1B3B2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              La BloomLab®
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('univers-usage')}
              className="hover:text-[#1B3B2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              3 Univers d&apos;Usage
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('kits-reassort')}
              className="hover:text-[#1B3B2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kits &amp; Réassort
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="hover:text-[#1B3B2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              FAQ
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Ouvrir le panier (${cartItemCount} articles)`}
              className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#D8CEC0] bg-white text-[#1E2420] hover:border-[#1B3B2B] transition-colors text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#1B3B2B]" aria-hidden="true" />
              <span className="hidden sm:inline">Panier</span>
              <span className="tabular-nums font-bold text-[#1B3B2B]">({cartItemCount})</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('offre-coffret')}
              className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 rounded-lg bg-[#1B3B2B] hover:bg-[#142D20] text-[#FAF7F2] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Commander le Coffret
            </button>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* BLOC 2 — HERO SECTION (CONVERSION & CHOIX DE OFFRE)                 */}
      {/* =================================================================== */}
      <section className="py-10 sm:py-14 lg:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Colonne gauche : Galerie interactive + Preuve vérifiée */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F0EAE0] border border-[#E5DDD0]">
              <img
                src={activeGalleryMedia.src}
                alt={activeGalleryMedia.alt}
                className="w-full h-full object-cover object-center transition-opacity duration-300"
              />
            </div>

            <div className="grid grid-cols-4 gap-3">
              {HERO_GALLERY_MEDIA.map((media, idx) => {
                const isActive = idx === selectedImageIdx;
                return (
                  <button
                    key={media.src}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={media.label}
                    className={`group text-left rounded-xl overflow-hidden border transition-all cursor-pointer bg-[#F0EAE0] ${
                      isActive
                        ? 'border-[#1B3B2B] ring-2 ring-[#1B3B2B]/20'
                        : 'border-[#E5DDD0] hover:border-[#5E806A]'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={media.src}
                        alt={media.alt}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs sm:text-sm text-[#1E2420]/85 border-t border-[#E5DDD0]">
              <div className="inline-flex items-center gap-1.5 font-semibold text-[#1B3B2B]">
                <Star className="w-4 h-4 fill-[#B58428] text-[#B58428]" aria-hidden="true" />
                <span>Note moyenne 4,3/5 sur avis clients vérifiés</span>
              </div>
              <span className="text-[#5E806A] font-medium">
                Cuve Inox 304 sans PTFE/PFAS · Garantie légale 2 ans
              </span>
            </div>
          </div>

          {/* Colonne droite : Proposition de valeur + Sélecteur Coffret vs Appareil seul */}
          <div id="offre-coffret" className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
                Atelier de Précision Botanique · Modèle S4508B
              </p>

              <h1
                style={HEADING_FONT}
                className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1B3B2B] leading-[1.08]"
              >
                Coffret Découverte BloomLab® : l&apos;atelier de précision botanique à domicile.
              </h1>

              <p className="text-base sm:text-lg text-[#1E2420]/85 leading-relaxed">
                Réalisez vos macérats huileux, soins cutanés frais et infusions concentrées en 2 h
                grâce au contrôle thermique au degré près (0 à 121 °C) et à l&apos;agitation douce
                sans lames broyeuses, pour préserver l&apos;intégralité du spectre végétal (Totum).
              </p>
            </div>

            {/* Sélecteur interactif de l'offre */}
            <div className="space-y-3" role="radiogroup" aria-label="Choisir votre formule BloomLab">
              {HOME_OFFERS.map((offer) => {
                const isSelected = offer.id === selectedOfferId;
                return (
                  <button
                    key={offer.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedOfferId(offer.id)}
                    className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white border-[#1B3B2B] ring-2 ring-[#1B3B2B]/15 shadow-sm'
                        : 'bg-[#F0EAE0]/70 border-[#E5DDD0] hover:border-[#5E806A]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-1 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                              : 'border-[#8D8477] bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" aria-hidden="true" />}
                        </span>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-base text-[#1B3B2B]">
                              {offer.title}
                            </span>
                            {offer.badgeText && (
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B58428]">
                                · {offer.badgeText}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-[#1E2420]/75 leading-relaxed">
                            {offer.description}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-xl sm:text-2xl font-bold text-[#1B3B2B]">
                          {formatEuro(offer.priceTTC)}
                        </div>
                        <div className="text-[11px] font-medium text-[#1E2420]/65">
                          TTC ({formatEuro(offer.priceHT)} HT)
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#E5DDD0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E806A] font-medium tabular-nums">
                      <span>Ou 3 × {formatEuro(offer.alma3x)} TTC sans frais avec Alma</span>
                      <span>En stock · France</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* CTA Principal Dynamique */}
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={handleAddSelectedOffer}
                className="w-full py-4 px-6 rounded-xl bg-[#1B3B2B] hover:bg-[#142D20] text-[#FAF7F2] font-semibold text-base sm:text-lg transition-colors flex items-center justify-center gap-3 shadow-sm cursor-pointer tabular-nums"
              >
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                <span>Ajouter au panier — {formatEuro(selectedOffer.priceTTC)} TTC</span>
              </button>

              <p className="text-xs sm:text-sm text-center text-[#1E2420]/75 font-medium">
                Expédition sous 24/48 h · Essai 30 jours · Paiement sécurisé Stripe, PayPal &amp; Alma 3x · SAV français (Paris)
              </p>

              <div className="pt-1">
                <PaymentBadges />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 3 — LES 5 PILIERS DE LA BLOOMLAB®                              */}
      {/* =================================================================== */}
      <section id="la-bloomlab" className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
              La BloomLab® (S4508B)
            </p>
            <h2
              style={HEADING_FONT}
              className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
            >
              Cinq piliers d&apos;extraction pour vos préparations botaniques maison
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {HOME_PILLARS.map((pillar) => (
              <article
                key={pillar.index}
                className="p-5 rounded-2xl bg-[#F0EAE0]/65 border border-[#E5DDD0] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <span className="text-xs font-semibold tracking-widest text-[#B58428] tabular-nums">
                    {pillar.index}
                  </span>
                  <h3
                    style={HEADING_FONT}
                    className="text-xl font-bold text-[#1B3B2B] leading-snug"
                  >
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#1E2420]/80 leading-relaxed">{pillar.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 4 — TABLEAU COMPARATIF                                         */}
      {/* =================================================================== */}
      <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#F0EAE0]/50 border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
              Comparatif Technique
            </p>
            <h2
              style={HEADING_FONT}
              className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
            >
              Pourquoi choisir l&apos;extraction contrôlée BloomLab® ?
            </h2>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E5DDD0] bg-white">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5DDD0] bg-[#FAF7F2]">
                  <th className="py-4 px-5 text-xs font-semibold uppercase tracking-wider text-[#1E2420]/70">
                    Critère
                  </th>
                  <th className="py-4 px-5 text-xs font-semibold uppercase tracking-wider text-[#1E2420]/70">
                    Méthode Traditionnelle (Soleil / Bain-marie)
                  </th>
                  <th className="py-4 px-5 text-xs font-semibold uppercase tracking-wider text-[#1E2420]/70">
                    Robot Ménager Classique
                  </th>
                  <th className="py-4 px-5 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] bg-[#1B3B2B]">
                    Coffret Découverte BloomLab®
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DDD0] text-sm">
                {HOME_COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion}>
                    <td className="py-4 px-5 font-semibold text-[#1B3B2B]">{row.criterion}</td>
                    <td className="py-4 px-5 text-[#1E2420]/75">{row.traditional}</td>
                    <td className="py-4 px-5 text-[#1E2420]/75">{row.blender}</td>
                    <td className="py-4 px-5 font-semibold text-[#1B3B2B] bg-[#1B3B2B]/[0.04]">
                      {row.bloomlab}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 5 — INGÉNIERIE & MATÉRIAUX                                     */}
      {/* =================================================================== */}
      <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
              Ingénierie &amp; Matériaux
            </p>
            <h2
              style={HEADING_FONT}
              className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
            >
              Maîtrise thermique, agitation douce et pureté de l&apos;Inox 304
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {HOME_ENGINEERING_BLOCKS.map((block) => (
              <div
                key={block.title}
                className="p-6 sm:p-7 rounded-2xl bg-white border border-[#E5DDD0] flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div
                    style={HEADING_FONT}
                    className="text-3xl sm:text-4xl font-bold text-[#B58428] tabular-nums"
                  >
                    {block.metric}
                  </div>
                  <h3 style={HEADING_FONT} className="text-2xl font-bold text-[#1B3B2B]">
                    {block.title}
                  </h3>
                  <p className="text-sm text-[#1E2420]/80 leading-relaxed">{block.description}</p>
                </div>
                <p className="pt-3 border-t border-[#E5DDD0] text-xs font-medium text-[#5E806A]">
                  {block.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 6 — TROIS UNIVERS D'USAGE QUOTIDIENS (ONGLETS INTERACTIFS)     */}
      {/* =================================================================== */}
      <section
        id="univers-usage"
        className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#F0EAE0]/60 border-b border-[#E5DDD0]"
      >
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
              3 Univers d&apos;Usage
            </p>
            <h2
              style={HEADING_FONT}
              className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
            >
              Un seul extracteur pour vos soins frais, votre table et vos rituels
            </h2>
          </div>

          {/* Onglets interactifs */}
          <div
            role="tablist"
            aria-label="Univers d'usage BloomLab"
            className="flex flex-wrap gap-2 border-b border-[#D8CEC0] pb-4"
          >
            {HOME_UNIVERSES.map((universe) => {
              const isSelected = universe.id === activeUniverseId;
              return (
                <button
                  key={universe.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveUniverseId(universe.id)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1B3B2B] text-[#FAF7F2]'
                      : 'bg-white text-[#1E2420] border border-[#E5DDD0] hover:border-[#1B3B2B]'
                  }`}
                >
                  {universe.label}
                </button>
              );
            })}
          </div>

          {/* Contenu de l'onglet actif */}
          <div
            role="tabpanel"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-2xl border border-[#E5DDD0] p-6 sm:p-8"
          >
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F0EAE0]">
                <img
                  src={activeUniverse.image}
                  alt={activeUniverse.imageAlt}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B58428]">
                  {activeUniverse.kicker}
                </p>
                <h3
                  style={HEADING_FONT}
                  className="text-2xl sm:text-3xl font-bold text-[#1B3B2B] leading-snug"
                >
                  {activeUniverse.title}
                </h3>
                <p className="text-sm sm:text-base text-[#1E2420]/80 leading-relaxed">
                  {activeUniverse.description}
                </p>
              </div>

              <ul className="space-y-2.5">
                {activeUniverse.preparations.map((prep) => (
                  <li key={prep} className="flex items-start gap-2.5 text-sm text-[#1E2420]">
                    <Check
                      className="w-4 h-4 text-[#5E806A] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{prep}</span>
                  </li>
                ))}
              </ul>

              {activeUniverse.cautionNotice && (
                <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] text-xs text-[#1E2420]/80 leading-relaxed">
                  {activeUniverse.cautionNotice}
                </div>
              )}

              <div>
                <button
                  type="button"
                  onClick={() => onNavigate(activeUniverse.targetView)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1B3B2B] hover:bg-[#142D20] text-[#FAF7F2] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>{activeUniverse.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 7 — CONTENU DU COFFRET & KITS DE RÉASSORT                      */}
      {/* =================================================================== */}
      <section id="kits-reassort" className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto space-y-14">
          {/* Sous-bloc A : Contenu du Coffret Découverte */}
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
                  Sous-bloc A · Contenu du Coffret (269,00 € TTC / 224,17 € HT)
                </p>
                <h2
                  style={HEADING_FONT}
                  className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
                >
                  Tout ce qui est inclus dans votre Coffret Découverte BloomLab®
                </h2>
              </div>
              <button
                type="button"
                onClick={() => scrollToSection('offre-coffret')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B3B2B] text-[#FAF7F2] text-sm font-semibold hover:bg-[#142D20] transition-colors shrink-0 cursor-pointer"
              >
                <span>Commander le Coffret</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {HOME_COFFRET_INCLUDES.map((item) => (
                <div
                  key={item.number}
                  className="p-5 rounded-2xl bg-[#F0EAE0]/65 border border-[#E5DDD0] space-y-2.5"
                >
                  <span className="text-xs font-bold tracking-widest text-[#B58428] tabular-nums">
                    {item.number}
                  </span>
                  <h3 style={HEADING_FONT} className="text-xl font-bold text-[#1B3B2B]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#1E2420]/80 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sous-bloc B : Kits de Réassort & Compléments */}
          <div className="space-y-6 pt-4 border-t border-[#E5DDD0]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
                  Sous-bloc B · Kits de Réassort &amp; Ingrédients
                </p>
                <h2
                  style={HEADING_FONT}
                  className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
                >
                  Prolongez vos cycles avec nos recharges botaniques et minérales
                </h2>
              </div>

              <div className="inline-flex items-center rounded-lg border border-[#D8CEC0] bg-white p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setKitsPurchaseMode('oneshot')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    kitsPurchaseMode === 'oneshot'
                      ? 'bg-[#1B3B2B] text-white'
                      : 'text-[#1E2420]/75 hover:text-[#1B3B2B]'
                  }`}
                >
                  Achat unique
                </button>
                <button
                  type="button"
                  onClick={() => setKitsPurchaseMode('subscription')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    kitsPurchaseMode === 'subscription'
                      ? 'bg-[#1B3B2B] text-white'
                      : 'text-[#1E2420]/75 hover:text-[#1B3B2B]'
                  }`}
                >
                  Abonnement (-10 %)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOME_REFILL_PRODUCTS.map((card) => {
                const isSubCard = Boolean(
                  card.subscriptionId && kitsPurchaseMode === 'subscription'
                );
                const shownTTC =
                  isSubCard && card.subscriptionPriceTTC
                    ? card.subscriptionPriceTTC
                    : card.priceTTC;
                const shownHT =
                  isSubCard && card.subscriptionPriceHT ? card.subscriptionPriceHT : card.priceHT;

                return (
                  <article
                    key={card.id}
                    className="rounded-2xl bg-white border border-[#E5DDD0] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F0EAE0]">
                        <img
                          src={resolveRefillImage(card)}
                          alt={card.imageAlt}
                          className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      <div className="p-5 sm:p-6 space-y-3">
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-[#5E806A]">{card.subtitle}</p>
                          <h3 style={HEADING_FONT} className="text-2xl font-bold text-[#1B3B2B]">
                            {card.title}
                          </h3>
                        </div>

                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="text-2xl font-bold text-[#1B3B2B]">
                            {formatEuro(shownTTC)}
                          </span>
                          <span className="text-xs font-medium text-[#1E2420]/65">
                            TTC ({formatEuro(shownHT)} HT)
                          </span>
                        </div>

                        <ul className="space-y-1.5 text-xs sm:text-sm text-[#1E2420]/80">
                          {card.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2">
                              <Check
                                className="w-3.5 h-3.5 text-[#5E806A] mt-1 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 pt-0 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddRefillCard(card)}
                        className="w-full py-3 px-4 rounded-xl bg-[#1B3B2B] hover:bg-[#142D20] text-[#FAF7F2] text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                        <span>Ajouter au panier</span>
                      </button>

                      {card.targetView && (
                        <button
                          type="button"
                          onClick={() => onNavigate(card.targetView, card.targetParam)}
                          className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-[#1B3B2B] hover:bg-[#F0EAE0] transition-colors cursor-pointer"
                        >
                          Voir la fiche détaillée
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 8 — AIMANT À PROSPECTS ÉDUCATIF (LIVRET PDF GRATUIT)           */}
      {/* =================================================================== */}
      <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E5DDD0]">
        <div className="max-w-5xl mx-auto rounded-3xl bg-[#F0EAE0] border border-[#E5DDD0] p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
                <BookOpen className="w-4 h-4 text-[#B58428]" aria-hidden="true" />
                <span>Livret Éducatif Gratuit · Format PDF</span>
              </div>

              <h2
                style={HEADING_FONT}
                className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
              >
                « À l&apos;Aube de Nouveaux Paradigmes »
              </h2>

              <p className="text-sm sm:text-base text-[#1E2420]/85 leading-relaxed">
                Découvrez les bases de l&apos;extraction botanique domestique, la différence entre
                solvants naturels (eau, huiles végétales, glycérine) et l&apos;approche du Totum
                végétal à travers ce livret pédagogique introductif offert par Bloom by BotaniK®.
              </p>
            </div>

            <div className="lg:col-span-5">
              {bookletSuccess ? (
                <div className="p-5 rounded-2xl bg-white border border-[#5E806A]/40 space-y-2">
                  <p className="font-bold text-sm text-[#1B3B2B] flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#5E806A]" aria-hidden="true" />
                    <span>Inscription enregistrée avec succès.</span>
                  </p>
                  <p className="text-xs text-[#1E2420]/80 leading-relaxed">
                    Votre demande pour le livret « À l&apos;Aube de Nouveaux Paradigmes » a bien
                    été prise en compte.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBookletSubmit} className="space-y-3">
                  <label htmlFor="booklet-email" className="sr-only">
                    Votre adresse e-mail
                  </label>
                  <input
                    id="booklet-email"
                    type="email"
                    required
                    value={bookletEmail}
                    onChange={(e) => setBookletEmail(e.target.value)}
                    placeholder="votre@email.fr"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8CEC0] text-sm text-[#1E2420] placeholder:text-[#1E2420]/45 focus:outline-none focus:border-[#1B3B2B]"
                  />

                  <label className="flex items-start gap-2.5 text-xs text-[#1E2420]/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bookletConsent}
                      onChange={(e) => setBookletConsent(e.target.checked)}
                      className="mt-0.5 rounded border-[#D8CEC0] text-[#1B3B2B] focus:ring-[#1B3B2B]"
                    />
                    <span>
                      J&apos;accepte de recevoir le livret PDF gratuit et les contenus éducatifs
                      Bloom by BotaniK® (désinscription à tout moment, conforme RGPD).
                    </span>
                  </label>

                  {bookletError && (
                    <p className="text-xs font-medium text-rose-700">{bookletError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={bookletLoading}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#1B3B2B] hover:bg-[#142D20] disabled:opacity-60 text-[#FAF7F2] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {bookletLoading ? 'Enregistrement...' : 'Recevoir le livret PDF gratuit'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 9 — FAQ ACCORDÉON (10 QUESTIONS / RÉPONSES)                    */}
      {/* =================================================================== */}
      <section id="faq" className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
              Questions Fréquentes
            </p>
            <h2
              style={HEADING_FONT}
              className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
            >
              Tout savoir avant de commander votre Coffret Découverte
            </h2>
          </div>

          <div className="divide-y divide-[#E5DDD0] border-y border-[#E5DDD0] bg-white rounded-2xl px-5 sm:px-7">
            {HOME_FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.question} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1.5 cursor-pointer"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#1B3B2B]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#5E806A] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 pb-1 text-sm text-[#1E2420]/80 leading-relaxed">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* TIROIR PANIER LATÉRAL INTERACTIF (HT / TVA 20 % / TTC / ALMA 3X)    */}
      {/* =================================================================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="Panier Bloom by BotaniK">
          <div
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
          />

          <aside className="relative w-full max-w-md bg-[#FAF7F2] h-full flex flex-col justify-between shadow-2xl border-l border-[#E5DDD0]">
            {/* En-tête tiroir */}
            <div className="px-6 py-5 bg-white border-b border-[#E5DDD0] flex items-center justify-between">
              <div>
                <h2 style={HEADING_FONT} className="text-2xl font-bold text-[#1B3B2B]">
                  Votre Panier
                </h2>
                <p className="text-xs text-[#1E2420]/65 tabular-nums">
                  {cartItemCount} article{cartItemCount > 1 ? 's' : ''} · Expédition 24/48 h
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Fermer le panier"
                className="p-2 rounded-lg text-[#1E2420]/65 hover:text-[#1B3B2B] hover:bg-[#F0EAE0] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Liste articles */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {activeCart.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <p className="text-sm text-[#1E2420]/75">
                    Votre panier est actuellement vide.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddSelectedOffer}
                    className="px-5 py-3 rounded-xl bg-[#1B3B2B] text-[#FAF7F2] text-sm font-semibold hover:bg-[#142D20] transition-colors cursor-pointer"
                  >
                    Ajouter le Coffret Découverte — 269,00 € TTC
                  </button>
                </div>
              ) : (
                activeCart.map((item) => {
                  const qty = item.quantity || 1;
                  const unitPrice = Number(item.price || 0);
                  const lineTotal = unitPrice * qty;
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-white border border-[#E5DDD0] flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="font-semibold text-sm text-[#1B3B2B] leading-snug">
                          {item.name}
                        </div>
                        <div className="text-xs text-[#1E2420]/65 tabular-nums">
                          {formatEuro(unitPrice)} TTC ({formatEuro(unitPrice / 1.2)} HT) / unité
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <div className="inline-flex items-center border border-[#D8CEC0] rounded-lg bg-[#FAF7F2]">
                            <button
                              type="button"
                              aria-label="Diminuer la quantité"
                              onClick={() => handleStepQuantity(item.id, -1)}
                              className="p-1.5 text-[#1B3B2B] hover:bg-[#F0EAE0] rounded-l-lg cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="px-2.5 text-xs font-bold tabular-nums">{qty}</span>
                            <button
                              type="button"
                              aria-label="Augmenter la quantité"
                              onClick={() => handleStepQuantity(item.id, 1)}
                              className="p-1.5 text-[#1B3B2B] hover:bg-[#F0EAE0] rounded-r-lg cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label="Retirer du panier"
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1.5 text-[#1E2420]/50 hover:text-rose-700 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right font-bold text-sm text-[#1B3B2B] tabular-nums shrink-0">
                        {formatEuro(lineTotal)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Récapitulatif HT / TVA / TTC / Alma + Actions */}
            {activeCart.length > 0 && (
              <div className="p-6 bg-white border-t border-[#E5DDD0] space-y-4">
                <div className="space-y-1.5 text-sm tabular-nums">
                  <div className="flex justify-between text-[#1E2420]/75">
                    <span>Total HT</span>
                    <span>{formatEuro(cartTotalHT)}</span>
                  </div>
                  <div className="flex justify-between text-[#1E2420]/75">
                    <span>TVA (20 %)</span>
                    <span>{formatEuro(cartVAT)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#1B3B2B] pt-2 border-t border-[#E5DDD0]">
                    <span>Total TTC</span>
                    <span>{formatEuro(cartTotalTTC)}</span>
                  </div>
                  <p className="text-xs font-medium text-[#5E806A]">
                    Ou 3 × {formatEuro(cartAlma3x)} TTC sans frais avec Alma
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#1E2420]/75">
                  <Truck className="w-4 h-4 text-[#5E806A] shrink-0" aria-hidden="true" />
                  <span>Expédition 24/48 h · Essai 30 jours · Garantie légale 2 ans</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#1E2420]/75">
                  <ShieldCheck className="w-4 h-4 text-[#5E806A] shrink-0" aria-hidden="true" />
                  <span>SAV France — SAS GLOBSELL (58 rue Monceau, 75008 Paris)</span>
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      onNavigate('checkout');
                    }}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#1B3B2B] hover:bg-[#142D20] text-[#FAF7F2] font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Finaliser la commande
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      onNavigate('cart');
                    }}
                    className="w-full py-2.5 px-4 rounded-xl border border-[#D8CEC0] text-[#1B3B2B] font-semibold text-xs hover:bg-[#F0EAE0] transition-colors cursor-pointer"
                  >
                    Voir le récapitulatif complet du panier
                  </button>
                </div>

                <PaymentBadges />
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
```

---

## src/data/homeCoffretContent.ts
Chemin : `src/data/homeCoffretContent.ts`

```typescript
export interface HomeOfferOption {
  id: 'coffret-decouverte-bloomlab' | 'bloomlab';
  sku: string;
  title: string;
  shortLabel: string;
  badgeText?: string;
  priceTTC: number;
  priceHT: number;
  alma3x: number;
  description: string;
  image: string;
}

export interface HomePillar {
  index: string;
  title: string;
  summary: string;
}

export interface ComparisonRow {
  criterion: string;
  traditional: string;
  blender: string;
  bloomlab: string;
}

export interface EngineeringBlock {
  metric: string;
  title: string;
  description: string;
  detail: string;
}

export type HomeUniverseId = 'cosmetique' | 'culinaire' | 'rituels';

export interface HomeUniverseTab {
  id: HomeUniverseId;
  label: string;
  kicker: string;
  title: string;
  description: string;
  preparations: string[];
  cautionNotice?: string;
  ctaLabel: string;
  targetView: 'cosmetiques' | 'culinaire' | 'recettes-hub';
  image: string;
  imageAlt: string;
}

export interface CoffretIncludedItem {
  number: string;
  title: string;
  detail: string;
}

export interface RefillProductCard {
  id: string;
  subscriptionId?: string;
  title: string;
  subtitle: string;
  priceTTC: number;
  priceHT: number;
  subscriptionPriceTTC?: number;
  subscriptionPriceHT?: number;
  imageKey: 'trio' | 'mineral' | 'seaMoss';
  imageUrl?: string;
  imageAlt: string;
  targetView?: 'product-detail' | 'boutique-kits';
  targetParam?: string;
  highlights: string[];
}

export interface HomeFaqItem {
  question: string;
  answer: string;
}

export const HOME_SEO_TITLE = "Coffret Découverte BloomLab® | Extraction Botanique Maison";
export const HOME_SEO_DESCRIPTION =
  "Créez vos macérats huileux, soins cosmétiques frais et infusions concentrées en 2 h grâce au contrôle thermique au degré près (0-121 °C). Coffret complet.";

export const HERO_GALLERY_MEDIA = [
  {
    src: '/img/produit/bloomlab-face-1200x1200.jpg',
    alt: 'Coffret Découverte BloomLab® modèle S4508B — vue principale studio',
    label: 'Extracteur BloomLab®',
  },
  {
    src: '/images/2.png',
    alt: 'Cuve 100 % acier inoxydable 304 alimentaire sans revêtement PTFE ni PFAS avec plantes aromatiques',
    label: 'Cuve Inox 304',
  },
  {
    src: '/images/3.png',
    alt: 'Interface digitale de précision thermique au degré près de 0 à 121 °C et minuterie jusqu’à 12 h',
    label: 'Écran 0–121 °C',
  },
  {
    src: '/images/4.png',
    alt: 'Macérat huileux filtré limpide dans un flacon pipette ambré réalisé avec BloomLab®',
    label: 'Filtration & Flaconnage',
  },
];

export const HOME_OFFERS: HomeOfferOption[] = [
  {
    id: 'coffret-decouverte-bloomlab',
    sku: 'BLOOMLAB-S4508B-COFFRET',
    title: 'Coffret Découverte BloomLab®',
    shortLabel: 'Coffret complet — Recommandé',
    badgeText: 'Solution clé en main',
    priceTTC: 269.0,
    priceHT: 224.17,
    alma3x: 89.67,
    description:
      'Extracteur BloomLab® S4508B (Inox 304) + 2 Kits Botaniques (2 × 50 g) + Accessoire de filtration fine + Guide illustré « 1er Cycle en 2 h » + Garantie légale 2 ans.',
    image: '/img/produit/bloomlab-face-1200x1200.jpg',
  },
  {
    id: 'bloomlab',
    sku: 'BLOOMLAB-S4508B',
    title: 'Extracteur BloomLab® S4508B seul',
    shortLabel: 'Appareil seul',
    priceTTC: 229.0,
    priceHT: 190.83,
    alma3x: 76.33,
    description:
      'Extracteur BloomLab® (modèle S4508B, cuve 100 % Inox 304 sans PTFE/PFAS) + Accessoire de filtration fine + Guide de démarrage + Garantie légale 2 ans.',
    image: '/img/produit/bloomlab-face-1200x1200.jpg',
  },
];

export const HOME_PILLARS: HomePillar[] = [
  {
    index: '01',
    title: 'Contrôle thermique au degré près (0 à 121 °C)',
    summary:
      'Adaptez la chaleur à la sensibilité de chaque plante grâce à une régulation thermique suivie en continu, sans pics d’ébullition qui dénaturent les arômes.',
  },
  {
    index: '02',
    title: 'Agitation douce sans lames broyeuses',
    summary:
      'Contrairement aux blenders, les feuilles, fleurs et racines sont infusées et brassées délicatement sans jamais être hachées, préservant le spectre végétal (Totum).',
  },
  {
    index: '03',
    title: 'Cuve 100 % Inox 304 alimentaire sans PTFE/PFAS',
    summary:
      'Zéro revêtement antiadhésif chimique ni plastique immergé au contact des préparations chaudes : une inertie totale pour vos huiles, eaux et glycérines.',
  },
  {
    index: '04',
    title: 'Minuterie programmable de 30 min à 12 h',
    summary:
      'Remplacez 4 à 6 semaines de macération solaire aléatoire par un cycle maîtrisé dès 2 heures, avec suivi précis du temps une fois la température atteinte.',
  },
  {
    index: '05',
    title: 'Coffret complet prêt dès réception',
    summary:
      'Livré avec 2 kits botaniques de 50 g, un accessoire de filtration fine, un guide illustré « 1er Cycle en 2 h » et la garantie légale de 2 ans (SAS GLOBSELL).',
  },
];

export const HOME_COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterion: 'Maîtrise thermique',
    traditional: 'Aléatoire (soleil 20–45 °C) ou ébullition brutale',
    blender: 'Haute chauffe sans palier botanique bas',
    bloomlab: 'Contrôle au degré près de 0 à 121 °C',
  },
  {
    criterion: 'Intégrité du Totum végétal',
    traditional: 'Oxydation longue ou perte des notes volatiles',
    blender: 'Lames broyeuses : pulpe amère et trouble',
    bloomlab: 'Agitation douce sans lames · Totum préservé',
  },
  {
    criterion: 'Matériaux au contact',
    traditional: 'Couvercles plastiques ou joints parfois exposés',
    blender: 'Bol plastique ou revêtement antiadhésif',
    bloomlab: 'Cuve 100 % Inox 304 alimentaire sans PTFE/PFAS',
  },
  {
    criterion: 'Filtration & clarté',
    traditional: 'Pressage manuel long et salissant',
    blender: 'Micro-débris broyés colmatant les filtres',
    bloomlab: 'Infusion limpide · Accessoire de filtration fine inclus',
  },
  {
    criterion: 'Temps d’obtention',
    traditional: '28 à 42 jours de macération traditionnelle',
    blender: 'Cycles culinaires rapides sans palier doux',
    bloomlab: 'Dès 2 heures (minuterie 30 min à 12 h)',
  },
];

export const HOME_ENGINEERING_BLOCKS: EngineeringBlock[] = [
  {
    metric: '0 – 121 °C',
    title: 'Extraction Thermique Contrôlée',
    description:
      'Chaque famille végétale réagit différemment à la chaleur. Le pilotage digital permet de choisir le palier thermique adapté aux fleurs fragiles, feuilles aromatiques, racines ou résines.',
    detail: 'Minuterie programmable de 30 min à 12 h · Rappel sécurité : ne jamais laisser sans surveillance.',
  },
  {
    metric: '0 Lames',
    title: 'Agitation Douce & Spectre Végétal (Totum)',
    description:
      'La pâle de brassage assure une circulation régulière du solvant à travers la plante entière sans cisaillement mécanique. Vous évitez l’amertume liée au broyage des tiges et parois végétales.',
    detail: 'Macérats limpides prêts à filtrer et à mettre en flacon.',
  },
  {
    metric: 'Inox 304',
    title: 'Pureté de Contact & Nettoyage Facile',
    description:
      'La chambre d’extraction en acier inoxydable 304 de grade alimentaire est garantie sans revêtement PTFE/PFAS et sans plastique immergé à chaud, pour un entretien rapide à l’eau tiède.',
    detail: 'Modèle S4508B · Conforme aux normes européennes · Garantie légale 2 ans.',
  },
];

export const HOME_UNIVERSES: HomeUniverseTab[] = [
  {
    id: 'cosmetique',
    label: 'Cosmétique Fraîche & Sur-Mesure',
    kicker: 'Univers 01 · Soins cutanés frais',
    title: 'Composez vos macérats huileux, sérums et baumes sans conservateurs superflus',
    description:
      'Infusez vos plantes séchées dans des huiles végétales vierges (jojoba, amande douce, olive, argan) pour élaborer des huiles visage, baumes nourrissants et huiles capillaires cosmétiques adaptées à votre routine.',
    preparations: [
      'Macérats huileux floraux & racines pour le visage et le corps',
      'Baumes protecteurs à base de cire et beurres végétaux',
      'Huiles capillaires nourrissantes et brillance sur mesure',
    ],
    cautionNotice:
      'Précautions cosmétique maison (Règlement CE 1223/2009) : réalisez toujours un test cutané au pli du coude 24 à 48 h avant application, utilisez des flacons propres et désinfectés, et conservez au réfrigérateur sur une durée courte toute préparation intégrant une phase aqueuse.',
    ctaLabel: 'Explorer l’espace Cosmétique Fraîche',
    targetView: 'cosmetiques',
    image: '/assets/images/Bloom_Soins.jpg',
    imageAlt: 'Flacons de soins cosmétiques frais et macérats botaniques maison',
  },
  {
    id: 'culinaire',
    label: 'Gastronomie Botanique & Arômes',
    kicker: 'Univers 02 · Table & créations aromatiques',
    title: 'Signez vos huiles parfumées, vinaigres botaniques et infusions culinaires',
    description:
      'Transformez herbes aromatiques, épices entières, zestes d’agrumes et champignons culinaires en huiles d’assaisonnement limpides, beurres aromatiques, laits végétaux et bouillons de caractère.',
    preparations: [
      'Huiles vierges aromatisées aux herbes, ail confit ou épices entières',
      'Vinaigres botaniques, sirops floraux et miels infusés',
      'Bouillons aromatiques et boissons végétales filtrées',
    ],
    ctaLabel: 'Découvrir la Gastronomie Botanique',
    targetView: 'culinaire',
    image: '/images/BloomLab_rosemary_infusion.png',
    imageAlt: 'Infusion culinaire de romarin et huiles aromatisées avec BloomLab®',
  },
  {
    id: 'rituels',
    label: 'Rituels d’Équilibre Quotidien',
    kicker: 'Univers 03 · Autonomie & gestes du quotidien',
    title: 'Des infusions concentrées et décoctions douces adaptées à votre rythme',
    description:
      'Retrouvez le plaisir de préparer vos propres infusions concentrées, macérations glycérinées sans alcool et rituels de bien-être quotidien dans une démarche éducative d’autonomie botanique.',
    preparations: [
      'Infusions concentrées multi-plantes en chambre fermée',
      'Macérats glycérinés végétaux doux sans alcool',
      'Parcours documentaires et fiches de préparation étape par étape',
    ],
    cautionNotice:
      'Usage culinaire, cosmétique et éducatif uniquement. Ne remplace pas une consultation médicale ni un traitement prescrit.',
    ctaLabel: 'Parcourir les Fiches & Recettes',
    targetView: 'recettes-hub',
    image: '/images/modern_herbalist_shelves_1786699793560.jpg',
    imageAlt: 'Atelier domestique de plantes séchées et rituels botaniques quotidiens',
  },
];

export const HOME_COFFRET_INCLUDES: CoffretIncludedItem[] = [
  {
    number: '01',
    title: 'Extracteur Botanique BloomLab® (S4508B)',
    detail: 'Cuve 100 % acier inoxydable 304 alimentaire sans PTFE/PFAS, pilotage digital 0–121 °C et minuterie jusqu’à 12 h.',
  },
  {
    number: '02',
    title: '2 Kits Botaniques de Démarrage (2 × 50 g)',
    detail: 'Plantes brutes sélectionnées et prêtes pour vos deux premières réalisations dès l’ouverture du coffret.',
  },
  {
    number: '03',
    title: '1 Accessoire de Filtration Fine',
    detail: 'Conçu pour obtenir des macérats huileux et infusions limpides sans résidus végétaux en suspension.',
  },
  {
    number: '04',
    title: 'Guide Illustré « 1er Cycle en 2 h » + Garantie 2 ans',
    detail: 'Prise en main pas à pas en français, règles d’hygiène et d’entretien, garantie légale 2 ans assurée par SAS GLOBSELL.',
  },
];

export const HOME_REFILL_PRODUCTS: RefillProductCard[] = [
  {
    id: 'kits-botaniques-reassort',
    subscriptionId: 'kits-botaniques-reassort-abo',
    title: 'Kits Botaniques Réassort (50 g)',
    subtitle: 'Plantes brutes sélectionnées · Format 50 g',
    priceTTC: 49.0,
    priceHT: 40.83,
    subscriptionPriceTTC: 44.1,
    subscriptionPriceHT: 36.75,
    imageKey: 'trio',
    imageUrl: '/img/produit/trio-pouches-1200x1200.jpg',
    imageAlt: 'Kits Botaniques Réassort 50 g Bloom by BotaniK®',
    targetView: 'boutique-kits',
    highlights: [
      'Achat unique à 49,00 € TTC ou abonnement -10 % à 44,10 € TTC',
      'Plantes brutes séchées à basse température, traçabilité lot par lot',
    ],
  },
  {
    id: 'complexe-mineral-trio-action',
    title: 'Complexe Minéral Trio-Action',
    subtitle: 'Poudre minérale surfine pour préparations externes',
    priceTTC: 34.0,
    priceHT: 28.33,
    imageKey: 'mineral',
    imageUrl: '/img/produit/duo-argiles-1200x1200.jpg',
    imageAlt: 'Complexe Minéral Trio-Action Bloom by BotaniK®',
    targetView: 'product-detail',
    targetParam: 'duo-argiles',
    highlights: [
      'Texture fine micronisée pour masques et cataplasmes cosmétiques',
      'Conditionnement hermétique haute protection sans additifs',
    ],
  },
  {
    id: 'algue-sea-moss',
    title: 'Algue Sea Moss Sauvage Déshydratée',
    subtitle: 'Récolte sauvage · Usage culinaire & cosmétique',
    priceTTC: 29.0,
    priceHT: 24.17,
    imageKey: 'seaMoss',
    imageAlt: 'Algue Sea Moss Sauvage Déshydratée Bloom by BotaniK®',
    highlights: [
      'Riche en polysaccharides marins pour gels frais et veloutés culinaires',
      'Séchage doux respectueux pour une réhydratation homogène',
    ],
  },
];

export const HOME_FAQ_ITEMS: HomeFaqItem[] = [
  {
    question: 'Quelle est la différence entre la BloomLab® et un blender chauffant ou un bain-marie ?',
    answer:
      'Contrairement au bain-marie approximatif ou aux blenders chauffants qui hachent les végétaux avec des lames broyeuses, la BloomLab® (modèle S4508B) est un extracteur botanique thermique à infusion contrôlée avec réglage au degré près (0 à 121 °C) et agitation douce sans lames pour préserver l’intégralité du spectre végétal (Totum) et faciliter la filtration.',
  },
  {
    question: 'Que puis-je préparer concrètement avec le Coffret Découverte ?',
    answer:
      'Le Coffret Découverte vous permet de préparer des macérats huileux, sérums visage sur mesure, baumes et huiles capillaires nourrissantes en cosmétique fraîche, ainsi que des huiles aromatisées, vinaigres botaniques, laits végétaux et infusions concentrées pour la gastronomie botanique et vos rituels de bien-être quotidiens.',
  },
  {
    question: 'Combien de temps dure un cycle d’extraction ?',
    answer:
      'La minuterie de la BloomLab® est programmable de 30 minutes à 12 heures selon le type de préparation souhaité (par exemple dès 2 heures pour vos premiers macérats avec le guide inclus). Par sécurité, ne laissez jamais l’appareil sans surveillance en fonctionnement ni lorsqu’il est branché.',
  },
  {
    question: 'Quels liquides (bases d’extraction) sont compatibles avec la cuve ?',
    answer:
      'La cuve en acier inoxydable 304 alimentaire accepte les huiles végétales vierges, l’eau filtrée et la glycérine végétale. Les préparations hydroalcooliques éventuelles (environ 10 % vol.) obéissent au cadre légal strict et sont strictement réservées aux personnes majeures dans le respect des consignes de sécurité.',
  },
  {
    question: 'L’appareil contient-il du plastique ou des revêtements antiadhésifs (PTFE / PFAS) ?',
    answer:
      'Non. La cuve est fabriquée à 100 % en acier inoxydable 304 de qualité alimentaire, sans revêtement antiadhésif PTFE ni PFAS et sans plastique immergé au contact des préparations chaudes.',
  },
  {
    question: 'Comment se nettoie la BloomLab® après utilisation ?',
    answer:
      'Une fois la cuve refroidie, videz les végétaux filtrés et nettoyez l’intérieur en Inox 304 à l’eau tiède avec une éponge douce ou le cycle de rinçage dédié, sans jamais immerger la base électrique ni le bloc moteur.',
  },
  {
    question: 'Combien de temps se conservent les soins cosmétiques préparés maison ?',
    answer:
      'Les soins huileux anhydres se conservent dans des flacons propres et désinfectés à l’abri de la lumière. Toute préparation contenant une phase aqueuse doit être conservée au réfrigérateur sur une durée courte. Réalisez systématiquement un test cutané préalable au pli du coude 24 à 48 h avant toute application.',
  },
  {
    question: 'Faut-il obligatoirement acheter les kits Bloom by BotaniK® pour utiliser la machine ?',
    answer:
      'Non. La BloomLab® fonctionne librement avec vos propres plantes séchées, herbes culinaires et huiles végétales de qualité. Les kits Bloom by BotaniK® (format 50 g) offrent un réassort prêt à l’emploi pratique et traçable.',
  },
  {
    question: 'La BloomLab® ou les plantes incluses remplacent-elles un avis médical ?',
    answer:
      'Non. La BloomLab® est un appareil domestique de préparation culinaire et cosmétique et ne constitue pas un dispositif médical. Les contenus associés ne remplacent en aucun cas une consultation ou un suivi médical.',
  },
  {
    question: 'Quelle est la garantie du Coffret Découverte et où est situé le service client ?',
    answer:
      'Le Coffret Découverte BloomLab® bénéficie de la garantie légale de 2 ans dans l’Union européenne ainsi que d’un essai de 30 jours. Le service client est assuré directement en France par SAS GLOBSELL (58 rue Monceau, 75008 Paris).',
  },
];

export const HOME_PRODUCT_SCHEMA: Record<string, any> = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  '@id': 'https://bloombybotanik.com/#product',
  name: 'Coffret Découverte BloomLab®',
  description:
    'Extracteur botanique thermique à infusion contrôlée BloomLab® (modèle S4508B, cuve 100 % Inox 304 sans revêtement PTFE/PFAS, 0 à 121 °C, minuterie jusqu’à 12 h) avec 2 kits botaniques (2 × 50 g), accessoire de filtration fine et guide illustré 1er Cycle en 2 h.',
  sku: 'BLOOMLAB-S4508B-COFFRET',
  mpn: 'S4508B',
  image: HERO_GALLERY_MEDIA.map((m) => `https://bloombybotanik.com${m.src}`),
  brand: {
    '@type': 'Brand',
    name: 'Bloom by BotaniK',
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.3',
    reviewCount: '7',
  },
  offers: {
    '@type': 'Offer',
    url: 'https://bloombybotanik.com/',
    priceCurrency: 'EUR',
    price: '269.00',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: {
      '@type': 'Organization',
      name: 'SAS GLOBSELL',
    },
  },
};

export const HOME_FAQ_SCHEMA: Record<string, any> = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': 'https://bloombybotanik.com/#faq',
  mainEntity: HOME_FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

```

---

## src/lib/firebase.ts
Chemin : `src/lib/firebase.ts`

```typescript
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import rawConfig from '../../firebase-applet-config.json';

export const firebaseConfig = {
  id: rawConfig?.id || "1e04d90f-3878-4981-8138-5c8a14f59353",
  name: rawConfig?.name || "bloom-by-botanik",
  apiKey: rawConfig?.apiKey || "AIzaSyBTYEyKqE3pL8FElyt_UkjaaphYjp9-r6Q",
  authDomain: rawConfig?.authDomain || "gen-lang-client-0781708429.firebaseapp.com",
  projectId: rawConfig?.projectId || "gen-lang-client-0781708429",
  storageBucket: rawConfig?.storageBucket || "gen-lang-client-0781708429.firebasestorage.app",
  messagingSenderId: rawConfig?.messagingSenderId || "224466673114",
  appId: rawConfig?.appId || "1:224466673114:web:8c843edae8205a6ae034e3",
  measurementId: rawConfig?.measurementId || undefined,
  firestoreDatabaseId: rawConfig?.firestoreDatabaseId || "ai-studio-bloombybotaniksi-1e04d90f-3878-4981-8138-5c8a14f59353"
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

try {
  const existingApps = getApps();
  app = existingApps.length === 0 ? initializeApp(firebaseConfig) : existingApps[0];
} catch (error) {
  console.warn("[Firebase Init Fallback]", error);
  const fallbackConfig = {
    id: "fallback-id",
    name: "fallback-app",
    apiKey: "AIzaSyDummyFallbackKeyForDev00000000000000",
    authDomain: "demo-fallback.firebaseapp.com",
    projectId: "demo-fallback",
    storageBucket: "demo-fallback.appspot.com",
    messagingSenderId: "000000000000",
    appId: "1:000000000000:web:0000000000000000000000"
  };
  try {
    const existingApps = getApps();
    app = existingApps.length === 0 ? initializeApp(fallbackConfig, "fallback") : existingApps[0];
  } catch (fallbackError) {
    console.warn("[Firebase Fallback App Disabled]", fallbackError);
    app = {} as FirebaseApp;
  }
}

try {
  auth = getAuth(app);
} catch (error) {
  console.warn("[Firebase Auth Fallback]", error);
  auth = {
    onAuthStateChanged: (cb: any) => {
      if (typeof cb === 'function') cb(null);
      return () => {};
    },
    currentUser: null
  } as unknown as Auth;
}

try {
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
} catch (error) {
  try {
    db = getFirestore(app);
  } catch (err) {
    console.warn("[Firebase Firestore Fallback]", err);
    db = {} as Firestore;
  }
}

export { app, auth, db };
export default app;
```

---

## src/components/NavigationSidebar.tsx
Chemin : `src/components/NavigationSidebar.tsx`

```typescript
import React from 'react';
import { Calculator, User, ShoppingBag } from 'lucide-react';
import { BloomLogo } from './ui/BloomLogo';
import { LanguageSelector } from './LanguageSelector';
import { Language } from '../translations';
import { View } from '../types';
import { User as FirebaseUser } from 'firebase/auth';
import { NavigationMenuTree } from './NavigationMenuTree';

interface NavigationSidebarProps {
  currentView: View;
  onNavigate: (view: View, param?: string) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  cartCount: number;
  user: FirebaseUser | null;
  onOpenAuth: () => void;
  onOpenCalculator: () => void;
}

export const NavigationSidebar: React.FC<NavigationSidebarProps> = ({
  currentView,
  onNavigate,
  lang,
  setLang,
  cartCount,
  user,
  onOpenAuth,
  onOpenCalculator,
}) => {
  const calculatorTooltip =
    lang === 'fr'
      ? 'Calculateur de dilution (alcool 96° / eau)'
      : lang === 'de'
      ? 'Verdünnungsrechner (96° Alkohol / Wasser)'
      : 'Dilution calculator (96° alcohol / water)';

  return (
    <aside
      className="hidden md:flex flex-col w-[280px] lg:w-[320px] flex-shrink-0 h-full overflow-hidden z-40 bg-[#0F261E] text-[#F9F6F0] border-r border-white/15 select-none shadow-2xl"
      aria-label={
        lang === 'fr'
          ? 'Navigation principale'
          : lang === 'de'
          ? 'Hauptnavigation'
          : 'Main navigation'
      }
    >
      {/* 1. Header Lockup: Papillon + Bloom by BotaniK */}
      <div className="p-4 border-b border-white/15 shrink-0">
        <a
          href="/"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
              e.preventDefault();
              onNavigate('indexbis');
            }
          }}
          className="flex items-center gap-3 group cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
          aria-label="Bloom by BotaniK - Accueil"
        >
          <BloomLogo
            variant="sidebar"
            className="w-9 h-9 shrink-0 group-hover:scale-105 transition-transform"
          />
          <div className="flex flex-col leading-tight uppercase">
            <span className="text-[10px] font-bold tracking-[0.24em] text-white/75 group-hover:opacity-80 transition-opacity">
              Bloom by
            </span>
            <span className="text-lg font-black tracking-widest text-white group-hover:opacity-80 transition-opacity">
              BotaniK
            </span>
          </div>
        </a>
      </div>

      {/* 2. Independently Scrollable Navigation Tree */}
      <nav
        aria-label={
          lang === 'fr'
            ? 'Menu du site'
            : lang === 'de'
            ? 'Seitenmenü'
            : 'Site menu'
        }
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent"
      >
        <NavigationMenuTree
          currentView={currentView}
          onNavigate={onNavigate}
          lang={lang}
          variant="sidebar"
        />
      </nav>

      {/* 3. Persistent Utility Footer: Panier | Compte | Langue | Calculatrice */}
      <div className="p-3.5 border-t border-white/15 bg-[#0F261E] space-y-2 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('cart')}
            className="flex items-center justify-between flex-1 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white/95 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
            id="sidebar-cart-btn"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#C8AB8A]" aria-hidden="true" />
              <span>{lang === 'fr' ? 'Panier' : lang === 'de' ? 'Warenkorb' : 'Cart'}</span>
            </span>
            {cartCount > 0 ? (
              <span className="bg-[#E8772E] text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                {cartCount}
              </span>
            ) : (
              <span className="text-white/60 text-[11px]">0</span>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => onNavigate('account')}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white/95 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
              title={lang === 'fr' ? 'Mon Compte' : lang === 'de' ? 'Mein Konto' : 'My Account'}
              aria-label={lang === 'fr' ? 'Mon Compte' : lang === 'de' ? 'Mein Konto' : 'My Account'}
              id="sidebar-account-btn"
            >
              <User className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white/95 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
              title={lang === 'fr' ? 'Connexion' : lang === 'de' ? 'Anmelden' : 'Login'}
              aria-label={lang === 'fr' ? 'Connexion' : lang === 'de' ? 'Anmelden' : 'Login'}
              id="sidebar-login-btn"
            >
              <User className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <LanguageSelector lang={lang} setLang={setLang} variant="sidebar" />

          <button
            type="button"
            onClick={onOpenCalculator}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#E8772E] hover:bg-[#D4651F] text-[11px] font-bold text-white transition-all cursor-pointer shadow-md shadow-orange-900/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            id="sidebar-calculator-btn"
            title={calculatorTooltip}
            aria-label={calculatorTooltip}
          >
            <Calculator className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
            <span>{lang === 'fr' ? 'Calculatrice' : lang === 'de' ? 'Rechner' : 'Calculator'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default NavigationSidebar;
```

---

## src/components/NavigationMenuTree.tsx
Chemin : `src/components/NavigationMenuTree.tsx`

```typescript
import React, { useEffect, useState, useCallback } from 'react';
import {
  Home,
  HeartHandshake,
  Sparkles,
  Utensils,
  Droplets,
  FlaskConical,
  BookOpen,
  Leaf,
  Package,
  ShoppingBag,
  Star,
  Compass,
  Newspaper,
  HelpCircle,
  MessageCircle,
  GraduationCap,
  Layers,
  Activity,
  ChevronDown,
  ChevronRight,
  Lock,
  Microscope,
} from 'lucide-react';
import { Language } from '../translations';
import { View } from '../types';
import {
  NAVIGATION_SECTIONS,
  NavGroupItem,
  NavIconKey,
  NavLeafItem,
  NavNode,
  getText,
  hasActiveDescendant,
  isNavItemActive,
} from '../data/navigationConfig';

interface NavigationMenuTreeProps {
  currentView: View;
  onNavigate: (view: View, param?: string) => void;
  lang: Language;
  variant: 'sidebar' | 'mobile';
  onItemSelect?: () => void;
}

function renderIcon(iconKey: NavIconKey | undefined, className: string) {
  switch (iconKey) {
    case 'home':
      return <Home className={className} aria-hidden="true" />;
    case 'heart':
      return <HeartHandshake className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'utensils':
      return <Utensils className={className} aria-hidden="true" />;
    case 'droplets':
      return <Droplets className={className} aria-hidden="true" />;
    case 'flask':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'leaf':
      return <Leaf className={className} aria-hidden="true" />;
    case 'package':
      return <Package className={className} aria-hidden="true" />;
    case 'bag':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'star':
      return <Star className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'newspaper':
      return <Newspaper className={className} aria-hidden="true" />;
    case 'help':
      return <HelpCircle className={className} aria-hidden="true" />;
    case 'message':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'graduation':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'activity':
      return <Activity className={className} aria-hidden="true" />;
    case 'microscope':
      return <Microscope className={className} aria-hidden="true" />;
    default:
      return null;
  }
}

function collectDefaultOpenGroups(
  nodes: NavNode[],
  currentView: View,
  pathname: string,
  acc: Record<string, boolean>
) {
  for (const node of nodes) {
    if (node.kind === 'group') {
      const activeWithin = hasActiveDescendant(node, currentView, pathname);
      acc[node.id] = Boolean(node.defaultOpen || activeWithin);
      collectDefaultOpenGroups(node.children, currentView, pathname, acc);
    }
  }
}

function collectActiveGroupIds(
  nodes: NavNode[],
  currentView: View,
  pathname: string,
  acc: string[]
) {
  for (const node of nodes) {
    if (node.kind === 'group') {
      if (hasActiveDescendant(node, currentView, pathname)) {
        acc.push(node.id);
      }
      collectActiveGroupIds(node.children, currentView, pathname, acc);
    }
  }
}

export const NavigationMenuTree: React.FC<NavigationMenuTreeProps> = ({
  currentView,
  onNavigate,
  lang,
  variant,
  onItemSelect,
}) => {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const section of NAVIGATION_SECTIONS) {
      collectDefaultOpenGroups(section.items, currentView, pathname, initial);
    }
    return initial;
  });

  // Auto-open ancestor groups when the active route changes
  useEffect(() => {
    const activeIds: string[] = [];
    for (const section of NAVIGATION_SECTIONS) {
      collectActiveGroupIds(section.items, currentView, pathname, activeIds);
    }
    if (activeIds.length > 0) {
      setOpenGroups((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const id of activeIds) {
          if (!next[id]) {
            next[id] = true;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }
  }, [currentView, pathname]);

  const toggleGroup = useCallback((groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  }, []);

  const handleNavigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    view: View,
    param?: string,
    scrollTargetId?: string
  ) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      onNavigate(view, param);
      onItemSelect?.();
      if (scrollTargetId) {
        setTimeout(() => {
          const el = document.getElementById(scrollTargetId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
    }
  };

  const isSidebar = variant === 'sidebar';

  const linkClass = (active: boolean, extraPaddingLeft = '') =>
    `flex items-center justify-between w-full ${
      isSidebar ? 'px-3 py-1.5 text-xs' : 'px-3 py-2 text-sm'
    } ${extraPaddingLeft} rounded-xl font-semibold transition-all group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0F261E] ${
      active
        ? 'bg-white/15 text-white font-bold border border-white/25 shadow-xs'
        : 'text-white/90 hover:text-white hover:bg-white/10 border border-transparent'
    }`;

  const iconClass = (active: boolean) =>
    `${isSidebar ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0 transition-colors ${
      active ? 'text-[#E8772E]' : 'text-white/70 group-hover:text-white'
    }`;

  const renderLeaf = (item: NavLeafItem, depth: number) => {
    const active = isNavItemActive(item, currentView, pathname);
    const label = getText(item.label, lang);
    const title = item.title ? getText(item.title, lang) : undefined;
    const indentStyle =
      depth === 0 ? '' : depth === 1 ? 'pl-3' : depth === 2 ? 'pl-5' : 'pl-6';

    return (
      <a
        key={item.id}
        href={item.href}
        title={title}
        aria-current={active ? 'page' : undefined}
        onClick={(e) => handleNavigate(e, item.view, item.param, item.scrollTargetId)}
        className={`${linkClass(active)} ${item.highlightGold ? 'hover:bg-[#F59E0B]/10' : ''}`}
      >
        <span className={`flex items-center gap-2 min-w-0 overflow-hidden text-left ${indentStyle}`}>
          {item.treePrefix ? (
            <span
              aria-hidden="true"
              className={`font-mono text-[10.5px] shrink-0 ${
                item.highlightGold ? 'text-[#F59E0B]' : 'text-white/50'
              }`}
            >
              {item.treePrefix}
            </span>
          ) : (
            item.icon && renderIcon(item.icon, iconClass(active))
          )}
          <span
            className={`truncate ${
              item.highlightGold
                ? 'text-[#F59E0B] font-black'
                : item.isSubtle
                ? 'text-white/75 italic'
                : depth >= 2
                ? 'text-[11px]'
                : ''
            }`}
          >
            {label}
          </span>
        </span>

        {(item.badge || item.locked) && (
          <span className="flex items-center gap-1 shrink-0 ml-1.5">
            {item.badge && item.badgeTone === 'free' && (
              <span className="text-[8px] uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                {getText(item.badge, lang)}
              </span>
            )}
            {item.badge && item.badgeTone === 'new' && (
              <span className="text-[8px] uppercase px-1.5 py-0.5 rounded bg-[#E8772E]/20 text-[#F59E0B] font-bold border border-[#E8772E]/30">
                {getText(item.badge, lang)}
              </span>
            )}
            {item.badge && item.badgeTone === 'abo' && (
              <span className="text-[8px] uppercase px-1.5 py-0.5 rounded bg-[#C8AB8A]/20 text-[#C8AB8A] font-bold">
                {getText(item.badge, lang)}
              </span>
            )}
            {item.locked && (
              <Lock
                aria-hidden="true"
                className={`w-3 h-3 shrink-0 ${
                  item.highlightGold ? 'text-[#F59E0B]' : 'text-[#c9a84c]/80'
                }`}
              />
            )}
          </span>
        )}
      </a>
    );
  };

  const renderGroup = (group: NavGroupItem, depth: number): React.ReactNode => {
    const isOpen = group.isStatic ? true : Boolean(openGroups[group.id]);
    const panelId = `${variant}-submenu-${group.id}`;
    const label = getText(group.label, lang);
    const activeSelf = isNavItemActive(group, currentView, pathname);
    const activeWithin = hasActiveDescendant(group, currentView, pathname);
    const isAcademyRoot = group.id === 'group-academie';

    const toggleActionLabel =
      lang === 'fr'
        ? `${isOpen ? 'Replier' : 'Déplier'} ${label}`
        : lang === 'de'
        ? `${label} ${isOpen ? 'einklappen' : 'ausklappen'}`
        : `${isOpen ? 'Collapse' : 'Expand'} ${label}`;

    // Static non-clickable category (e.g. Recettes inside Cuisine botanique)
    if (group.isStatic) {
      const indentPad = depth === 0 ? '' : depth === 1 ? 'pl-3' : 'pl-4';
      return (
        <div key={group.id} className="space-y-0.5 pt-1">
          <div
            className={`flex items-center gap-2 ${
              isSidebar ? 'px-3 py-1.5 text-xs' : 'px-3 py-2 text-sm'
            } ${indentPad} text-white/65 font-semibold select-none`}
          >
            {group.icon && renderIcon(group.icon, `${isSidebar ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0 text-white/55`)}
            <span className="truncate uppercase tracking-wider text-[10px] font-bold">{label}</span>
          </div>
          <div
            id={panelId}
            className="space-y-0.5 ml-2 pl-2 border-l border-white/15"
          >
            {group.children.map((child) => renderNode(child, depth + 1))}
          </div>
        </div>
      );
    }

    // Special styling for top-level Académie card (distinct sibling link + toggle button)
    if (isAcademyRoot && group.href && group.view) {
      return (
        <div key={group.id} className="pt-1">
          <div className="flex items-center justify-between gap-1 mb-1">
            <a
              href={group.href}
              title={group.title ? getText(group.title, lang) : undefined}
              aria-current={activeSelf ? 'page' : undefined}
              onClick={(e) => {
                setOpenGroups((prev) => ({ ...prev, [group.id]: true }));
                handleNavigate(e, group.view!, group.param);
              }}
              className={`flex-1 flex items-center justify-between px-3 py-2 rounded-xl border transition-all text-xs font-bold cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E] ${
                activeSelf || activeWithin
                  ? 'bg-[#E8772E]/20 text-[#E8772E] border-[#E8772E]/50 shadow-xs'
                  : 'bg-[#E8772E]/10 hover:bg-[#E8772E]/15 text-[#E8772E] border-[#E8772E]/25 hover:border-[#E8772E]/40'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <GraduationCap className="w-4 h-4 text-[#E8772E] shrink-0" aria-hidden="true" />
                <span className="font-bold text-[#E8772E] tracking-wide truncate">{label}</span>
              </span>
              <span className="text-[8px] uppercase px-2 py-0.5 rounded-full bg-[#FAF7F2] text-[#0F261E] font-black tracking-wider shadow-xs shrink-0">
                {lang === 'fr' ? 'Pédagogie' : lang === 'de' ? 'Pädagogik' : 'Pedagogy'}
              </span>
            </a>

            <button
              type="button"
              onClick={() => toggleGroup(group.id)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              aria-label={toggleActionLabel}
              title={toggleActionLabel}
              className="p-2 rounded-xl text-[#E8772E] hover:bg-[#E8772E]/15 border border-[#E8772E]/25 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
            >
              {isOpen ? (
                <ChevronDown className="w-4 h-4 text-[#E8772E]" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#E8772E]" aria-hidden="true" />
              )}
            </button>
          </div>

          {isOpen && (
            <div
              id={panelId}
              className="space-y-0.5 mt-1 animate-in fade-in slide-in-from-top-1 duration-150"
            >
              {group.children.map((child) => renderNode(child, depth + 1))}
            </div>
          )}
        </div>
      );
    }

    // Group with its own destination link + distinct sibling toggle button
    if (group.href && group.view) {
      const indentPad = depth === 0 ? '' : depth === 1 ? 'pl-3' : 'pl-4';
      return (
        <div key={group.id} className="space-y-0.5">
          <div className="flex items-center gap-1">
            <a
              href={group.href}
              aria-current={activeSelf ? 'page' : undefined}
              onClick={(e) => handleNavigate(e, group.view!, group.param)}
              className={`flex-1 min-w-0 flex items-center gap-2 ${
                isSidebar ? 'px-3 py-1.5 text-xs' : 'px-3 py-2 text-sm'
              } ${indentPad} rounded-xl font-semibold transition-all group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E] ${
                activeSelf
                  ? 'bg-white/15 text-white font-bold border border-white/25 shadow-xs'
                  : activeWithin
                  ? 'bg-white/10 text-white border border-white/15'
                  : 'text-white/90 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
            >
              {group.icon && renderIcon(group.icon, iconClass(activeSelf || activeWithin))}
              <span className="truncate">{label}</span>
            </a>

            <button
              type="button"
              onClick={() => toggleGroup(group.id)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              aria-label={toggleActionLabel}
              title={toggleActionLabel}
              className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
            >
              {isOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#E8772E]" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-white/70" aria-hidden="true" />
              )}
            </button>
          </div>

          {isOpen && (
            <div
              id={panelId}
              className="space-y-0.5 ml-2 pl-2 border-l border-white/15 animate-in fade-in slide-in-from-top-1 duration-150"
            >
              {group.children.map((child) => renderNode(child, depth + 1))}
            </div>
          )}
        </div>
      );
    }

    // Group without a separate landing page: single native <button aria-expanded>
    const isBodySection = group.id === 'group-comprendre-le-corps';
    const isNineAxes = group.id === 'group-9-axes';

    return (
      <div key={group.id} className={isBodySection ? 'pt-1.5' : ''}>
        <button
          type="button"
          onClick={() => toggleGroup(group.id)}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className={
            isBodySection
              ? 'flex items-center justify-between w-full px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-[0.18em] text-[#E8772E] hover:bg-white/5 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]'
              : `${linkClass(activeWithin)} ${depth > 0 ? 'pl-4' : ''}`
          }
        >
          <span className="flex items-center gap-2 min-w-0 overflow-hidden text-left">
            {isNineAxes && (
              <span aria-hidden="true" className="text-white/50 font-mono text-[10.5px] shrink-0">
                ├──
              </span>
            )}
            {!isNineAxes && group.icon && renderIcon(group.icon, isBodySection ? 'w-3 h-3 text-[#E8772E] shrink-0' : iconClass(activeWithin))}
            <span className={`truncate ${isNineAxes ? 'text-[11px]' : ''}`}>{label}</span>
          </span>

          <span className="flex items-center gap-1.5 shrink-0 ml-1">
            {group.locked && (
              <Lock aria-hidden="true" className="w-3 h-3 text-[#c9a84c]/80" />
            )}
            {isOpen ? (
              <ChevronDown
                aria-hidden="true"
                className={`w-3.5 h-3.5 ${isBodySection || isNineAxes ? 'text-[#E8772E]' : 'text-[#E8772E]'}`}
              />
            ) : (
              <ChevronRight
                aria-hidden="true"
                className={`w-3.5 h-3.5 ${isBodySection ? 'text-[#E8772E]/80' : 'text-white/70'}`}
              />
            )}
          </span>
        </button>

        {isOpen && (
          <div
            id={panelId}
            className={`space-y-0.5 mt-0.5 animate-in fade-in slide-in-from-top-1 duration-150 ${
              isNineAxes
                ? 'pl-3 border-l-2 border-[#c9a84c]/30 ml-3'
                : !isBodySection
                ? 'ml-2 pl-2 border-l border-white/15'
                : ''
            }`}
          >
            {group.children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const renderNode = (node: NavNode, depth = 0): React.ReactNode => {
    if (node.kind === 'group') {
      return renderGroup(node, depth);
    }
    return renderLeaf(node, depth);
  };

  return (
    <div className={isSidebar ? 'space-y-4' : 'space-y-4'}>
      {NAVIGATION_SECTIONS.map((section) => (
        <div
          key={section.id}
          role="region"
          aria-label={
            section.heading
              ? getText(section.heading, lang)
              : section.id === 'section-academie'
              ? getText({ fr: 'Académie', en: 'Academy', de: 'Akademie' }, lang)
              : getText({ fr: 'Accueil', en: 'Home', de: 'Startseite' }, lang)
          }
        >
          {section.heading && (
            <div className="text-[10px] font-black uppercase tracking-[0.22em] text-[#E8772E] px-3 mb-1.5">
              <span className="truncate block">{getText(section.heading, lang)}</span>
            </div>
          )}
          <div className="space-y-0.5">
            {section.items.map((item) => renderNode(item, 0))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default NavigationMenuTree;

```

---

## src/components/Footer.tsx
Chemin : `src/components/Footer.tsx`

```typescript
import React from 'react';
import { Youtube, Instagram, Facebook, GraduationCap, Sparkles } from 'lucide-react';
import { Language, translations } from '../translations';
import { VIEW_PATHS, View } from '../types';
import { BloomLogo } from './ui/BloomLogo';

/* Icônes marque auto-hébergées (paths Simple Icons) — zéro CDN externe */
const PinterestIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.623.024 12.017.024z" />
  </svg>
);
const TikTokIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
  </svg>
);

interface FooterProps {
  onNavigate: (view: View, productId?: string, type?: any) => void;
  lang?: Language;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, lang = 'fr' }) => {
  const _t = translations[lang] || translations.fr;
  const isFR = lang === 'fr';
  const isDE = lang === 'de';
  const [email, setEmail] = React.useState('');
  const [subState, setSubState] = React.useState<'idle' | 'ok' | 'error'>('idle');

  const socialLinks = [
    { icon: Youtube, href: 'https://www.youtube.com/@BloomByBotanik', label: 'YouTube' },
    { icon: PinterestIcon, href: 'https://fr.pinterest.com/bloombybotanik', label: 'Pinterest' },
    { icon: Instagram, href: 'https://www.instagram.com/bloombybotanik/', label: 'Instagram' },
    { icon: Facebook, href: 'https://www.facebook.com/profile.php?id=61577892110122', label: 'Facebook' },
    { icon: TikTokIcon, href: 'https://www.tiktok.com/@bloombybotanik', label: 'TikTok' },
  ];

  /* Lien interne crawlable (SEO) + navigation SPA */
  const NavLink = ({ view, param, children }: { view: View; param?: string; children: React.ReactNode }) => (
    <a
      href={(VIEW_PATHS as Record<string, string>)[view] ?? '#'}
      onClick={(e) => { 
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
          e.preventDefault(); 
          onNavigate(view, param); 
        }
      }}
      className="text-white/80 hover:text-white hover:underline font-medium transition-colors"
    >
      {children}
    </a>
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'footer_new_structure' }),
      });
      setSubState(res.ok ? 'ok' : 'error');
      if (res.ok) setEmail('');
    } catch {
      setSubState('error');
    }
  };

  return (
    <footer className="bg-[#0F261E] text-[#F9F6F0] pt-12 md:pt-16 pb-28 md:pb-24 px-4 sm:px-6 lg:px-8 border-t border-white/15">
      <div className="w-full max-w-7xl mx-auto">
        
        {/* Brand & Mission + Newsletter Inscription */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 pb-12 border-b border-white/15">
          <div className="lg:col-span-6">
            <a
              href="/"
              className="flex items-center gap-3.5 mb-4 cursor-pointer group/footer-logo w-fit notranslate text-[#F9F6F0] hover:opacity-80 transition-opacity"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('indexbis');
              }}
              translate="no"
              id="footer-brand-logo-link"
              aria-label={isFR ? "Bloom by BotaniK - Accueil" : isDE ? "Bloom by BotaniK - Startseite" : "Bloom by BotaniK - Home"}
            >
              <BloomLogo variant="footer" className="w-12 h-12 flex-shrink-0" />
              <div className="flex flex-col leading-tight uppercase text-[#F9F6F0]">
                <span className="text-[10px] font-bold tracking-[0.22em] opacity-80">Bloom by</span>
                <span className="text-xl font-black tracking-widest text-white">BotaniK</span>
              </div>
            </a>
            <p className="text-white/80 text-xs sm:text-sm leading-relaxed max-w-md mb-6 font-medium">
              {isFR
                ? "L'atelier de précision botanique à domicile. Extraction thermique contrôlée (0 à 121 °C) pour préserver le spectre végétal complet (Totum)."
                : isDE
                ? "Das botanische Präzisionsatelier für zu Hause. Kontrollierte Wärmeextraktion (0 bis 121 °C) zur Bewahrung des gesamten Pflanzenspektrums (Totum)."
                : "Your home botanical precision studio. Controlled thermal extraction (0 to 121 °C) to preserve the complete plant spectrum (Totum)."}
            </p>

            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="text-white/75 hover:text-white transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Formulaire Newsletter Pôle dédié */}
          <div className="lg:col-span-6 flex flex-col justify-center bg-white/5 rounded-3xl p-6 border border-white/15 shadow-xs">
            <div className="flex items-center gap-2 mb-2 text-[#E8772E] text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-[#E8772E]" />
              <span>
                {isFR
                  ? "LE PROTOCOLE DU DIMANCHE & BILLET DE L'ACADÉMIE"
                  : isDE
                  ? "DAS SONNTAGS-PROTOKOLL & AKADEMIE-BRIEF"
                  : "THE SUNDAY PROTOCOL & ACADEMY LETTER"}
              </span>
            </div>
            <p className="text-xs text-white/80 mb-4 font-medium">
              {isFR
                ? "Recevez nos synthèses exclusives de phytochimie botanique, protocoles saisonniers et monographies du Totum végétal."
                : isDE
                ? "Erhalten Sie unsere exklusiven Zusammenfassungen zur Phytochemie, saisonale Protokolle und Monographien des Pflanzen-Totums."
                : "Receive our exclusive phytochemistry syntheses, seasonal protocols, and Plant Totum monographs."}
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isFR ? "Votre adresse email..." : isDE ? "Ihre E-Mail-Adresse..." : "Your email address..."}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs sm:text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-[#E8772E]"
              />
              <button 
                type="submit" 
                className="px-5 py-2.5 rounded-xl bg-[#E8772E] hover:bg-[#D4651F] text-white text-xs sm:text-sm font-bold transition-all shadow-md cursor-pointer shrink-0"
              >
                {isFR ? "S'inscrire" : isDE ? "Abonnieren" : "Subscribe"}
              </button>
            </form>
            {subState === 'ok' && (
              <p className="text-emerald-400 text-xs mt-2.5 font-bold">
                {isFR
                  ? "✓ Inscription enregistrée localement sur le serveur (aucun e-mail automatique envoyé sans passerelle SMTP configurée)."
                  : isDE
                  ? "✓ Anmeldung auf dem Server gespeichert (kein automatischer E-Mail-Versand ohne SMTP-Konfiguration)."
                  : "✓ Subscription saved on the server (no automated confirmation email sent without configured SMTP)."}
              </p>
            )}
            {subState === 'error' && (
              <p className="text-rose-400 text-xs mt-2.5 font-bold">
                {isFR
                  ? "Une erreur est survenue. Veuillez réessayer."
                  : isDE
                  ? "Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut."
                  : "An error occurred. Please try again."}
              </p>
            )}
          </div>
        </div>

        {/* VERSION MOBILE (< 768px) : BLOC COMPACT 6 LIENS */}
        <div className="md:hidden pb-6 mb-6 border-b border-white/15 text-xs text-white/80">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            <div><NavLink view="machine">BloomLab®</NavLink></div>
            <div><NavLink view="boutique-kits">{isFR ? "Soins Botaniques" : isDE ? "Botanische Pflege" : "Botanical Care"}</NavLink></div>
            <div><NavLink view="contact">{isFR ? "Contact SAV" : isDE ? "Kundenservice" : "Support Contact"}</NavLink></div>
            <div><NavLink view="faq">FAQ</NavLink></div>
            <div className="col-span-2"><NavLink view="returns">{isFR ? "Livraison & Retours (Essai 30 jours)" : isDE ? "Versand & Rückgabe (30 Tage Test)" : "Shipping & Returns (30-Day Trial)"}</NavLink></div>
          </div>
          <div className="mt-3 pt-3 border-t border-white/15 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
            <NavLink view="mentions">{isFR ? "Mentions Légales" : isDE ? "Impressum" : "Legal Notice"}</NavLink>
            <span className="text-white/50" aria-hidden="true">&amp;</span>
            <NavLink view="cgv">{isFR ? "CGV" : isDE ? "AGB" : "Terms of Sale"}</NavLink>
            <span className="text-white/50" aria-hidden="true">•</span>
            <NavLink view="privacy">{isFR ? "Politique de Confidentialité" : isDE ? "Datenschutz" : "Privacy Policy"}</NavLink>
          </div>
        </div>

        {/* VERSION DESKTOP (>= 768px) : STRUCTURE FOOTER EN 4 COLONNES */}
        <div className="hidden md:grid md:grid-cols-4 gap-8 pb-10 mb-10 border-b border-white/15 text-xs text-white/80">
          
          {/* COLONNE 1: BLOOM BY BOTANIK */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-black mb-4 text-[#F9F6F0]">
              BLOOM BY BOTANIK
            </h4>
            <ul className="space-y-2.5">
              <li><NavLink view="la-marque">{isFR ? "Histoire & Philosophie" : isDE ? "Geschichte & Philosophie" : "Story & Philosophy"}</NavLink></li>
              <li><NavLink view="manifeste">{isFR ? "Manifeste Bloom" : isDE ? "Bloom Manifest" : "Bloom Manifesto"}</NavLink></li>
              <li><NavLink view="contact">{isFR ? "Contact" : isDE ? "Kontakt" : "Contact"}</NavLink></li>
            </ul>
          </div>

          {/* COLONNE 2: BLOOM ACADÉMIE */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-black mb-4 text-[#F9F6F0] flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#E8772E]" />
              <span>{isFR ? "BLOOM ACADÉMIE" : isDE ? "BLOOM AKADEMIE" : "BLOOM ACADEMY"}</span>
            </h4>
            <ul className="space-y-2.5">
              <li><NavLink view="academie">{isFR ? "Hub Académie" : isDE ? "Akademie Hub" : "Academy Hub"}</NavLink></li>
              <li><NavLink view="pillar-extraction">{isFR ? "Extraction & Totum" : isDE ? "Extraktion & Totum" : "Extraction & Totum"}</NavLink></li>
              <li><NavLink view="herbier">{isFR ? "Herbier" : isDE ? "Herbarium" : "Herbarium"}</NavLink></li>
              <li><NavLink view="blog">{isFR ? "Journal Botanique" : isDE ? "Botanisches Journal" : "Botanical Journal"}</NavLink></li>
            </ul>
          </div>

          {/* COLONNE 3: BOUTIQUE */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-black mb-4 text-[#F9F6F0]">
              {isFR ? "BOUTIQUE" : isDE ? "SHOP" : "STORE"}
            </h4>
            <ul className="space-y-2.5">
              <li><NavLink view="machine">BloomLab®</NavLink></li>
              <li><NavLink view="boutique-kits">{isFR ? "Préparations Botaniques" : isDE ? "Botanische Mischungen" : "Botanical Blends"}</NavLink></li>
              <li><NavLink view="boutique">{isFR ? "Accessoires & Argiles" : isDE ? "Zubehör & Tonerden" : "Accessories & Clays"}</NavLink></li>
            </ul>
          </div>

          {/* COLONNE 4: AIDE & LÉGAL */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-black mb-4 text-[#F9F6F0]">
              {isFR ? "AIDE & LÉGAL" : isDE ? "HILFE & RECHTLICHES" : "HELP & LEGAL"}
            </h4>
            <ul className="space-y-2.5">
              <li><NavLink view="faq">FAQ</NavLink></li>
              <li><NavLink view="returns">{isFR ? "Livraison & Retours (Essai 30 jours)" : isDE ? "Versand & Rückgabe (30 Tage Test)" : "Shipping & Returns (30-Day Trial)"}</NavLink></li>
              <li><NavLink view="contact">{isFR ? "Contact SAV" : isDE ? "Kundenservice" : "Support Contact"}</NavLink></li>
              <li className="flex flex-wrap items-center gap-x-1.5">
                <NavLink view="mentions">{isFR ? "Mentions Légales" : isDE ? "Impressum" : "Legal Notice"}</NavLink>
                <span className="text-white/40" aria-hidden="true">·</span>
                <NavLink view="cgv">{isFR ? "CGV" : isDE ? "AGB" : "Terms of Sale"}</NavLink>
              </li>
              <li><NavLink view="privacy">{isFR ? "Politique de Confidentialité" : isDE ? "Datenschutzrichtlinie" : "Privacy Policy"}</NavLink></li>
            </ul>
          </div>

        </div>

        {/* Encadré d'avertissement réglementaire obligatoire */}
        <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/15 text-xs text-white/85 leading-relaxed">
          <p className="font-bold uppercase tracking-wider text-[11px] text-[#E8772E] mb-1.5">
            {isFR ? "Avertissement réglementaire et sécurité d'usage" : isDE ? "Rechtlicher Hinweis & Sicherheit" : "Regulatory & Safety Notice"}
          </p>
          <p>
            {isFR
              ? "La BloomLab® (modèle S4508B) est un appareil domestique destiné à l'extraction botanique, culinaire et cosmétique. Ce n'est pas un dispositif médical. Les informations, recettes et contenus présentés sur ce site ont une vocation strictement éducative et culinaire ; ils ne constituent ni un avis médical, ni une prescription, et ne se substituent en aucun cas à une consultation ou un traitement médical. Par sécurité, ne laissez jamais l'appareil sans surveillance en fonctionnement ni lorsqu'il est branché. Pour toute préparation cosmétique maison, réalisez systématiquement un test cutané au pli du coude 24 à 48 h avant utilisation."
              : isDE
              ? "Die BloomLab® (Modell S4508B) ist ein Haushaltsgerät für botanische, kulinarische und kosmetische Extraktionen. Es ist kein Medizinprodukt. Die Inhalte dieser Website dienen ausschließlich Bildungs- und kulinarischen Zwecken und ersetzen keine ärztliche Beratung oder Behandlung. Lassen Sie das Gerät im Betrieb oder am Stromnetz niemals unbeaufsichtigt. Führen Sie bei selbst hergestellter Kosmetik stets 24–48 Std. vorab einen Verträglichkeitstest in der Ellenbeuge durch."
              : "BloomLab® (model S4508B) is a household appliance designed for botanical, culinary, and cosmetic extraction. It is not a medical device. Information and recipes on this site are strictly educational and culinary and never replace medical advice or treatment. For safety, never leave the appliance unattended during operation or while plugged in. For any homemade cosmetic preparation, always perform a 24–48 h elbow-crease patch test before use."}
          </p>
        </div>

        {/* Coordonnées légales SAS GLOBSELL */}
        <div className="pt-4 flex flex-col md:flex-row justify-between items-center gap-3 text-[11px] text-white/75">
          <p className="text-center md:text-left font-medium">
            © {new Date().getFullYear()} SAS GLOBSELL — 58 rue Monceau, 75008 Paris · Marque enregistrée Bloom by BotaniK® (EUIPO n° 019181115)
          </p>
          <p className="text-center md:text-right font-medium">
            {isFR ? "Tous droits réservés · SAV France" : isDE ? "Alle Rechte vorbehalten · Kundenservice Frankreich" : "All rights reserved · Support France"}
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
```

---

## src/CosmeticsContent.tsx
Chemin : `src/CosmeticsContent.tsx`

```typescript
import React, { useState, useMemo } from 'react';
import { Star, Leaf, Droplet, Wind, ArrowRight, ShieldCheck, Check, Search, Filter, Thermometer, Clock, Beaker, Lock, ChevronDown, ChevronUp, User, Activity } from 'lucide-react';
import { wrapTitle } from './lib/textUtils';
import { getCosmeticsRecipes } from './cosmeticsData';
import { translations, Language } from './translations';
import { DifficultyBadge } from './components/DifficultyBadge';
import { BeforeYouStartBlock } from './components/BeforeYouStartBlock';
import { getRecipeDifficulty } from './data/recipeDifficulty';
import { PageIntroHeader } from './components/ui/PageIntroHeader';

export default function CosmeticsContent({ 
  isPremium = false, 
  unlockAll = false,
  onRequirePremium,
  onNavigate,
  onNavigatePending,
  initialPlantId,
  favorites = [],
  onToggleFavorite,
  lang
}: { 
  isPremium?: boolean, 
  unlockAll?: boolean,
  onRequirePremium?: () => void,
  onNavigate?: (view: any, param?: string) => void,
  onNavigatePending?: () => void,
  initialPlantId?: string,
  favorites?: string[],
  onToggleFavorite?: (id: string) => void,
  lang: Language
}) {
  const t = translations[lang].cosmetics;
  const cosmeticsRecipes = useMemo(() => getCosmeticsRecipes(lang), [lang]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategorie, setFilterCategorie] = useState(t.filters.all);
  const [filterPeau, setFilterPeau] = useState(t.filters.all);
  const [filterDifficulty, setFilterDifficulty] = useState('All');
  const [selectedRecipe, setSelectedRecipe] = useState(() => {
    if (initialPlantId) {
      const normalized = initialPlantId.replace(/^herbier-cosmetic-/, '').replace(/^cosmetique-/, '');
      const match = cosmeticsRecipes.find(
        (r) =>
          r.plant_id === initialPlantId ||
          r.plant_id === normalized ||
          r.id === initialPlantId ||
          r.herbier_id === initialPlantId ||
          r.slug === initialPlantId
      );
      if (match) return match;
    }
    return cosmeticsRecipes[0];
  });

  const detailRef = React.useRef<HTMLDivElement>(null);

  // Handle initial plant selection safely without triggering loops
  React.useEffect(() => {
    if (initialPlantId) {
      const normalized = initialPlantId.replace(/^herbier-cosmetic-/, '').replace(/^cosmetique-/, '');
      const recipe = cosmeticsRecipes.find(
        (r) =>
          r.plant_id === initialPlantId ||
          r.plant_id === normalized ||
          r.id === initialPlantId ||
          r.herbier_id === initialPlantId ||
          r.slug === initialPlantId
      );
      if (recipe && recipe.plant_id !== selectedRecipe?.plant_id) {
        setSelectedRecipe(recipe);
        if (typeof window !== 'undefined') {
          if (window.innerWidth < 1024) {
            setTimeout(() => {
              detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      }
    }
  }, [initialPlantId, cosmeticsRecipes]);

  const categories = useMemo(() => [
    t.filters.all,
    ...Array.from(new Set(cosmeticsRecipes.map(r => r.categorie))).filter(c => c !== t.filters.all)
  ], [t.filters.all, cosmeticsRecipes]);

  const peaux = useMemo(() => [
    t.filters.all,
    ...Array.from(new Set(cosmeticsRecipes.map(r => r.peau))).filter(p => p !== t.filters.all)
  ], [t.filters.all, cosmeticsRecipes]);

  const filteredRecipes = useMemo(() => {
    return cosmeticsRecipes.filter(recipe => {
      const matchesSearch = recipe.nom_commun.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           recipe.cible.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           recipe.type_produit.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategorie = filterCategorie === t.filters.all || recipe.categorie === filterCategorie;
      const matchesPeau = filterPeau === t.filters.all || recipe.peau === filterPeau;
      const meta = getRecipeDifficulty(recipe.plant_id);
      const matchesDifficulty = filterDifficulty === 'All' || meta.difficultyLevel.toString() === filterDifficulty;
      
      return matchesSearch && matchesCategorie && matchesPeau && matchesDifficulty;
    });
  }, [searchTerm, filterCategorie, filterPeau, filterDifficulty, t.filters.all, cosmeticsRecipes]);

  const herbierCount = useMemo(() => cosmeticsRecipes.filter(r => r.isHerbier24).length, [cosmeticsRecipes]);

  return (
    <div className="w-full min-h-screen bg-[#FAF7F2] pb-20">
      {/* En-tête contextuel PageIntroHeader harmonisé Vert Profond */}
      <PageIntroHeader
        breadcrumb="Accueil / Préparations / Cosmétique maison"
        badge={`SOINS TOPIQUES • ${herbierCount} RECETTES HERBIER + ${cosmeticsRecipes.length - herbierCount} ATELIERS`}
        title={
          lang === 'fr'
            ? "Cosmétique Botanique Maison : Macérâts, Sérums & Baumes"
            : lang === 'de'
            ? "Botanische Hauskosmetik: Mazerate, Seren & Balsame"
            : "Homemade Botanical Cosmetics: Macerates, Serums & Balms"
        }
        subtitle={
          lang === 'fr'
            ? `Nourrir la peau et la barrière cutanée par le Totum médicinal — ${cosmeticsRecipes.length} formulations étape par étape`
            : "Nourish the skin and cutaneous barrier with the medicinal Totum"
        }
        context="Retrouvez ici l'intégralité des 24 recettes de soins cosmétiques répertoriées dans l'Herbier Bloom ainsi que nos préparations d'atelier : sérums visage, huiles de massage, baumes, lotions capillaires et soins d'hygiène douce sans perturbateurs endocriniens ni conservateurs chimiques de synthèse."
        actions={
          <div className="flex flex-wrap items-center justify-start gap-3">
            <button
              type="button"
              onClick={() => onNavigate?.('huile-infusee')}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 !text-white border border-white/20 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              {lang === 'fr' ? "Guide : L'huile infusée (solvant gras)" : lang === 'de' ? 'Leitfaden: Ölmazerate' : 'Guide: Infused Oils'}
            </button>
          </div>
        }
        media={
          <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 bg-[#15211A] shadow-xl flex flex-col">
            <div className="relative aspect-[16/10] lg:aspect-[4/3] overflow-hidden bg-[#FAF7F2]">
              <img
                src="/assets/images/Bloom_Soins.jpg"
                alt={lang === 'fr' ? "BloomLab® et les soins cosmétiques botaniques naturels faits maison" : lang === 'de' ? "BloomLab® und selbstgemachte natürliche botanische Kosmetik" : "BloomLab® and homemade natural botanical cosmetics"}
                width={1200}
                height={630}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-4 py-3 bg-[#15211A] border-t border-white/10 flex items-center justify-between text-xs text-white/90">
              <span className="font-semibold">{lang === 'fr' ? "Sérums botaniques & rituels Bloom" : "Botanical serums & Bloom rituals"}</span>
              <span className="text-[10px] text-[#C8AB8A] font-bold uppercase tracking-wider">Cosmétique Maison</span>
            </div>
          </div>
        }
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-in fade-in duration-700">
        
        {/* Header */}
        <header className="mb-16">
        <div className="flex gap-4 text-sm font-medium text-[#0F261E]/60 mb-6 uppercase tracking-widest flex-wrap">
          <span>{t.header.badge}</span>
          <span>•</span>
          <span>{t.header.badge_alt}</span>
        </div>
        <h2 className="leading-[1.1] tracking-tight mb-8 font-black" style={{ color: '#0F261E' }}>
          <span className="block text-3xl md:text-6xl font-black mb-2" style={{ color: '#0F261E' }}>
            {lang === 'fr' 
              ? "Cosmétique Botanique — Macérats Huileux & Sérums Précieux" 
              : lang === 'de'
              ? "Botanische Kosmetik — Ölauszüge & Kostbare Seren"
              : "Botanical Cosmetics — Oil Macerations & Precious Serums"}
          </span>
          <span className="block text-2xl md:text-4xl font-medium" style={{ color: '#4A5D53' }}>
            {wrapTitle(t.header.subtitle)}
          </span>
        </h2>
        <div className="leading-relaxed text-lg w-full space-y-4" style={{ color: '#2D3E35' }}>
          {t.header.description.split('\n\n').map((paragraph, idx) => (
            <p key={idx} className="leading-relaxed text-lg" style={{ color: '#2D3E35' }}>{paragraph}</p>
          ))}
        </div>

        {/* SEO Pillars H2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="bg-white p-6 rounded-3xl border border-[#0F261E]/10 shadow-xs space-y-2">
            <h2 className="text-lg md:text-xl font-black tracking-tight flex items-center gap-2" style={{ color: '#0F261E' }}>
              <Leaf className="w-5 h-5 text-[#C8AB8A]" />
              {lang === 'fr' ? "Macération Huileuse Calendula" : "Calendula Oil Maceration"}
            </h2>
            <p className="leading-relaxed text-sm" style={{ color: '#2D3E35' }}>
              Extraction douce des flavonoïdes et du faradiol des fleurs de souci officinal dans une huile de jojoba ou d'amande douce à 45°C. Répare la barrière lipidique cutanée sans rancissement.
            </p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-[#0F261E]/10 shadow-xs space-y-2">
            <h2 className="text-lg md:text-xl font-black tracking-tight flex items-center gap-2" style={{ color: '#0F261E' }}>
              <Droplet className="w-5 h-5 text-[#C8AB8A]" />
              {lang === 'fr' ? "Huiles Infusées Précision" : "Precision Infused Oils"}
            </h2>
            <p className="leading-relaxed text-sm" style={{ color: '#2D3E35' }}>
              Grâce au contrôle thermo-cinétique en milieu clos, capturez les principes actifs liposolubles des plantes fraîches ou sèches pour créer des sérums visage concentrés et purs.
            </p>
          </div>
        </div>
      </header>

      {/* Filters Bar */}
      <div className="mb-12 bg-white rounded-3xl border border-botanik-green/10 p-4 md:p-6 shadow-sm space-y-4 md:space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 md:w-5 h-4 md:h-5 text-botanik-green/40" />
          <input 
            type="text"
            placeholder={t.filters.search_placeholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 md:pl-12 pr-4 py-3 md:py-4 bg-[#F5F3EB] rounded-xl md:rounded-2xl border-none focus:ring-2 focus:ring-botanik-magenta/20 text-sm md:text-base text-botanik-green placeholder:text-botanik-green/40"
          />
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-botanik-green/40 mb-2 ml-2">{t.filters.body_zone}</label>
            <select 
              value={filterCategorie}
              onChange={(e) => setFilterCategorie(e.target.value)}
              className="w-full bg-[#F5F3EB] border-none rounded-xl px-4 py-3 text-sm text-botanik-green focus:ring-2 focus:ring-botanik-magenta/20 cursor-pointer"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-botanik-green/40 mb-2 ml-2">{t.filters.skin_type}</label>
            <select 
              value={filterPeau}
              onChange={(e) => setFilterPeau(e.target.value)}
              className="w-full bg-[#F5F3EB] border-none rounded-xl px-4 py-3 text-sm text-botanik-green focus:ring-2 focus:ring-botanik-magenta/20 cursor-pointer"
            >
              {peaux.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-botanik-green/40 mb-2 ml-2">Difficulté technique</label>
            <select 
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
              className="w-full bg-[#F5F3EB] border-none rounded-xl px-4 py-3 text-sm text-botanik-green focus:ring-2 focus:ring-botanik-magenta/20 cursor-pointer font-medium"
            >
              <option value="All">Toutes les difficultés</option>
              <option value="1">●○○○○ Très facile (1)</option>
              <option value="2">●●○○○ Facile (2)</option>
              <option value="3">●●●○○ Intermédiaire (3)</option>
              <option value="4">●●●●○ Avancé (4)</option>
              <option value="5">●●●●● Expert (5)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)] gap-8 xl:gap-12">
        {/* Sidebar: Recipe Selection */}
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-6 border-b border-botanik-green/10 pb-4">
            <h3 className="text-sm font-bold tracking-widest uppercase text-botanik-green">
              {t.sidebar.title}
            </h3>
            <span className="text-xs font-bold text-botanik-magenta bg-botanik-magenta/5 px-2 py-1 rounded-full">
              {filteredRecipes.length}
            </span>
          </div>
          
          <div className="space-y-3 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredRecipes.length > 0 ? (
              filteredRecipes.map((recipe) => {
                const globalIndex = cosmeticsRecipes.findIndex(r => r.plant_id === recipe.plant_id);
                const isLocked = !unlockAll && globalIndex >= 9 && !isPremium;
                const isSelected = selectedRecipe.plant_id === recipe.plant_id;
                return (
                  <div
                    key={recipe.plant_id}
                    onClick={() => {
                      if (isLocked) {
                        onRequirePremium?.();
                      } else {
                        setSelectedRecipe(recipe);
                        if (window.innerWidth < 1024) {
                          detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      }
                    }}
                    className={`w-full text-left p-4 rounded-xl transition-all duration-300 relative cursor-pointer ${
                      isSelected 
                        ? 'bg-[#1E2E25] !text-white font-bold shadow-md border border-[#1E2E25]' 
                        : 'bg-white text-botanik-green hover:bg-[#F5F3EB] border border-botanik-green/10'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className={`font-bold ${
                            isSelected 
                              ? '!text-white' 
                              : isLocked ? 'text-botanik-green/60' : 'text-botanik-green'
                          }`}>
                            {recipe.nom_commun.split('—')[0].trim()}
                          </h4>
                        </div>
                        <div className="flex flex-wrap gap-1.5 items-center mb-1.5">
                          <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            isSelected ? 'bg-white/20 !text-white border border-white/20' : 'bg-botanik-green/5 text-botanik-green/60'
                          }`}>
                            {recipe.categorie}
                          </span>
                          <DifficultyBadge 
                            recipeId={recipe.plant_id}
                            variant="compact"
                            fallback={{ isCosmetic: true, category: 'cosmetique' }}
                            className={isSelected ? '!bg-white/20 !text-white !border-white/20 !font-bold' : ''}
                          />
                        </div>
                        <p className={`text-xs ${
                          isSelected 
                            ? '!text-white/90 font-medium' 
                            : isLocked ? 'text-botanik-green/40' : 'text-botanik-green/65'
                        }`}>
                          {recipe.nom_commun.split('—')[1]?.trim() || recipe.type_produit}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite?.(recipe.plant_id);
                          }}
                          className={`p-1.5 rounded-full transition-colors ${
                            selectedRecipe.plant_id === recipe.plant_id
                              ? favorites.includes(recipe.plant_id) ? 'text-[#0F261E] bg-white/40' : 'text-[#0F261E]/70 hover:text-[#0F261E] hover:bg-white/40'
                              : favorites.includes(recipe.plant_id) ? 'text-botanik-orange bg-botanik-orange/10' : 'text-botanik-green/20 hover:text-botanik-orange hover:bg-botanik-orange/5'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${favorites.includes(recipe.plant_id) ? 'fill-current' : ''}`} />
                        </button>
                        {isLocked && (
                          <div className="p-1.5 bg-botanik-orange/10 rounded-full flex-shrink-0">
                            <Lock className="w-4 h-4 text-botanik-orange" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-botanik-green/20">
                <p className="text-botanik-green/40 text-sm">{t.sidebar.no_results}</p>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setFilterCategorie(t.filters.all);
                    setFilterPeau(t.filters.all);
                  }}
                  className="mt-4 text-xs font-bold text-botanik-magenta uppercase tracking-widest hover:underline"
                >
                  {t.sidebar.reset}
                </button>
              </div>
            )}
          </div>
          
          <div className="mt-8 p-6 bg-[#F5F3EB] rounded-2xl">
            <h4 className="font-bold text-botanik-green mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-botanik-magenta" /> {t.sidebar.rules.title}
            </h4>
            <ul className="space-y-3 text-sm text-botanik-green/80">
              <li>{t.sidebar.rules.rule1}</li>
              <li>{t.sidebar.rules.rule2}</li>
              <li>{t.sidebar.rules.rule3}</li>
            </ul>
          </div>
        </div>

        {/* Main Content: Recipe Details */}
        <div ref={detailRef} className="bg-white rounded-3xl border border-botanik-green/10 p-8 md:p-12 shadow-sm relative overflow-hidden">
          {/* Subtle Background Pattern */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-botanik-green/5 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none"></div>

          {/* Header Info */}
          <div className="mb-12 border-b border-botanik-green/10 pb-12">
            <div className="flex flex-wrap gap-3 mb-8">
              <div className="inline-flex items-center gap-2 bg-[#F5F3EB] text-botanik-green px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                <Beaker className="w-3 h-3" /> {selectedRecipe.type_produit}
              </div>
              <div className="inline-flex items-center gap-2 bg-botanik-magenta/5 text-botanik-magenta px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                <Filter className="w-3 h-3" /> {selectedRecipe.categorie}
              </div>
              <div className="inline-flex items-center gap-2 bg-botanik-orange/10 text-botanik-orange px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                <Droplet className="w-3 h-3" /> {lang === 'fr' ? 'Peau' : lang === 'de' ? 'Haut' : 'Skin'} {selectedRecipe.peau}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-2xl md:text-4xl font-black tracking-tight leading-tight" style={{ color: '#0F261E' }}>{wrapTitle(selectedRecipe.nom_commun)}</h2>
              <button 
                onClick={() => onToggleFavorite?.(selectedRecipe.plant_id)}
                className={`p-3 rounded-full transition-colors ${favorites.includes(selectedRecipe.plant_id) ? 'text-botanik-orange bg-botanik-orange/10' : 'text-botanik-green/20 hover:text-botanik-orange hover:bg-botanik-orange/5'}`}
              >
                <Star className={`w-6 h-6 ${favorites.includes(selectedRecipe.plant_id) ? 'fill-botanik-orange' : ''}`} />
              </button>
            </div>
            <p className="leading-relaxed text-lg max-w-3xl" style={{ color: '#2D3E35' }}>
              {selectedRecipe.cible || t.details.intro}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold">
              {selectedRecipe.canonicalUrl && (
                <a
                  href={selectedRecipe.canonicalUrl}
                  onClick={(e) => {
                    if (onNavigate && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                      e.preventDefault();
                      onNavigate('recette-detail', selectedRecipe.canonicalUrl);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-[#1E2E25] hover:text-[#E8772E] underline underline-offset-4 transition-colors"
                >
                  <span>{lang === 'fr' ? 'Ouvrir la fiche complète imprimable' : 'Open full recipe sheet'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
              <a
                href="/huile-infusee/"
                onClick={(e) => {
                  if (onNavigate && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                    e.preventDefault();
                    onNavigate('huile-infusee');
                  }
                }}
                className="inline-flex items-center gap-1.5 text-[#0F261E]/80 hover:text-[#E8772E] underline underline-offset-4 transition-colors"
              >
                <span>{lang === 'fr' ? 'Choisir son huile végétale (Guide)' : 'Carrier oil selection guide'}</span>
              </a>
            </div>
          </div>

          {/* Bloc Avant de commencer (Indicateur de difficulté & Pré-requis techniques cosmétiques) */}
          <BeforeYouStartBlock 
            recipeId={selectedRecipe.plant_id} 
            fallback={{
              isCosmetic: true,
              category: 'cosmetique',
              title: selectedRecipe.nom_commun
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
            {/* Ingredients Phase A */}
            <div>
              <h3 className="text-xl font-bold text-botanik-green mb-6 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-botanik-green text-white flex items-center justify-center text-sm">A</div>
                {t.details.phase_a.title}
              </h3>
              <div className="bg-[#F5F3EB] p-6 rounded-2xl mb-6 border border-botanik-green/5">
                <div className="mb-4">
                  <span className="text-[10px] font-bold uppercase text-botanik-green/40 tracking-wider">{t.details.phase_a.solvent}</span>
                  <div className="font-semibold text-botanik-green">{selectedRecipe.solvants.phase_A.type} ({selectedRecipe.solvants.phase_A.volume})</div>
                  <div className="text-sm text-botanik-green/70 italic leading-snug mt-1">{selectedRecipe.solvants.phase_A.role}</div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-botanik-green/40 tracking-wider">{t.details.phase_a.plant}</span>
                  <div className="font-semibold text-botanik-green">{selectedRecipe.plantes.phase_A.nom} ({selectedRecipe.plantes.phase_A.grammage})</div>
                  <div className="text-sm text-botanik-green/70 italic leading-snug mt-1">{selectedRecipe.plantes.phase_A.actifs}</div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-botanik-magenta bg-botanik-magenta/5 p-4 rounded-xl border border-botanik-magenta/10">
                <div className="flex items-center gap-1.5 shrink-0">
                  <Thermometer className="w-4 h-4" /> {selectedRecipe.parametres_bloomlab.phase_A.temp}
                </div>
                <div className="hidden sm:block w-px h-4 bg-botanik-magenta/20"></div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Clock className="w-4 h-4" /> {selectedRecipe.parametres_bloomlab.phase_A.temps}
                </div>
                <div className="hidden sm:block w-px h-4 bg-botanik-magenta/20"></div>
                <div className="flex items-center gap-1.5 shrink-0 min-w-fit">
                  <Activity className="w-4 h-4" /> <span className="whitespace-nowrap">{selectedRecipe.parametres_bloomlab.phase_A.agitation}</span>
                </div>
              </div>
            </div>

            {/* Ingredients Phase B */}
            <div>
              <h3 className="text-xl font-bold text-botanik-green mb-6 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-botanik-green text-white flex items-center justify-center text-sm">B</div>
                {t.details.phase_b.title}
              </h3>
              <div className="bg-[#F5F3EB] p-6 rounded-2xl mb-6 border border-botanik-green/5">
                <div className="mb-4">
                  <span className="text-[10px] font-bold uppercase text-botanik-green/40 tracking-wider">{t.details.phase_b.solvent}</span>
                  <div className="font-semibold text-botanik-green">{selectedRecipe.solvants.phase_B.type} ({selectedRecipe.solvants.phase_B.volume})</div>
                  <div className="text-sm text-botanik-green/70 italic leading-snug mt-1">{selectedRecipe.solvants.phase_B.role}</div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-botanik-green/40 tracking-wider">{t.details.phase_b.plant}</span>
                  <div className="font-semibold text-botanik-green">{selectedRecipe.plantes.phase_B.nom} ({selectedRecipe.plantes.phase_B.grammage})</div>
                  <div className="text-sm text-botanik-green/70 italic leading-snug mt-1">{selectedRecipe.plantes.phase_B.actifs}</div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-botanik-orange bg-botanik-orange/5 p-4 rounded-xl border border-botanik-orange/10">
                <div className="flex items-center gap-1.5 shrink-0">
                  <Thermometer className="w-4 h-4" /> {selectedRecipe.parametres_bloomlab.phase_B.temp}
                </div>
                <div className="hidden sm:block w-px h-4 bg-botanik-orange/20"></div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Clock className="w-4 h-4" /> {selectedRecipe.parametres_bloomlab.phase_B.temps}
                </div>
                <div className="hidden sm:block w-px h-4 bg-botanik-orange/20"></div>
                <div className="flex items-center gap-1.5 shrink-0 min-w-fit">
                  <Activity className="w-4 h-4" /> <span className="whitespace-nowrap">{selectedRecipe.parametres_bloomlab.phase_B.agitation}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Protocole Pas à Pas */}
          <div className="border-t border-botanik-green/10 pt-12">
            <h3 className="text-xl md:text-2xl font-bold text-botanik-green mb-8 flex items-center gap-3">
              <Check className="w-6 h-6 text-botanik-magenta" /> {t.details.protocol.title}
            </h3>
            
            <div className="space-y-8">
              {/* Phase A Protocol */}
              <div className="pl-6 border-l-2 border-botanik-green/20 relative">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-botanik-green"></div>
                <h4 className="font-bold text-lg mb-4 text-[#0F261E]">{t.details.protocol.step1}</h4>
                <ul className="space-y-3 text-[#0F261E]/80">
                  {selectedRecipe.recette_pas_a_pas.phase_A_instructions.map((step, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="font-bold text-botanik-magenta/40 min-w-[20px]">{idx + 1}.</span>
                      <span>{step.replace(/^\d+\.\s*/, '')}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Transition Protocol */}
              <div className="pl-6 border-l-2 border-botanik-orange bg-botanik-orange/5 py-6 rounded-r-2xl relative">
                <div className="absolute -left-[9px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-botanik-orange"></div>
                <h4 className="font-bold text-lg mb-4 text-botanik-orange">{t.details.protocol.step2}</h4>
                <ul className="space-y-3 text-[#0F261E]/80">
                  {selectedRecipe.recette_pas_a_pas.transition.map((step, idx) => (
                    <li key={idx} className={`flex gap-3 ${step.includes('⚠️') ? 'font-semibold text-botanik-orange' : ''}`}>
                      <Check className="w-4 h-4 mt-1 flex-shrink-0" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Phase B Protocol */}
              <div className="pl-6 border-l-2 border-botanik-green/20 relative">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[#0F261E]"></div>
                <h4 className="font-bold text-lg mb-4 text-[#0F261E]">{t.details.protocol.step3}</h4>
                <ul className="space-y-3 text-[#0F261E]/80">
                  {selectedRecipe.recette_pas_a_pas.phase_B_instructions.map((step, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="font-bold text-botanik-magenta/40 min-w-[20px]">{idx + 1}.</span>
                      <span>{step.replace(/^\d+\.\s*/, '')}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Filtration */}
              <div className="pl-6 border-l-2 border-botanik-green/20 relative">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[#0F261E]"></div>
                <h4 className="font-bold text-lg mb-4 text-[#0F261E]">{t.details.protocol.step4}</h4>
                <ul className="space-y-3 text-[#0F261E]/80">
                  {selectedRecipe.recette_pas_a_pas.filtration_et_finition.map((step, idx) => (
                    <li key={idx} className="flex gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-botanik-magenta mt-2 flex-shrink-0"></div>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Usage & Conservation Footer */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 bg-[#0F261E]/[0.02] border border-[#0F261E]/10 p-8 rounded-3xl">
            <div>
              <h4 className="font-bold text-[#0F261E] mb-4 uppercase text-xs tracking-widest flex items-center gap-2">
                <Check className="w-4 h-4 text-botanik-magenta" /> {t.details.footer.usage}
              </h4>
              <div className="space-y-4">
                <p className="text-sm text-[#0F261E]/80 leading-relaxed">
                  <strong className="block text-[#0F261E]/50 uppercase text-[10px] mb-1">{lang === 'fr' ? 'Format' : lang === 'de' ? 'Format' : 'Format'}</strong>
                  {selectedRecipe.conditionnement}
                </p>
                <p className="text-sm text-[#0F261E]/80 leading-relaxed">
                  <strong className="block text-[#0F261E]/50 uppercase text-[10px] mb-1">{lang === 'fr' ? 'Application' : lang === 'de' ? 'Anwendung' : 'Application'}</strong>
                  {selectedRecipe.mode_utilisation}
                </p>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-[#0F261E] mb-4 uppercase text-xs tracking-widest flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-botanik-magenta" /> {t.details.footer.safety}
              </h4>
              <div className="space-y-4">
                <p className="text-sm text-[#0F261E]/80 leading-relaxed">
                  <strong className="block text-[#0F261E]/50 uppercase text-[10px] mb-1">{lang === 'fr' ? 'Durée' : lang === 'de' ? 'Dauer' : 'Duration'}</strong>
                  {selectedRecipe.conservation}
                </p>
                <p className="text-sm text-[#0F261E]/80 leading-relaxed">
                  <strong className="block text-[#0F261E]/50 uppercase text-[10px] mb-1">{lang === 'fr' ? 'Avertissement' : lang === 'de' ? 'Warnung' : 'Warning'}</strong>
                  {selectedRecipe.precautions}
                </p>
              </div>
            </div>
            <div className="md:col-span-2 pt-6 border-t border-[#0F261E]/10 mt-2">
              <h4 className="font-bold text-botanik-magenta mb-3 uppercase text-xs tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4" /> {t.details.footer.synergy}
              </h4>
              <p className="text-sm text-[#0F261E]/80 leading-relaxed bg-botanik-magenta/[0.03] p-4 rounded-xl border border-botanik-magenta/10">
                {selectedRecipe.synergies_kits_internes}
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
    </div>
  );
}

```

---

## src/data/navigationConfig.ts
Chemin : `src/data/navigationConfig.ts`

```typescript
import { Language } from '../translations';
import { View, VIEW_PATHS } from '../types';

export type NavIconKey =
  | 'home'
  | 'heart'
  | 'sparkles'
  | 'utensils'
  | 'droplets'
  | 'flask'
  | 'book'
  | 'leaf'
  | 'package'
  | 'bag'
  | 'star'
  | 'compass'
  | 'newspaper'
  | 'help'
  | 'message'
  | 'graduation'
  | 'layers'
  | 'activity'
  | 'microscope';

export interface LocalizedText {
  fr: string;
  en: string;
  de: string;
}

export interface NavLeafItem {
  id: string;
  kind: 'link';
  label: LocalizedText;
  title?: LocalizedText;
  view: View;
  param?: string;
  href: string;
  icon?: NavIconKey;
  activeViews?: View[];
  badge?: LocalizedText;
  badgeTone?: 'abo' | 'free' | 'new' | 'pedagogy' | 'provisional';
  locked?: boolean;
  highlightGold?: boolean;
  isSubtle?: boolean;
  scrollTargetId?: string;
  treePrefix?: '├──' | '└──' | '├─' | '└─';
}

export interface NavGroupItem {
  id: string;
  kind: 'group';
  label: LocalizedText;
  title?: LocalizedText;
  /** Optional navigation target when the group header itself links to an existing page (distinct sibling link + toggle button). */
  view?: View;
  param?: string;
  href?: string;
  activeViews?: View[];
  icon?: NavIconKey;
  locked?: boolean;
  defaultOpen?: boolean;
  isStatic?: boolean;
  children: Array<NavLeafItem | NavGroupItem>;
}

export type NavNode = NavLeafItem | NavGroupItem;

export interface NavSection {
  id: string;
  heading?: LocalizedText;
  items: NavNode[];
}

export function getText(text: LocalizedText, lang: Language): string {
  return text[lang] || text.fr;
}

export function isNavItemActive(
  item: { view?: View; param?: string; activeViews?: View[]; href?: string; scrollTargetId?: string },
  currentView: View,
  pathname?: string
): boolean {
  if (item.scrollTargetId) {
    return false;
  }
  if (item.view === 'product-detail' && item.param) {
    if (currentView !== 'product-detail') return false;
    if (pathname) {
      return pathname.startsWith(`/boutique/${item.param}`);
    }
    return false;
  }
  if (item.activeViews && item.activeViews.includes(currentView)) {
    return true;
  }
  return Boolean(item.view && currentView === item.view);
}

export function hasActiveDescendant(
  node: NavNode,
  currentView: View,
  pathname?: string
): boolean {
  if (node.kind === 'link') {
    return isNavItemActive(node, currentView, pathname);
  }
  if (isNavItemActive(node, currentView, pathname)) {
    return true;
  }
  return node.children.some((child) => hasActiveDescendant(child, currentView, pathname));
}

export const NAVIGATION_SECTIONS: NavSection[] = [
  // 1. ACCUEIL
  {
    id: 'section-accueil',
    items: [
      {
        id: 'nav-accueil',
        kind: 'link',
        label: { fr: 'Accueil', en: 'Home', de: 'Startseite' },
        view: 'indexbis',
        href: '/',
        icon: 'home',
        activeViews: ['indexbis', 'home'],
      },
    ],
  },

  // 2. DÉCOUVRIR BLOOM
  {
    id: 'section-decouvrir',
    heading: {
      fr: 'DÉCOUVRIR BLOOM',
      en: 'DISCOVER BLOOM',
      de: 'BLOOM ENTDECKEN',
    },
    items: [
      {
        id: 'nav-histoire',
        kind: 'link',
        label: {
          fr: 'Histoire & philosophie',
          en: 'Story & philosophy',
          de: 'Geschichte & Philosophie',
        },
        view: 'la-marque',
        href: VIEW_PATHS['la-marque'],
        icon: 'heart',
        activeViews: ['la-marque', 'manifeste'],
      },
      {
        id: 'nav-bloomlab-presentation',
        kind: 'link',
        label: {
          fr: 'BloomLab : présentation de l’appareil',
          en: 'BloomLab: device overview',
          de: 'BloomLab: Geräteübersicht',
        },
        view: 'machine',
        href: VIEW_PATHS['bloomlab'],
        icon: 'sparkles',
        activeViews: ['machine', 'bloomlab'],
      },
    ],
  },

  // 3. PRÉPARATIONS
  {
    id: 'section-preparations',
    heading: {
      fr: 'PRÉPARATIONS',
      en: 'PREPARATIONS',
      de: 'ZUBEREITUNGEN',
    },
    items: [
      {
        id: 'group-cuisine-botanique',
        kind: 'group',
        label: {
          fr: 'Cuisine botanique',
          en: 'Botanical cuisine',
          de: 'Botanische Küche',
        },
        view: 'culinaire',
        href: VIEW_PATHS['culinaire'],
        icon: 'utensils',
        activeViews: ['culinaire', 'gastronomie-botanique'],
        defaultOpen: true,
        children: [
          {
            id: 'nav-infusions-culinaires',
            kind: 'link',
            label: {
              fr: 'Infusions & préparations culinaires',
              en: 'Infusions & culinary preparations',
              de: 'Aufgüsse & kulinarische Zubereitungen',
            },
            view: 'culinaire',
            href: VIEW_PATHS['culinaire'],
            icon: 'utensils',
            activeViews: ['culinaire', 'gastronomie-botanique'],
          },
          {
            id: 'group-recettes-culinaires',
            kind: 'group',
            label: {
              fr: 'Recettes',
              en: 'Recipes',
              de: 'Rezepte',
            },
            icon: 'book',
            defaultOpen: true,
            isStatic: true,
            children: [
              {
                id: 'nav-soupe-tremella',
                kind: 'link',
                label: {
                  fr: 'Soupe au trémella',
                  en: 'Tremella beauty soup',
                  de: 'Tremella-Suppe',
                },
                view: 'recette-soupe-tremella',
                href: VIEW_PATHS['recette-soupe-tremella'],
                icon: 'sparkles',
                activeViews: ['recette-soupe-tremella'],
              },
            ],
          },
        ],
      },
      {
        id: 'group-cosmetique-maison',
        kind: 'group',
        label: {
          fr: 'Cosmétique maison',
          en: 'Homemade cosmetics',
          de: 'Naturkosmetik DIY',
        },
        view: 'cosmetiques',
        href: VIEW_PATHS['cosmetiques'],
        icon: 'droplets',
        activeViews: ['cosmetiques', 'cosmetique-botanique', 'cosmetiques-naturels-diy'],
        defaultOpen: true,
        children: [
          {
            id: 'nav-huiles-macerats',
            kind: 'link',
            label: {
              fr: 'Huiles & macérats',
              en: 'Oils & macerates',
              de: 'Öle & Mazerate',
            },
            view: 'huile-infusee',
            href: VIEW_PATHS['huile-infusee'],
            icon: 'droplets',
            activeViews: ['huile-infusee', 'maceration-plantes'],
          },
        ],
      },
      {
        id: 'nav-toutes-preparations',
        kind: 'link',
        label: {
          fr: 'Voir toutes les préparations',
          en: 'View all preparations',
          de: 'Alle Zubereitungen ansehen',
        },
        view: 'recettes',
        href: VIEW_PATHS['recettes'],
        icon: 'book',
        activeViews: [
          'recettes',
          'recettes-hub',
          'recettes-parcours',
          'recettes-phytotherapie',
        ],
      },
    ],
  },

  // 4. MÉTHODES D’EXTRACTION
  {
    id: 'section-methodes',
    heading: {
      fr: 'MÉTHODES D’EXTRACTION',
      en: 'EXTRACTION METHODS',
      de: 'EXTRAKTIONSMETHODEN',
    },
    items: [
      {
        id: 'nav-infusion-botanique',
        kind: 'link',
        label: {
          fr: 'Infusion botanique',
          en: 'Botanical infusion',
          de: 'Botanische Infusion',
        },
        view: 'infusion-botanique',
        href: VIEW_PATHS['infusion-botanique'],
        icon: 'flask',
        activeViews: [
          'infusion-botanique',
          'infusion-botanique-maison-comment-ca-marche',
          'infusion-precision',
          'qu-est-ce-que-infusion',
        ],
      },
      {
        id: 'nav-extraction-vegetale',
        kind: 'link',
        label: {
          fr: 'Extraction végétale',
          en: 'Plant extraction',
          de: 'Pflanzenextraktion',
        },
        view: 'guide-complet',
        href: VIEW_PATHS['guide-complet'],
        icon: 'book',
        activeViews: [
          'guide-complet',
          'pillar-extraction',
          'extraction-botanique',
          'guide-complet-extraction-botanique-maison',
          'guide',
        ],
      },
      {
        id: 'nav-teintures-solvants',
        kind: 'link',
        label: {
          fr: 'Teintures & solvants',
          en: 'Tinctures & solvents',
          de: 'Tinkturen & Lösungsmittel',
        },
        view: 'guide-solvants',
        href: VIEW_PATHS['guide-solvants'],
        icon: 'droplets',
        activeViews: ['guide-solvants', 'solvants-extraction', 'teinture-mere'],
      },
    ],
  },

  // 5. BOUTIQUE
  {
    id: 'section-boutique',
    heading: {
      fr: 'BOUTIQUE',
      en: 'STORE',
      de: 'SHOP',
    },
    items: [
      {
        id: 'nav-store-bloomlab',
        kind: 'link',
        label: {
          fr: 'BloomLab — Extracteur botanique',
          en: 'BloomLab — Botanical extractor',
          de: 'BloomLab — Botanischer Extraktor',
        },
        view: 'machine',
        href: '/bloomlab/',
        icon: 'sparkles',
      },
      {
        id: 'nav-store-kits',
        kind: 'link',
        label: {
          fr: 'Soins botaniques',
          en: 'Botanical care',
          de: 'Botanische Pflege',
        },
        view: 'boutique-kits',
        href: VIEW_PATHS['boutique-kits'],
        icon: 'package',
        activeViews: ['boutique-kits', 'kits-botaniques'],
      },
      {
        id: 'nav-store-accessoires',
        kind: 'link',
        label: {
          fr: 'Accessoires',
          en: 'Accessories',
          de: 'Zubehör',
        },
        view: 'boutique',
        href: VIEW_PATHS['boutique'],
        icon: 'bag',
        activeViews: ['boutique'],
      },
      {
        id: 'nav-store-argiles',
        kind: 'link',
        label: {
          fr: 'Argiles & liants',
          en: 'Clays & binders',
          de: 'Tonerden & Bindemittel',
        },
        view: 'product-detail',
        param: 'duo-argiles',
        href: '/boutique/duo-argiles/',
        icon: 'leaf',
      },
    ],
  },

  // 6. RESSOURCES
  {
    id: 'section-ressources',
    heading: {
      fr: 'RESSOURCES',
      en: 'RESOURCES',
      de: 'RESSOURCEN',
    },
    items: [
      {
        id: 'nav-guides-debuter',
        kind: 'link',
        label: {
          fr: 'Guides pour débuter',
          en: 'Beginner guides',
          de: 'Einsteiger-Leitfäden',
        },
        title: {
          fr: 'Préparations & Infusions Botaniques Maison : Guide Pratique',
          en: 'Home Botanical Preparations & Infusions: Practical Guide',
          de: 'Botanische Hauszubereitungen & Aufgüsse: Praxisleitfaden',
        },
        view: 'remedes-naturels-maison-guide',
        href: VIEW_PATHS['remedes-naturels-maison-guide'],
        icon: 'compass',
        activeViews: ['remedes-naturels-maison-guide', 'remedes-naturels'],
      },
      {
        id: 'nav-herbier',
        kind: 'link',
        label: {
          fr: 'Herbier',
          en: 'Herbarium',
          de: 'Herbarium',
        },
        view: 'herbier',
        href: VIEW_PATHS['herbier'],
        icon: 'book',
        activeViews: ['herbier', 'library', 'herbarium'],
      },
      {
        id: 'group-ingredients-extraits',
        kind: 'group',
        label: {
          fr: 'Ingrédients & extraits',
          en: 'Ingredients & extracts',
          de: 'Inhaltsstoffe & Extrakte',
        },
        icon: 'flask',
        defaultOpen: true,
        children: [
          {
            id: 'nav-phycocyanine-doc',
            kind: 'link',
            label: {
              fr: 'Phycocyanine',
              en: 'Phycocyanin',
              de: 'Phycocyanin',
            },
            title: {
              fr: 'Fiche documentaire d’extraction : Phycocyanine de spiruline',
              en: 'Documentary extraction guide: Spirulina Phycocyanin',
              de: 'Dokumentationsleitfaden: Spirulina-Phycocyanin',
            },
            view: 'recette-phycocyanine',
            href: VIEW_PATHS['recette-phycocyanine'],
            icon: 'flask',
            activeViews: ['recette-phycocyanine'],
          },
        ],
      },
      {
        id: 'group-lexique',
        kind: 'group',
        label: {
          fr: 'Lexique',
          en: 'Glossary',
          de: 'Glossar',
        },
        view: 'lexique',
        href: VIEW_PATHS['lexique'],
        icon: 'book',
        activeViews: ['lexique'],
        defaultOpen: true,
        children: [
          {
            id: 'nav-totum-vegetal',
            kind: 'link',
            label: {
              fr: 'Totum végétal',
              en: 'Plant Totum',
              de: 'Pflanzen-Totum',
            },
            view: 'totum-vegetal',
            href: VIEW_PATHS['totum-vegetal'],
            icon: 'leaf',
            activeViews: ['totum-vegetal', 'totum-definition', 'totum-vegetal-comprendre'],
          },
        ],
      },
      {
        id: 'nav-tous-articles',
        kind: 'link',
        label: {
          fr: 'Tous les articles',
          en: 'All articles',
          de: 'Alle Artikel',
        },
        view: 'articles',
        href: VIEW_PATHS['articles'],
        icon: 'newspaper',
        activeViews: ['articles', 'blog', 'blog-vieillissement-myeline'],
      },
      {
        id: 'nav-bibliotheque',
        kind: 'link',
        label: {
          fr: 'Bibliothèque scientifique',
          en: 'Scientific library',
          de: 'Wissenschaftliche Bibliothek',
        },
        view: 'library-landing',
        href: VIEW_PATHS['library-landing'],
        icon: 'microscope',
        activeViews: ['library-landing', 'bibliotheque'],
      },
      {
        id: 'nav-faq',
        kind: 'link',
        label: {
          fr: 'Questions fréquentes',
          en: 'FAQ',
          de: 'Häufige Fragen',
        },
        view: 'faq',
        href: VIEW_PATHS['faq'],
        icon: 'help',
        activeViews: ['faq', 'questions-frequentes'],
      },
      {
        id: 'nav-contact',
        kind: 'link',
        label: {
          fr: 'Nous contacter',
          en: 'Contact us',
          de: 'Kontakt',
        },
        view: 'contact',
        href: VIEW_PATHS['contact'],
        icon: 'message',
        activeViews: ['contact'],
      },
    ],
  },

  // 7. ACADÉMIE
  {
    id: 'section-academie',
    items: [
      {
        id: 'group-academie',
        kind: 'group',
        label: {
          fr: 'Académie',
          en: 'Academy',
          de: 'Akademie',
        },
        title: {
          fr: 'Accéder à Bloom Académie',
          en: 'Go to Bloom Academy',
          de: 'Zur Bloom Akademie',
        },
        view: 'academie',
        href: VIEW_PATHS['academie'],
        icon: 'graduation',
        activeViews: ['academie'],
        defaultOpen: false,
        children: [
          {
            id: 'nav-academie-presentation',
            kind: 'link',
            label: {
              fr: 'Présentation de l’Académie',
              en: 'Academy overview',
              de: 'Vorstellung der Akademie',
            },
            view: 'academie',
            href: VIEW_PATHS['academie'],
            icon: 'compass',
            activeViews: ['academie'],
          },
          {
            id: 'group-comprendre-le-corps',
            kind: 'group',
            label: {
              fr: 'Comprendre le corps',
              en: 'Understanding the body',
              de: 'Den Körper verstehen',
            },
            icon: 'layers',
            defaultOpen: true,
            children: [
              {
                id: 'nav-lire-modele',
                kind: 'link',
                label: {
                  fr: 'Comment lire le modèle Bloom',
                  en: 'How to read the Bloom model',
                  de: 'Wie man das Bloom-Modell liest',
                },
                view: 'comment-lire-modele-bloom',
                href: VIEW_PATHS['comment-lire-modele-bloom'],
                badge: { fr: 'Gratuit', en: 'Free', de: 'Gratis' },
                badgeTone: 'free',
                treePrefix: '├──',
              },
              {
                id: 'nav-cycle-feminin',
                kind: 'link',
                label: {
                  fr: 'Cycle Féminin',
                  en: 'Women Cyclical Power',
                  de: 'Zyklische Kraft der Frau',
                },
                view: 'women-academy',
                href: VIEW_PATHS['women-academy'],
                badge: { fr: 'Gratuit', en: 'Free', de: 'Gratis' },
                badgeTone: 'free',
                treePrefix: '├──',
              },
              {
                id: 'nav-4-architectures',
                kind: 'link',
                label: {
                  fr: 'Les 4 Architectures',
                  en: 'The 4 Architectures',
                  de: 'Die 4 Architekturen',
                },
                view: '4-architectures',
                href: VIEW_PATHS['4-architectures'],
                locked: true,
                treePrefix: '├──',
              },
              {
                id: 'nav-7-terrains',
                kind: 'link',
                label: {
                  fr: 'Les 7 Terrains',
                  en: 'The 7 Terrains',
                  de: 'Die 7 Terrains',
                },
                view: 'terrain',
                href: VIEW_PATHS['7-terrains'],
                activeViews: ['terrain', '7-terrains'],
                locked: true,
                treePrefix: '├──',
              },
              {
                id: 'group-9-axes',
                kind: 'group',
                label: {
                  fr: 'Les 9 Axes historiques',
                  en: 'The 9 Historical Axes',
                  de: 'Die 9 Historischen Achsen',
                },
                locked: true,
                defaultOpen: false,
                children: [
                  {
                    id: 'nav-9-axes-overview',
                    kind: 'link',
                    label: {
                      fr: "Vue d'ensemble (9 axes)",
                      en: '9 Axes Overview',
                      de: 'Überblick (9 Achsen)',
                    },
                    view: '9-axes',
                    href: VIEW_PATHS['9-axes'],
                    activeViews: ['9-axes', 'neuf-axes-historiques'],
                    treePrefix: '├─',
                  },
                  {
                    id: 'nav-module-0',
                    kind: 'link',
                    label: {
                      fr: 'Module 0 : Paradigme',
                      en: 'Module 0: Paradigm',
                      de: 'Modul 0: Paradigma',
                    },
                    view: 'module-0',
                    href: VIEW_PATHS['module-0'],
                    locked: true,
                    treePrefix: '├─',
                  },
                  {
                    id: 'nav-axe-a1',
                    kind: 'link',
                    label: {
                      fr: 'A1 : Émonctoires',
                      en: 'A1: Emunctories',
                      de: 'A1: Ausscheidung',
                    },
                    view: 'axe-a1',
                    href: VIEW_PATHS['axe-a1'],
                    locked: true,
                    treePrefix: '├─',
                  },
                  {
                    id: 'nav-axe-a2',
                    kind: 'link',
                    label: {
                      fr: 'A2 : Barrière Intestinale',
                      en: 'A2: Gut Barrier',
                      de: 'A2: Darmbarriere',
                    },
                    view: 'axe-a2',
                    href: VIEW_PATHS['axe-a2'],
                    locked: true,
                    treePrefix: '├─',
                  },
                  {
                    id: 'nav-axe-a3',
                    kind: 'link',
                    label: {
                      fr: 'A3 : Axe HPA & Stress',
                      en: 'A3: HPA Axis',
                      de: 'A3: HPA-Achse',
                    },
                    view: 'axe-a3',
                    href: VIEW_PATHS['axe-a3'],
                    locked: true,
                    treePrefix: '├─',
                  },
                  {
                    id: 'nav-axe-a4',
                    kind: 'link',
                    label: {
                      fr: 'A4 : Inflammation & SPMs',
                      en: 'A4: Inflammation',
                      de: 'A4: Entzündungsbalance',
                    },
                    view: 'axe-a4',
                    href: VIEW_PATHS['axe-a4'],
                    locked: true,
                    treePrefix: '├─',
                  },
                  {
                    id: 'nav-axe-a5',
                    kind: 'link',
                    label: {
                      fr: 'A5 : Mitochondries & ATP',
                      en: 'A5: Mitochondria',
                      de: 'A5: Mitochondrien',
                    },
                    view: 'axe-a5',
                    href: VIEW_PATHS['axe-a5'],
                    locked: true,
                    treePrefix: '├─',
                  },
                  {
                    id: 'nav-axe-a6',
                    kind: 'link',
                    label: {
                      fr: 'A6 : Tonus Vagal (SNA)',
                      en: 'A6: Vagal Tone',
                      de: 'A6: Vagustonus',
                    },
                    view: 'axe-a6',
                    href: VIEW_PATHS['axe-a6'],
                    locked: true,
                    treePrefix: '├─',
                  },
                  {
                    id: 'nav-axe-a7',
                    kind: 'link',
                    label: {
                      fr: 'A7 : Matrice & Fascia',
                      en: 'A7: Fascial Matrix',
                      de: 'A7: Faszienmatrix',
                    },
                    view: 'axe-a7',
                    href: VIEW_PATHS['axe-a7'],
                    locked: true,
                    treePrefix: '├─',
                  },
                  {
                    id: 'nav-axe-a8',
                    kind: 'link',
                    label: {
                      fr: 'A8 : Microbiote & Butyrate',
                      en: 'A8: Microbiome',
                      de: 'A8: Mikrobiom',
                    },
                    view: 'axe-a8',
                    href: VIEW_PATHS['axe-a8'],
                    locked: true,
                    treePrefix: '├─',
                  },
                  {
                    id: 'nav-axe-a9',
                    kind: 'link',
                    label: {
                      fr: 'A9 : Système EndoCannabinoïde',
                      en: 'A9: Endocannabinoid',
                      de: 'A9: Endocannabinoid',
                    },
                    view: 'axe-a9',
                    href: VIEW_PATHS['axe-a9'],
                    locked: true,
                    treePrefix: '└─',
                  },
                ],
              },
              {
                id: 'nav-charge-allostatique',
                kind: 'link',
                label: {
                  fr: 'La Charge Allostatique',
                  en: 'The Allostatic Load',
                  de: 'Die Allostatische Last',
                },
                view: 'charge-allostatique',
                href: VIEW_PATHS['charge-allostatique'],
                locked: true,
                treePrefix: '├──',
              },
              {
                id: 'nav-protocoles-systemiques',
                kind: 'link',
                label: {
                  fr: 'Protocoles Systémiques',
                  en: 'Systemic Protocols',
                  de: 'Systemische Protokolle',
                },
                view: 'protocoles',
                href: VIEW_PATHS['protocoles'],
                activeViews: [
                  'protocoles',
                  'protocole-myeline',
                ],
                locked: true,
                treePrefix: '├──',
              },
              {
                id: 'nav-metabolisme-insuline',
                kind: 'link',
                label: {
                  fr: 'Métabolisme & insuline',
                  en: 'Metabolism & Insulin',
                  de: 'Stoffwechsel & Insulin',
                },
                view: 'metabolisme-insuline',
                href: VIEW_PATHS['metabolisme-insuline'],
                badge: { fr: 'Nouveau', en: 'New', de: 'Neu' },
                badgeTone: 'new',
                highlightGold: true,
                locked: true,
                treePrefix: '├──',
              },
              {
                id: 'nav-autres-modules',
                kind: 'link',
                label: {
                  fr: 'Autres modules prévus',
                  en: 'Other planned modules',
                  de: 'Weitere geplante Module',
                },
                view: 'academie',
                href: '/academie/#comprendre-le-corps',
                scrollTargetId: 'comprendre-le-corps',
                isSubtle: true,
                treePrefix: '└──',
              },
            ],
          },
          {
            id: 'nav-recherche-connaissances',
            kind: 'link',
            label: {
              fr: 'Recherche & limites des connaissances',
              en: 'Research & limits of knowledge',
              de: 'Forschung & Grenzen des Wissens',
            },
            title: {
              fr: 'Phytothérapie Moderne : Quand la Science Documente les Plantes',
              en: 'Modern Phytotherapy: How Science Documents Whole Plants',
              de: 'Moderne Phytotherapie: Wissenschaftliche Grundlagen',
            },
            view: 'phytotherapie-moderne-scientifique',
            href: VIEW_PATHS['phytotherapie-moderne-scientifique'],
            icon: 'microscope',
            activeViews: ['phytotherapie-moderne-scientifique'],
          },
          {
            id: 'nav-rituel-reset',
            kind: 'link',
            label: {
              fr: 'Rituel Reset',
              en: 'Reset Ritual',
              de: 'Reset-Ritual',
            },
            title: {
              fr: 'Approche éducative : Reset homéostasique en 6 phases',
              en: 'Educational framework: 6-phase homeostatic reset',
              de: 'Pädagogischer Ansatz: Homöostatischer Reset in 6 Phasen',
            },
            view: 'phytotherapie-reset',
            href: VIEW_PATHS['phytotherapie-reset'],
            icon: 'activity',
            activeViews: [
              'phytotherapie-reset',
              'reset-homeostasique',
              'votre-pratique',
              'parcours',
            ],
          },
        ],
      },
    ],
  },
];

```

---

## src/utils/seoManager.ts
Chemin : `src/utils/seoManager.ts`

```typescript
import { VIEW_PATHS } from '../types';
import { blogPosts } from '../data/blogPosts';
import {
  CATEGORY_METADATA,
  RECIPES_BY_CATEGORY,
  getRecipeByPath,
} from '../data/canonicalRecipesRegistry';
import {
  getHerbierRecipeByPath,
  getHerbierRecipesByCategory,
} from '../data/herbierRecipesRegistry';

interface SEOEntry {
  title: string;
  description: string;
  path?: string;
}

const HOME_TITLE = "Coffret Découverte BloomLab® | Extraction Botanique Maison";
const HOME_DESCRIPTION = "Créez vos macérats huileux, soins cosmétiques frais et infusions concentrées en 2 h grâce au contrôle thermique au degré près (0-121 °C). Coffret complet.";

const HOME_SEO_I18N: Record<'en' | 'de', SEOEntry> = {
  en: {
    title: "BloomLab® — Precision Botanical Extractor & Whole-Plant Totum | Bloom by BotaniK",
    description: "Create homemade skincare oils, face serums, balms, and scented oils in 2h. 304 stainless steel chamber, precise thermal control, and 100-recipe guide."
  },
  de: {
    title: "BloomLab® — Botanischer Präzisionsextraktor & Pflanzen-Totum | Bloom by BotaniK",
    description: "Kreieren Sie Pflegeöle, Gesichtsseren, Balsame und Duftöle in 2 Std. selbst. 304-Edelstahlbehälter, präzise Temperatursteuerung und 100-Rezepte-Leitfaden."
  }
};

const PRODUCT_SEO_MAP: Record<string, SEOEntry> = {
  bloomlab: {
    title: "BloomLab® — Extracteur Botanique Inox 304 & Recettes Maison",
    description: "Préparez vos macérâts huileux, baumes et infusions botaniques sans amertume. Accès complet à la Bibliothèque numérique et aux 100 recettes inclus.",
    path: "/bloomlab/"
  },
  "pack-signature": {
    title: "Pack Signature BloomLab® + Herbier Complet | Bloom by BotaniK",
    description: "Pack Signature Bloom by BotaniK : l'extracteur BloomLab®, nos sélections de plantes bio et l'accès complet à la Bibliothèque numérique & 100 recettes inclus.",
    path: "/boutique/pack-signature/"
  },
  "bundle-apothicaire": {
    title: "Trio Apothicaire | 3 Kits Plantes Bio | Bloom by BotaniK",
    description: "Trio Apothicaire par Bloom by BotaniK : formules botaniques calibrées pour BloomLab® (Sève Fondamentale, Infusion Douceur du Soir et Infusion Fraîcheur & Légèreté).",
    path: "/boutique/bundle-apothicaire/"
  },
  "kit-starter": {
    title: "Kit Sève Fondamentale | Plantes Bio | Bloom by BotaniK",
    description: "Kit Sève Fondamentale Bloom by BotaniK : ortie, romarin et cynorrhodon bio sélectionnés pour l'extraction végétale de précision sur BloomLab®.",
    path: "/boutique/kit-starter/"
  },
  "kit-nuit": {
    title: "Infusion Douceur du Soir — Valériane & Passiflore Bio | Bloom by BotaniK",
    description: "Infusion Douceur du Soir par Bloom by BotaniK : synergie alimentaire de valériane et passiflore bio calibrée pour l'extraction séquentielle sur BloomLab®.",
    path: "/boutique/kit-nuit/"
  },
  "kit-digestion": {
    title: "Infusion Fraîcheur & Légèreté — Aromates & Plantes Bio | Bloom by BotaniK",
    description: "Infusion Fraîcheur & Légèreté Bloom by BotaniK : brou de noix, gingembre, romarin et ginkgo calibrés pour une extraction botanique séquentielle.",
    path: "/boutique/kit-digestion/"
  },
  "kit-articulaire": {
    title: "Infusion Souplesse & Détente — Reine-des-Prés, Gingembre & Boswellia | Bloom by BotaniK",
    description: "Infusion Souplesse & Détente par Bloom by BotaniK : reine-des-prés, gingembre et résine de boswellia sélectionnés pour l'extraction séquentielle.",
    path: "/boutique/kit-articulaire/"
  },
  "kit-hiver": {
    title: "Infusion Épicée d'Hiver — Gingembre, Girofle, Sureau & Thym | Bloom by BotaniK",
    description: "Infusion Épicée d'Hiver Bloom by BotaniK : gingembre, girofle, sureau noir, thym et romarin pour des préparations aromatiques de saison.",
    path: "/boutique/kit-hiver/"
  },
  "duo-argiles": {
    title: "Duo Argiles & Terres Rares | Zéolithe & Bentonite 6 µm | Bloom by BotaniK",
    description: "Duo Argiles Zéolithe-Bentonite Bloom by BotaniK : argiles surfines ventilées pour vos préparations minérales et botaniques maison.",
    path: "/boutique/duo-argiles/"
  },
  "abonnements-numeriques": {
    title: "BloomLab® — Bibliothèque Numérique & 100 Recettes Incluses",
    description: "L'accès complet à la Bibliothèque numérique et aux 100 recettes est inclus avec votre BloomLab®.",
    path: "/bloomlab/"
  }
};

const VIEW_SEO_MAP: Record<string, SEOEntry> = {
  home: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/"
  },
  indexbis: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/"
  },
  machine: {
    title: "BloomLab® — Extracteur Botanique Inox 304 & Recettes Maison",
    description: "Préparez vos macérâts huileux, baumes et infusions botaniques sans amertume. Garantie légale de conformité 2 ans, manuel FR et 100 recettes.",
    path: "/bloomlab/"
  },
  bloomlab: {
    title: "BloomLab® — Extracteur Botanique Inox 304 & Recettes Maison",
    description: "Préparez vos macérâts huileux, baumes et infusions botaniques sans amertume. Garantie légale de conformité 2 ans, manuel FR et 100 recettes.",
    path: "/bloomlab/"
  },
  'comment-ca-marche': {
    title: "Comment Ça Marche | Le Séquençage Actif BloomLab®",
    description: "Comprenez en 3 étapes le fonctionnement de la méthode Bloom by BotaniK : pesée des plantes, cycle thermique régulé et filtration prête à l'emploi.",
    path: "/comment-ca-marche/"
  },
  how_it_works: {
    title: "Comment Ça Marche | Le Séquençage Actif BloomLab®",
    description: "Comprenez en 3 étapes le fonctionnement de la méthode Bloom by BotaniK : pesée des plantes, cycle thermique régulé et filtration prête à l'emploi.",
    path: "/comment-ca-marche/"
  },
  guide: {
    title: "L'Infusion Botanique Maîtrisée : Principes & Préparations",
    description: "Découvrez l'art de l'infusion botanique de précision. Températures, solvants et recettes pour préserver le Totum végétal à la maison.",
    path: "/infusion-botanique-maison-comment-ca-marche/"
  },
  'infusion-botanique': {
    title: "L'Infusion Botanique Maîtrisée : Principes & Préparations",
    description: "Comprendre la dynamique d'infusion en chambre close : seuils thermiques maîtrisés, agitation douce et protection des flavonoïdes thermosensibles.",
    path: "/infusion-botanique-maison-comment-ca-marche/"
  },
  'infusion-botanique-maison-comment-ca-marche': {
    title: "L'Infusion Botanique Maîtrisée : Principes & Préparations",
    description: "Comprendre la dynamique d'infusion en chambre close : seuils thermiques maîtrisés, agitation douce et protection des flavonoïdes thermosensibles.",
    path: "/infusion-botanique-maison-comment-ca-marche/"
  },
  'pillar-extraction': {
    title: "Guide de l'Extraction Botanique : Température, Temps & Solvants",
    description: "Maîtrisez l'extraction végétale : macération, infusion, séquençage A/B. Découvrez comment la BloomLab préserve les principes actifs.",
    path: "/extraction-botanique/"
  },
  'extraction-botanique': {
    title: "Guide de l'Extraction Botanique : Température, Temps & Solvants",
    description: "Maîtrisez l'extraction végétale : macération, infusion, séquençage A/B. Découvrez comment la BloomLab préserve les principes actifs.",
    path: "/extraction-botanique/"
  },
  'guide-solvants': {
    title: "Guide des Solvants d'Extraction : Eau, Huile, Alcool & Glycérine | Bloom by BotaniK",
    description: "Eau, huile végétale, glycérine et teintures documentaires : choisissez le solvant adapté à chaque plante avec le guide Bloom.",
    path: "/guide-solvants/"
  },
  'guide-complet': {
    title: "Guide de l'Extraction Botanique : Température, Temps & Solvants",
    description: "Maîtrisez l'extraction végétale : macération, infusion, séquençage A/B. Découvrez comment la BloomLab préserve les principes actifs.",
    path: "/extraction-botanique/"
  },
  'guide-complet-extraction-botanique-maison': {
    title: "Guide de l'Extraction Botanique : Température, Temps & Solvants",
    description: "Maîtrisez l'extraction végétale : macération, infusion, séquençage A/B. Découvrez comment la BloomLab préserve les principes actifs.",
    path: "/extraction-botanique/"
  },
  'huile-infusee': {
    title: "L'huile infusée : choisir son solvant gras | Bloom by BotaniK",
    description: "Comment choisir l'huile selon la plante, l'objectif et la conservation. Repères de stabilité, précautions et règles de sécurité pour vos macérâts huileux.",
    path: "/huile-infusee/"
  },
  'teinture-mere': {
    title: "Teinture-Mère Maison | Guide Extraction Hydroalcoolique | Bloom",
    description: "Maîtrisez les teintures mères maison et degrés alcooliques (45° à 96°) avec le programme Tincture réglable de la BloomLab® (alcool fort sans eau) ou en bocal hermétique hors appareil, en toute sécurité.",
    path: "/teinture-mere/"
  },
  academie: {
    title: "Académie Bloom — Méthode A/B, Totum & Protocoles",
    description: "Guides pédagogiques sur le totum végétal, la méthode A/B et les protocoles botaniques. Contenu éducatif, sans promesse thérapeutique.",
    path: "/academie/"
  },
  'comment-lire-modele-bloom': {
    title: "Comprendre le Modèle Bloom | Lecture Systémique du Terrain",
    description: "Découvrez la méthodologie Bloom by BotaniK : comment lire les 4 architectures, les 7 terrains et les 9 axes pour soutenir l'homéostasie.",
    path: "/academie/comprendre-le-modele-bloom/"
  },
  'women-academy': {
    title: "Le Pouvoir Cyclique et Sacré de la Femme | Bloom Academy",
    description: "Dossier en accès libre : manuscrit de Voynich, Trotula, biologie de la fécondation, chute hormonale du post-partum, ménopause et plantes d'extraction BloomLab.",
    path: "/academie/pouvoir-cyclique-femme/"
  },
  '4-architectures': {
    title: "Les 4 Architectures du Vivant | Académie Bloom",
    description: "Comprendre les 4 architectures fonctionnelles du corps humain et leur équilibre dynamique au sein de l'Académie Bloom by BotaniK.",
    path: "/academie/comprendre-le-corps/4-architectures/"
  },
  '7-terrains': {
    title: "Les 7 Terrains Biologiques | Cartographie Bloom by BotaniK",
    description: "Explorez les 7 terrains biologiques en phytothérapie systémique et adaptez votre accompagnement végétal.",
    path: "/academie/comprendre-le-corps/7-terrains/"
  },
  terrain: {
    title: "Les 7 Terrains Biologiques | Cartographie Bloom by BotaniK",
    description: "Explorez les 7 terrains biologiques en phytothérapie systémique et adaptez votre accompagnement végétal.",
    path: "/academie/comprendre-le-corps/7-terrains/"
  },
  '9-axes': {
    title: "Les 9 Axes Systémiques (A1 à A9) | Académie Bloom",
    description: "Analyse des 9 axes de régulation du terrain (émonctoires, mitochondries, neuro-endocrinien, glymphatique) dans l'approche Bloom.",
    path: "/academie/comprendre-le-corps/9-axes-historiques/"
  },
  'neuf-axes-historiques': {
    title: "Les 9 Axes Systémiques (A1 à A9) | Académie Bloom",
    description: "Analyse des 9 axes de régulation du terrain (émonctoires, mitochondries, neuro-endocrinien, glymphatique) dans l'approche Bloom.",
    path: "/academie/comprendre-le-corps/9-axes-historiques/"
  },
  'charge-allostatique': {
    title: "Charge Allostatique & Exposome | Académie Bloom by BotaniK",
    description: "Comprendre la charge allostatique et l'exposome : comment les facteurs cumulatifs verrouillent le terrain et comment soutenir le retour à l'équilibre.",
    path: "/academie/comprendre-le-corps/charge-allostatique/"
  },
  'metabolisme-insuline': {
    title: "Métabolisme Glucidique & Insuline | Académie Bloom",
    description: "Sensibilité à l'insuline, glycation et flexibilité métabolique : comprendre le levier glucidique et les plantes d'accompagnement.",
    path: "/academie/comprendre-le-corps/metabolisme-glucidique-insuline/"
  },
  'module-0': {
    title: "Module 0 : Le Choc de Paradigme | Académie Bloom",
    description: "Passer de l'approche symptomatique à l'ingénierie du terrain et au reset homéostatique avec la méthode Bloom by BotaniK.",
    path: "/academie/choc-de-paradigme/"
  },
  'axe-a1': {
    title: "Axe A1 : Émonctoires & Élimination | Académie Bloom",
    description: "Soutenir les voies d'élimination (foie, reins, intestin, peau, poumons) en amont de toute stratégie botanique de fond.",
    path: "/academie/axes/a1-emonctoires/"
  },
  'phytotherapie-reset': {
    title: "Reset Homéostasique : Protocoles de Drainage & Terrain | Bloom",
    description: "Libérez vos émonctoires et réactivez votre pharmacie intérieure. Découvrez nos protocoles de phytothérapie de précision pour un drainage profond.",
    path: "/academie/reset-homeostasique/"
  },
  'reset-homeostasique': {
    title: "Reset Homéostasique : Protocoles de Drainage & Terrain | Bloom",
    description: "Libérez vos émonctoires et réactivez votre pharmacie intérieure. Découvrez nos protocoles de phytothérapie de précision pour un drainage profond.",
    path: "/academie/reset-homeostasique/"
  },
  'protocole-psoriasis': {
    title: "Dossier Terrain Cutané | Bloom by BotaniK",
    description: "Dossier documentaire sur l'extraction botanique de précision.",
    path: "/academie/protocoles/psoriasis/"
  },
  'protocole-sibo': {
    title: "Dossier Terrain Digestif | Bloom by BotaniK",
    description: "Dossier documentaire sur l'extraction botanique de précision et le séquençage A/B.",
    path: "/academie/protocoles/sibo/"
  },
  'protocole-myeline': {
    title: "Dossier Clarté Mentale & Myéline | Bloom by BotaniK",
    description: "Explorer les connaissances autour du système glymphatique et des synergies végétales documentées.",
    path: "/academie/protocoles/clarte-mentale/"
  },
  'protocole-decalcification-pineale': {
    title: "Dossier Rythme Circadien & Botanique | Bloom",
    description: "Dossier documentaire sur la chronobiologie et l'extraction botanique maîtrisée.",
    path: "/academie/protocoles/decalcification-pineale/"
  },
  herbier: {
    title: "Herbier Médicinal Interactif | Monographies & Dosages | Bloom",
    description: "Consultez les fiches détaillées de nos plantes médicinales : principes actifs majeurs, parties utilisées, températures d'extraction et précautions d'emploi.",
    path: "/academie/herbier/"
  },
  library: {
    title: "Herbier Médicinal Interactif | Monographies & Dosages | Bloom",
    description: "Consultez les fiches détaillées de nos plantes médicinales : principes actifs majeurs, parties utilisées, températures d'extraction et précautions d'emploi.",
    path: "/academie/herbier/"
  },
  herbarium: {
    title: "Herbier Médicinal Interactif | Monographies & Dosages | Bloom",
    description: "Consultez les fiches détaillées de nos plantes médicinales : principes actifs majeurs, parties utilisées, températures d'extraction et précautions d'emploi.",
    path: "/academie/herbier/"
  },
  bibliotheque: {
    title: "Bibliothèque de Savoirs & Protocoles | Académie Bloom",
    description: "Retrouvez l'ensemble des ressources pédagogiques de l'Académie : dossiers de physiologie, fiches d'extraction et guides de terrain.",
    path: "/academie/bibliotheque/"
  },
  'library-landing': {
    title: "Bibliothèque de Savoirs & Protocoles | Académie Bloom",
    description: "Retrouvez l'ensemble des ressources pédagogiques de l'Académie : dossiers de physiologie, fiches d'extraction et guides de terrain.",
    path: "/academie/bibliotheque/"
  },
  protocoles: {
    title: "Protocoles Systémiques Ciblés | Académie Bloom",
    description: "Parcourez nos protocoles d'accompagnement par terrain : digestion, immunité, axe nerveux, sommeil et récupération cellulaire.",
    path: "/academie/protocoles/"
  },
  boutique: {
    title: "Kits Plantes & Soins Botaniques Maison | Bloom by BotaniK",
    description: "Boutique officielle Bloom by BotaniK : commandez l'extracteur BloomLab®, nos formules de plantes médicinales bio, filtres et accessoires maison.",
    path: "/boutique/"
  },
  'boutique-kits': {
    title: "Kits & Soins Botaniques Maison | Bloom by BotaniK",
    description: "Kits d'ingrédients et protocoles pour préparer vos sérums, infusions et soins à la BloomLab®. Traçabilité et qualité botanique.",
    path: "/boutique/kits/"
  },
  'kits-botaniques': {
    title: "Kits & Soins Botaniques Maison | Bloom by BotaniK",
    description: "Kits d'ingrédients et protocoles pour préparer vos sérums, infusions et soins à la BloomLab®. Traçabilité et qualité botanique.",
    path: "/boutique/kits/"
  },
  abonnement: {
    title: "BloomLab® — Bibliothèque Numérique & 100 Recettes Incluses",
    description: "Accès complet à la Bibliothèque numérique et aux 100 recettes inclus avec votre BloomLab®.",
    path: "/bloomlab/"
  },
  manifeste: {
    title: "Manifeste Bloom | Autonomie Botanique & Exigence",
    description: "Manifeste Bloom by BotaniK : autonomie botanique, ingénierie domestique et alliance entre rigueur scientifique et savoirs végétaux.",
    path: "/manifeste/"
  },
  'la-marque': {
    title: "La Marque Bloom by BotaniK | Terroirs & Exigence",
    description: "Découvrez l'histoire de Bloom by BotaniK : sélection rigoureuse des plantes brutes, conception française des protocoles et transparence scientifique.",
    path: "/la-marque/"
  },
  'questions-frequentes': {
    title: "FAQ Extracteur Botanique | Questions Fréquentes | Bloom",
    description: "Foire aux questions BloomLab® : garantie légale de conformité 2 ans, entretien de l'inox 304, protocoles d'extraction, solvants autorisés et expédition 24–48h.",
    path: "/questions-frequentes/"
  },
  faq: {
    title: "Centre d'Aide & Réponses Pratiques | Bloom by BotaniK",
    description: "Réponses rapides sur l'utilisation quotidienne de nos appareils, le nettoyage, le choix des plantes sèches, la livraison et le suivi de votre commande.",
    path: "/questions-frequentes/"
  },
  'totum-vegetal': {
    title: "Le Totum Végétal : Comprendre la Synergie des Plantes",
    description: "Pourquoi le Totum végétal diffère des isolats : synergie phytochimique, biodisponibilité et effet tampon des composés entiers.",
    path: "/totum-vegetal/"
  },
  'plantes-adaptogenes': {
    title: "Plantes Adaptogènes | Botanique & Modes d'Extraction",
    description: "Ashwagandha, Rhodiola, Éleuthérocoque : guide pédagogique des plantes adaptogènes et de leur extraction sur BloomLab®.",
    path: "/plantes-adaptogenes/"
  },
  cosmetiques: {
    title: "Cosmétique Botanique Maison : Macérâts, Sérums & Baumes",
    description: "Sérums, huiles et soins capillaires à base de romarin, gingembre et fenugrec, préparés avec votre BloomLab®.",
    path: "/cosmetiques-naturels-diy/"
  },
  'cosmetique-botanique': {
    title: "Cosmétique Botanique Maison : Macérâts, Sérums & Baumes",
    description: "Sérums, huiles et soins capillaires à base de romarin, gingembre et fenugrec, préparés avec votre BloomLab®.",
    path: "/cosmetiques-naturels-diy/"
  },
  'cosmetiques-naturels-diy': {
    title: "Cosmétique Botanique Maison : Macérâts, Sérums & Baumes",
    description: "Sérums, huiles et soins capillaires à base de romarin, gingembre et fenugrec, préparés avec votre BloomLab®.",
    path: "/cosmetiques-naturels-diy/"
  },
  culinaire: {
    title: "Gastronomie Botanique : Huiles Parfumées & Infusions Culinaires",
    description: "Gastronomie botanique de précision : créez des huiles infusées d'exception, vinaigres botaniques et bouillons aromatiques avec BloomLab®.",
    path: "/gastronomie-botanique/"
  },
  'gastronomie-botanique': {
    title: "Gastronomie Botanique : Huiles Parfumées & Infusions Culinaires",
    description: "Gastronomie botanique de précision : créez des huiles infusées d'exception, vinaigres botaniques et bouillons aromatiques avec BloomLab®.",
    path: "/gastronomie-botanique/"
  },
  'remedes-naturels': {
    title: "Préparations & Infusions Botaniques Maison : Guide Pratique — Bloom by BotaniK",
    description: "Guide pratique pour concevoir vos tisanes concentrées, macérats huileux et infusions botaniques maison en toute sécurité.",
    path: "/remedes-naturels/"
  },
  'remedes-naturels-maison-guide': {
    title: "Préparations & Infusions Botaniques Maison : Guide Pratique — Bloom by BotaniK",
    description: "Guide pratique pour concevoir vos tisanes concentrées, macérats huileux et infusions botaniques maison en toute sécurité.",
    path: "/remedes-naturels/"
  },
  lexique: {
    title: "Lexique Phytothérapie | Termes Extraction Botanique | Bloom",
    description: "Lexique de phytothérapie et d'extraction botanique : définitions du Totum, de la charge allostatique, des solvants nobles et du séquençage actif A/B.",
    path: "/lexique/"
  },
  blog: {
    title: "Journal Botanique | Extraction & Remèdes Naturels | Bloom",
    description: "Le Journal Botanique Bloom : analyses scientifiques, dossiers d'herboristerie moderne, recettes d'extraction et guides pratiques pour vos remèdes maison.",
    path: "/blog/"
  },
  articles: {
    title: "Articles Savoirs Botaniques | Phytothérapie Maison | Bloom",
    description: "Explorez tous nos articles d'experts sur l'extraction botanique, la phytothérapie de terrain, les plantes adaptogènes et les macérations de précision.",
    path: "/articles/"
  },
  recettes: {
    title: "Recettes & Formulations Botaniques : Tisanes, Huiles & Extraits | Bloom",
    description: "Recettes précises d'extraction végétale : ratios, températures et solvants pour concevoir vos remèdes et soins botaniques à la maison.",
    path: "/recettes/"
  },
  'recettes-hub': {
    title: "Recettes & Formulations Botaniques : Tisanes, Huiles & Extraits | Bloom",
    description: "Recettes précises d'extraction végétale : ratios, températures et solvants pour concevoir vos remèdes et soins botaniques à la maison.",
    path: "/recettes/"
  },
  'recette-soupe-tremella': {
    title: "Soupe de Beauté au Champignon des Neiges (Tremella) | BloomLab",
    description: "Recette authentique de Soupe de Beauté MTC au Tremella adaptée à la BloomLab : hydratation profonde, éclat de la peau et vitalité.",
    path: "/recettes/culinaires/soupe-beaute-tremella/"
  },
  'recette-phycocyanine': {
    title: "Phycocyanine & Reset Homéostasique | Extraction BloomLab",
    description: "Extrayez la phycocyanine de spiruline à 40°C avec la BloomLab pour soutenir vos mitochondries et optimiser les Phases 2 et 3 du Reset Homéostasique.",
    path: "/academie/reset-homeostasique/phycocyanine/"
  },
  contact: {
    title: "Contact & Assistance Botanique | Bloom by BotaniK",
    description: "Une question sur BloomLab® ou nos kits botaniques ? Contactez nos conseillers en phytothérapie. Équipe basée en France, réponse sous 24 à 48 heures.",
    path: "/contact/"
  },
  'recettes-phytotherapie': {
    title: "Recettes Phytothérapie de Précision | Herbier Bloom",
    description: "Formulations d'extraction botanique de précision par terrain et principe actif pour votre extracteur BloomLab®.",
    path: "/recettes/phytotherapie/"
  },
  'recettes-gastronomie': {
    title: "Recettes Gastronomie Botanique | Huiles & Bouillons Bloom",
    description: "Créations culinaires botaniques : huiles infusées, vinaigres actifs et miels de précision préparés avec BloomLab®.",
    path: "/recettes/gastronomie/"
  },
  'recettes-culinaires': {
    title: "Recettes Culinaires Botaniques | Tisanes, Sirops & Bouillons",
    description: "Explorez nos recettes culinaires d'extraction végétale à basse température pour préserver arômes et actifs.",
    path: "/recettes/culinaires/"
  },
  'recettes-cosmetiques': {
    title: "Cosmétique Botanique Maison : Macérâts, Sérums & Baumes",
    description: "Formules maison de macérats huileux, sérums et soins dermo-botaniques stables préparés à 45°C.",
    path: "/cosmetiques-naturels-diy/"
  },
  'recettes-parcours': {
    title: "Parcours Botaniques Guidés | Protocoles & Remèdes",
    description: "Parcours botaniques multi-phases associant drainage émonctoriel et formulations ciblées.",
    path: "/recettes/parcours-botaniques/"
  },
  'axe-a2': {
    title: "Axe A2 : Barrière Intestinale & Microbiote | Académie Bloom",
    description: "Comprendre la perméabilité intestinale, les jonctions serrées et le rôle des mucilages végétaux extraits sur BloomLab®.",
    path: "/academie/axes/a2/"
  },
  'axe-a3': {
    title: "Axe A3 : Axe HPA & Stress Adaptatif | Académie Bloom",
    description: "Régulation du cortisol, rythme circadien et soutien neuro-endocrinien par les plantes adaptogènes en phytothérapie systémique.",
    path: "/academie/axes/a3/"
  },
  'axe-a4': {
    title: "Axe A4 : Inflammation Bas Bruit & Résolution | Académie Bloom",
    description: "Comprendre les médiateurs pro-résolutifs et la modulation naturelle des voies NF-κB et Nrf2 par le Totum végétal.",
    path: "/academie/axes/a4/"
  },
  'axe-a5': {
    title: "Axe A5 : Mitochondries & Biogenèse ATP | Académie Bloom",
    description: "Soutenir le rendement énergétique mitochondrial et réduire le stress oxydatif grâce aux polyphénols et pigments bioactifs.",
    path: "/academie/axes/a5/"
  },
  'axe-a6': {
    title: "Axe A6 : Tonus Vagal & Système Parasympathique | Académie Bloom",
    description: "Variabilité de la fréquence cardiaque, nerf vague et apaisement du système nerveux autonome par l'extraction botanique douce.",
    path: "/academie/axes/a6/"
  },
  'axe-a7': {
    title: "Axe A7 : Matrice Extracellulaire & Fascia | Académie Bloom",
    description: "Hydratation tissulaire, collagène végétal, silice de prêle et drainage de l'espace interstitiel dans le modèle Bloom.",
    path: "/academie/axes/a7/"
  },
  'axe-a8': {
    title: "Axe A8 : Écologie Microbienne & Butyrate | Académie Bloom",
    description: "Prébiotiques végétaux, fibres solubles et production d'acides gras à chaîne courte pour équilibrer le microbiote.",
    path: "/academie/axes/a8/"
  },
  'axe-a9': {
    title: "Axe A9 : Système Endocannabinoïde (SEC) | Académie Bloom",
    description: "Le chef d'orchestre rétrograde de l'homéostasie : phytocannabinoïdes, terpènes et extraction liposoluble de précision.",
    path: "/academie/axes/a9/"
  },
  'blog-vieillissement-myeline': {
    title: "Vieillissement, Myéline & FGF17 : Restaurer la Clarté Mentale | Bloom",
    description: "Analyse neurobiologique de la démyélinisation liée à l'âge, du facteur FGF17 et des leviers botaniques pour soutenir les oligodendrocytes.",
    path: "/blog/vieillissement-myeline-fgf17-clarte-mentale/"
  },
  'infusion-precision': {
    title: "Infusion de Précision : Température, Vortex & Principes Actifs | Bloom",
    description: "Pourquoi la thermorégulation suivie (spécification nominale fabricant) et l'agitation douce transforment la richesse aromatique de vos tisanes.",
    path: "/infusion-precision/"
  },
  'totum-definition': {
    title: "Définition du Totum Végétal en Phytothérapie | Bloom by BotaniK",
    description: "Comprendre la notion de Totum végétal : synergie d'actifs, co-facteurs enzymatiques et comparaison avec les molécules isolées.",
    path: "/totum-definition/"
  },
  'solvants-extraction': {
    title: "Solvants d'Extraction Botanique : Polarité & Usages | Bloom",
    description: "Tableau des solvants naturels (eau, huiles végétales, glycérine, alcool alimentaire 45°–96°), programmes BloomLab® et repères de température.",
    path: "/solvants-extraction/"
  },
  'maceration-plantes': {
    title: "Macération de Plantes | Huileuse, Aqueuse, Glycérinée & Alcoolique | Bloom",
    description: "Maîtrisez la macération végétale (huileuse, glycérinée, aqueuse sur BloomLab® via Oil/Tincture ou hydro-alcoolique en bocal hors appareil) pour préserver le totum.",
    path: "/maceration-plantes/"
  },
  'qu-est-ce-que-infusion': {
    title: "Qu'est-ce que l'Infusion Botanique ? Science & Pratique | Bloom",
    description: "Découvrez les différences entre tisane simple, décoction et extraction botanique contrôlée pour préserver flavonoïdes et huiles essentielles.",
    path: "/qu-est-ce-que-l-infusion-botanique/"
  },
  hormese: {
    title: "Hormèse Végétale | Principes Amers & Résilience Bloom",
    description: "Le principe d'hormèse végétale : comment les molécules de défense des plantes stimulent notre pharmacie intérieure et nos mécanismes de régénération.",
    path: "/hormese/"
  },
  'phytotherapie-moderne-scientifique': {
    title: "Phytothérapie Moderne & Scientifique | Extraction & Biodisponibilité",
    description: "Comment l'ingénierie thermique et l'évidence phytochimique réconcilient herboristerie traditionnelle et rigueur documentaire moderne.",
    path: "/phytotherapie-moderne-scientifique/"
  },
  'abonnements-numeriques': {
    title: "Abonnements Numériques Bloom Académie & ALMA | Bloom by BotaniK",
    description: "Accédez aux protocoles systémiques complets, fiches d'extraction avancées et suivi personnalisé ALMA.",
    path: "/boutique/abonnements-numeriques/"
  },
  cgv: {
    title: "Conditions Générales de Vente (CGV) | Bloom by BotaniK",
    description: "Consultez les conditions générales de vente de Bloom by BotaniK : commandes, tarifs, garanties, livraisons et droit de rétractation.",
    path: "/conditions-generales-de-vente/"
  },
  cgu: {
    title: "Conditions d'Utilisation (CGU) | Bloom by BotaniK",
    description: "Conditions générales d'utilisation du site et des services Bloom by BotaniK.",
    path: "/termes-et-conditions/"
  },
  privacy: {
    title: "Politique de Confidentialité | Données Personnelles Bloom",
    description: "Politique de confidentialité et protection des données personnelles (RGPD) sur bloombybotanik.com.",
    path: "/politique-de-confidentialite/"
  },
  mentions: {
    title: "Mentions Légales | Bloom by BotaniK",
    description: "Mentions légales du site bloombybotanik.com : éditeur, hébergement et propriété intellectuelle.",
    path: "/mentions-legales/"
  },
  returns: {
    title: "Retours & Remboursements | Rétractation 14 j & Retour 30 j Bloom",
    description: "Politique de retour Bloom by BotaniK : droit légal de rétractation 14 jours, extension commerciale de retour 30 jours et garanties applicables.",
    path: "/retour-et-remboursement/"
  },
  withdrawal: {
    title: "Droit de Rétractation | Formulaire de Retour Bloom",
    description: "Exercice de votre droit légal de rétractation sous 14 jours pour vos achats sur bloombybotanik.com.",
    path: "/droit-de-retractation/"
  },
  'nutrition-et-micronutrition': {
    title: "Micronutrition & Compléments Alimentaires | Académie Bloom",
    description: "Guide pédagogique pour comprendre vitamines, minéraux et oméga-3 : allégations autorisées, critères de choix, précautions et interactions.",
    path: "/academie/nutrition-et-micronutrition/"
  },
  'micronutrition-guide-achat': {
    title: "Choisir un Complément Alimentaire : Guide | Académie Bloom",
    description: "Apprenez à lire les étiquettes et comparer les compléments alimentaires : quantité active, forme, traçabilité, conservation et précautions.",
    path: "/academie/nutrition-et-micronutrition/guide-achat/"
  },
  'micronutrition-precautions': {
    title: "Compléments Alimentaires : Précautions | Académie Bloom",
    description: "Anticoagulants, grossesse, traitements, chirurgie ou troubles rénaux : situations où demander conseil avant de prendre un complément.",
    path: "/academie/nutrition-et-micronutrition/precautions-et-interactions/"
  }
};

const NOINDEX_VIEWS = new Set([
  'admin',
  'admin-newsletter',
  'cart',
  'checkout',
  'account',
  'pending',
  'activation',
  'activate-bloomlab',
  'newsletter-preferences',
  'protocole-psoriasis',
  'protocole-sibo',
  'protocole-decalcification-pineale'
]);

function normalizeSeoPath(rawPath: string): string {
  const withoutQuery = (rawPath || '/').split('?')[0].split('#')[0];
  if (!withoutQuery || withoutQuery === '/') return '/';
  const withLeading = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

function setMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let meta = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attrName, attrValue);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function setMetaDescription(description: string) {
  setMetaTag('name', 'description', description);
}

function setCanonicalLink(canonical: string) {
  let cleanCanonical = canonical;
  try {
    const parsed = new URL(canonical, 'https://bloombybotanik.com');
    const normPath = normalizeSeoPath(parsed.pathname);
    const pageParam = parsed.searchParams.get('page');
    const pageNum = pageParam && /^\d+$/.test(pageParam) ? parseInt(pageParam, 10) : 1;
    cleanCanonical =
      pageNum > 1
        ? `https://bloombybotanik.com${normPath}?page=${pageNum}`
        : `https://bloombybotanik.com${normPath}`;
  } catch {
    cleanCanonical = `https://bloombybotanik.com${normalizeSeoPath(canonical)}`;
  }

  let linkCanonical = document.querySelector('link[rel="canonical"]');
  if (!linkCanonical) {
    linkCanonical = document.createElement('link');
    linkCanonical.setAttribute('rel', 'canonical');
    document.head.appendChild(linkCanonical);
  }
  linkCanonical.setAttribute('href', cleanCanonical);

  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => {
    const hreflang = el.getAttribute('hreflang');
    if (hreflang === 'fr' || hreflang === 'x-default') {
      el.setAttribute('href', cleanCanonical);
    }
  });
}

function applySEOMetadata(
  title: string,
  description: string,
  canonical: string,
  noindex: boolean,
  nofollow: boolean = false
) {
  const rawPathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const isEnRoute = rawPathname === '/en' || rawPathname.startsWith('/en/');
  const effectiveNoindex = noindex || isEnRoute;
  const effectiveNofollow = noindex ? nofollow : false;

  document.title = title;
  setMetaDescription(description);
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:url', canonical.split('?')[0].split('#')[0]);
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setMetaTag(
    'name',
    'robots',
    effectiveNoindex
      ? `noindex, ${effectiveNofollow ? 'nofollow' : 'follow'}`
      : 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1'
  );
  setCanonicalLink(canonical);
}

const PRODUCT_SEO_I18N: Record<'en' | 'de', Record<string, { title: string; description: string }>> = {
  en: {
    bloomlab: {
      title: "BloomLab® | Precision Botanical Extractor for Home Formulations",
      description: "Set time (30 min–12 h) and temperature (0–121°C) to preserve the botanical totum. Craft homemade infusions, infused oils, and natural cosmetics."
    },
    "pack-signature": {
      title: "BloomLab® Signature Pack + Organic Medicinal Plants Trio | Bloom by BotaniK",
      description: "Bloom by BotaniK Signature Pack: BloomLab® extractor, organic medicinal plant blends, and guided extraction protocols."
    },
    "bundle-apothicaire": {
      title: "Apothecary Trio | 3 Organic Medicinal Plant Kits | Bloom by BotaniK",
      description: "Apothecary Trio by Bloom by BotaniK: three organic botanical blends calibrated for BloomLab® (Vital Sap, Deep Night, and Digestive Fire)."
    },
    "kit-starter": {
      title: "Vital Sap Kit | Organic Medicinal Plants | Bloom by BotaniK",
      description: "Vital Sap Kit by Bloom by BotaniK: organic nettle, rosemary, and rosehip calibrated for precision extraction on BloomLab®."
    },
    "kit-nuit": {
      title: "Deep Night Kit | Relaxation & Organic Plants | Bloom by BotaniK",
      description: "Deep Night Kit by Bloom by BotaniK: organic passionflower, lemon balm, and chamomile blend calibrated for gentle BloomLab® extraction."
    },
    "kit-digestion": {
      title: "Digestive Fire Kit | Comfort & Organic Plants | Bloom by BotaniK",
      description: "Digestive Fire Kit by Bloom by BotaniK: organic sweet fennel, peppermint, and gentian calibrated for precision botanical infusion."
    },
    "kit-articulaire": {
      title: "Joint Fire Kit | Mobility & Organic Plants | Bloom by BotaniK",
      description: "Joint Fire Kit by Bloom by BotaniK: organic devil's claw, meadowsweet, and blackcurrant selected to preserve the plant totum."
    },
    "kit-hiver": {
      title: "Winter Shield Kit | Seasonal Organic Plants | Bloom by BotaniK",
      description: "Winter Shield Kit by Bloom by BotaniK: organic echinacea, linalool thyme, and elderberry for polyphenol-rich botanical infusions."
    },
    "duo-argiles": {
      title: "Clays & Rare Earths Duo | Zeolite & Bentonite | Bloom by BotaniK",
      description: "Bloom by BotaniK Zeolite-Bentonite Duo: ultra-fine ventilated mineral clays documented for botanical preparations and external care."
    },
    "abonnements-numeriques": {
      title: "Digital Subscriptions Bloom Academy & ALMA | Bloom by BotaniK",
      description: "Access Bloom by BotaniK educational protocols, advanced BloomLab® extraction sheets, and personalized ALMA guidance."
    }
  },
  de: {
    bloomlab: {
      title: "BloomLab® | Präzisions-Pflanzenextraktor für Hausgemachte Pflege",
      description: "Steuern Sie Zeit (30 Min.–12 Std.) und Temperatur (0–121°C), um das Pflanzentotum für Öle, Aufgüsse und Naturkosmetik zu bewahren."
    },
    "pack-signature": {
      title: "Signature-Pack BloomLab® + 3 Bio-Heilpflanzen-Kits | Bloom by BotaniK",
      description: "Signature-Pack von Bloom by BotaniK: BloomLab®-Extraktor, ausgewählte Bio-Heilpflanzen und geführte Extraktionsprotokolle."
    },
    "bundle-apothicaire": {
      title: "Apotheker-Trio | 3 Bio-Heilpflanzen-Kits | Bloom by BotaniK",
      description: "Apotheker-Trio von Bloom by BotaniK: drei auf BloomLab® abgestimmte Bio-Pflanzenmischungen (Ur-Saft, Tiefe Nacht und Verdauungsfeuer)."
    },
    "kit-starter": {
      title: "Kit Ur-Saft | Bio-Heilpflanzen | Bloom by BotaniK",
      description: "Kit Ur-Saft von Bloom by BotaniK: Bio-Brennnessel, Rosmarin und Hagebutte für präzise Pflanzenextraktionen mit der BloomLab®."
    },
    "kit-nuit": {
      title: "Kit Tiefe Nacht | Entspannung & Bio-Pflanzen | Bloom by BotaniK",
      description: "Kit Tiefe Nacht von Bloom by BotaniK: Bio-Passionsblume, Melisse und Kamille für sanfte Extraktionen mit der BloomLab®."
    },
    "kit-digestion": {
      title: "Kit Verdauungsfeuer | Bekömmlichkeit & Bio-Pflanzen | Bloom by BotaniK",
      description: "Kit Verdauungsfeuer von Bloom by BotaniK: Bio-Fenchel, Pfefferminze und Enzian für präzise botanische Aufgüsse."
    },
    "kit-articulaire": {
      title: "Kit Gelenkfeuer | Beweglichkeit & Bio-Pflanzen | Bloom by BotaniK",
      description: "Kit Gelenkfeuer von Bloom by BotaniK: Bio-Teufelskralle, Mädesüß und Schwarze Johannisbeere für den Erhalt des Pflanzentotums."
    },
    "kit-hiver": {
      title: "Kit Winterschild | Saisonale Bio-Pflanzen | Bloom by BotaniK",
      description: "Kit Winterschild von Bloom by BotaniK: Bio-Echinacea, Thymian und Holunder für polyphenolreiche Aufgüsse."
    },
    "duo-argiles": {
      title: "Duo Tonerde & Seltene Erden | Zeolith & Bentonit | Bloom by BotaniK",
      description: "Zeolith-Bentonit-Duo von Bloom by BotaniK: ultrafeine Mineralerden für botanische Anwendungen und äußere Pflege."
    },
    "abonnements-numeriques": {
      title: "Digitale Abos Bloom Academy & ALMA | Bloom by BotaniK",
      description: "Zugang zu edukativen Bloom-Protokollen, detaillierten BloomLab®-Extraktionsbögen und dem ALMA-Assistenten."
    }
  }
};

const VIEW_SEO_I18N: Record<'en' | 'de', Record<string, { title: string; description: string }>> = {
  en: {
    machine: {
      title: "BloomLab® | Precision Botanical Extractor for Home Formulations",
      description: "Set time (30 min–12 h) and temperature (0–121°C) to preserve the plant totum. Craft home infusions, oil macerates, and botanical care."
    },
    bloomlab: {
      title: "BloomLab® | Precision Botanical Extractor for Home Formulations",
      description: "Set time (30 min–12 h) and temperature (0–121°C) to preserve the plant totum. Craft home infusions, oil macerates, and botanical care."
    },
    'comment-ca-marche': {
      title: "How It Works | BloomLab® Active Botanical Sequencing",
      description: "Understand the 3-step Bloom by BotaniK method: weigh your organic herbs, run the regulated cycle, and filter ready-to-use extracts."
    },
    how_it_works: {
      title: "How It Works | BloomLab® Active Botanical Sequencing",
      description: "Understand the 3-step Bloom by BotaniK method: weigh your organic herbs, run the regulated cycle, and filter ready-to-use extracts."
    },
    guide: {
      title: "Homemade Botanical Infusion: Complete Method & Precision Guide | Bloom",
      description: "Master precision botanical infusion: temperatures, solvents, and herbal recipes designed to preserve the plant totum."
    },
    'infusion-botanique': {
      title: "Homemade Botanical Infusion | Active Compounds & Method",
      description: "Understand closed-chamber herbal infusion dynamics: regulated thermal thresholds, gentle agitation, and flavonoid protection."
    },
    'infusion-botanique-maison-comment-ca-marche': {
      title: "Homemade Botanical Infusion | Active Compounds & Method",
      description: "Understand closed-chamber herbal infusion dynamics: regulated thermal thresholds, gentle agitation, and flavonoid protection."
    },
    'pillar-extraction': {
      title: "Botanical Extraction: Maceration, Infusion & A/B Sequencing | Bloom",
      description: "Master botanical extraction at home: maceration, controlled infusion, and A/B sequencing to preserve delicate active compounds."
    },
    'extraction-botanique': {
      title: "Botanical Extraction: Maceration, Infusion & A/B Sequencing | Bloom",
      description: "Master botanical extraction at home: maceration, controlled infusion, and A/B sequencing to preserve delicate active compounds."
    },
    'guide-solvants': {
      title: "Extraction Solvents Guide: Water, Oil, Alcohol & Glycerin | Bloom by BotaniK",
      description: "Water, carrier oils, glycerin, and documentary tincture solvents: choose the right botanical solvent for every plant."
    },
    'guide-complet': {
      title: "Botanical Extraction: Maceration, Infusion & A/B Sequencing | Bloom",
      description: "Master botanical extraction at home: maceration, controlled infusion, and A/B sequencing to preserve delicate active compounds."
    },
    'guide-complet-extraction-botanique-maison': {
      title: "Botanical Extraction: Maceration, Infusion & A/B Sequencing | Bloom",
      description: "Master botanical extraction at home: maceration, controlled infusion, and A/B sequencing to preserve delicate active compounds."
    },
    'huile-infusee': {
      title: "Homemade Infused Oils | Precision Maceration Guide | Bloom",
      description: "Practical guide to herbal infused oils: selecting virgin carrier oils, gentle 45°C maceration, and preserving lipophilic fractions."
    },
    'teinture-mere': {
      title: "Mother Tinctures | Hydroalcoholic Extraction | Bloom",
      description: "Understand hydroalcoholic mother tinctures in traditional herbalism (cold jar maceration, polarity, and alcohol-free glycerin alternatives on BloomLab®)."
    },
    academie: {
      title: "Bloom Academy — A/B Method, Totum & Educational Guides",
      description: "Educational guides on the plant totum, A/B sequencing, and botanical protocols. Informative content without medical claims."
    },
    'phytotherapie-reset': {
      title: "Homeostatic Reset: 6-Phase Terrain & Botanical Framework | Bloom",
      description: "Educational 6-phase terrain hygiene framework exploring elimination pathways, homeostasis, and precision BloomLab® extractions."
    },
    'reset-homeostasique': {
      title: "Homeostatic Reset: 6-Phase Terrain & Botanical Framework | Bloom",
      description: "Educational 6-phase terrain hygiene framework exploring elimination pathways, homeostasis, and precision BloomLab® extractions."
    },
    herbier: {
      title: "Interactive Medicinal Herbarium | Botanical Monographs | Bloom",
      description: "Explore our medicinal plant monographs: key active families, plant parts, extraction temperatures, and safety precautions."
    },
    library: {
      title: "Interactive Medicinal Herbarium | Botanical Monographs | Bloom",
      description: "Explore our medicinal plant monographs: key active families, plant parts, extraction temperatures, and safety precautions."
    },
    herbarium: {
      title: "Interactive Medicinal Herbarium | Botanical Monographs | Bloom",
      description: "Explore our medicinal plant monographs: key active families, plant parts, extraction temperatures, and safety precautions."
    },
    bibliotheque: {
      title: "Knowledge Library & Protocols | Bloom Academy",
      description: "Browse Bloom Academy educational resources: physiology dossiers, extraction sheets, and botanical monographs."
    },
    'library-landing': {
      title: "Knowledge Library & Protocols | Bloom Academy",
      description: "Browse Bloom Academy educational resources: physiology dossiers, extraction sheets, and botanical monographs."
    },
    boutique: {
      title: "Organic Medicinal Plants & Home Botanical Kits | Bloom by BotaniK",
      description: "Official Bloom by BotaniK shop: BloomLab® precision extractor, organic medicinal plant blends, filters, and accessories."
    },
    'boutique-kits': {
      title: "Organic Medicinal Plants & Home Botanical Kits | Bloom by BotaniK",
      description: "Pre-measured organic plant blends and protocols for crafting infusions, infused oils, and natural care with BloomLab®."
    },
    'kits-botaniques': {
      title: "Organic Medicinal Plants & Home Botanical Kits | Bloom by BotaniK",
      description: "Pre-measured organic plant blends and protocols for crafting infusions, infused oils, and natural care with BloomLab®."
    },
    abonnement: {
      title: "Bloom by BotaniK Subscription | Educational Protocols & ALMA",
      description: "Subscribe for €59/month to unlock the full Bloom Academy library, A/B extraction sheets, and guided ALMA orientation."
    },
    manifeste: {
      title: "Bloom Manifesto | Botanical Precision & Living Wisdom",
      description: "The Bloom by BotaniK manifesto: uniting modern thermal precision with traditional botanical knowledge."
    },
    'la-marque': {
      title: "About Bloom by BotaniK | Organic Terroirs & Precision",
      description: "Discover Bloom by BotaniK: rigorous organic herb sourcing, French-designed protocols, and scientific transparency."
    },
    'questions-frequentes': {
      title: "FAQ Botanical Extractor | BloomLab® Support & Shipping | Bloom",
      description: "Frequently asked questions about BloomLab®: 304 stainless steel care, authorized solvents, warranty, and 24–48h dispatch."
    },
    faq: {
      title: "Help Center & Practical Answers | Bloom by BotaniK",
      description: "Quick answers on daily BloomLab® use, cleaning cycle, dry herb selection, delivery, and order tracking."
    },
    'totum-vegetal': {
      title: "The Botanical Totum vs Isolated Molecules | Whole-Plant Synergy",
      description: "Why the whole-plant totum outperforms single isolates: biochemical synergy, natural buffering, and broader bioavailability."
    },
    'plantes-adaptogenes': {
      title: "Adaptogenic Plants | HPA Axis, Cortisol & Resilience | Bloom",
      description: "Ashwagandha, Rhodiola, Eleuthero: practical educational guide to adaptogenic roots and controlled extraction."
    },
    cosmetiques: {
      title: "Homemade Botanical Cosmetics | Serums & Macerates | Bloom",
      description: "Botanical hair oils, soothing balms, and facial serums crafted gently with rosemary, calendula, and BloomLab®."
    },
    'cosmetique-botanique': {
      title: "Homemade Botanical Cosmetics | Serums & Macerates | Bloom",
      description: "Botanical hair oils, soothing balms, and facial serums crafted gently with rosemary, calendula, and BloomLab®."
    },
    'cosmetiques-naturels-diy': {
      title: "Homemade Botanical Cosmetics | Serums & Macerates | Bloom",
      description: "Botanical hair oils, soothing balms, and facial serums crafted gently with rosemary, calendula, and BloomLab®."
    },
    culinaire: {
      title: "Botanical Gastronomy | Infused Oils & Herbal Broths | Bloom",
      description: "Precision botanical cooking: craft aromatic infused oils, herbal vinegars, and concentrated broths with BloomLab®."
    },
    'gastronomie-botanique': {
      title: "Botanical Gastronomy | Infused Oils & Herbal Broths | Bloom",
      description: "Precision botanical cooking: craft aromatic infused oils, herbal vinegars, and concentrated broths with BloomLab®."
    },
    lexique: {
      title: "Botanical Glossary | Extraction & Phytochemistry Terms | Bloom",
      description: "Clear definitions of key botanical terms: plant totum, allostatic load, solvent polarity, and active A/B sequencing."
    },
    blog: {
      title: "Botanical Journal | Extraction Science & Home Care | Bloom",
      description: "Bloom Botanical Journal: scientific insights, herbal monographs, extraction guides, and homemade care ideas."
    },
    articles: {
      title: "Botanical Knowledge Articles | Precision Extraction | Bloom",
      description: "Explore expert educational articles on botanical extraction, solvent science, adaptogens, and precision maceration."
    },
    recettes: {
      title: "Botanical Recipes & Formulations: Infusions, Oils & Care | Bloom",
      description: "Calibrated herbal extraction recipes: ratios, temperatures, and solvents for homemade botanical care with BloomLab®."
    },
    'recettes-hub': {
      title: "Botanical Recipes & Formulations: Infusions, Oils & Care | Bloom",
      description: "Calibrated herbal extraction recipes: ratios, temperatures, and solvents for homemade botanical care with BloomLab®."
    },
    contact: {
      title: "Contact & Botanical Support | Bloom by BotaniK",
      description: "Questions about BloomLab® or our organic medicinal plant kits? Contact our France-based team for a reply within 24–48 hours."
    },
    'infusion-precision': {
      title: "Precision Infusion: Temperature, Vortex & Active Compounds | Bloom",
      description: "How nominal thermal regulation and gentle agitation help preserve delicate aromatic fractions in homemade herbal infusions."
    },
    'totum-definition': {
      title: "What Is the Botanical Totum? Whole-Plant Synergy | Bloom",
      description: "Understand the concept of the botanical totum: cofactor synergy, traditional framing, and preservation of delicate compounds."
    },
    'solvants-extraction': {
      title: "Botanical Extraction Solvents: Polarity & Carrier Oils | Bloom",
      description: "Matrix of natural solvents (water, carrier oils, glycerin, and cold jar alcohol) and botanical extraction temperature guides."
    }
  },
  de: {
    machine: {
      title: "BloomLab® | Präzisions-Pflanzenextraktor für Hausgemachte Pflege",
      description: "Steuern Sie Zeit (30 Min.–12 Std.) und Temperatur (0–121°C), um das Pflanzentotum für Öle, Aufgüsse und Naturkosmetik zu bewahren."
    },
    bloomlab: {
      title: "BloomLab® | Präzisions-Pflanzenextraktor für Hausgemachte Pflege",
      description: "Steuern Sie Zeit (30 Min.–12 Std.) und Temperatur (0–121°C), um das Pflanzentotum für Öle, Aufgüsse und Naturkosmetik zu bewahren."
    },
    'comment-ca-marche': {
      title: "So funktioniert's | BloomLab® Aktive Pflanzen-Sequenzierung",
      description: "Verstehen Sie die 3 Schritte von Bloom by BotaniK: Bio-Kräuter abwiegen, geregelten Zyklus starten und fertigen Extrakt filtern."
    },
    how_it_works: {
      title: "So funktioniert's | BloomLab® Aktive Pflanzen-Sequenzierung",
      description: "Verstehen Sie die 3 Schritte von Bloom by BotaniK: Bio-Kräuter abwiegen, geregelten Zyklus starten und fertigen Extrakt filtern."
    },
    guide: {
      title: "Botanische Infusion für Zuhause: Leitfaden & Methode | Bloom",
      description: "Meistern Sie präzise Kräuterinfusionen: Temperaturen, Lösungsmittel und Rezepte zum Erhalt des vollständigen Pflanzentotums."
    },
    'infusion-botanique': {
      title: "Botanische Infusion für Zuhause | Wirkstoffe & Methode",
      description: "Verstehen Sie geschlossene Kräuterinfusion: kontrollierte Temperaturstufen, sanfte Bewegung und Schutz empfindlicher Flavonoide."
    },
    'infusion-botanique-maison-comment-ca-marche': {
      title: "Botanische Infusion für Zuhause | Wirkstoffe & Methode",
      description: "Verstehen Sie geschlossene Kräuterinfusion: kontrollierte Temperaturstufen, sanfte Bewegung und Schutz empfindlicher Flavonoide."
    },
    'pillar-extraction': {
      title: "Pflanzenextraktion: Mazeration, Infusion & A/B-Sequenzierung | Bloom",
      description: "Beherrschen Sie Pflanzenextraktion zuhause: Mazeration, präziser Aufguss und A/B-Sequenzierung für empfindliche Pflanzenstoffe."
    },
    'extraction-botanique': {
      title: "Pflanzenextraktion: Mazeration, Infusion & A/B-Sequenzierung | Bloom",
      description: "Beherrschen Sie Pflanzenextraktion zuhause: Mazeration, präziser Aufguss und A/B-Sequenzierung für empfindliche Pflanzenstoffe."
    },
    'guide-solvants': {
      title: "Lösungsmittel-Leitfaden: Wasser, Öl, Alkohol & Glycerin | Bloom by BotaniK",
      description: "Wasser, Pflanzenöl, Glycerin und dokumentierte Tinktur-Grundlagen: Wählen Sie das passende Lösungsmittel für jede Pflanze."
    },
    'guide-complet': {
      title: "Pflanzenextraktion: Mazeration, Infusion & A/B-Sequenzierung | Bloom",
      description: "Beherrschen Sie Pflanzenextraktion zuhause: Mazeration, präziser Aufguss und A/B-Sequenzierung für empfindliche Pflanzenstoffe."
    },
    'guide-complet-extraction-botanique-maison': {
      title: "Pflanzenextraktion: Mazeration, Infusion & A/B-Sequenzierung | Bloom",
      description: "Beherrschen Sie Pflanzenextraktion zuhause: Mazeration, präziser Aufguss und A/B-Sequenzierung für empfindliche Pflanzenstoffe."
    },
    'huile-infusee': {
      title: "Ölmazerate Selbstgemacht | Präzisions-Anleitung | Bloom",
      description: "Praxis-Leitfaden für Kräuteröle: Auswahl nativer Trägeröle, sanfte Mazeration bei 45°C und Schutz fettlöslicher Pflanzenstoffe."
    },
    'teinture-mere': {
      title: "Urtinkturen | Hydroalkoholische Extraktion | Bloom",
      description: "Urtinkturen und hydroalkoholische Auszüge in der Kräuterkunde verstehen (Kaltmazeration im Glas und alkoholfreie Alternativen mit BloomLab®)."
    },
    academie: {
      title: "Bloom Academy — A/B-Methode, Totum & Wissensleitfäden",
      description: "Edukative Leitfäden über Pflanzentotum, A/B-Sequenzierung und botanische Protokolle — ohne medizinische Heilversprechen."
    },
    'phytotherapie-reset': {
      title: "Homöostatischer Reset: 6-Phasen-Terrain-Konzept | Bloom",
      description: "Edukatives 6-Phasen-Konzept rund um Ausscheidungswege, Homöostase und präzise Extraktionen mit der BloomLab®."
    },
    'reset-homeostasique': {
      title: "Homöostatischer Reset: 6-Phasen-Terrain-Konzept | Bloom",
      description: "Edukatives 6-Phasen-Konzept rund um Ausscheidungswege, Homöostase und präzise Extraktionen mit der BloomLab®."
    },
    herbier: {
      title: "Interaktives Heilpflanzen-Herbarium | Monographien | Bloom",
      description: "Entdecken Sie unsere Pflanzenmonographien: Leitsubstanzen, verwendete Pflanzenteile, Extraktionstemperaturen und Hinweise."
    },
    library: {
      title: "Interaktives Heilpflanzen-Herbarium | Monographien | Bloom",
      description: "Entdecken Sie unsere Pflanzenmonographien: Leitsubstanzen, verwendete Pflanzenteile, Extraktionstemperaturen und Hinweise."
    },
    herbarium: {
      title: "Interaktives Heilpflanzen-Herbarium | Monographien | Bloom",
      description: "Entdecken Sie unsere Pflanzenmonographien: Leitsubstanzen, verwendete Pflanzenteile, Extraktionstemperaturen und Hinweise."
    },
    bibliotheque: {
      title: "Wissensbibliothek & Protokolle | Bloom Academy",
      description: "Alle Lernressourcen der Bloom Academy: Physiologie-Dossiers, Extraktionsbögen und botanische Monographien."
    },
    'library-landing': {
      title: "Wissensbibliothek & Protokolle | Bloom Academy",
      description: "Alle Lernressourcen der Bloom Academy: Physiologie-Dossiers, Extraktionsbögen und botanische Monographien."
    },
    boutique: {
      title: "Bio-Heilpflanzen & Botanische Kits für Zuhause | Bloom by BotaniK",
      description: "Offizieller Bloom by BotaniK Shop: BloomLab®-Extraktor, Bio-Heilpflanzen-Mischungen, Filter und Zubehör."
    },
    'boutique-kits': {
      title: "Bio-Heilpflanzen & Botanische Kits für Zuhause | Bloom by BotaniK",
      description: "Abgestimmte Bio-Pflanzenmischungen und Anleitungen für Aufgüsse, Öle und Naturpflege mit der BloomLab®."
    },
    'kits-botaniques': {
      title: "Bio-Heilpflanzen & Botanische Kits für Zuhause | Bloom by BotaniK",
      description: "Abgestimmte Bio-Pflanzenmischungen und Anleitungen für Aufgüsse, Öle und Naturpflege mit der BloomLab®."
    },
    abonnement: {
      title: "Bloom by BotaniK Abo | Edukative Protokolle & ALMA",
      description: "Abonnement für 59 €/Monat: Vollzugriff auf die Bloom Academy, A/B-Extraktionsbögen und geführten ALMA-Check."
    },
    manifeste: {
      title: "Bloom Manifest | Botanische Präzision & Naturwissen",
      description: "Das Bloom by BotaniK Manifest: moderne Temperaturpräzision vereint mit traditioneller Pflanzenkunde."
    },
    'la-marque': {
      title: "Über Bloom by BotaniK | Bio-Anbaugebiete & Präzision",
      description: "Lernen Sie Bloom by BotaniK kennen: sorgfältig ausgewählte Bio-Heilpflanzen, französische Protokolle und Transparenz."
    },
    'questions-frequentes': {
      title: "FAQ Pflanzenextraktor | BloomLab® Support & Versand | Bloom",
      description: "Häufige Fragen zur BloomLab®: 304-Edelstahl-Pflege, zugelassene Lösungsmittel, Garantie und Versand innerhalb von 24–48 Std."
    },
    faq: {
      title: "Hilfe-Center & Praktische Antworten | Bloom by BotaniK",
      description: "Schnelle Antworten zum Alltag mit der BloomLab®, Auto-Reinigung, Kräuterauswahl, Lieferung und Bestellung."
    },
    'totum-vegetal': {
      title: "Pflanzentotum vs. Einzelmoleküle | Synergie Ganzer Pflanzen",
      description: "Warum das gesamte Pflanzentotum isolierten Stoffen überlegen ist: Kofaktor-Synergie, Verträglichkeit und Bioverfügbarkeit."
    },
    'plantes-adaptogenes': {
      title: "Adaptogene Pflanzen | HPA-Achse, Cortisol & Resilienz | Bloom",
      description: "Ashwagandha, Rosenwurz, Taigawurzel: edukativer Praxisguide zu adaptogenen Wurzeln und schonender Extraktion."
    },
    cosmetiques: {
      title: "Naturkosmetik Selbstgemacht | Seren & Mazerate | Bloom",
      description: "Pflanzen-Haaröle, Balsame und Gesichtsseren mit Rosmarin, Ringelblume und BloomLab® selbst herstellen."
    },
    'cosmetique-botanique': {
      title: "Naturkosmetik Selbstgemacht | Seren & Mazerate | Bloom",
      description: "Pflanzen-Haaröle, Balsame und Gesichtsseren mit Rosmarin, Ringelblume und BloomLab® selbst herstellen."
    },
    'cosmetiques-naturels-diy': {
      title: "Naturkosmetik Selbstgemacht | Seren & Mazerate | Bloom",
      description: "Pflanzen-Haaröle, Balsame und Gesichtsseren mit Rosmarin, Ringelblume und BloomLab® selbst herstellen."
    },
    culinaire: {
      title: "Botanische Küche | Aromatisierte Öle & Kraftbrühen | Bloom",
      description: "Präzise botanische Küche: Kräuteröle, aromatische Essige und Pflanzenbrühen mit der BloomLab® verfeinern."
    },
    'gastronomie-botanique': {
      title: "Botanische Küche | Aromatisierte Öle & Kraftbrühen | Bloom",
      description: "Präzise botanische Küche: Kräuteröle, aromatische Essige und Pflanzenbrühen mit der BloomLab® verfeinern."
    },
    lexique: {
      title: "Botanisches Glossar | Begriffe der Extraktion | Bloom",
      description: "Klare Definitionen botanischer Fachbegriffe: Pflanzentotum, allostatische Last, Polarität und A/B-Sequenzierung."
    },
    blog: {
      title: "Botanisches Journal | Extraktionswissenschaft & Pflege | Bloom",
      description: "Das Bloom Journal: wissenschaftliche Einordnungen, Pflanzenporträts, Extraktions-Guides und Ideen für zuhause."
    },
    articles: {
      title: "Wissensartikel | Präzise Pflanzenextraktion | Bloom",
      description: "Fachartikel über Pflanzenextraktion, Lösungsmittel-Kunde, Adaptogene und kontrollierte Mazeration."
    },
    recettes: {
      title: "Botanische Rezepte & Formeln: Aufgüsse, Öle & Pflege | Bloom",
      description: "Kalibrierte Extraktionsrezepte: Verhältnisse, Temperaturen und Lösungsmittel für eigene Pflege mit der BloomLab®."
    },
    'recettes-hub': {
      title: "Botanische Rezepte & Formeln: Aufgüsse, Öle & Pflege | Bloom",
      description: "Kalibrierte Extraktionsrezepte: Verhältnisse, Temperaturen und Lösungsmittel für eigene Pflege mit der BloomLab®."
    },
    contact: {
      title: "Kontakt & Botanischer Support | Bloom by BotaniK",
      description: "Fragen zur BloomLab® oder unseren Bio-Heilpflanzen-Kits? Kontaktieren Sie unser Team in Frankreich (Antwort in 24–48 Std.)."
    },
    'infusion-precision': {
      title: "Präzisions-Infusion: Temperatur, Bewegung & Wirkstoffe | Bloom",
      description: "Wie nominelle Temperaturregelung und sanfte Zirkulation dabei helfen, empfindliche Aromastoffe in Aufgüssen zu schützen."
    },
    'totum-definition': {
      title: "Definition des Pflanzentotums | Synergie Ganzer Pflanzen | Bloom",
      description: "Was das Pflanzentotum ausmacht: Zusammenspiel von Kofaktoren, traditionelle Einordnung und Schutz empfindlicher Stoffe."
    },
    'solvants-extraction': {
      title: "Lösungsmittel der Pflanzenextraktion: Polarität & Öle | Bloom",
      description: "Übersicht natürlicher Lösungsmittel (Wasser, Trägeröle, Glycerin und Kaltmazeration mit Alkohol) und Extraktionstemperaturen."
    }
  }
};

function resolveClientCanonicalOverride(normalizedPath: string): string | null {
  if (
    normalizedPath === '/bloomlab/' ||
    normalizedPath === '/boutique/bloomlab/' ||
    normalizedPath === '/produit/bloomlab/' ||
    normalizedPath === '/machine/' ||
    normalizedPath === '/infuseur-botanique/'
  ) {
    return '/bloomlab/';
  }

  if (
    normalizedPath === '/academie/comprendre-le-corps/7-terrains/' ||
    normalizedPath === '/comprendre-le-corps/7-terrains/' ||
    normalizedPath === '/terrains/'
  ) {
    return '/academie/comprendre-le-corps/7-terrains/';
  }

  if (
    normalizedPath === '/academie/reset-homeostasique/' ||
    normalizedPath === '/academie/comprendre-le-corps/reset-homeostasique/' ||
    normalizedPath === '/comprendre-le-corps/reset-homeostasique/' ||
    normalizedPath === '/reset-homeostasique/' ||
    normalizedPath === '/phytotherapie-reset/' ||
    normalizedPath === '/phytotherapie/'
  ) {
    return '/academie/reset-homeostasique/';
  }

  if (
    normalizedPath === '/academie/protocoles/' ||
    normalizedPath === '/protocoles/' ||
    normalizedPath.startsWith('/protocoles/') ||
    normalizedPath.startsWith('/protocoles-systemiques/') ||
    normalizedPath.startsWith('/phytotherapie-reset/') ||
    normalizedPath === '/votre-pratique/' ||
    normalizedPath === '/parcours/'
  ) {
    return '/academie/protocoles/';
  }

  return null;
}

export function updateDocumentSEO(config?: any, _lang?: any, productId?: string, _slug?: string) {
  if (typeof document === 'undefined' || !config) return;

  const langKey: 'fr' | 'en' | 'de' = _lang === 'en' ? 'en' : _lang === 'de' ? 'de' : 'fr';

  if (typeof config === 'string') {
    const isNoindex = NOINDEX_VIEWS.has(config);
    const hasActiveSeoHead = Boolean(
      document.head.querySelector('meta[name="seo-head-active"][content="true"]')
    );

    if (
      hasActiveSeoHead &&
      (config === 'indexbis' || config === 'home' || config === 'machine' || config === 'bloomlab' || config === 'product-detail')
    ) {
      return;
    }

    if (config === 'indexbis' || config === 'home') {
      const homeSeo = langKey === 'fr' ? { title: HOME_TITLE, description: HOME_DESCRIPTION } : HOME_SEO_I18N[langKey];
      applySEOMetadata(homeSeo.title, homeSeo.description, 'https://bloombybotanik.com/', false);
      return;
    }

    if (config !== 'faq') {
      document.getElementById('bloom-ssr-schema')?.remove();
    }

    // Sur toute navigation client hors accueil, préserver Organization + WebSite tout en retirant Product/FAQ/HowTo de la home
    const rootSchemaEl = document.getElementById('bloom-root-schema');
    if (rootSchemaEl && rootSchemaEl.textContent?.includes('FAQPage')) {
      rootSchemaEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': 'https://bloombybotanik.com/#organization',
            name: 'Bloom by BotaniK',
            url: 'https://bloombybotanik.com',
            logo: {
              '@type': 'ImageObject',
              url: 'https://bloombybotanik.com/assets/img/logo-bloom-square-512.png',
              width: 512,
              height: 512,
            },
            sameAs: [
              'https://www.instagram.com/bloombybotanik/',
              'https://www.tiktok.com/@bloombybotanik',
              'https://www.youtube.com/@BloomByBotanik',
              'https://fr.pinterest.com/bloombybotanik',
              'https://www.facebook.com/profile.php?id=61577892110122',
              'https://www.amazon.fr/dp/B0F7GGTMNR',
            ],
          },
          {
            '@type': 'WebSite',
            '@id': 'https://bloombybotanik.com/#website',
            url: 'https://bloombybotanik.com',
            name: 'Bloom by BotaniK',
            publisher: { '@id': 'https://bloombybotanik.com/#organization' },
          },
        ],
      });
    }

    if (config === 'product-detail' && productId && PRODUCT_SEO_MAP[productId]) {
      const prod = PRODUCT_SEO_MAP[productId];
      const localizedProd = langKey !== 'fr' ? PRODUCT_SEO_I18N[langKey][productId] : undefined;
      const cleanPath = (prod.path || `/boutique/${productId}/`).replace(/\/?$/, '/');
      applySEOMetadata(localizedProd?.title || prod.title, localizedProd?.description || prod.description, `https://bloombybotanik.com${cleanPath}`, false);
      return;
    }

    const currentPathRaw = typeof window !== 'undefined' ? window.location.pathname : '/';
    const currentSearch = typeof window !== 'undefined' ? window.location.search : '';
    const normalizedCurrent = normalizeSeoPath(currentPathRaw);

    if (config === 'not-found') {
      applySEOMetadata(
        'Page introuvable — Erreur 404 | Bloom by BotaniK',
        'La page demandée est introuvable ou a été déplacée.',
        `https://bloombybotanik.com${normalizedCurrent}`,
        true,
        true
      );
      return;
    }

    // Résolution dynamique articles / blog avec slug : préserver titre, description et canonical propre !
    if ((config === 'articles' || config === 'blog') && (_slug || normalizedCurrent.startsWith('/articles/') || normalizedCurrent.startsWith('/blog/'))) {
      const resolvedSlug = _slug || normalizedCurrent.replace(/^\/(?:articles|blog)\//, '').replace(/\/$/, '');
      if (resolvedSlug) {
        const matchedPost = blogPosts.find((p) => p.slug === resolvedSlug);
        if (matchedPost) {
          const title = matchedPost.metaTitle?.[langKey] || matchedPost.metaTitle?.fr || `${matchedPost.title?.[langKey] || matchedPost.title?.fr} | Bloom by BotaniK`;
          const desc = (matchedPost.metaDescription?.[langKey] || matchedPost.metaDescription?.fr || matchedPost.excerpt?.[langKey] || matchedPost.excerpt?.fr || title).slice(0, 158);
          const postCanonical = `https://bloombybotanik.com/articles/${resolvedSlug}/`;
          applySEOMetadata(title, desc, postCanonical, false);
          return;
        }
      }
    }

    // Résolution SEO complète des fiches recettes, catégories et paginations (/recettes/...)
    if (
      (config === 'recette-detail' || normalizedCurrent.startsWith('/recettes/')) &&
      normalizedCurrent !== '/recettes/' &&
      normalizedCurrent !== '/recettes/culinaires/soupe-beaute-tremella/'
    ) {
      const isEn = normalizedCurrent === '/en/' || normalizedCurrent.startsWith('/en/');
      const herbierRecipe = getHerbierRecipeByPath(normalizedCurrent);
      if (herbierRecipe) {
        const isIncomplete = !herbierRecipe.ingredients?.length || !herbierRecipe.instructions?.length;
        const isStrict = isIncomplete || normalizedCurrent.includes('psoriasis');
        const title = `${herbierRecipe.title} | ${herbierRecipe.categoryLabel || 'Recette'} BloomLab`;
        const desc = (herbierRecipe.subtitle || herbierRecipe.instructions?.[0] || herbierRecipe.title).slice(0, 158);
        applySEOMetadata(
          title,
          desc,
          `https://bloombybotanik.com${herbierRecipe.canonicalUrl}`,
          isStrict || isEn,
          isStrict
        );
        return;
      }

      const canonicalRecipe = getRecipeByPath(normalizedCurrent);
      if (canonicalRecipe) {
        const isIncomplete = !canonicalRecipe.ingredients?.length || !canonicalRecipe.instructions?.length;
        const isStrict = isIncomplete || normalizedCurrent.includes('psoriasis');
        const title = `${canonicalRecipe.title} | Recette BloomLab`;
        const desc = (canonicalRecipe.summary || canonicalRecipe.instructions?.[0] || canonicalRecipe.title).slice(0, 158);
        applySEOMetadata(
          title,
          desc,
          `https://bloombybotanik.com${canonicalRecipe.canonicalUrl}`,
          isStrict || isEn,
          isStrict
        );
        return;
      }

      const catMatch = normalizedCurrent.match(
        /^\/recettes\/(phytotherapie|gastronomie|culinaires|cosmetiques|parcours-botaniques)\/(?:page\/(\d+)\/)?$/
      );
      if (catMatch) {
        const category = catMatch[1] as 'phytotherapie' | 'gastronomie' | 'culinaires' | 'cosmetiques' | 'parcours-botaniques';
        const qPageRaw = new URLSearchParams(currentSearch).get('page');
        const pageNum = catMatch[2]
          ? parseInt(catMatch[2], 10)
          : qPageRaw && /^\d+$/.test(qPageRaw)
            ? parseInt(qPageRaw, 10)
            : 1;
        const pageSize = category === 'phytotherapie' || category === 'gastronomie' ? 30 : 24;
        const totalCount =
          category === 'phytotherapie' || category === 'gastronomie'
            ? getHerbierRecipesByCategory(category).length
            : (RECIPES_BY_CATEGORY[category] || []).length;
        const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
        if (pageNum < 1 || pageNum > totalPages) {
          applySEOMetadata(
            'Recette introuvable — Erreur 404 | Bloom by BotaniK',
            'Cette page du catalogue botanique est introuvable.',
            'https://bloombybotanik.com/recettes/',
            true,
            true
          );
          return;
        }
        const meta = CATEGORY_METADATA[category];
        const baseTitle = meta?.title || 'Recettes Botaniques';
        const pageSuffix = pageNum > 1 ? ` (Page ${pageNum})` : '';
        const catPath =
          pageNum > 1 && !catMatch[2] && qPageRaw
            ? `/recettes/${category}/?page=${pageNum}`
            : pageNum > 1
              ? `/recettes/${category}/page/${pageNum}/`
              : `/recettes/${category}/`;
        applySEOMetadata(
          `${baseTitle}${pageSuffix} | Bloom by BotaniK`,
          meta?.description || 'Recettes botaniques et protocoles BloomLab®.',
          `https://bloombybotanik.com${catPath}`,
          isEn,
          false
        );
        return;
      }

      applySEOMetadata(
        'Recette introuvable — Erreur 404 | Bloom by BotaniK',
        'Cette fiche recette ou page du catalogue botanique est introuvable.',
        'https://bloombybotanik.com/recettes/',
        true,
        true
      );
      return;
    }

    if (normalizedCurrent === '/recettes/' && currentSearch) {
      const qPageRaw = new URLSearchParams(currentSearch).get('page');
      if (qPageRaw && /^\d+$/.test(qPageRaw)) {
        const pageNum = parseInt(qPageRaw, 10);
        if (pageNum > 1) {
          const entry = VIEW_SEO_MAP.recettes;
          applySEOMetadata(
            `${entry.title.replace(' | Bloom', '')} (Page ${pageNum}) | Bloom`,
            entry.description,
            `https://bloombybotanik.com/recettes/?page=${pageNum}`,
            false,
            false
          );
          return;
        }
      }
    }

    if (normalizedCurrent === '/infusion-botanique/') {
      const entry = VIEW_SEO_MAP.guide;
      const localizedEntry = langKey !== 'fr' ? VIEW_SEO_I18N[langKey].guide : undefined;
      applySEOMetadata(localizedEntry?.title || entry.title, localizedEntry?.description || entry.description, 'https://bloombybotanik.com/infusion-botanique-maison-comment-ca-marche/', false);
      return;
    }

    if (normalizedCurrent === '/reset-homeostasique/') {
      const resetSeo =
        langKey === 'en'
          ? {
              title: "Homeostatic Reset: 6-Phase Systemic Tuning | Bloom by BotaniK",
              description: "Understand allostatic load with Bloom by BotaniK and explore the 6-phase educational framework with BloomLab® to support homeostasis."
            }
          : langKey === 'de'
          ? {
              title: "Homöostatischer Reset: Systemische 6-Phasen-Abstimmung | Bloom by BotaniK",
              description: "Verstehen Sie allostatische Belastung mit Bloom by BotaniK und entdecken Sie das 6-Phasen-Konzept mit der BloomLab® für mehr Balance."
            }
          : {
              title: "Reset Homéostasique : Accordage Systémique en 6 Phases | Bloom by BotaniK",
              description: "Comprenez la charge allostatique avec Bloom by BotaniK et explorez l'accordage biologique en 6 phases avec BloomLab® pour soutenir l'homéostasie."
            };
      applySEOMetadata(
        resetSeo.title,
        resetSeo.description,
        'https://bloombybotanik.com/academie/reset-homeostasique/',
        false
      );
      return;
    }

    if (config === 'recette-soupe-tremella') {
      const canonical = 'https://bloombybotanik.com/recettes/culinaires/soupe-beaute-tremella/';
      if (_lang === 'en') {
        applySEOMetadata(
          'Snow Fungus (Tremella) Beauty Soup | BloomLab TCM Recipe',
          'Authentic TCM Tremella Beauty Soup adapted for BloomLab: deep Yin hydration, radiant skin, Longan & Lotus Seed serenity variants.',
          canonical,
          false
        );
        return;
      }
      if (_lang === 'de') {
        applySEOMetadata(
          'Schneepilz-Schönheitssuppe (Tremella) | BloomLab TCM-Rezept',
          'Authentische TCM-Schönheitssuppe mit Tremella für die BloomLab: tiefe Yin-Hydratation, strahlende Haut, Longan- & Lotussamen-Varianten.',
          canonical,
          false
        );
        return;
      }
    }

    if (config === 'recette-phycocyanine') {
      const canonical = 'https://bloombybotanik.com/academie/reset-homeostasique/phycocyanine/';
      if (_lang === 'en') {
        applySEOMetadata(
          'Phycocyanin & Homeostatic Reset | BloomLab 40°C Extraction',
          'Extract spirulina phycocyanin at 40°C with BloomLab to support mitochondria, modulate NF-κB/Nrf2 and enhance Phases 2 & 3 of Homeostatic Reset.',
          canonical,
          false
        );
        return;
      }
      if (_lang === 'de') {
        applySEOMetadata(
          'Phycocyanin & Homöostatischer Reset | BloomLab 40°C Extraktion',
          'Extrahieren Sie Spirulina-Phycocyanin bei 40°C mit der BloomLab zur Unterstützung der Mitochondrien in Phase 2 & 3 des Homöostatischen Resets.',
          canonical,
          false
        );
        return;
      }
    }

    if (config === 'women-academy') {
      const canonical = 'https://bloombybotanik.com/academie/pouvoir-cyclique-femme/';
      if (_lang === 'en') {
        applySEOMetadata(
          'The Cyclical and Sacred Power of Women | Bloom Academy',
          'Open-access Bloom Academy dossier: Voynich manuscript, Trotula, fertilization biology, postpartum hormonal drop, menopause neurobiology & BloomLab botanical extracts.',
          canonical,
          false
        );
        return;
      }
      if (_lang === 'de') {
        applySEOMetadata(
          'Die Zyklische und Heilige Kraft der Frau | Bloom Academy',
          'Freies Bloom Academy Dossier: Voynich-Manuskript, Trotula, Befruchtungsbiologie, postpartaler Hormonabfall, Menopause und präzise BloomLab-Pflanzenextrakte.',
          canonical,
          false
        );
        return;
      }
    }

    const canonicalOverride = resolveClientCanonicalOverride(normalizedCurrent);
    const isEnPath = normalizedCurrent === '/en/' || normalizedCurrent.startsWith('/en/');
    const isStrictNoindexPath =
      isNoindex ||
      normalizedCurrent.includes('psoriasis') ||
      normalizedCurrent.startsWith('/academie/protocoles/sibo/') ||
      normalizedCurrent.startsWith('/academie/protocoles/decalcification-pineale/');
    const mapped = VIEW_SEO_MAP[config];
    if (mapped) {
      const localizedMapped = langKey !== 'fr' ? VIEW_SEO_I18N[langKey][config] : undefined;
      const targetPath = isEnPath
        ? normalizedCurrent
        : canonicalOverride || mapped.path || VIEW_PATHS[config] || normalizedCurrent || '/';
      const cleanPath = normalizeSeoPath(targetPath);
      const canonical = `https://bloombybotanik.com${cleanPath}`;
      applySEOMetadata(
        localizedMapped?.title || mapped.title,
        localizedMapped?.description || mapped.description,
        canonical,
        isStrictNoindexPath || isEnPath,
        isStrictNoindexPath
      );
      return;
    }

    if (VIEW_PATHS[config] && !isEnPath) {
      const targetPath = canonicalOverride || VIEW_PATHS[config];
      const cleanPath = normalizeSeoPath(targetPath);
      const canonical = `https://bloombybotanik.com${cleanPath}`;
      setCanonicalLink(canonical);
      setMetaTag(
        'name',
        'robots',
        isStrictNoindexPath
          ? 'noindex, nofollow'
          : 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1'
      );
      return;
    }

    // Fallback dynamique auto-canonique (jamais de fallback vers /)
    const segments = normalizedCurrent.split('/').filter(Boolean);
    const lastSeg = segments[segments.length - 1] || 'bloom';
    const derivedLabel = lastSeg
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const fallbackTitle = `${derivedLabel} | Bloom by BotaniK`;
    const fallbackDesc = `${derivedLabel} — Ressources et extraction botanique de précision Bloom by BotaniK.`;
    applySEOMetadata(
      fallbackTitle,
      fallbackDesc,
      `https://bloombybotanik.com${normalizedCurrent}`,
      isStrictNoindexPath || isEnPath,
      isStrictNoindexPath
    );
    return;
  }

  if (config.title) {
    document.title = config.title;
    setMetaTag('property', 'og:title', config.title);
    setMetaTag('name', 'twitter:title', config.title);
  }

  if (config.description) {
    setMetaDescription(config.description);
    setMetaTag('property', 'og:description', config.description);
    setMetaTag('name', 'twitter:description', config.description);
  }

  if (config.canonical) {
    setCanonicalLink(config.canonical);
    setMetaTag('property', 'og:url', config.canonical);
  }

  if (config.schema) {
    let scriptTag = document.querySelector('#seo-structured-data');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'seo-structured-data';
      scriptTag.setAttribute('type', 'application/ld+json');
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(config.schema);
  }
}

```

---

## src/seo/routesMeta.ts
Chemin : `src/seo/routesMeta.ts`

```typescript
export interface RouteImageMeta {
  url: string;
  alt: string;
  caption?: string;
}

export interface RouteMeta {
  path: string;
  canonical?: string;
  title: string;
  h1?: string;
  description: string;
  image1200: string;
  image1080: string;
  alt: string;
  type: 'website' | 'article' | 'product';
  noindex?: boolean;
  price?: string;
  sku?: string;
  isPaywalled?: boolean;
  datePublished?: string;
  dateModified?: string;
  ssrSummaryHtml?: string;
  images: RouteImageMeta[];
}

export const SITE_ORIGIN = 'https://bloombybotanik.com';

export const ROUTES_META: Record<string, RouteMeta> = {
  '/': {
    path: '/',
    canonical: '/',
    title: 'Coffret Découverte BloomLab® | Extraction Botanique Maison',
    h1: "Coffret Découverte BloomLab® : l'atelier de précision botanique à domicile.",
    description: 'Créez vos macérats huileux, soins cosmétiques frais et infusions concentrées en 2 h grâce au contrôle thermique au degré près (0-121 °C). Coffret complet.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Coffret Découverte BloomLab® — extracteur botanique thermique à infusion contrôlée Bloom by BotaniK®',
    type: 'website',
    price: '269.00',
    sku: 'BLOOMLAB-S4508B-COFFRET',
    ssrSummaryHtml:
      'Le Coffret Découverte BloomLab® (modèle S4508B, cuve 100 % acier inoxydable 304 de qualité alimentaire sans revêtement PTFE/PFAS) réunit l’extracteur botanique thermique à infusion contrôlée (0 à 121 °C, minuterie programmable de 30 min à 12 h, agitation douce sans lames broyeuses), 2 kits botaniques de démarrage (2 × 50 g), 1 accessoire de filtration fine et le guide illustré « 1er Cycle en 2 h ». Proposé à 269,00 € TTC (224,17 € HT) ou 3 × 89,67 € TTC sans frais avec Alma.',
    images: [
      {
        url: '/img/produit/bloomlab-face-1200x1200.jpg',
        alt: 'Coffret Découverte BloomLab® — Extracteur botanique thermique Inox 304',
        caption: 'Coffret Découverte BloomLab® (modèle S4508B)',
      },
      {
        url: '/images/2.png',
        alt: 'Cuve 100 % acier inoxydable 304 alimentaire sans revêtement PTFE ni PFAS',
      },
      {
        url: '/images/3.png',
        alt: 'Panneau digital de contrôle thermique au degré près (0 à 121 °C)',
      },
      {
        url: '/images/4.png',
        alt: 'Filtration fine et résultat de macérat huileux botanique maison',
      },
    ],
  },
  '/bloomlab/': {
    path: '/bloomlab/',
    canonical: '/bloomlab/',
    title: 'BloomLab® — Extracteur Botanique Inox 304 & Recettes Maison',
    h1: 'BloomLab® — Extracteur Botanique Inox 304 & Recettes Maison',
    description: 'Réglez temps (30 min–12 h) et température (0–121 °C) sur les modes réglables pour préparer infusions, macérats huileux et soins botaniques maison.',
    image1200: '/images/og/produit-bloomlab-1200x630.jpg',
    image1080: '/images/og/produit-bloomlab-1080x1080.jpg',
    alt: 'Extracteur et infuseur botanique BloomLab® Bloom by BotaniK en acier inoxydable 304',
    type: 'product',
    price: '229.00',
    sku: 'BLOOMLAB-V2',
    ssrSummaryHtml:
      'Extracteur botanique en acier inoxydable 304 avec thermorégulation nominale annoncée par le fabricant à ±0,5 °C, agitation dynamique douce et mode manuel TEMP/TIME (0–121 °C, 30 min–12 h). Accès complet à la Bibliothèque numérique et aux 100 recettes inclus avec votre BloomLab®. Garantie légale de conformité 2 ans.',
    images: [
      {
        url: '/images/1.png',
        alt: 'Extracteur botanique BloomLab® vue principale',
        caption: 'BloomLab® — Extracteur botanique Inox 304',
      },
      {
        url: '/images/2.png',
        alt: 'Interface et programmes BloomLab®',
      },
      {
        url: '/images/8.png',
        alt: 'Accessoires et filtration fournis avec BloomLab®',
      },
      {
        url: '/img/produit/bloomlab-face-1200x1200.jpg',
        alt: 'BloomLab® vue de face haute définition',
      },
    ],
  },
  '/infuseur-botanique/': {
    path: '/infuseur-botanique/',
    canonical: '/bloomlab/',
    title: 'Infuseur Botanique Précision | Préparations Actives BloomLab®',
    h1: 'Infuseur botanique de précision BloomLab®',
    description: 'Pourquoi choisir un infuseur de précision plutôt qu’une théière ? Extraction douce en chambre close, thermorégulation active et préservation du Totum végétal.',
    image1200: '/images/og/infuseur-botanique-precision-bloomlab-1200x630.jpg',
    image1080: '/images/og/infuseur-botanique-precision-bloomlab-1080x1080.jpg',
    alt: 'Infuseur botanique de précision et préparation de tisanes actives',
    type: 'article',
    images: [
      {
        url: '/images/og/infuseur-botanique-precision-bloomlab-1200x630.jpg',
        alt: 'Infuseur botanique de précision BloomLab®',
      },
      {
        url: '/img/produit/bloomlab-3quarts-1200x1200.jpg',
        alt: 'BloomLab® vue trois-quarts',
      },
    ],
  },
  '/extraction-botanique/': {
    path: '/extraction-botanique/',
    canonical: '/extraction-botanique/',
    title: "Guide de l'Extraction Botanique : Température, Temps & Solvants",
    h1: "Guide de l'Extraction Botanique : Température, Temps & Solvants",
    description: 'Maîtrisez l’extraction végétale : macération, infusion, séquençage A/B. Découvrez comment la BloomLab® préserve les fractions aromatiques et actives.',
    image1200: '/images/og/extraction-botanique-totum-solvants-1200x630.jpg',
    image1080: '/images/og/extraction-botanique-totum-solvants-1080x1080.jpg',
    alt: 'Guide de l’extraction végétale, solvants et Totum botanique',
    type: 'article',
    ssrSummaryHtml:
      'Le séquençage A/B sépare la phase aqueuse ou glycérinée (Sachet A) de la phase liposoluble ou hydroalcoolique (Sachet B, après vidange, lavage et séchage complet de la cuve) afin de respecter l’affinité chimique de chaque plante.',
    images: [
      {
        url: '/images/og/extraction-botanique-totum-solvants-1200x630.jpg',
        alt: 'Méthodes d’extraction botanique et séquençage A/B Bloom by BotaniK',
      },
      {
        url: '/images/BloomLab_rosemary_infusion.png',
        alt: 'Infusion de romarin dans la BloomLab®',
      },
    ],
  },
  '/guide-solvants/': {
    path: '/guide-solvants/',
    canonical: '/guide-solvants/',
    title: 'Guide des Solvants d’Extraction : Eau, Huile, Alcool & Glycérine | Bloom by BotaniK',
    h1: 'Guide des solvants d’extraction botanique : eau, huile végétale, glycérine et alcool',
    description: 'Eau, huile végétale, glycérine et teintures mères : repères de polarité, programmes BloomLab® et sécurité des vapeurs d’éthanol (données INRS).',
    image1200: '/images/og/extraction-botanique-totum-solvants-1200x630.jpg',
    image1080: '/images/og/extraction-botanique-totum-solvants-1080x1080.jpg',
    alt: 'Guide des solvants d’extraction botanique : eau, huile, alcool et glycérine',
    type: 'article',
    ssrSummaryHtml:
      'Comparatif pédagogique des solvants botaniques : eau filtrée (0–100 °C), huiles végétales vierges (Oil / réglage manuel 40–71 °C), glycérine végétale (45 °C), et protocole documenté d’éthanol (programme Tincture réglable pour alcool fort ≥ 75 % vol. sans eau, ou bocal hermétique hors appareil pour dilutions 45°–70°).',
    images: [
      {
        url: '/images/og/extraction-botanique-totum-solvants-1200x630.jpg',
        alt: 'Guide des solvants naturels pour extraction végétale',
      },
      {
        url: '/images/og/teinture-mere-extraits-hydroalcooliques-1200x630.jpg',
        alt: 'Extraits hydroalcooliques et macérats botaniques',
      },
    ],
  },
  '/infusion-botanique/': {
    path: '/infusion-botanique/',
    canonical: '/infusion-botanique-maison-comment-ca-marche/',
    title: "L'Infusion Botanique Maîtrisée : Principes & Préparations",
    h1: "L'Infusion Botanique Maîtrisée : Principes & Préparations",
    description: 'Découvrez l’art de l’infusion botanique de précision. Températures, solvants et méthodes pour préserver le Totum végétal sans ébullition.',
    image1200: '/images/og/infusion-botanique-maison-extraction-active-1200x630.jpg',
    image1080: '/images/og/infusion-botanique-maison-extraction-active-1080x1080.jpg',
    alt: 'Guide complet de l’infusion botanique maison et de sa méthode',
    type: 'article',
    images: [
      {
        url: '/images/og/infuseur-botanique-precision-bloomlab-1200x630.jpg',
        alt: 'Infusion botanique maison à température régulée',
      },
    ],
  },
  '/infusion-botanique-maison-comment-ca-marche/': {
    path: '/infusion-botanique-maison-comment-ca-marche/',
    canonical: '/infusion-botanique-maison-comment-ca-marche/',
    title: "L'Infusion Botanique Maîtrisée : Principes & Préparations",
    h1: "L'Infusion Botanique Maîtrisée : Principes & Préparations",
    description: 'Comprendre la dynamique d’infusion en chambre close : seuils thermiques maîtrisés, agitation douce et protection des flavonoïdes thermosensibles.',
    image1200: '/images/og/infusion-botanique-maison-extraction-active-1200x630.jpg',
    image1080: '/images/og/infusion-botanique-maison-extraction-active-1080x1080.jpg',
    alt: 'Infusion botanique maison et extraction de principes actifs',
    type: 'article',
    images: [
      {
        url: '/images/og/infusion-botanique-maison-extraction-active-1200x630.jpg',
        alt: 'Infusion botanique en chambre close BloomLab®',
      },
    ],
  },
  '/academie/': {
    path: '/academie/',
    canonical: '/academie/',
    title: 'Académie Bloom — Méthode A/B, Totum & Protocoles',
    h1: 'La méthode Bloom : comprendre le vivant, maîtriser l’extraction',
    description: 'Guides pédagogiques sur le totum végétal, la méthode A/B et les protocoles botaniques. Contenu éducatif, sans promesse thérapeutique.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Académie Bloom : physiologie du terrain et herboristerie documentée',
    type: 'website',
    ssrSummaryHtml:
      'L’Académie Bloom rassemble dossiers pédagogiques sur les 4 architectures, 7 terrains et 9 axes, l’herbier interactif de 163 fiches documentées et les repères de sécurité botanique (dosages, contre-indications, précautions EMA).',
    images: [
      {
        url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
        alt: 'Académie Bloom by BotaniK',
      },
      {
        url: '/images/og/herbier-plantes-medicinales-botanique-1200x630.jpg',
        alt: 'Herbier botanique et fiches plantes Bloom',
      },
    ],
  },
  '/academie/comprendre-le-modele-bloom/': {
    path: '/academie/comprendre-le-modele-bloom/',
    canonical: '/academie/comprendre-le-modele-bloom/',
    title: 'Comprendre le Modèle Bloom | Lecture Systémique du Terrain',
    description: 'Découvrez la méthodologie Bloom by BotaniK : comment lire les 4 architectures, les 7 terrains et les 9 axes dans une démarche pédagogique.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Comprendre le modèle systémique Bloom by BotaniK',
    type: 'article',
    images: [
      {
        url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
        alt: 'Schéma du modèle pédagogique Bloom by BotaniK',
      },
    ],
  },
  '/academie/comprendre-le-corps/4-architectures/': {
    path: '/academie/comprendre-le-corps/4-architectures/',
    canonical: '/academie/comprendre-le-corps/4-architectures/',
    title: 'Les 4 Architectures du Vivant | Académie Bloom',
    description: 'Comprendre les 4 architectures fonctionnelles du corps humain et leur équilibre dynamique au sein de l’Académie Bloom by BotaniK.',
    image1200: '/images/og/terrain-biologique-equilibre-homeostasie-1200x630.jpg',
    image1080: '/images/og/terrain-biologique-equilibre-homeostasie-1080x1080.jpg',
    alt: 'Les 4 Architectures du vivant — Académie Bloom by BotaniK',
    type: 'article',
    images: [
      {
        url: '/images/og/terrain-biologique-equilibre-homeostasie-1200x630.jpg',
        alt: 'Les 4 Architectures biologiques',
      },
    ],
  },
  '/academie/comprendre-le-corps/7-terrains/': {
    path: '/academie/comprendre-le-corps/7-terrains/',
    canonical: '/academie/comprendre-le-corps/7-terrains/',
    title: 'Les 7 Terrains Biologiques | Cartographie Bloom by BotaniK',
    description: 'Explorez les 7 terrains biologiques dans l’approche éducative Bloom et découvrez nos fiches botaniques documentées.',
    image1200: '/images/og/terrain-biologique-equilibre-homeostasie-1200x630.jpg',
    image1080: '/images/og/terrain-biologique-equilibre-homeostasie-1080x1080.jpg',
    alt: 'Les 7 terrains biologiques Bloom by BotaniK',
    type: 'article',
    images: [
      {
        url: '/images/og/terrain-biologique-equilibre-homeostasie-1200x630.jpg',
        alt: 'Cartographie des 7 terrains biologiques',
      },
    ],
  },
  '/academie/comprendre-le-corps/9-axes-historiques/': {
    path: '/academie/comprendre-le-corps/9-axes-historiques/',
    canonical: '/academie/comprendre-le-corps/9-axes-historiques/',
    title: 'Les 9 Axes Systémiques (A1 à A9) | Académie Bloom',
    description: 'Analyse des 9 axes de régulation du terrain (émonctoires, énergie mitochondriale, neuro-endocrinien, glymphatique) dans l’approche Bloom.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Les 9 axes systémiques A1 à A9 Bloom by BotaniK',
    type: 'article',
    images: [
      {
        url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
        alt: 'Les 9 axes systémiques A1 à A9',
      },
    ],
  },
  '/academie/comprendre-le-corps/charge-allostatique/': {
    path: '/academie/comprendre-le-corps/charge-allostatique/',
    canonical: '/academie/comprendre-le-corps/charge-allostatique/',
    title: 'Charge Allostatique & Exposome | Académie Bloom by BotaniK',
    description: 'Comprendre la charge allostatique et l’exposome : comment les facteurs cumulatifs sollicitent l’équilibre physiologique.',
    image1200: '/images/og/terrain-biologique-equilibre-homeostasie-1200x630.jpg',
    image1080: '/images/og/terrain-biologique-equilibre-homeostasie-1080x1080.jpg',
    alt: 'Charge allostatique et exposome — Académie Bloom',
    type: 'article',
    images: [
      {
        url: '/images/og/terrain-biologique-equilibre-homeostasie-1200x630.jpg',
        alt: 'Charge allostatique et exposome',
      },
    ],
  },
  '/academie/comprendre-le-corps/metabolisme-glucidique-insuline/': {
    path: '/academie/comprendre-le-corps/metabolisme-glucidique-insuline/',
    canonical: '/academie/comprendre-le-corps/metabolisme-glucidique-insuline/',
    title: 'Métabolisme Glucidique & Insuline | Académie Bloom',
    description: 'Sensibilité à l’insuline, glycation et flexibilité métabolique : comprendre les mécanismes physiologiques et l’hygiène de vie.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Métabolisme glucidique et sensibilité à l’insuline Bloom',
    type: 'article',
    images: [
      {
        url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
        alt: 'Métabolisme glucidique et physiologie',
      },
    ],
  },
  '/academie/choc-de-paradigme/': {
    path: '/academie/choc-de-paradigme/',
    canonical: '/academie/choc-de-paradigme/',
    title: 'Module 0 : Le Choc de Paradigme | Académie Bloom',
    description: 'Explorer une lecture globale du terrain biologique et des habitudes de vie avec la pédagogie Bloom by BotaniK.',
    image1200: '/images/og/manifeste-souverainete-sanitaire-botanique-1200x630.jpg',
    image1080: '/images/og/manifeste-souverainete-sanitaire-botanique-1080x1080.jpg',
    alt: 'Module 0 Choc de Paradigme Bloom by BotaniK',
    type: 'article',
    isPaywalled: true,
    images: [
      {
        url: '/images/og/manifeste-souverainete-sanitaire-botanique-1200x630.jpg',
        alt: 'Module 0 Académie Bloom',
      },
    ],
  },
  '/academie/axes/a1-emonctoires/': {
    path: '/academie/axes/a1-emonctoires/',
    canonical: '/academie/axes/a1-emonctoires/',
    title: 'Axe A1 : Émonctoires & Élimination | Académie Bloom',
    description: 'Comprendre le rôle physiologique des voies d’élimination (foie, reins, intestin, peau, poumons) dans l’approche Bloom.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Axe A1 Émonctoires — Académie Bloom',
    type: 'article',
    isPaywalled: true,
    images: [
      {
        url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
        alt: 'Axe A1 Émonctoires Académie Bloom',
      },
    ],
  },
  '/academie/protocoles/sibo/': {
    path: '/academie/protocoles/sibo/',
    canonical: '/academie/protocoles/sibo/',
    title: 'Dossier Terrain Digestif & Motilité | Bloom by BotaniK',
    description: 'Dossier éducatif sur la pratique botanique maison et le séquençage A/B.',
    image1200: '/images/og/produit-kit-digestion-1200x630.jpg',
    image1080: '/images/og/produit-kit-digestion-1080x1080.jpg',
    alt: 'Dossier terrain digestif Bloom by BotaniK',
    type: 'article',
    noindex: true,
    isPaywalled: true,
    images: [
      {
        url: '/images/og/produit-kit-digestion-1200x630.jpg',
        alt: 'Dossier terrain digestif et séquençage A/B',
      },
    ],
  },
  '/academie/protocoles/clarte-mentale/': {
    path: '/academie/protocoles/clarte-mentale/',
    canonical: '/academie/protocoles/clarte-mentale/',
    title: 'Dossier Clarté Mentale & Myéline | Bloom by BotaniK',
    description: 'Explorer les connaissances autour du système glymphatique, de la myéline et des synergies végétales documentées.',
    image1200: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1200x630.jpg',
    image1080: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1080x1080.jpg',
    alt: 'Dossier Clarté Mentale et système nerveux Bloom',
    type: 'article',
    isPaywalled: true,
    images: [
      {
        url: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1200x630.jpg',
        alt: 'Dossier Clarté Mentale Bloom',
      },
    ],
  },
  '/academie/protocoles/decalcification-pineale/': {
    path: '/academie/protocoles/decalcification-pineale/',
    canonical: '/academie/protocoles/decalcification-pineale/',
    title: 'Dossier Rythme Circadien & Botanique | Bloom',
    description: 'Dossier documentaire sur la chronobiologie, la lumière naturelle et les préparations botaniques maîtrisées sur BloomLab®.',
    image1200: '/images/og/produit-kit-nuit-1200x630.jpg',
    image1080: '/images/og/produit-kit-nuit-1080x1080.jpg',
    alt: 'Dossier rythme circadien Bloom by BotaniK',
    type: 'article',
    noindex: true,
    isPaywalled: true,
    images: [
      {
        url: '/images/og/produit-kit-nuit-1200x630.jpg',
        alt: 'Dossier rythme circadien Bloom by BotaniK',
      },
    ],
  },
  '/academie/reset-homeostasique/': {
    path: '/academie/reset-homeostasique/',
    canonical: '/academie/reset-homeostasique/',
    title: 'Reset Homéostasique : Hygiène de Vie & Terrain en 6 Phases | Bloom',
    description: 'Découvrez la méthode éducative en 6 phases de Bloom by BotaniK : hygiène de vie, rituels non médicaux et préparations botaniques sur BloomLab®.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Méthode Reset Homéostasique en 6 phases Bloom by BotaniK',
    type: 'article',
    images: [
      {
        url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
        alt: 'Reset Homéostasique en 6 phases Bloom by BotaniK',
      },
    ],
  },
  '/reset-homeostasique/': {
    path: '/reset-homeostasique/',
    canonical: '/academie/reset-homeostasique/',
    title: 'Reset Homéostasique : Accordage Systémique en 6 Phases | Bloom',
    description: 'Comprenez la charge allostatique et explorez la méthode éducative en 6 phases avec BloomLab®.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Reset Homéostasique en 6 phases Bloom by BotaniK',
    type: 'article',
    images: [
      {
        url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
        alt: 'Reset Homéostasique Bloom by BotaniK',
      },
    ],
  },
  '/academie/herbier/': {
    path: '/academie/herbier/',
    canonical: '/academie/herbier/',
    title: 'Herbier Botanique Interactif | Monographies & Dosages',
    h1: 'Herbier botanique : comprendre les plantes, leurs solvants et précautions',
    description: 'Consultez les fiches détaillées de nos plantes : composés majeurs, parties utilisées, températures d’extraction et contre-indications documentées.',
    image1200: '/images/og/herbier-plantes-medicinales-botanique-1200x630.jpg',
    image1080: '/images/og/herbier-plantes-medicinales-botanique-1080x1080.jpg',
    alt: 'Herbier botanique interactif Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/og/herbier-plantes-medicinales-botanique-1200x630.jpg',
        alt: 'Herbier botanique interactif Bloom by BotaniK',
      },
    ],
  },
  '/academie/bibliotheque/': {
    path: '/academie/bibliotheque/',
    canonical: '/academie/bibliotheque/',
    title: 'Bibliothèque de Savoirs & Protocoles | Académie Bloom',
    description: 'Retrouvez l’ensemble des ressources pédagogiques de l’Académie : dossiers de physiologie, fiches d’extraction et guides de terrain.',
    image1200: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
    image1080: '/images/og/articles-savoirs-herboristerie-botanique-1080x1080.jpg',
    alt: 'Bibliothèque des savoirs botaniques Bloom',
    type: 'website',
    images: [
      {
        url: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
        alt: 'Bibliothèque des savoirs botaniques Bloom',
      },
    ],
  },
  '/academie/protocoles/': {
    path: '/academie/protocoles/',
    canonical: '/academie/protocoles/',
    title: 'Protocoles & Dossiers Pédagogiques | Académie Bloom',
    description: 'Parcourez nos dossiers éducatifs sur l’extraction botanique séquentielle et la connaissance des plantes.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Dossiers et protocoles pédagogiques Bloom by BotaniK',
    type: 'article',
    images: [
      {
        url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
        alt: 'Dossiers pédagogiques Académie Bloom',
      },
    ],
  },
  '/phytotherapie-reset/': {
    path: '/phytotherapie-reset/',
    canonical: '/academie/reset-homeostasique/',
    title: 'Reset Homéostasique | Méthode & Terrain Bloom',
    description: 'Approche éducative d’hygiène de vie et d’extraction botanique de précision en 6 phases.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Méthode Reset Homéostasique Bloom',
    type: 'article',
    images: [
      {
        url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
        alt: 'Méthode Reset Homéostasique',
      },
    ],
  },
  '/totum-vegetal/': {
    path: '/totum-vegetal/',
    canonical: '/totum-vegetal/',
    title: 'Le Totum Végétal : Comprendre la Synergie des Plantes',
    h1: 'Le Totum Végétal : Comprendre la Synergie des Plantes',
    description: 'Pourquoi le Totum végétal diffère des isolats : synergie phytochimique, cofacteurs naturels et respect de l’intégrité de la plante.',
    image1200: '/images/og/totum-vegetal-synergie-plantes-medicinales-1200x630.jpg',
    image1080: '/images/og/totum-vegetal-synergie-plantes-medicinales-1080x1080.jpg',
    alt: 'Le Totum végétal et la synergie moléculaire des plantes',
    type: 'article',
    images: [
      {
        url: '/images/og/totum-vegetal-synergie-plantes-medicinales-1200x630.jpg',
        alt: 'Le Totum végétal des plantes',
      },
    ],
  },
  '/plantes-adaptogenes/': {
    path: '/plantes-adaptogenes/',
    canonical: '/plantes-adaptogenes/',
    title: 'Plantes Adaptogènes | Botanique & Modes d’Extraction',
    description: 'Ashwagandha, Rhodiola, Éleuthérocoque : guide pédagogique des plantes adaptogènes, composés clés et paramètres d’extraction sur BloomLab®.',
    image1200: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1200x630.jpg',
    image1080: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1080x1080.jpg',
    alt: 'Plantes adaptogènes et extraction de précision',
    type: 'article',
    images: [
      {
        url: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1200x630.jpg',
        alt: 'Plantes adaptogènes et racines d’extraction',
      },
    ],
  },
  '/herbier/': {
    path: '/herbier/',
    canonical: '/academie/herbier/',
    title: 'Herbier Bloom | Plantes & Extraction Botanique',
    description: 'Herbier interactif Bloom : explorez les monographies botaniques, principes actifs, températures d’extraction et précautions d’usage.',
    image1200: '/images/og/herbier-plantes-medicinales-botanique-1200x630.jpg',
    image1080: '/images/og/herbier-plantes-medicinales-botanique-1080x1080.jpg',
    alt: 'Herbier botanique interactif et fiches des plantes',
    type: 'article',
    images: [
      {
        url: '/images/og/herbier-plantes-medicinales-botanique-1200x630.jpg',
        alt: 'Herbier botanique Bloom by BotaniK',
      },
    ],
  },
  '/cosmetique-botanique/': {
    path: '/cosmetique-botanique/',
    canonical: '/cosmetiques-naturels-diy/',
    title: 'Cosmétique Botanique Maison : Macérâts, Sérums & Baumes',
    h1: 'Cosmétique Botanique Maison : Macérâts, Sérums & Baumes',
    description: 'Sérums, huiles et soins capillaires à base de romarin, gingembre et fenugrec, préparés avec votre BloomLab®.',
    image1200: '/images/og/cosmetique-botanique-macerat-huileux-1200x630.jpg',
    image1080: '/images/og/cosmetique-botanique-macerat-huileux-1080x1080.jpg',
    alt: 'Cosmétique botanique maison, huiles de soin et macérats de précision',
    type: 'article',
    images: [
      {
        url: '/images/og/cosmetique-botanique-macerat-huileux-1200x630.jpg',
        alt: 'Macérats huileux et soins cosmétiques maison Bloom',
      },
    ],
  },
  '/gastronomie-botanique/': {
    path: '/gastronomie-botanique/',
    canonical: '/gastronomie-botanique/',
    title: 'Gastronomie Botanique : Huiles Parfumées & Infusions Culinaires',
    h1: 'Gastronomie Botanique : Huiles Parfumées & Infusions Culinaires',
    description: 'Gastronomie botanique de précision : créez des huiles infusées d’exception, vinaigres botaniques et bouillons aromatiques avec BloomLab®.',
    image1200: '/images/og/gastronomie-botanique-huiles-aromatiques-1200x630.jpg',
    image1080: '/images/og/gastronomie-botanique-huiles-aromatiques-1080x1080.jpg',
    alt: 'Gastronomie botanique, huiles infusées culinaires et bouillons',
    type: 'article',
    images: [
      {
        url: '/images/og/gastronomie-botanique-huiles-aromatiques-1200x630.jpg',
        alt: 'Gastronomie botanique et huiles aromatisées Bloom',
      },
      {
        url: '/img/produit/bloomlab-cuisine-1200x630.jpg',
        alt: 'BloomLab® en cuisine pour huiles et bouillons botaniques',
      },
    ],
  },
  '/articles/': {
    path: '/articles/',
    canonical: '/articles/',
    title: 'Articles Savoirs Botaniques | Extraction & Herboristerie',
    description: 'Explorez tous nos articles d’experts sur l’extraction botanique, les plantes adaptogènes et les macérations de précision.',
    image1200: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
    image1080: '/images/og/articles-savoirs-herboristerie-botanique-1080x1080.jpg',
    alt: 'Articles et savoirs botaniques en herboristerie',
    type: 'website',
    images: [
      {
        url: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
        alt: 'Articles et savoirs botaniques Bloom by BotaniK',
      },
    ],
  },
  '/boutique/': {
    path: '/boutique/',
    canonical: '/boutique/',
    title: 'Boutique Officielle : BloomLab® & Kits Plantes Bio | Bloom by BotaniK',
    h1: 'La boutique officielle Bloom by BotaniK : extracteur BloomLab®, plantes bio et argiles',
    description: 'Boutique officielle Bloom by BotaniK : commandez l’extracteur BloomLab®, nos sélections de plantes bio, notre Duo Argiles 6 µm et nos accessoires.',
    image1200: '/images/og/boutique-bloomlab-kits-plantes-1200x630.jpg',
    image1080: '/images/og/boutique-bloomlab-kits-plantes-1080x1080.jpg',
    alt: 'Boutique officielle Bloom by BotaniK, BloomLab et kits de plantes',
    type: 'website',
    ssrSummaryHtml:
      'Découvrez toute la gamme officielle Bloom by BotaniK : l’extracteur BloomLab®, le Pack Signature, le Trio Apothicaire, les 5 mélanges d’infusions et préparations botaniques alimentaires bio ainsi que le Duo Argiles Zéolithe-Bentonite micronisé à 6 microns. Accès complet à la Bibliothèque numérique et aux 100 recettes inclus avec votre BloomLab®.',
    images: [
      {
        url: '/images/product_bloomlab.jpg',
        alt: 'Extracteur botanique BloomLab®',
        caption: 'BloomLab® — Extracteur botanique Inox 304',
      },
      {
        url: '/images/product_trio_pouches.jpg',
        alt: 'Trio Apothicaire — 3 kits de plantes bio Bloom',
      },
      {
        url: '/images/product_seve_fondamentale.jpg',
        alt: 'Kit Sève Fondamentale — Ortie, Romarin et Cynorrhodon bio',
      },
      {
        url: '/images/product_duo_argiles.jpg',
        alt: 'Duo Argiles Zéolithe et Bentonite 6 µm Bloom by BotaniK',
      },
    ],
  },
  '/boutique/kits/': {
    path: '/boutique/kits/',
    canonical: '/boutique/kits/',
    title: 'Kits Plantes Bio & Préparations Maison | Bloom by BotaniK',
    h1: 'Composez vos préparations botaniques maison avec nos kits de plantes bio',
    description: 'Kits de plantes bio pré-dosés et fiches pratiques pour préparer vos infusions, bouillons et macérats à la BloomLab®.',
    image1200: '/images/og/boutique-bloomlab-kits-plantes-1200x630.jpg',
    image1080: '/images/og/boutique-bloomlab-kits-plantes-1080x1080.jpg',
    alt: 'Kits de plantes bio et synergies botaniques Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/product_trio_pouches.jpg',
        alt: 'Coffret Trio de kits plantes bio Bloom by BotaniK',
      },
      {
        url: '/images/product_bouclier_hiver.jpg',
        alt: 'Infusion Épicée d’Hiver Bloom by BotaniK',
      },
    ],
  },
  '/manifeste/': {
    path: '/manifeste/',
    canonical: '/manifeste/',
    title: 'Manifeste Bloom | Autonomie Botanique & Exigence',
    description: 'Manifeste Bloom by BotaniK : ingénierie botanique domestique, traçabilité des plantes et alliance entre rigueur moderne et savoirs végétaux.',
    image1200: '/images/og/manifeste-souverainete-sanitaire-botanique-1200x630.jpg',
    image1080: '/images/og/manifeste-souverainete-sanitaire-botanique-1080x1080.jpg',
    alt: 'Manifeste Bloom by BotaniK pour l’autonomie botanique',
    type: 'article',
    images: [
      {
        url: '/images/og/manifeste-souverainete-sanitaire-botanique-1200x630.jpg',
        alt: 'Manifeste Bloom by BotaniK',
      },
    ],
  },
  '/questions-frequentes/': {
    path: '/questions-frequentes/',
    canonical: '/questions-frequentes/',
    title: 'FAQ Extracteur Botanique | Questions Fréquentes',
    h1: 'Questions fréquentes sur la BloomLab® et les préparations botaniques',
    description: 'Foire aux questions BloomLab® : garanties, entretien de l’inox 304, réglages manuels, solvants autorisés, sécurité alcool et expédition sous 24 à 48 heures.',
    image1200: '/images/og/questions-frequentes-bloomlab-botanique-1200x630.jpg',
    image1080: '/images/og/questions-frequentes-bloomlab-botanique-1080x1080.jpg',
    alt: 'Foire aux questions sur l’infuseur BloomLab et l’extraction végétale',
    type: 'website',
    images: [
      {
        url: '/images/og/questions-frequentes-bloomlab-botanique-1200x630.jpg',
        alt: 'FAQ extracteur botanique BloomLab®',
      },
    ],
  },
  '/faq/': {
    path: '/faq/',
    canonical: '/questions-frequentes/',
    title: 'Centre d’Aide & Réponses Pratiques | Bloom by BotaniK',
    description: 'Réponses rapides sur l’utilisation quotidienne de la BloomLab®, le nettoyage, le choix des plantes sèches et le suivi de commande.',
    image1200: '/images/og/questions-frequentes-bloomlab-botanique-1200x630.jpg',
    image1080: '/images/og/questions-frequentes-bloomlab-botanique-1080x1080.jpg',
    alt: 'Centre d’aide et réponses pratiques Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/og/questions-frequentes-bloomlab-botanique-1200x630.jpg',
        alt: 'Centre d’aide Bloom by BotaniK',
      },
    ],
  },
  '/lexique/': {
    path: '/lexique/',
    canonical: '/lexique/',
    title: 'Lexique Botanique | Termes d’Extraction & Herboristerie',
    description: 'Lexique pédagogique de l’extraction botanique : définitions du Totum, des solvants naturels, du séquençage A/B et des repères thermiques.',
    image1200: '/images/og/lexique-phytotherapie-extraction-botanique-1200x630.jpg',
    image1080: '/images/og/lexique-phytotherapie-extraction-botanique-1080x1080.jpg',
    alt: 'Lexique botanique et termes d’herboristerie',
    type: 'article',
    images: [
      {
        url: '/images/og/lexique-phytotherapie-extraction-botanique-1200x630.jpg',
        alt: 'Lexique d’extraction botanique Bloom',
      },
    ],
  },
  '/contact/': {
    path: '/contact/',
    canonical: '/contact/',
    title: 'Contact & Assistance Botanique | Bloom by BotaniK',
    description: 'Une question sur BloomLab® ou nos kits botaniques ? Contactez notre équipe basée en France, réponse sous 24 à 48 heures.',
    image1200: '/images/og/contact-bloom-by-botanik-1200x630.jpg',
    image1080: '/images/og/contact-bloom-by-botanik-1080x1080.jpg',
    alt: 'Contactez l’équipe Bloom by BotaniK pour vos questions botaniques',
    type: 'website',
    images: [
      {
        url: '/images/og/contact-bloom-by-botanik-1200x630.jpg',
        alt: 'Contacter Bloom by BotaniK',
      },
    ],
  },
  '/huile-infusee/': {
    path: '/huile-infusee/',
    canonical: '/huile-infusee/',
    title: "L'huile infusée : choisir son solvant gras | Bloom by BotaniK",
    description: "Comment choisir l'huile selon la plante, l'objectif et la conservation. Repères de stabilité, précautions et règles de sécurité pour vos macérâts huileux.",
    image1200: '/images/og/huiles-infusees-maceration-plantes-1200x630.jpg',
    image1080: '/images/og/huiles-infusees-maceration-plantes-1080x1080.jpg',
    alt: 'Huiles infusées et macération d’herboristerie maison de précision',
    type: 'article',
    images: [
      {
        url: '/images/og/huiles-infusees-maceration-plantes-1200x630.jpg',
        alt: 'Huiles infusées maison préparées à basse température',
      },
    ],
  },
  '/teinture-mere/': {
    path: '/teinture-mere/',
    canonical: '/teinture-mere/',
    title: 'Teinture-Mère Maison | Guide Extraits Hydroalcooliques',
    description: 'Maîtrisez les teintures mères maison et degrés alcooliques (45° à 96°) avec le programme Tincture réglable de la BloomLab® (alcool fort sans eau) ou en bocal hermétique hors appareil, en toute sécurité.',
    image1200: '/images/og/teinture-mere-extraits-hydroalcooliques-1200x630.jpg',
    image1080: '/images/og/teinture-mere-extraits-hydroalcooliques-1080x1080.jpg',
    alt: 'Guide de la teinture-mère et extraits hydroalcooliques de plantes',
    type: 'article',
    images: [
      {
        url: '/images/og/teinture-mere-extraits-hydroalcooliques-1200x630.jpg',
        alt: 'Teintures-mères et extraits hydroalcooliques',
      },
    ],
  },
  '/terrain/': {
    path: '/terrain/',
    canonical: '/academie/comprendre-le-corps/7-terrains/',
    title: 'Les 7 Terrains Biologiques | Cartographie Bloom by BotaniK',
    description: 'Explorez les 7 terrains biologiques dans l’approche pédagogique Bloom by BotaniK.',
    image1200: '/images/og/terrain-biologique-equilibre-homeostasie-1200x630.jpg',
    image1080: '/images/og/terrain-biologique-equilibre-homeostasie-1080x1080.jpg',
    alt: 'Les terrains biologiques dans l’approche Bloom',
    type: 'article',
    images: [
      {
        url: '/images/og/terrain-biologique-equilibre-homeostasie-1200x630.jpg',
        alt: 'Cartographie des terrains biologiques Bloom',
      },
    ],
  },
  '/hormese/': {
    path: '/hormese/',
    canonical: '/hormese/',
    title: 'Hormèse Végétale | Principes Amers & Pédagogie Bloom',
    description: 'Comprendre la notion d’hormèse végétale : le rôle biologique des composés de défense des plantes (principes amers, polyphénols).',
    image1200: '/images/og/hormese-vegetale-resilience-cellulaire-1200x630.jpg',
    image1080: '/images/og/hormese-vegetale-resilience-cellulaire-1080x1080.jpg',
    alt: 'Hormèse végétale et principes amers des plantes',
    type: 'article',
    images: [
      {
        url: '/images/og/hormese-vegetale-resilience-cellulaire-1200x630.jpg',
        alt: 'Hormèse végétale et polyphénols',
      },
    ],
  },
  '/produit/bloomlab/': {
    path: '/produit/bloomlab/',
    canonical: '/bloomlab/',
    title: 'BloomLab® — Extracteur Botanique Inox 304 & Recettes Maison',
    description: 'Commandez l’extracteur botanique BloomLab® de Bloom by BotaniK. Inox chirurgical 304, agitation douce et thermorégulation réglable.',
    image1200: '/images/og/produit-bloomlab-1200x630.jpg',
    image1080: '/images/og/produit-bloomlab-1080x1080.jpg',
    alt: 'Extracteur et infuseur botanique de précision BloomLab® Bloom by BotaniK',
    type: 'website',
    price: '229.00',
    sku: 'BLOOMLAB-V2',
    images: [
      {
        url: '/images/1.png',
        alt: 'BloomLab® Extracteur Botanique',
      },
    ],
  },
  '/boutique/bloomlab/': {
    path: '/boutique/bloomlab/',
    canonical: '/bloomlab/',
    title: 'BloomLab® — Extracteur Botanique Inox 304 & Recettes Maison',
    description: 'Achetez l’extracteur botanique BloomLab® sur la boutique Bloom by BotaniK : cuve inox 304, garantie légale de conformité 2 ans et expédition France 24-48h.',
    image1200: '/images/og/produit-bloomlab-1200x630.jpg',
    image1080: '/images/og/produit-bloomlab-1080x1080.jpg',
    alt: 'Acheter l’extracteur BloomLab® dans la boutique officielle Bloom by BotaniK',
    type: 'website',
    price: '229.00',
    sku: 'BLOOMLAB-V2',
    images: [
      {
        url: '/images/1.png',
        alt: 'BloomLab® dans la boutique Bloom by BotaniK',
      },
    ],
  },
  '/boutique/bundle-apothicaire/': {
    path: '/boutique/bundle-apothicaire/',
    canonical: '/boutique/bundle-apothicaire/',
    title: 'Trio Apothicaire | 3 Kits Plantes Bio | Bloom by BotaniK',
    h1: 'Trio Apothicaire : 3 sélections de plantes bio calibrées pour BloomLab®',
    description: 'Trio Apothicaire par Bloom by BotaniK : trois formules botaniques alimentaires calibrées pour BloomLab® (Sève Fondamentale, Infusion Douceur du Soir et Infusion Fraîcheur & Légèreté).',
    image1200: '/images/og/produit-bundle-apothicaire-1200x630.jpg',
    image1080: '/images/og/produit-bundle-apothicaire-1080x1080.jpg',
    alt: 'Trio de formules botaniques Apothicaire Bloom by BotaniK',
    type: 'website',
    price: '79.00',
    sku: 'BUNDLE-APOTHICAIRE',
    images: [
      {
        url: '/images/product_trio_pouches.jpg',
        alt: 'Trio Apothicaire — 3 sachets de plantes bio Bloom by BotaniK',
      },
      {
        url: '/img/produit/bundle-apothicaire-1200x1200.jpg',
        alt: 'Coffret Trio Apothicaire Bloom',
      },
    ],
  },
  '/boutique/pack-signature/': {
    path: '/boutique/pack-signature/',
    canonical: '/boutique/pack-signature/',
    title: 'Pack Signature BloomLab® + Trio Plantes | Bloom by BotaniK',
    h1: 'Pack Signature : extracteur BloomLab® et sélections de plantes bio',
    description: 'Pack Signature Bloom by BotaniK : l’extracteur BloomLab®, nos sélections de plantes bio et nos protocoles d’extraction guidés.',
    image1200: '/images/og/produit-pack-signature-1200x630.jpg',
    image1080: '/images/og/produit-pack-signature-1080x1080.jpg',
    alt: 'Pack Signature BloomLab Bloom by BotaniK et ses formules botaniques',
    type: 'website',
    price: '289.00',
    sku: 'PACK-SIGNATURE',
    images: [
      {
        url: '/img/produit/pack-signature-1200x1200.jpg',
        alt: 'Pack Signature BloomLab® et plantes bio',
      },
      {
        url: '/images/BloomLab_pack_signature.png',
        alt: 'Coffret Pack Signature BloomLab®',
      },
    ],
  },
  '/boutique/kit-starter/': {
    path: '/boutique/kit-starter/',
    canonical: '/boutique/kit-starter/',
    title: 'Kit Sève Fondamentale | Plantes Bio | Bloom by BotaniK',
    h1: 'Kit Sève Fondamentale — Ortie, Romarin & Cynorrhodon Bio',
    description: 'Kit Sève Fondamentale Bloom by BotaniK : ortie, romarin et cynorrhodon bio à infuser (usage alimentaire) sur BloomLab®.',
    image1200: '/images/og/produit-kit-starter-1200x630.jpg',
    image1080: '/images/og/produit-kit-starter-1080x1080.jpg',
    alt: 'Kit de plantes bio Sève Fondamentale Bloom by BotaniK',
    type: 'website',
    price: '29.00',
    sku: 'KIT-SEVE',
    images: [
      {
        url: '/images/product_seve_fondamentale.jpg',
        alt: 'Kit Sève Fondamentale Bloom by BotaniK',
      },
      {
        url: '/img/produit/seve-fondamentale-1200x1200.jpg',
        alt: 'Sachet plantes bio Sève Fondamentale',
      },
    ],
  },
  '/boutique/kit-nuit/': {
    path: '/boutique/kit-nuit/',
    canonical: '/boutique/kit-nuit/',
    title: 'Infusion Douceur du Soir — Valériane & Passiflore Bio | Bloom by BotaniK',
    h1: 'Infusion Douceur du Soir — Valériane & Passiflore Bio',
    description: 'Infusion Douceur du Soir par Bloom by BotaniK : synergie alimentaire de valériane et passiflore bio calibrée pour l’extraction séquentielle sur BloomLab®.',
    image1200: '/images/og/produit-kit-nuit-1200x630.jpg',
    image1080: '/images/og/produit-kit-nuit-1080x1080.jpg',
    alt: 'Infusion Douceur du Soir — Valériane & Passiflore Bio Bloom by BotaniK',
    type: 'website',
    price: '9.90',
    sku: 'KIT-NUIT',
    images: [
      {
        url: '/images/product_nuit_profonde.jpg',
        alt: 'Infusion Douceur du Soir Bloom by BotaniK',
      },
      {
        url: '/img/produit/nuit-profonde-1200x1200.jpg',
        alt: 'Sachet plantes bio Infusion Douceur du Soir',
      },
    ],
  },
  '/boutique/kit-digestion/': {
    path: '/boutique/kit-digestion/',
    canonical: '/boutique/kit-digestion/',
    title: 'Infusion Fraîcheur & Légèreté — Aromates & Plantes Bio | Bloom by BotaniK',
    h1: 'Infusion Fraîcheur & Légèreté — Aromates & Plantes Bio',
    description: 'Infusion Fraîcheur & Légèreté Bloom by BotaniK : brou de noix, gingembre, romarin et ginkgo bio calibrés pour une extraction botanique alimentaire séquentielle.',
    image1200: '/images/og/produit-kit-digestion-1200x630.jpg',
    image1080: '/images/og/produit-kit-digestion-1080x1080.jpg',
    alt: 'Infusion Fraîcheur & Légèreté — Aromates & Plantes Bio Bloom by BotaniK',
    type: 'website',
    price: '9.90',
    sku: 'KIT-DIGESTION',
    images: [
      {
        url: '/images/product_digestion.jpeg',
        alt: 'Infusion Fraîcheur & Légèreté Bloom by BotaniK',
      },
      {
        url: '/img/produit/digestion-1200x1200.jpg',
        alt: 'Sachet aromates et plantes bio Bloom',
      },
    ],
  },
  '/boutique/kit-articulaire/': {
    path: '/boutique/kit-articulaire/',
    canonical: '/boutique/kit-articulaire/',
    title: 'Infusion Souplesse & Détente — Reine-des-Prés, Gingembre & Boswellia | Bloom by BotaniK',
    h1: 'Infusion Souplesse & Détente — Reine-des-Prés, Gingembre & Boswellia',
    description: 'Infusion Souplesse & Détente par Bloom by BotaniK : reine-des-prés, gingembre et résine de boswellia sélectionnés pour l’extraction séquentielle alimentaire.',
    image1200: '/images/og/produit-kit-articulaire-1200x630.jpg',
    image1080: '/images/og/produit-kit-articulaire-1080x1080.jpg',
    alt: 'Infusion Souplesse & Détente — Reine-des-Prés, Gingembre & Boswellia Bloom by BotaniK',
    type: 'website',
    price: '9.90',
    sku: 'KIT-ARTICULAIRE',
    images: [
      {
        url: '/images/product_feu_articulaire.jpg',
        alt: 'Infusion Souplesse & Détente Bloom by BotaniK',
      },
      {
        url: '/img/produit/feu-articulaire-1200x1200.jpg',
        alt: 'Sachet résine et plantes bio Bloom',
      },
    ],
  },
  '/boutique/kit-hiver/': {
    path: '/boutique/kit-hiver/',
    canonical: '/boutique/kit-hiver/',
    title: 'Infusion Épicée d’Hiver — Gingembre, Girofle, Sureau & Thym | Bloom by BotaniK',
    h1: 'Infusion Épicée d’Hiver — Gingembre, Girofle, Sureau & Thym',
    description: 'Infusion Épicée d’Hiver Bloom by BotaniK : gingembre, girofle, sureau noir, thym et romarin bio pour des préparations aromatiques alimentaires de saison.',
    image1200: '/images/og/produit-kit-hiver-1200x630.jpg',
    image1080: '/images/og/produit-kit-hiver-1080x1080.jpg',
    alt: 'Infusion Épicée d’Hiver — Gingembre, Girofle, Sureau & Thym Bloom by BotaniK',
    type: 'website',
    price: '9.90',
    sku: 'KIT-HIVER',
    images: [
      {
        url: '/images/product_bouclier_hiver.jpg',
        alt: 'Infusion Épicée d’Hiver Bloom by BotaniK',
      },
      {
        url: '/img/produit/bouclier-hiver-1200x1200.jpg',
        alt: 'Sachet épices et plantes d’hiver Bloom',
      },
    ],
  },
  '/boutique/duo-argiles/': {
    path: '/boutique/duo-argiles/',
    canonical: '/boutique/duo-argiles/',
    title: 'Duo Argiles & Terres Rares | Zéolithe & Bentonite 6 µm | Bloom by BotaniK',
    h1: 'Duo Argiles Zéolithe-Bentonite Micronisée 6 µm — Bloom by BotaniK',
    description: 'Duo Argiles Zéolithe-Bentonite Bloom by BotaniK : argiles surfines ventilées (6 microns) pour vos préparations minérales et botaniques maison.',
    image1200: '/images/og/produit-duo-argiles-1200x630.jpg',
    image1080: '/images/og/produit-duo-argiles-1080x1080.jpg',
    alt: 'Duo Argiles Zéolithe & Bentonite 6 µm Bloom by BotaniK',
    type: 'website',
    price: '24.00',
    sku: 'DUO-ARGILES',
    ssrSummaryHtml:
      'Association minérale de zéolithe clinoptilolite et de bentonite micronisées à 6 microns pour préparations minérales et soins externes d’herboristerie. Usage conforme aux fiches produits.',
    images: [
      {
        url: '/images/product_duo_argiles.jpg',
        alt: 'Duo Argiles Zéolithe & Bentonite 6 µm Bloom by BotaniK',
        caption: 'Duo Argiles Bloom — Zéolithe et Bentonite ventilées 6 µm',
      },
      {
        url: '/img/produit/duo-argiles-1200x1200.jpg',
        alt: 'Poudre minérale Zéolithe et Bentonite Bloom',
      },
    ],
  },
  '/articles/infuseur-botanique-vs-theiere-classique-pourquoi-votre-tisane-ne-marche-pas/': {
    path: '/articles/infuseur-botanique-vs-theiere-classique-pourquoi-votre-tisane-ne-marche-pas/',
    canonical: '/articles/infuseur-botanique-vs-theiere-classique-pourquoi-votre-tisane-ne-marche-pas/',
    title: 'Infuseur vs Théière | Comparatif Extraction Botanique',
    description: 'Pourquoi l’infuseur botanique diffère de la théière classique : maîtrise thermique en milieu clos et préservation des composés aromatiques.',
    image1200: '/images/og/article-infuseur-vs-theiere-tisane-1200x630.jpg',
    image1080: '/images/og/article-infuseur-vs-theiere-tisane-1080x1080.jpg',
    alt: 'Infuseur botanique vs théière classique pour vos tisanes',
    type: 'article',
    images: [
      {
        url: '/images/og/article-infuseur-vs-theiere-tisane-1200x630.jpg',
        alt: 'Comparatif infuseur botanique vs théière classique',
      },
    ],
  },
  '/articles/extraction-a-froid-vs-extraction-a-chaud-guide-totum-vegetal/': {
    path: '/articles/extraction-a-froid-vs-extraction-a-chaud-guide-totum-vegetal/',
    canonical: '/articles/extraction-a-froid-vs-extraction-a-chaud-guide-totum-vegetal/',
    title: 'Extraction Froid vs Chaud | Guide Totum Végétal',
    description: 'Macération à froid, décoction ou température régulée ? Découvrez les caractéristiques de chaque méthode pour préserver le Totum végétal.',
    image1200: '/images/og/article-extraction-froid-chaud-totum-1200x630.jpg',
    image1080: '/images/og/article-extraction-froid-chaud-totum-1080x1080.jpg',
    alt: 'Extraction à froid vs extraction à chaud du Totum végétal',
    type: 'article',
    images: [
      {
        url: '/images/og/article-extraction-froid-chaud-totum-1200x630.jpg',
        alt: 'Extraction à froid vs extraction à chaud',
      },
    ],
  },
  '/articles/remedes-de-grand-mere-revisites-par-la-science-5-plantes-a-redecouvrir/': {
    path: '/articles/remedes-de-grand-mere-revisites-par-la-science-5-plantes-a-redecouvrir/',
    canonical: '/articles/remedes-de-grand-mere-revisites-par-la-science-5-plantes-a-redecouvrir/',
    title: 'Herboristerie Traditionnelle & Science | 5 Plantes à Redécouvrir',
    description: 'Reine des prés, thym, camomille, romarin, mauve : éclairage phytochimique sur 5 plantes d’herboristerie traditionnelle et leur extraction.',
    image1200: '/images/og/article-remedes-grand-mere-science-1200x630.jpg',
    image1080: '/images/og/article-remedes-grand-mere-science-1080x1080.jpg',
    alt: 'Herboristerie traditionnelle et phytochimie moderne',
    type: 'article',
    images: [
      {
        url: '/images/og/article-remedes-grand-mere-science-1200x630.jpg',
        alt: '5 plantes d’herboristerie traditionnelle à redécouvrir',
      },
    ],
  },
  '/articles/comment-fabriquer-huiles-infusees-teintures-maison/': {
    path: '/articles/comment-fabriquer-huiles-infusees-teintures-maison/',
    canonical: '/articles/comment-fabriquer-huiles-infusees-teintures-maison/',
    title: 'Huiles Infusées & Teintures | Guide Fabrication Maison',
    description: 'Huiles infusées et macérats glycérinés à basse température sur BloomLab®, et repères documentaires sur les teintures mères.',
    image1200: '/images/og/article-fabriquer-huiles-infusees-teintures-1200x630.jpg',
    image1080: '/images/og/article-fabriquer-huiles-infusees-teintures-1080x1080.jpg',
    alt: 'Fabrication domestique d’huiles infusées et de teintures',
    type: 'article',
    images: [
      {
        url: '/images/og/article-fabriquer-huiles-infusees-teintures-1200x630.jpg',
        alt: 'Fabrication maison d’huiles infusées et de teintures',
      },
    ],
  },
  '/articles/plantes-adaptogenes-guide-complet-reequilibrer-systeme-nerveux/': {
    path: '/articles/plantes-adaptogenes-guide-complet-reequilibrer-systeme-nerveux/',
    canonical: '/articles/plantes-adaptogenes-guide-complet-reequilibrer-systeme-nerveux/',
    title: 'Plantes Adaptogènes | Guide Botanique & Extraction',
    description: 'Guide complet des plantes adaptogènes : Ashwagandha, Rhodiola, Éleuthérocoque, Basilic sacré et paramètres d’extraction maîtrisés.',
    image1200: '/images/og/article-plantes-adaptogenes-systeme-nerveux-1200x630.jpg',
    image1080: '/images/og/article-plantes-adaptogenes-systeme-nerveux-1080x1080.jpg',
    alt: 'Plantes adaptogènes et extraction végétale',
    type: 'article',
    images: [
      {
        url: '/images/og/article-plantes-adaptogenes-systeme-nerveux-1200x630.jpg',
        alt: 'Plantes adaptogènes en herboristerie',
      },
    ],
  },
  '/blog/science-extraction-botanique-biodisponibilite/': {
    path: '/blog/science-extraction-botanique-biodisponibilite/',
    canonical: '/blog/science-extraction-botanique-biodisponibilite/',
    title: 'Science Extraction Botanique | Journal Bloom',
    description: 'Comprendre les principes physiques de l’extraction végétale : polarité des solvants, agitation douce et thermorégulation contrôlée.',
    image1200: '/images/og/article-extraction-froid-chaud-totum-1200x630.jpg',
    image1080: '/images/og/article-extraction-froid-chaud-totum-1080x1080.jpg',
    alt: 'Science de l’extraction botanique',
    type: 'article',
    images: [
      {
        url: '/images/og/article-extraction-froid-chaud-totum-1200x630.jpg',
        alt: 'Principes de l’extraction botanique',
      },
    ],
  },
  '/blog/phytotherapie-axe-intestin-cerveau-microbiote/': {
    path: '/blog/phytotherapie-axe-intestin-cerveau-microbiote/',
    canonical: '/blog/phytotherapie-axe-intestin-cerveau-microbiote/',
    title: 'Axe Intestin-Cerveau & Plantes | Journal Bloom',
    description: 'Découverte des recherches sur les principes amers, les polyphénols végétaux et l’écologie microbienne intestinale.',
    image1200: '/images/og/produit-kit-digestion-1200x630.jpg',
    image1080: '/images/og/produit-kit-digestion-1080x1080.jpg',
    alt: 'Botanique et microbiote — Journal Bloom',
    type: 'article',
    images: [
      {
        url: '/images/og/produit-kit-digestion-1200x630.jpg',
        alt: 'Axe intestin-cerveau et botanique',
      },
    ],
  },
  '/blog/protocoles-sommeil-reparateur-extraction-douce/': {
    path: '/blog/protocoles-sommeil-reparateur-extraction-douce/',
    canonical: '/blog/protocoles-sommeil-reparateur-extraction-douce/',
    title: 'Rituels du Soir & Extraction Douce | Journal Bloom',
    description: 'Comment concevoir des infusions et extraits végétaux doux pour vos rituels botaniques du soir à température régulée.',
    image1200: '/images/og/produit-kit-nuit-1200x630.jpg',
    image1080: '/images/og/produit-kit-nuit-1080x1080.jpg',
    alt: 'Rituels du soir par extraction botanique douce',
    type: 'article',
    images: [
      {
        url: '/images/og/produit-kit-nuit-1200x630.jpg',
        alt: 'Préparations botaniques du soir',
      },
    ],
  },
  '/blog/guide-solvants-naturels-huile-eau-alcool-vinaigre/': {
    path: '/blog/guide-solvants-naturels-huile-eau-alcool-vinaigre/',
    canonical: '/blog/guide-solvants-naturels-huile-eau-alcool-vinaigre/',
    title: 'Guide Solvants Naturels | Journal Bloom',
    description: 'Eau, alcool alimentaire, huiles végétales et vinaigre de cidre : quel solvant choisir en herboristerie selon vos préparations et la BloomLab®.',
    image1200: '/images/og/huiles-infusees-maceration-plantes-1200x630.jpg',
    image1080: '/images/og/huiles-infusees-maceration-plantes-1080x1080.jpg',
    alt: 'Guide des solvants naturels en herboristerie',
    type: 'article',
    images: [
      {
        url: '/images/og/huiles-infusees-maceration-plantes-1200x630.jpg',
        alt: 'Solvants naturels : eau, huile, alcool, vinaigre',
      },
    ],
  },
  '/phytotherapie-reset/protocole-psoriasis/': {
    path: '/phytotherapie-reset/protocole-psoriasis/',
    canonical: '/academie/protocoles/psoriasis/',
    title: 'Dossier Terrain Cutané | Bloom by BotaniK',
    description: 'Dossier documentaire sur le terrain cutané et l’accompagnement botanique pédagogique sur 4 phases.',
    image1200: '/images/og/protocole-psoriasis-reset-homeostatique-1200x630.jpg',
    image1080: '/images/og/protocole-psoriasis-reset-homeostatique-1080x1080.jpg',
    alt: 'Dossier terrain cutané Bloom by BotaniK',
    type: 'article',
    noindex: true,
    isPaywalled: true,
    datePublished: '2026-09-22T08:00:00+02:00',
    dateModified: '2026-09-22T08:00:00+02:00',
    images: [
      {
        url: '/images/og/protocole-psoriasis-reset-homeostatique-1200x630.jpg',
        alt: 'Dossier terrain cutané Bloom by BotaniK',
      },
    ],
  },
  '/abonnement/': {
    path: '/abonnement/',
    canonical: '/bloomlab/',
    title: 'BloomLab® — Bibliothèque Numérique & 100 Recettes Incluses',
    description: 'Accès complet à la Bibliothèque numérique et aux 100 recettes inclus avec votre BloomLab®.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'BloomLab® et Bibliothèque numérique incluse',
    type: 'website',
    noindex: true,
    images: [
      {
        url: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
        alt: 'BloomLab® Bloom by BotaniK',
      },
    ],
  },
  '/activation/': {
    path: '/activation/',
    canonical: '/activation/',
    title: 'Garantie & Manuel Français BloomLab® | Enregistrement gratuit',
    description: 'Espace Enregistrement Garantie & Manuel Français BloomLab® : téléchargez gratuitement votre livret PDF en français et accédez aux fiches d’usage détaillées.',
    image1200: '/images/og/produit-bloomlab-1200x630.jpg',
    image1080: '/images/og/produit-bloomlab-1080x1080.jpg',
    alt: 'Espace Enregistrement Garantie et Manuel Français BloomLab',
    type: 'website',
    noindex: true,
    images: [
      {
        url: '/images/og/produit-bloomlab-1200x630.jpg',
        alt: 'Enregistrement Garantie et Manuel Français BloomLab®',
      },
    ],
  },
  '/la-marque/': {
    path: '/la-marque/',
    canonical: '/la-marque/',
    title: 'La Marque Bloom by BotaniK | Terroirs & Exigence',
    description: 'Découvrez l’histoire de Bloom by BotaniK : sélection rigoureuse des plantes brutes, conception française des protocoles et transparence scientifique.',
    image1200: '/images/og/manifeste-souverainete-sanitaire-botanique-1200x630.jpg',
    image1080: '/images/og/manifeste-souverainete-sanitaire-botanique-1080x1080.jpg',
    alt: 'La marque Bloom by BotaniK et sa mission botanique',
    type: 'website',
    images: [
      {
        url: '/images/og/manifeste-souverainete-sanitaire-botanique-1200x630.jpg',
        alt: 'Bloom by BotaniK — La Marque',
      },
    ],
  },
  '/cosmetiques-naturels-diy/': {
    path: '/cosmetiques-naturels-diy/',
    canonical: '/cosmetiques-naturels-diy/',
    title: 'Cosmétique Botanique Maison : Macérâts, Sérums & Baumes',
    h1: 'Cosmétique Botanique Maison : Macérâts, Sérums & Baumes',
    description: 'Sérums, huiles et soins capillaires à base de romarin, gingembre et fenugrec, préparés avec votre BloomLab®.',
    image1200: '/images/og/cosmetique-botanique-macerat-huileux-1200x630.jpg',
    image1080: '/images/og/cosmetique-botanique-macerat-huileux-1080x1080.jpg',
    alt: 'Cosmétiques naturels faits maison et macérats botaniques',
    type: 'article',
    images: [
      {
        url: '/images/og/cosmetique-botanique-macerat-huileux-1200x630.jpg',
        alt: 'Cosmétiques naturels faits maison avec BloomLab®',
      },
    ],
  },
  '/remedes-naturels/': {
    path: '/remedes-naturels/',
    canonical: '/remedes-naturels/',
    title: 'Préparations & Infusions Botaniques Maison : Guide Pratique — Bloom by BotaniK',
    h1: 'Préparations & Infusions Botaniques Maison : Guide Pratique — Bloom by BotaniK',
    description: 'Guide pratique pour concevoir vos tisanes concentrées, macérats huileux et infusions botaniques maison en toute sécurité.',
    image1200: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
    image1080: '/images/og/articles-savoirs-herboristerie-botanique-1080x1080.jpg',
    alt: 'Guide pratique des préparations et infusions botaniques maison Bloom by BotaniK',
    type: 'article',
    images: [
      {
        url: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
        alt: 'Préparations et infusions botaniques maison Bloom',
      },
    ],
  },
  '/comment-ca-marche/': {
    path: '/comment-ca-marche/',
    canonical: '/comment-ca-marche/',
    title: 'Comment Ça Marche | Le Séquençage Actif BloomLab®',
    description: 'Comprenez en 3 étapes le fonctionnement de la méthode Bloom : pesée des plantes, cycle thermique régulé et filtration prête à l’emploi.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Fonctionnement étape par étape de l’extracteur BloomLab',
    type: 'website',
    images: [
      {
        url: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
        alt: 'Comment fonctionne BloomLab®',
      },
    ],
  },
  '/bibliotheque/': {
    path: '/bibliotheque/',
    canonical: '/academie/bibliotheque/',
    title: 'Bibliothèque Botanique : Protocoles, Guides & Formulations | Bloom',
    description: 'Accédez à l’ensemble de nos guides d’extraction, fiches recettes botaniques et ateliers d’herboristerie moderne.',
    image1200: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
    image1080: '/images/og/articles-savoirs-herboristerie-botanique-1080x1080.jpg',
    alt: 'Bibliothèque de savoirs et protocoles botaniques Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
        alt: 'Bibliothèque botanique Bloom',
      },
    ],
  },
  '/recettes/': {
    path: '/recettes/',
    canonical: '/recettes/',
    title: 'Recettes & Formulations Botaniques : Tisanes, Huiles & Extraits | Bloom',
    description: 'Recettes précises d’extraction végétale : ratios, températures et solvants pour concevoir vos préparations et soins botaniques à la maison.',
    image1200: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
    image1080: '/images/og/articles-savoirs-herboristerie-botanique-1080x1080.jpg',
    alt: 'Recettes et préparations d’herboristerie moderne',
    type: 'website',
    images: [
      {
        url: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
        alt: 'Recettes et formulations botaniques Bloom',
      },
    ],
  },
  '/blog/': {
    path: '/blog/',
    canonical: '/blog/',
    title: 'Journal Botanique | Extraction & Herboristerie Moderne',
    description: 'Le Journal Botanique Bloom : analyses phytochimiques, dossiers d’herboristerie moderne, recettes d’extraction et guides pratiques.',
    image1200: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
    image1080: '/images/og/articles-savoirs-herboristerie-botanique-1080x1080.jpg',
    alt: 'Le Blog Botanique Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg',
        alt: 'Le Journal Botanique Bloom by BotaniK',
      },
    ],
  },
  '/mentions-legales/': {
    path: '/mentions-legales/',
    canonical: '/mentions-legales/',
    title: 'Mentions Légales | Bloom by BotaniK',
    description: 'Mentions légales du site bloombybotanik.com : éditeur, hébergement, propriété intellectuelle et informations réglementaires.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Mentions légales Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
        alt: 'Bloom by BotaniK Mentions légales',
      },
    ],
  },
  '/politique-de-confidentialite/': {
    path: '/politique-de-confidentialite/',
    canonical: '/politique-de-confidentialite/',
    title: 'Politique de Confidentialité | Données Personnelles Bloom',
    description: 'Politique de confidentialité et protection des données personnelles (RGPD) sur bloombybotanik.com.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Politique de confidentialité Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
        alt: 'Bloom by BotaniK Confidentialité',
      },
    ],
  },
  '/conditions-generales-de-vente/': {
    path: '/conditions-generales-de-vente/',
    canonical: '/conditions-generales-de-vente/',
    title: 'Conditions Générales de Vente (CGV) | Bloom by BotaniK',
    description: 'Consultez les conditions générales de vente de Bloom by BotaniK : commandes, tarifs, garanties, livraisons et droit de rétractation.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Conditions Générales de Vente Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
        alt: 'Bloom by BotaniK CGV',
      },
    ],
  },
  '/termes-et-conditions/': {
    path: '/termes-et-conditions/',
    canonical: '/termes-et-conditions/',
    title: 'Conditions d’Utilisation (CGU) | Bloom by BotaniK',
    description: 'Conditions générales d’utilisation du site et des services Bloom by BotaniK.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Termes et conditions d’utilisation Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
        alt: 'Bloom by BotaniK CGU',
      },
    ],
  },
  '/retour-et-remboursement/': {
    path: '/retour-et-remboursement/',
    canonical: '/retour-et-remboursement/',
    title: 'Retours & Remboursements | Rétractation 14 j & Retour 30 j Bloom',
    description: 'Politique de retour et de remboursement Bloom by BotaniK : droit légal de rétractation 14 jours et fenêtre commerciale de 30 jours.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Retour et remboursement Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
        alt: 'Bloom by BotaniK Retours et Remboursements',
      },
    ],
  },
  '/recettes/culinaires/soupe-beaute-tremella/': {
    path: '/recettes/culinaires/soupe-beaute-tremella/',
    canonical: '/recettes/culinaires/soupe-beaute-tremella/',
    title: 'Soupe de Beauté au Champignon des Neiges (Tremella) | BloomLab',
    description: 'Recette culinaire de Soupe au Tremella (champignon des neiges) adaptée à la BloomLab® : préparation traditionnelle aux baies de longane et graines de lotus.',
    image1200: '/images/og/recette-soupe-beaute-tremella.jpg',
    image1080: '/images/og/recette-soupe-beaute-tremella.jpg',
    alt: 'Soupe au Champignon des Neiges (Tremella) préparée à la BloomLab',
    type: 'article',
    datePublished: '2026-11-18T08:00:00+01:00',
    dateModified: '2026-11-18T09:00:00+01:00',
    images: [
      {
        url: '/images/og/recette-soupe-beaute-tremella.jpg',
        alt: 'Soupe au Champignon des Neiges Tremella préparée à la BloomLab®',
      },
    ],
  },
  '/academie/reset-homeostasique/phycocyanine/': {
    path: '/academie/reset-homeostasique/phycocyanine/',
    canonical: '/academie/reset-homeostasique/phycocyanine/',
    title: 'Phycocyanine de Spiruline à 40 °C | Extraction BloomLab',
    description: 'Extrayez la phycocyanine de spiruline à 40 °C avec la BloomLab® pour préserver ce pigment thermosensible dans vos préparations.',
    image1200: '/images/og/recette-phycocyanine-reset.jpg',
    image1080: '/images/og/recette-phycocyanine-reset.jpg',
    alt: 'Extrait liquide bleu de phycocyanine de spiruline préparé à 40 °C avec BloomLab',
    type: 'article',
    datePublished: '2026-11-18T08:00:00+01:00',
    dateModified: '2026-11-18T09:00:00+01:00',
    images: [
      {
        url: '/images/og/recette-phycocyanine-reset.jpg',
        alt: 'Extrait bleu de phycocyanine préparé à 40 °C sur BloomLab®',
      },
    ],
  },
  '/academie/pouvoir-cyclique-femme/': {
    path: '/academie/pouvoir-cyclique-femme/',
    canonical: '/academie/pouvoir-cyclique-femme/',
    title: 'Le Pouvoir Cyclique et Sacré de la Femme | Bloom Academy',
    description: 'Dossier en accès libre : manuscrit de Voynich, Trotula, biologie des cycles féminins et plantes documentées en herboristerie traditionnelle.',
    image1200: '/images/og/academie-pouvoir-cyclique-femme.jpg',
    image1080: '/images/og/academie-pouvoir-cyclique-femme.jpg',
    alt: 'Manuscrit botanique des cycles féminins, alchémille et safran — Bloom Academy',
    type: 'article',
    datePublished: '2026-11-18T09:30:00+01:00',
    dateModified: '2026-11-18T09:55:00+01:00',
    images: [
      {
        url: '/images/og/academie-pouvoir-cyclique-femme.jpg',
        alt: 'Dossier Pouvoir Cyclique de la Femme — Académie Bloom',
      },
    ],
  },
  '/droit-de-retractation/': {
    path: '/droit-de-retractation/',
    canonical: '/droit-de-retractation/',
    title: 'Droit de Rétractation | Formulaire de Retour Bloom',
    description: 'Exercice de votre droit légal de rétractation sous 14 jours et formulaire de retour de commande pour vos achats sur bloombybotanik.com.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Droit de rétractation Bloom by BotaniK',
    type: 'website',
    images: [
      {
        url: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
        alt: 'Droit de rétractation Bloom by BotaniK',
      },
    ],
  },
  '/academie/protocoles/psoriasis/': {
    path: '/academie/protocoles/psoriasis/',
    canonical: '/academie/protocoles/psoriasis/',
    title: 'Dossier Terrain Cutané | Académie Bloom by BotaniK',
    description: 'Dossier éducatif sur la pratique botanique maison et repères d’extraction sur BloomLab®.',
    image1200: '/images/og/protocole-psoriasis-reset-homeostatique-1200x630.jpg',
    image1080: '/images/og/protocole-psoriasis-reset-homeostatique-1080x1080.jpg',
    alt: 'Dossier terrain cutané Bloom by BotaniK',
    type: 'article',
    noindex: true,
    isPaywalled: true,
    images: [
      {
        url: '/images/og/protocole-psoriasis-reset-homeostatique-1200x630.jpg',
        alt: 'Dossier terrain cutané Bloom by BotaniK',
      },
    ],
  },
  '/academie/axes/a2/': {
    path: '/academie/axes/a2/',
    canonical: '/academie/axes/a2/',
    title: 'Axe A2 : Barrière Intestinale & Microbiote | Académie Bloom',
    description: 'Comprendre la physiologie intestinale, les jonctions serrées et les plantes mucilagineuses documentées.',
    image1200: '/images/og/produit-kit-digestion-1200x630.jpg',
    image1080: '/images/og/produit-kit-digestion-1080x1080.jpg',
    alt: 'Axe A2 Barrière Intestinale Bloom',
    type: 'article',
    isPaywalled: true,
    images: [{ url: '/images/og/produit-kit-digestion-1200x630.jpg', alt: 'Axe A2 Académie Bloom' }],
  },
  '/academie/axes/a3/': {
    path: '/academie/axes/a3/',
    canonical: '/academie/axes/a3/',
    title: 'Axe A3 : Axe HPA & Stress Adaptatif | Académie Bloom',
    description: 'Comprendre la réponse adaptative au stress et les plantes adaptogènes documentées dans la littérature botanique.',
    image1200: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1200x630.jpg',
    image1080: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1080x1080.jpg',
    alt: 'Axe A3 Axe HPA Bloom',
    type: 'article',
    isPaywalled: true,
    images: [{ url: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1200x630.jpg', alt: 'Axe A3 Académie Bloom' }],
  },
  '/academie/axes/a4/': {
    path: '/academie/axes/a4/',
    canonical: '/academie/axes/a4/',
    title: 'Axe A4 : Cascades Cellulaires & Résolution | Académie Bloom',
    description: 'Approche pédagogique des voies de régulation cellulaire et des polyphénols du Totum végétal.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Axe A4 Académie Bloom',
    type: 'article',
    isPaywalled: true,
    images: [{ url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg', alt: 'Axe A4 Académie Bloom' }],
  },
  '/academie/axes/a5/': {
    path: '/academie/axes/a5/',
    canonical: '/academie/axes/a5/',
    title: 'Axe A5 : Mitochondries & Biogenèse ATP | Académie Bloom',
    description: 'Découvrir le métabolisme énergétique mitochondrial et les pigments végétaux documentés en phytochimie.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Axe A5 Mitochondries et ATP Bloom',
    type: 'article',
    isPaywalled: true,
    images: [{ url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg', alt: 'Axe A5 Académie Bloom' }],
  },
  '/academie/axes/a6/': {
    path: '/academie/axes/a6/',
    canonical: '/academie/axes/a6/',
    title: 'Axe A6 : Tonus Vagal & Système Parasympathique | Académie Bloom',
    description: 'Comprendre le nerf vague, la variabilité cardiaque et les rituels respiratoires et botaniques du soir.',
    image1200: '/images/og/produit-kit-nuit-1200x630.jpg',
    image1080: '/images/og/produit-kit-nuit-1080x1080.jpg',
    alt: 'Axe A6 Tonus Vagal Bloom',
    type: 'article',
    isPaywalled: true,
    images: [{ url: '/images/og/produit-kit-nuit-1200x630.jpg', alt: 'Axe A6 Académie Bloom' }],
  },
  '/academie/axes/a7/': {
    path: '/academie/axes/a7/',
    canonical: '/academie/axes/a7/',
    title: 'Axe A7 : Matrice Extracellulaire & Fascia | Académie Bloom',
    description: 'Hydratation tissulaire, mouvement et silice végétale de prêle dans le modèle pédagogique Bloom.',
    image1200: '/images/og/terrain-biologique-equilibre-homeostasie-1200x630.jpg',
    image1080: '/images/og/terrain-biologique-equilibre-homeostasie-1080x1080.jpg',
    alt: 'Axe A7 Matrice et Fascia Bloom',
    type: 'article',
    isPaywalled: true,
    images: [{ url: '/images/og/terrain-biologique-equilibre-homeostasie-1200x630.jpg', alt: 'Axe A7 Académie Bloom' }],
  },
  '/academie/axes/a8/': {
    path: '/academie/axes/a8/',
    canonical: '/academie/axes/a8/',
    title: 'Axe A8 : Écologie Microbienne & Butyrate | Académie Bloom',
    description: 'Fibres solubles, prébiotiques végétaux et acides gras à chaîne courte dans le modèle Bloom.',
    image1200: '/images/og/produit-kit-digestion-1200x630.jpg',
    image1080: '/images/og/produit-kit-digestion-1080x1080.jpg',
    alt: 'Axe A8 Microbiote et Butyrate Bloom',
    type: 'article',
    isPaywalled: true,
    images: [{ url: '/images/og/produit-kit-digestion-1200x630.jpg', alt: 'Axe A8 Académie Bloom' }],
  },
  '/academie/axes/a9/': {
    path: '/academie/axes/a9/',
    canonical: '/academie/axes/a9/',
    title: 'Axe A9 : Système Endocannabinoïde (SEC) | Académie Bloom',
    description: 'Découvrir les mécanismes du système endocannabinoïde, les terpènes et les extractions liposolubles.',
    image1200: '/images/og/huiles-infusees-maceration-plantes-1200x630.jpg',
    image1080: '/images/og/huiles-infusees-maceration-plantes-1080x1080.jpg',
    alt: 'Axe A9 Système Endocannabinoïde Bloom',
    type: 'article',
    isPaywalled: true,
    images: [{ url: '/images/og/huiles-infusees-maceration-plantes-1200x630.jpg', alt: 'Axe A9 Académie Bloom' }],
  },
  '/blog/vieillissement-myeline-fgf17-clarte-mentale/': {
    path: '/blog/vieillissement-myeline-fgf17-clarte-mentale/',
    canonical: '/blog/vieillissement-myeline-fgf17-clarte-mentale/',
    title: 'Vieillissement, Myéline & FGF17 | Journal Bloom',
    description: 'Lecture vulgarisatrice des publications sur la myéline, le facteur FGF17 et l’hygiène de vie cognitive.',
    image1200: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1200x630.jpg',
    image1080: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1080x1080.jpg',
    alt: 'Myéline FGF17 et vulgarisation neurobiologique Bloom by BotaniK',
    type: 'article',
    images: [
      {
        url: '/images/og/plantes-adaptogenes-axe-hpa-systeme-nerveux-1200x630.jpg',
        alt: 'Article Myéline et FGF17 Bloom',
      },
    ],
  },
  '/infusion-precision/': {
    path: '/infusion-precision/',
    canonical: '/infusion-precision/',
    title: 'Infusion de Précision : Température, Vortex & Principes Actifs | Bloom',
    description: 'Pourquoi la thermorégulation maîtrisée (spécification nominale fabricant) et l’agitation douce transforment la richesse aromatique de vos tisanes.',
    image1200: '/images/og/infuseur-botanique-precision-bloomlab-1200x630.jpg',
    image1080: '/images/og/infuseur-botanique-precision-bloomlab-1080x1080.jpg',
    alt: 'Infusion botanique de précision BloomLab',
    type: 'article',
    images: [{ url: '/images/og/infuseur-botanique-precision-bloomlab-1200x630.jpg', alt: 'Infusion de précision BloomLab®' }],
  },
  '/totum-definition/': {
    path: '/totum-definition/',
    canonical: '/totum-definition/',
    title: 'Définition du Totum Végétal | Bloom by BotaniK',
    description: 'Comprendre la notion scientifique de Totum végétal : synergie d’actifs, co-facteurs enzymatiques et comparaison avec les molécules isolées.',
    image1200: '/images/og/totum-vegetal-synergie-plantes-medicinales-1200x630.jpg',
    image1080: '/images/og/totum-vegetal-synergie-plantes-medicinales-1080x1080.jpg',
    alt: 'Définition du Totum végétal Bloom by BotaniK',
    type: 'article',
    images: [{ url: '/images/og/totum-vegetal-synergie-plantes-medicinales-1200x630.jpg', alt: 'Définition du Totum végétal' }],
  },
  '/solvants-extraction/': {
    path: '/solvants-extraction/',
    canonical: '/solvants-extraction/',
    title: 'Solvants d’Extraction Botanique : Polarité & Usages | Bloom',
    description: 'Tableau des solvants naturels (eau, huiles végétales, glycérine, alcool alimentaire 45°–96°) et températures par famille phytochimique.',
    image1200: '/images/og/extraction-botanique-totum-solvants-1200x630.jpg',
    image1080: '/images/og/extraction-botanique-totum-solvants-1080x1080.jpg',
    alt: 'Solvants d’extraction botanique Bloom',
    type: 'article',
    images: [{ url: '/images/og/extraction-botanique-totum-solvants-1200x630.jpg', alt: 'Solvants d’extraction botanique' }],
  },
  '/maceration-plantes/': {
    path: '/maceration-plantes/',
    canonical: '/maceration-plantes/',
    title: 'Macération de Plantes | Huileuse, Aqueuse, Glycérinée & Alcoolique | Bloom',
    description: 'Maîtrisez la macération végétale (huileuse, glycérinée, aqueuse sur BloomLab® ou hydro-alcoolique en bocal hors appareil) pour préserver le totum.',
    image1200: '/images/og/huiles-infusees-maceration-plantes-1200x630.jpg',
    image1080: '/images/og/huiles-infusees-maceration-plantes-1080x1080.jpg',
    alt: 'Macération de plantes maison Bloom',
    type: 'article',
    images: [{ url: '/images/og/huiles-infusees-maceration-plantes-1200x630.jpg', alt: 'Macération de plantes maison' }],
  },
  '/qu-est-ce-que-l-infusion-botanique/': {
    path: '/qu-est-ce-que-l-infusion-botanique/',
    canonical: '/qu-est-ce-que-l-infusion-botanique/',
    title: 'Qu’est-ce que l’Infusion Botanique ? Science & Pratique | Bloom',
    description: 'Découvrez les différences entre tisane simple, décoction et extraction botanique contrôlée pour préserver flavonoïdes et arômes volatils.',
    image1200: '/images/og/infusion-botanique-maison-extraction-active-1200x630.jpg',
    image1080: '/images/og/infusion-botanique-maison-extraction-active-1080x1080.jpg',
    alt: 'Qu’est-ce que l’infusion botanique Bloom by BotaniK',
    type: 'article',
    images: [{ url: '/images/og/infusion-botanique-maison-extraction-active-1200x630.jpg', alt: 'Infusion botanique vs tisane' }],
  },
  '/phytotherapie-moderne-scientifique/': {
    path: '/phytotherapie-moderne-scientifique/',
    canonical: '/phytotherapie-moderne-scientifique/',
    title: 'Herboristerie Moderne & Extraction Contrôlée | Bloom',
    description: 'Comment l’ingénierie thermique et les données phytochimiques éclairent les savoirs botaniques traditionnels sans promesse médicale.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Herboristerie moderne et rigueur documentaire Bloom by BotaniK',
    type: 'article',
    images: [{ url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg', alt: 'Herboristerie moderne Bloom' }],
  },
  '/boutique/abonnements-numeriques/': {
    path: '/boutique/abonnements-numeriques/',
    canonical: '/bloomlab/',
    title: 'BloomLab® — Bibliothèque Numérique & 100 Recettes Incluses',
    description: 'L’accès complet à la Bibliothèque numérique et aux 100 recettes est inclus avec votre BloomLab®.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'BloomLab® et Bibliothèque numérique incluse',
    type: 'website',
    noindex: true,
    images: [{ url: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg', alt: 'BloomLab® Bloom by BotaniK' }],
  },
  '/academie/nutrition-et-micronutrition/': {
    path: '/academie/nutrition-et-micronutrition/',
    canonical: '/academie/nutrition-et-micronutrition/',
    title: 'Micronutrition & Compléments Alimentaires | Académie Bloom',
    h1: 'Comprendre les compléments alimentaires avec discernement',
    description: 'Guide pédagogique pour comprendre vitamines, minéraux et oméga-3 : allégations autorisées, critères de choix, précautions et interactions.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Guide pédagogique micronutrition et compléments alimentaires Bloom by BotaniK',
    type: 'article',
    images: [{ url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg', alt: 'Micronutrition et compléments alimentaires' }],
  },
  '/academie/nutrition-et-micronutrition/guide-achat/': {
    path: '/academie/nutrition-et-micronutrition/guide-achat/',
    canonical: '/academie/nutrition-et-micronutrition/guide-achat/',
    title: 'Choisir un Complément Alimentaire : Guide | Académie Bloom',
    h1: 'Comment lire l’étiquette d’un complément alimentaire ?',
    description: 'Apprenez à lire les étiquettes et comparer les compléments alimentaires : quantité active, forme, traçabilité, conservation et précautions.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Guide d’achat et lecture d’étiquettes de compléments alimentaires Bloom by BotaniK',
    type: 'article',
    images: [{ url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg', alt: 'Guide lecture d’étiquettes compléments' }],
  },
  '/academie/nutrition-et-micronutrition/precautions-et-interactions/': {
    path: '/academie/nutrition-et-micronutrition/precautions-et-interactions/',
    canonical: '/academie/nutrition-et-micronutrition/precautions-et-interactions/',
    title: 'Compléments Alimentaires : Précautions | Académie Bloom',
    h1: 'Compléments alimentaires : précautions, interactions et situations à risque',
    description: 'Anticoagulants, grossesse, traitements, chirurgie ou troubles rénaux : situations où demander conseil avant de prendre un complément.',
    image1200: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg',
    image1080: '/images/og/phytotherapie-reset-homeostasie-terrain-1080x1080.jpg',
    alt: 'Précautions et interactions des compléments alimentaires Bloom by BotaniK',
    type: 'article',
    images: [{ url: '/images/og/phytotherapie-reset-homeostasie-terrain-1200x630.jpg', alt: 'Précautions et interactions compléments alimentaires' }],
  },
  '/panier/': {
    path: '/panier/',
    canonical: '/panier/',
    title: 'Votre Panier | Bloom by BotaniK',
    description: 'Finalisez votre commande BloomLab® et plantes bio en France métropolitaine.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Panier Bloom by BotaniK',
    type: 'website',
    noindex: true,
    images: [],
  },
  '/checkout/': {
    path: '/checkout/',
    canonical: '/checkout/',
    title: 'Paiement Sécurisé | Bloom by BotaniK',
    description: 'Validation et paiement sécurisé de votre commande Bloom by BotaniK.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Paiement sécurisé Bloom by BotaniK',
    type: 'website',
    noindex: true,
    images: [],
  },
  '/compte/': {
    path: '/compte/',
    canonical: '/compte/',
    title: 'Mon Compte | Bloom by BotaniK',
    description: 'Espace personnel Bloom by BotaniK.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Espace personnel Bloom by BotaniK',
    type: 'website',
    noindex: true,
    images: [],
  },
  '/admin/': {
    path: '/admin/',
    canonical: '/admin/',
    title: 'Administration | Bloom by BotaniK',
    description: 'Interface d’administration Bloom by BotaniK.',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Administration Bloom by BotaniK',
    type: 'website',
    noindex: true,
    images: [],
  },
};

export function normalizeRoutePath(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  const withoutQuery = rawPath.split('?')[0].split('#')[0];
  const withLeading = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function getRouteMeta(reqPath: string): RouteMeta | undefined {
  const normalized = normalizeRoutePath(reqPath);
  return ROUTES_META[normalized] || ROUTES_META[reqPath];
}

export function getCanonicalRouteMetaList(): RouteMeta[] {
  const seen = new Set<string>();
  const list: RouteMeta[] = [];
  for (const meta of Object.values(ROUTES_META)) {
    if (meta.noindex) continue;
    const canon = normalizeRoutePath(meta.canonical || meta.path);
    if (canon !== meta.path || seen.has(canon)) continue;
    seen.add(canon);
    list.push(meta);
  }
  return list;
}

```

---

