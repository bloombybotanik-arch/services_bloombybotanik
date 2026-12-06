// Prérendu statique pour l'hébergement Hostinger (sans Node.js).
// Produit, pour chaque URL déclarée dans les sitemaps, un dist/<route>/index.html dont le HTML BRUT
// contient déjà title, canonique, robots et h1 (Googlebot ne dépend plus du JavaScript pour la canonique).
// Génère aussi dist/404.html (vraie page 404, noindex) et un rapport de contrôle qualité.
//
// Usage : npm run build:static   (vite build, puis ce script)
// Variables : CHROME_PATH (défaut /usr/bin/google-chrome), PRERENDER_CONCURRENCY (défaut 6)

import puppeteer from 'puppeteer-core';
import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const SITE = 'https://bloombybotanik.com';
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const CONCURRENCY = Number(process.env.PRERENDER_CONCURRENCY || 6);

// Routes présentes dans les sitemaps mais qui ne doivent pas être servies par ce site.
// /blog/ : redirigé en 301 vers blog.bloombybotanik.com (décision validée le 6 déc. 2026).
const EXCLUDE = new Set(['/blog/']);

// Vocabulaire à signaler (règles de conformité du projet). Signalement seulement, aucune modification.
const FLAGS = [
  ['guérit/guérir/guérison', /gu[ée]ri(t|r|ssent|son)\b/i],
  ['pharmaceutique', /pharmaceutique/i],
  ['thérapeutique', /th[ée]rapeutique/i],
  ['psoriasis', /psoriasis/i],
  ['Lancet/NEJM', /lancet|nejm|new england journal/i],
  ['patient guéri', /patient gu[ée]ri/i],
  ['première méthodologie', /premi[èe]re m[ée]thodologie/i],
  ['complot', /complot/i],
];

async function sitemapRoutes() {
  const out = new Set();
  for (const f of ['sitemap-fr.xml', 'sitemap-recettes.xml']) {
    const xml = await fs.readFile(path.join(rootDir, 'public', f), 'utf-8');
    for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
      if (m[1].startsWith(SITE)) out.add(m[1].slice(SITE.length) || '/');
    }
  }
  return [...out].filter((r) => !EXCLUDE.has(r));
}

function outPath(route) {
  if (route === '/') return path.join(distDir, 'index.html');
  return path.join(distDir, route.replace(/^\/|\/$/g, ''), 'index.html');
}

async function main() {
  await fs.access(path.join(distDir, 'index.html'));
  const routes = await sitemapRoutes();
  console.log(`${routes.length} routes à prérendre.`);

  const app = express();
  app.use(express.static(distDir, { index: false, redirect: false }));
  app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;

  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
  const results = [];

  const render = async (route, expectCanonical) => {
    const page = await browser.newPage();
    try {
      // Les appels externes (analytics, API absentes) ne doivent pas ralentir le prérendu.
      await page.setRequestInterception(true);
      page.on('request', (req) => (req.url().startsWith(base) ? req.continue() : req.abort()));
      await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForFunction(
        (canon) => {
          const c = document.querySelector('link[rel="canonical"]');
          return document.querySelector('h1') && (!canon || (c && c.href === canon));
        },
        { timeout: 15000 },
        expectCanonical,
      );
      await new Promise((r) => setTimeout(r, 400));
      const info = await page.evaluate(() => ({
        title: document.title,
        canonical: document.querySelector('link[rel="canonical"]')?.href || null,
        robots: document.querySelector('meta[name="robots"]')?.content || null,
        h1: document.querySelector('h1')?.innerText?.trim() || null,
        text: document.body.innerText,
        links: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')),
      }));
      return { html: '<!DOCTYPE html>\n' + (await page.evaluate(() => document.documentElement.outerHTML)), info };
    } finally {
      await page.close();
    }
  };

  const seen = new Set(routes);
  const inbound = new Map(); // route -> nombre de pages qui y renvoient
  const queue = [...routes];
  const fromSitemap = new Set(routes);
  const normalize = (h) => {
    let r = h.split('#')[0].split('?')[0];
    if (!r.startsWith('/') || r.startsWith('//') || /\.[a-z0-9]{2,5}$/i.test(r) || r.startsWith('/assets/')) return null;
    if (!r.endsWith('/')) r += '/';
    return EXCLUDE.has(r) ? null : r;
  };
  const worker = async () => {
    while (queue.length) {
      const route = queue.shift();
      const expected = SITE + route;
      const rec = { route, ok: false, problems: [], flags: [], inSitemap: fromSitemap.has(route) };
      try {
        const { html, info } = await render(route, null);
        for (const h of info.links) {
          const n = normalize(h);
          if (!n) continue;
          inbound.set(n, (inbound.get(n) || 0) + 1);
          if (!seen.has(n)) { seen.add(n); queue.push(n); }
        }
        const shown = /Page introuvable/i.test(info.h1 || '') || /Erreur d.affichage/i.test(info.h1 || '');
        if (shown) { rec.kind = 'lien-casse'; rec.problems.push(`h1="${info.h1}"`); }
        else if (!info.h1) { rec.kind = 'app-seulement'; rec.problems.push(`robots=${info.robots || '-'} h1=(vide)`); }
        else if (/noindex/i.test(info.robots || '') && info.canonical && info.canonical !== expected) { rec.kind = 'alias-noindex'; rec.problems.push(`noindex, canonique=${info.canonical}`); }
        else if (/noindex/i.test(info.robots || '')) { rec.noindex = true; } // page légitime volontairement noindex : servie telle quelle
        else if (info.canonical !== expected) { rec.kind = 'canonique-ailleurs'; rec.problems.push(`canonique=${info.canonical}`); }
        else if (route !== '/' && /Coffret D[ée]couverte BloomLab/.test(info.title)) { rec.kind = 'titre-accueil'; rec.problems.push("title de l'accueil"); }
        for (const [label, re] of FLAGS) if (re.test(info.text)) rec.flags.push(label);
        rec.title = info.title;
        rec.h1 = info.h1;
        if (!rec.problems.length) {
          const p = outPath(route);
          await fs.mkdir(path.dirname(p), { recursive: true });
          await fs.writeFile(p, html, 'utf-8');
          rec.ok = true;
        }
      } catch (e) {
        const timeout = /Waiting failed/.test(e.message);
        rec.kind = timeout ? 'app-seulement' : 'exception';
        rec.problems.push(timeout ? 'pas de h1 rendu (route applicative ?)' : 'exception: ' + e.message.split('\n')[0]);
      }
      results.push(rec);
      process.stdout.write(rec.ok ? '.' : 'x');
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  console.log();

  // 404 réelle : on rend une URL inexistante et on exige noindex + message.
  let notFoundOk = false;
  try {
    const { html, info } = await render('/__page-inconnue-404__/', null);
    if (/noindex/i.test(info.robots || '') && /introuvable/i.test(info.title + info.h1)) {
      // Une page 404 ne doit porter aucune canonique (celle de l'URL de test serait trompeuse).
      const clean = html.replace(/<link rel="canonical"[^>]*>\s*/g, '');
      await fs.writeFile(path.join(distDir, '404.html'), clean, 'utf-8');
      notFoundOk = true;
    } else {
      console.warn('404 non conforme :', info.robots, info.title);
    }
  } catch (e) {
    console.warn('404 non générée :', e.message);
  }

  await browser.close();
  server.close();

  results.sort((a, b) => a.route.localeCompare(b.route));
  const ok = results.filter((r) => r.ok);
  const ko = results.filter((r) => !r.ok);
  const flagged = ok.filter((r) => r.flags.length);
  await fs.mkdir(path.join(rootDir, 'seo-audit'), { recursive: true });
  const group = (k) => ko.filter((r) => r.kind === k).map((r) => ({ route: r.route, liensEntrants: inbound.get(r.route) || 0, detail: r.problems.join(' ; ') }));
  const decouvertes = ok.filter((r) => !r.inSitemap).map((r) => r.route);
  await fs.writeFile(
    path.join(rootDir, 'seo-audit', 'prerender-report.json'),
    JSON.stringify({
      date: new Date().toISOString(), total: results.length, ok: ok.length, ko: ko.length, notFoundOk,
      pagesValidesHorsSitemap: decouvertes,
      liensCassesInternes: group('lien-casse'),
      routesApplicationSeulement: group('app-seulement'),
      aliasNoindex: group('alias-noindex'),
      pagesNoindexServies: ok.filter((r) => r.noindex).map((r) => r.route),
      canoniqueAilleurs: group('canonique-ailleurs'),
      titreAccueil: group('titre-accueil'),
      exceptions: group('exception'),
      flagged: flagged.map((r) => ({ route: r.route, flags: r.flags })),
    }, null, 1),
  );
  console.log(`dont pages valides hors sitemap : ${decouvertes.length}`);
  console.log(`OK ${ok.length}/${results.length} | KO ${ko.length} | pages avec vocabulaire à vérifier ${flagged.length} | 404.html ${notFoundOk ? 'générée' : 'ABSENTE'}`);
  for (const r of ko) console.log('  KO', r.kind, r.route, `(liens entrants: ${inbound.get(r.route) || 0})`, '->', r.problems.join(' ; '));
  if (!notFoundOk) process.exitCode = 2; // les KO sont des constats à traiter, pas une erreur de build
}

main().catch((e) => { console.error(e); process.exit(1); });
