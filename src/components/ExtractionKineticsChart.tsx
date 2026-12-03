// src/components/ExtractionKineticsChart.tsx
import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { FlaskConical, Flame, Wind, Thermometer } from 'lucide-react';

type Lang = 'fr' | 'en' | 'de';

/* ============================================================================
   MODÈLE CINÉTIQUE PÉDAGOGIQUE (Loi de Fick + dégradation type Q10/Arrhenius)
   ----------------------------------------------------------------------------
   dE/dt = k_ext(T) · (Emax − E)        // diffusion du principe actif (Fick, 1er ordre)
   dI/dt = dE/dt − k_deg(T) · I         // I = actifs INTACTS (extraits − dégradés)
   k_ext(T) = k_ref · 2^((T−45)/18)     // l'extraction accélère avec T
   k_deg(T) = k_ref · 2^((T−45)/10)     // Q10 : la dégradation ≈ double tous les +10 °C
   ⚠️ Modèle ILLUSTRATIF et pédagogique — PAS une mesure clinique contractuelle.
   ============================================================================ */
const K_EXT_REF = 0.35;
const K_DEG_REF = 0.015;
const OXIDATION_AIR_LIBRE = 0.035; // macération ouverte : rancissement oxydatif
const H_MAX = 6;
const DT = 0.05;

const kExt = (T: number) => K_EXT_REF * Math.pow(2, (T - 45) / 18);
const kDeg = (T: number, openAir = false) =>
  K_DEG_REF * Math.pow(2, (T - 45) / 10) + (openAir ? OXIDATION_AIR_LIBRE : 0);

interface Method {
  id: 'bloomlab' | 'bainmarie' | 'passive';
  color: string;
  emax: number;
  openAir?: boolean;
  temp: (t: number) => number;
}

const METHODS: Method[] = [
  { id: 'bloomlab',  color: '#0F261E', emax: 96, temp: (t) => (t < 2 ? 72 : 50) }, // Vert Sauge ALMA #0F261E
  { id: 'bainmarie', color: '#C0392B', emax: 92, temp: () => 98 },                  // Rouge Brique #C0392B
  { id: 'passive',   color: '#2980B9', emax: 62, openAir: true, temp: () => 22 },   // Bleu Canard #2980B9
];

function simulate(emax: number, temp: (t: number) => number, openAir = false) {
  const pts: { t: number; intact: number }[] = [];
  let E = 0, I = 0;
  for (let t = 0; t <= H_MAX + 1e-9; t += DT) {
    pts.push({ t: +t.toFixed(2), intact: I });
    const T = temp(t);
    const dE = kExt(T) * (emax - E) * DT;
    const dI = dE - kDeg(T, openAir) * I * DT;
    E += dE;
    I = Math.max(0, I + dI);
  }
  return pts;
}

const STR = {
  fr: {
    badge: 'Simulation pédagogique', title: 'Pourquoi la température compte : modèle illustratif de cinétique',
    sub: 'Simulation pédagogique — paramètres illustratifs, non issus de mesures de performance BloomLab (modèle théorique de diffusion de Fick + dégradation thermique).',
    bloomlab: 'Simulation séquentielle A/B (72 °C → 50 °C)',
    bainmarie: 'Simulation bain-marie / eau bouillante (~98 °C, non régulé)',
    passive: 'Simulation macération solaire ouverte (20-22 °C, 4-6 semaines)',
    hours: 'Temps simulé (heures)', intact: 'Indice simulé (%)',
    simTitle: 'Simulez une courbe théorique', simHint: 'Réglez une température constante illustrative :',
    at3h: 'Indice simulé à 3 h',
    verdictLow: 'Dans ce modèle théorique, l\u2019extraction simulée reste lente.',
    verdictOpt: 'Dans ce modèle théorique, la fenêtre modérée limite la dégradation simulée.',
    verdictHigh: 'Dans ce modèle théorique, la dégradation thermique simulée s\u2019accélère fortement.',
    footnote: 'Simulation pédagogique — paramètres illustratifs, non issus de mesures de performance BloomLab (diffusion de Fick au 1er ordre + cinétique de dégradation type Q10). Ce graphique n\u2019est ni une mesure en laboratoire, ni une preuve d\u2019efficacité clinique.',
    hover: 'h',
  },
  en: {
    badge: 'Educational simulation', title: 'Why temperature matters: illustrative kinetic model',
    sub: 'Educational simulation — illustrative parameters, not derived from BloomLab performance measurements (theoretical Fick diffusion + thermal degradation model).',
    bloomlab: 'Sequential A/B simulation (72 °C → 50 °C)',
    bainmarie: 'Double-boiler / boiling simulation (~98 °C, unregulated)',
    passive: 'Open solar maceration simulation (20-22 °C, 4-6 weeks)',
    hours: 'Simulated time (hours)', intact: 'Simulated index (%)',
    simTitle: 'Simulate a theoretical curve', simHint: 'Set an illustrative constant temperature:',
    at3h: 'Simulated index at 3 h',
    verdictLow: 'In this theoretical model, simulated extraction remains slow.',
    verdictOpt: 'In this theoretical model, the moderate window limits simulated degradation.',
    verdictHigh: 'In this theoretical model, simulated thermal degradation accelerates sharply.',
    footnote: 'Educational simulation — illustrative parameters, not derived from BloomLab performance measurements (first-order Fick diffusion + Q10-type degradation kinetics). This chart is neither a laboratory measurement nor clinical efficacy evidence.',
    hover: 'h',
  },
  de: {
    badge: 'Pädagogische Simulation', title: 'Warum Temperatur zählt: illustratives Kinetik-Modell',
    sub: 'Pädagogische Simulation — illustrative Parameter, nicht aus BloomLab-Leistungsmessungen abgeleitet (theoretisches Fick-Diffusionsmodell + thermischer Abbau).',
    bloomlab: 'Sequenzielle A/B-Simulation (72 °C → 50 °C)',
    bainmarie: 'Wasserbad-/Kochsimulation (~98 °C, ungeregelt)',
    passive: 'Offene Sonnenmazerations-Simulation (20-22 °C, 4-6 Wochen)',
    hours: 'Simulierte Zeit (Stunden)', intact: 'Simulierter Index (%)',
    simTitle: 'Theoretische Kurve simulieren', simHint: 'Illustrative konstante Temperatur wählen:',
    at3h: 'Simulierter Index nach 3 h',
    verdictLow: 'In diesem theoretischen Modell bleibt die simulierte Extraktion langsam.',
    verdictOpt: 'In diesem theoretischen Modell begrenzt der moderate Bereich den simulierten Abbau.',
    verdictHigh: 'In diesem theoretischen Modell beschleunigt sich der simulierte Abbau stark.',
    footnote: 'Pädagogische Simulation — illustrative Parameter, nicht aus BloomLab-Leistungsmessungen abgeleitet (Fick-Diffusion 1. Ordnung + Q10-Abbaukinetik). Weder Labormessung noch klinischer Wirksamkeitsnachweis.',
    hover: 'h',
  },
} as const;

/* ---- Géométrie SVG ---- */
const W = 640, H = 360, PL = 48, PR = 16, PT = 16, PB = 40;
const px = (t: number) => PL + (t / H_MAX) * (W - PL - PR);
const py = (v: number) => PT + (1 - v / 100) * (H - PT - PB);
const toPath = (pts: { t: number; intact: number }[]) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${px(p.t).toFixed(1)},${py(p.intact).toFixed(1)}`).join(' ');
const valueAt = (pts: { t: number; intact: number }[], t: number) =>
  pts[Math.min(pts.length - 1, Math.max(0, Math.round(t / DT)))].intact;

export default function ExtractionKineticsChart({ lang = 'fr' }: { lang?: Lang }) {
  const s = STR[lang];
  const curves = useMemo(() => METHODS.map((m) => ({ m, pts: simulate(m.emax, m.temp, m.openAir) })), []);
  const [customT, setCustomT] = useState(72);
  const customPts = useMemo(() => simulate(90, () => customT), [customT]);
  const [hoverT, setHoverT] = useState<number | null>(null);

  const customAt3h = valueAt(customPts, 3);
  const verdict = customT < 45 ? s.verdictLow : customT <= 80 ? s.verdictOpt : s.verdictHigh;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    const t = ((vx - PL) / (W - PL - PR)) * H_MAX;
    setHoverT(t >= 0 && t <= H_MAX ? t : null);
  };

  return (
    <section id="cinetique" className="py-16 md:py-24 bg-[#FAF7F2] border-y border-[#F3EEE6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#F5E6D8] text-[#B45309] text-[10px] font-bold uppercase tracking-widest rounded-md border border-[#D97706]/30">
            <FlaskConical className="w-3.5 h-3.5 text-[#B45309]" />
            <span>{s.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0F261E] tracking-tight">{s.title}</h2>
          <p className="text-[#4A5D4A] text-base sm:text-lg leading-relaxed font-medium">{s.sub}</p>
        </div>

        <figure className="bg-white rounded-[32px] border border-[#E7DFD3] shadow-sm p-4 sm:p-8 space-y-6">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto select-none"
            role="img"
            aria-label={s.sub}
            onPointerMove={onMove}
            onPointerLeave={() => setHoverT(null)}
          >
            {/* Grille */}
            {[0, 20, 40, 60, 80, 100].map((v) => (
              <g key={v}>
                <line x1={PL} x2={W - PR} y1={py(v)} y2={py(v)} stroke="#F3EEE6" strokeWidth={1} />
                <text x={PL - 8} y={py(v) + 4} textAnchor="end" fontSize={10} fill="#94A3B8">{v}</text>
              </g>
            ))}
            {[0, 1, 2, 3, 4, 5, 6].map((t) => (
              <g key={t}>
                <line x1={px(t)} x2={px(t)} y1={PT} y2={H - PB} stroke="#F3EEE6" strokeWidth={1} />
                <text x={px(t)} y={H - PB + 16} textAnchor="middle" fontSize={10} fill="#94A3B8">{t}{s.hover}</text>
              </g>
            ))}
            <text x={PL} y={H - 6} fontSize={10} fill="#0F261E" fontWeight={700} className="font-semibold text-[#0F261E]">{s.hours}</text>
            <text x={PL} y={PT - 4} fontSize={10} fill="#0F261E" fontWeight={700} className="font-semibold text-[#0F261E]">{s.intact}</text>

            {/* Courbes méthodes */}
            {curves.map(({ m, pts }) => (
              <motion.path
                key={m.id}
                d={toPath(pts)}
                fill="none"
                stroke={m.color}
                strokeWidth={3}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
              />
            ))}

            {/* Courbe simulée (pointillés Ocre/Jaune #F39C12) */}
            <path d={toPath(customPts)} fill="none" stroke="#F39C12" strokeWidth={2.5} strokeDasharray="6 5" />

            {/* Ligne de survol */}
            {hoverT !== null && (
              <g>
                <line x1={px(hoverT)} x2={px(hoverT)} y1={PT} y2={H - PB} stroke="#0F261E" strokeWidth={1} strokeDasharray="3 3" />
                {curves.map(({ m, pts }) => (
                  <circle key={m.id} cx={px(hoverT)} cy={py(valueAt(pts, hoverT))} r={4.5} fill={m.color} stroke="#fff" strokeWidth={2} />
                ))}
                <circle cx={px(hoverT)} cy={py(valueAt(customPts, hoverT))} r={4.5} fill="#F39C12" stroke="#fff" strokeWidth={2} />
                <g transform={`translate(${Math.min(px(hoverT) + 10, W - 190)}, ${PT + 6})`}>
                  <rect width={180} height={92} rx={10} fill="#0F261E" opacity={0.96} />
                  <text x={10} y={18} fontSize={10} fill="#F9F6F0" fontWeight={800}>t = {hoverT.toFixed(1)} h</text>
                  {curves.map(({ m, pts }, i) => (
                    <text key={m.id} x={10} y={34 + i * 14} fontSize={9.5} fill={m.id === 'bloomlab' ? '#FAF7F2' : m.color} fontWeight={700}>
                      {valueAt(pts, hoverT).toFixed(0)} % — {m.id === 'bloomlab' ? 'BloomLab®' : m.id === 'bainmarie' ? 'Bain-marie' : 'Macération'}
                    </text>
                  ))}
                  <text x={10} y={34 + 3 * 14} fontSize={9.5} fill="#F39C12" fontWeight={700}>
                    {valueAt(customPts, hoverT).toFixed(0)} % — {customT} °C
                  </text>
                </g>
              </g>
            )}
          </svg>

          {/* Légende avec fond blanc pur et bordure #E7DFD3 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-bold">
            {curves.map(({ m }) => (
              <div key={m.id} className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-[#E7DFD3] shadow-xs">
                <span className="w-5 h-2 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                <span className="text-[#4A5D4A] font-semibold leading-snug">
                  {m.id === 'bloomlab' ? s.bloomlab : m.id === 'bainmarie' ? s.bainmarie : s.passive}
                </span>
              </div>
            ))}
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-[#E7DFD3] shadow-xs">
              <span className="w-5 h-0 border-t-2 border-dashed border-[#F39C12] shrink-0" />
              <span className="text-[#4A5D4A] font-semibold leading-snug">{s.simTitle} — {customT} °C</span>
            </div>
          </div>

          {/* Simulateur température */}
          <div className="bg-[#FAF7F2] rounded-2xl border border-[#E7DFD3] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-black text-[#0F261E]">
              <Thermometer className="w-4 h-4 text-[#E8772E]" />
              {s.simTitle}
            </div>
            <p className="text-xs text-[#4A5D4A]">{s.simHint}</p>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <input
                type="range" min={20} max={100} step={1} value={customT}
                onChange={(e) => setCustomT(Number(e.target.value))}
                className="w-full accent-[#E8772E]"
                aria-label={s.simHint}
              />
              <div className="text-2xl font-black text-[#0F261E] whitespace-nowrap">{customT} °C</div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
              <div className="text-sm font-bold text-[#0F261E]">
                {s.at3h} : <span className="text-[#E8772E] text-lg font-black">{customAt3h.toFixed(0)} %</span>
              </div>
              <div className={`text-xs font-bold flex items-center gap-2 ${customT > 80 ? 'text-rose-700' : customT < 45 ? 'text-[#4A5D4A]' : 'text-emerald-700'}`}>
                {customT > 80 ? <Flame className="w-4 h-4" /> : customT < 45 ? <Wind className="w-4 h-4" /> : <FlaskConical className="w-4 h-4" />}
                {verdict}
              </div>
            </div>
          </div>

          <figcaption className="text-[11px] text-slate-500 leading-relaxed border-t border-[#F3EEE6] pt-4">
            {s.footnote}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export { ExtractionKineticsChart };
export const ExtractionKinisticsChart = ExtractionKineticsChart;