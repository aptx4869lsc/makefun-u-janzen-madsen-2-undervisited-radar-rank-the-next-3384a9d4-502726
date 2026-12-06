import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const INPUT_DIR = '/input';
const OUTPUT_DIR = '/output';
const DV_LEN = 14;

const MEAN = [
  0.013322, 0.011687, 0.005646, 5.159344, 9.412653, 0.737315, 0.397184, 0.049678,
  13.852578, 4.44648, 0.367592, -0.002885, 0.50268, 0.501762, 0.501718, 0.501773,
];

const SCALE = [
  0.087323, 0.142123, 0.287583, 1.642504, 2.276054, 1.651203, 1.451666, 0.029135,
  7.697016, 1.719049, 0.426505, 0.279193, 0.287711, 0.288683, 0.288679, 0.288679,
];

const B1 = [
  -0.277038, 0.524706, -0.15469, 0.302467, 0.3386, -0.086841, -0.419282, 0.897592,
  -0.736529, 0.72905, 0.925486, -0.298241, 0.000426, -0.431759, 0.920594, 1.599533,
];

const W1 = [
  [0.070801, 0.574664, 0.056997, -0.019027, 0.170566, 0.080105, -0.085997, 0.377869, 0.526747, -0.219122, 0.266801, 0.049474, -0.27787, 0.115798, 0.32493, 0.157152],
  [-0.208202, -0.036162, 0.137268, 0.13897, 0.112161, -0.06158, -0.07744, -0.049312, 0.04614, 0.096798, -0.161664, 0.491019, -0.12202, 0.16654, -0.044922, -0.024122],
  [-0.05686, -0.001096, -0.060622, 0.090535, -0.086807, -0.023434, -0.034418, -0.094926, -0.300465, -0.014049, 0.050556, -0.272634, -0.084344, 0.227601, -0.097164, -0.205899],
  [-0.024546, 0.031364, 0.179843, 0.002975, -0.00739, -0.058072, -0.048242, -0.111972, 0.078248, -0.043747, -0.18582, -0.106024, -0.090689, -0.25709, 0.079534, -0.226491],
  [0.095079, -0.13435, -0.010003, 0.162546, -0.010379, 0.015521, -0.061245, 0.152123, 0.057529, 0.080841, -0.139713, -0.075129, 0.05244, -0.173307, 0.169828, -0.205444],
  [0.002684, -0.161044, 0.049349, -0.221386, -0.096989, -0.093199, 0.005452, -0.400093, 0.121841, 0.243508, -0.039718, 0.166251, -0.358497, -0.201004, -0.088497, -0.031447],
  [-0.136727, -0.285024, 0.327466, -0.068254, -0.011687, -0.142944, 0.143771, -0.340682, -0.076617, 0.261986, -0.035438, -0.03971, -0.309344, 0.172992, -0.373049, 0.115848],
  [0.030636, -0.041306, -0.203875, -0.055811, 0.006374, -0.019575, 0.008787, 0.122222, 0.032205, -0.070693, 0.20298, 0.02723, 0.045881, -0.002412, -0.146537, 0.058294],
  [0.008001, 0.067523, -0.231628, -0.098084, 0.052836, 0.00402, 0.03611, -0.067519, 0.045004, -0.016099, 0.163648, 0.03217, 0.093478, -0.117154, -0.060004, -0.006684],
  [0.033121, -0.284774, -0.051613, 0.157561, -0.052598, -0.003411, -0.06824, 0.2455, 0.16003, -0.044244, -0.080847, 0.208219, 0.182893, -0.00283, 0.08425, -0.093679],
  [-0.019259, -0.555307, 0.152153, -0.205506, 0.044838, 0.179267, 0.021442, -0.064183, 0.041195, -0.14015, 0.052347, 0.019136, -0.337606, -0.295675, 0.126623, -0.236746],
  [-0.107989, 0.276785, -0.03677, -0.170305, -0.317795, 0.118161, 0.050016, -0.041421, -0.147682, -0.155489, 0.143807, -0.157413, 0.153062, 0.244687, -0.079301, -0.090922],
  [-0.071503, 0.201966, 0.047372, -0.017972, -0.03993, -0.053987, -0.04751, 0.015076, 0.043101, 0.046451, -0.166514, -0.051221, -0.008613, -0.131633, 0.121916, -0.114721],
  [-0.202165, 0.064458, 0.169471, 0.010692, -0.048786, -0.037837, -0.053829, 0.218907, 0.105649, -0.21825, 0.001106, -0.060325, 0.345371, 0.110931, -0.043714, -0.018577],
  [-0.148467, 0.372358, -0.062195, -0.275212, 0.22049, 0.078646, 0.082294, -0.070366, -0.291292, -0.210803, 0.170881, -0.243141, 0.273971, -0.006928, -0.242409, 0.259497],
  [-0.160336, -0.106255, -0.017406, -0.058932, 0.187927, 0.107655, -0.030478, 0.086028, -0.085227, -0.138113, 0.071569, 0.097872, 0.162903, 0.023915, 0.155528, 0.086277],
];

const W2 = [
  -0.208418, 0.706422, -0.263836, 0.367193, 0.277891, 0.1726, 0.133993, 0.584408,
  -0.436827, 0.425581, 0.330202, -0.541306, -0.482562, -0.391277, 0.568473, 0.376484,
];

const B2 = 0.553011;

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

function padDaily(game) {
  const raw = game && Array.isArray(game.daily_visits) ? game.daily_visits : [];
  const d = new Array(DV_LEN).fill(0);
  const n = Math.min(raw.length, DV_LEN);
  for (let i = 0; i < n; i++) {
    const v = Number(raw[i]);
    d[DV_LEN - n + i] = Number.isFinite(v) ? v : 0;
  }
  return d;
}

function logSlope(d, lo, hi) {
  const xs = [];
  for (let i = lo; i < hi; i++) if (d[i] > 0) xs.push(i);
  if (xs.length < 2) return 0;
  const n = xs.length;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (let k = 0; k < n; k++) {
    const i = xs[k];
    const y = Math.log(d[i]);
    sx += i;
    sy += y;
    sxx += i * i;
    sxy += i * y;
  }
  const denom = n * sxx - sx * sx;
  if (denom === 0) return 0;
  return (n * sxy - sx * sy) / denom;
}

function segSum(d, lo, hi) {
  let s = 0;
  for (let i = lo; i < hi; i++) s += d[i];
  return s;
}

function computeFeatures(game) {
  const d = padDaily(game);
  const visits = num(game.visits);
  const s14 = logSlope(d, 0, 14);
  const s7 = logSlope(d, 7, 14);
  const s3 = logSlope(d, 11, 14);
  const loglast = Math.log(d[13] + 1);
  const logV = Math.log(visits + 1);
  const mean7 = segSum(d, 7, 14) / 7;
  const prev7 = segSum(d, 0, 7) / 7;
  const ratio7 = Math.log((mean7 + 1) / (prev7 + 1));
  const mean3 = segSum(d, 11, 14) / 3;
  const prev4 = segSum(d, 7, 11) / 4;
  const ratio3 = Math.log((mean3 + 1) / (prev4 + 1));
  const fav = num(game.favorites) / Math.max(1, visits);
  const ses = num(game.avg_session_min);
  const logdsr = Math.log(num(game.days_since_release) + 1);
  const nz = d.filter((v) => v > 0);
  let cv = 0;
  if (nz.length > 0) {
    const m = nz.reduce((a, b) => a + b, 0) / nz.length;
    if (m !== 0) {
      cv = Math.sqrt(nz.reduce((a, b) => a + (b - m) * (b - m), 0) / nz.length) / m;
    }
  }
  const spike = Math.log((d[13] + 1) / (mean3 + 1));
  return { d, visits, feats: [s14, s7, s3, loglast, logV, ratio7, ratio3, fav, ses, logdsr, cv, spike] };
}

function main() {
  let inFiles = [];
  try {
    inFiles = readdirSync(INPUT_DIR).filter((f) => f.endsWith('.in')).sort();
  } catch {}
  if (inFiles.length === 0) process.exit(0);
  const inFile = inFiles[0];
  const caseId = inFile.slice(0, -3);
  const snapshot = JSON.parse(readFileSync(join(INPUT_DIR, inFile), 'utf8'));
  const games = Array.isArray(snapshot && snapshot.games) ? snapshot.games : [];

  const recs = games.map((g) => ({ id: String(g.id), ...computeFeatures(g) }));
  const eligible = recs.filter((r) => r.visits < 25000);

  const pct = (vals, v) => {
    let c = 0;
    for (const x of vals) if (x <= v) c++;
    return vals.length > 0 ? c / vals.length : 0;
  };
  const pLoglast = eligible.map((r) => r.feats[3]);
  const pS14 = eligible.map((r) => r.feats[0]);
  const pRatio3 = eligible.map((r) => r.feats[6]);
  const pS7 = eligible.map((r) => r.feats[1]);

  let upCount = 0;
  for (const r of recs) {
    if (segSum(r.d, 7, 14) / 7 > segSum(r.d, 0, 7) / 7) upCount++;
  }
  const up7 = recs.length > 0 ? upCount / recs.length : 0;
  const picks = up7 < 0.405 ? 0 : up7 < 0.550 ? 2 : up7 < 0.750 ? 5 : 10;

  for (const r of eligible) {
    const x = [
      r.feats[0], r.feats[1], r.feats[2], r.feats[3], r.feats[4], r.feats[5], r.feats[6],
      r.feats[7], r.feats[8], r.feats[9], r.feats[10], r.feats[11],
      pct(pLoglast, r.feats[3]), pct(pS14, r.feats[0]), pct(pRatio3, r.feats[6]), pct(pS7, r.feats[1]),
    ];
    let y = B2;
    for (let j = 0; j < 16; j++) {
      let pre = B1[j];
      for (let i = 0; i < 16; i++) pre += W1[i][j] * ((x[i] - MEAN[i]) / SCALE[i]);
      if (pre > 0) y += W2[j] * pre;
    }
    const fut = Math.exp(y) * r.d[13];
    r.score = r.visits + Math.max(1, fut) + 1;
  }

  eligible.sort((a, b) => (b.score - a.score) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  const ranked =
    eligible.length <= 2
      ? eligible.map((r) => r.id)
      : eligible.slice(0, picks).map((r) => r.id);

  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(join(OUTPUT_DIR, caseId + '.out'), JSON.stringify({ ranked }));
}

main();
