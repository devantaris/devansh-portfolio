/* Visual configuration for each body. Facts live in index.html as real DOM text;
   this file only says how each world looks and where it orbits.
   Moons are the curated stack tags from data/projects.json (blueprint.tags). */

export const STAR = { id: 'star', name: 'Devansh Kumar', metric: 'Backend · applied ML', r: 3.0, hue: '#ffb45e' };

export const PLANETS = [
  {
    id: 'mari', name: 'MARI', metric: '0.9851 ROC-AUC',
    type: 0, r: 1.55, a: 9.6, e: 0.05, inc: 0.03, node: 0.3, phase: 5.75, tilt: 0.12, spin: 0.09, seed: 1.3,
    c: ['#04283c', '#1aa3c2', '#c9fbff'], atmo: '#4fe3ff', band: 5.5, turb: 1.6, storm: true,
    moonColor: '#9fdcec', moons: ['XGBoost', 'Isolation Forest', 'Dempster-Shafer', 'SHAP', 'FastAPI'],
  },
  {
    id: 'ledgerswitch', name: 'LedgerSwitch', metric: '147 TPS · 0% errors',
    type: 0, r: 1.3, a: 14.2, e: 0.07, inc: -0.04, node: 1.7, phase: 1.15, tilt: 0.42, spin: 0.07, seed: 4.1,
    c: ['#3b2108', '#c98a32', '#ffe3ae'], atmo: '#ffb347', band: 9.0, turb: 0.6,
    ring: [1.45, 2.45], ringColor: '#e9c991',
    moonColor: '#e7c9a0', moons: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Kafka', 'Redis', 'Resilience4j'],
  },
  {
    id: 'legaliq', name: 'LegalIQ', metric: '+69.4% Recall@1',
    type: 1, r: 1.18, a: 18.6, e: 0.04, inc: 0.05, node: 2.6, phase: 3.0, tilt: 0.4, spin: 0.12, seed: 7.7,
    c: ['#0b4a6b', '#4f7d34', '#d9d6a0'], atmo: '#78cfff',
    moonColor: '#c9d7b0', moons: ['FastAPI', 'pgvector', 'BM25', 'Redis', 'Ollama', 'vLLM'],
  },
  {
    id: 'vivek', name: 'Vivek', metric: 'Hinglish 55% → 90%',
    type: 0, r: 1.42, a: 23.0, e: 0.06, inc: -0.03, node: 4.0, phase: 0.05, tilt: 0.25, spin: 0.08, seed: 2.9,
    c: ['#1a0633', '#7d33d6', '#f0c9ff'], atmo: '#c77dff', band: 3.2, turb: 3.0,
    moonColor: '#d6b8f0', moons: ['PyTorch', 'Qwen2.5 LoRA', 'GRPO / DPO', 'MuRIL', 'FastAPI'],
  },
  {
    id: 'cryptoflow', name: 'CryptoFlow', metric: '~120 MB/s · 7/7 blocked',
    type: 2, r: 1.0, a: 27.4, e: 0.05, inc: 0.06, node: 5.1, phase: 2.15, tilt: 0.15, spin: 0.1, seed: 5.5,
    c: ['#0d0504', '#3b1a12', '#ff6a1f'], atmo: '#ff7a3d',
    moonColor: '#b39a90', moons: ['AES-256-GCM', 'RSA-OAEP', 'HMAC-SHA-256', 'DICOM'],
  },
  {
    id: 'satyalabel', name: 'SatyaLabel', metric: 'SIH 2026',
    type: 3, r: 0.92, a: 31.6, e: 0.05, inc: -0.05, node: 0.9, phase: 4.95, tilt: 0.6, spin: 0.11, seed: 9.2,
    c: ['#6f98b0', '#eef7fc', '#5ec2f0'], atmo: '#bde9ff',
    ring: [1.6, 2.05], ringColor: '#cfe9f7',
    moonColor: '#d5e6ef', moons: ['Flutter', 'OpenCV', 'Celery', 'Redis', 'PostGIS', 'Docker'],
  },
];

/* Smaller bodies riding in the outer belt. */
export const MINOR = [
  { id: 'edusupervision', name: 'EduSupervision', metric: 'pgvector search', r: 0.52, a: 36.4, phase: 0.75, seed: 11.1, c: ['#3a4434', '#a3ae8f'], atmo: '#a0ff60', squash: [1, 0.82, 0.92] },
  { id: 'grindos', name: 'GrindOS', metric: '332 problems', r: 0.44, a: 37.8, phase: 2.0, seed: 12.7, c: ['#2b3a44', '#8fb3c4'], atmo: '#7fe6ff', squash: [1.15, 0.85, 0.9] },
  { id: 'deadlinewatch', name: 'DeadlineWatch', metric: '5-min polling', r: 0.4, a: 36.9, phase: 3.35, seed: 13.9, c: ['#44351f', '#c4a576'], atmo: '#ffc06b', squash: [0.95, 0.9, 1.1] },
  { id: 'skillsync', name: 'SkillSync', metric: '85% creator share', r: 0.46, a: 38.4, phase: 4.45, seed: 15.3, c: ['#2f3346', '#9ea6cc'], atmo: '#9fb4ff', squash: [1.1, 0.95, 0.85] },
  { id: 'biome', name: 'Biome', metric: '30+ achievements', r: 0.48, a: 37.2, phase: 5.55, seed: 16.8, c: ['#2f3f2a', '#8fb07a'], atmo: '#a0ff60', squash: [0.9, 1.0, 1.08] },
];

/* The easter egg: a long-period comet that turns out to be a book. */
export const COMET = {
  id: 'comet', name: 'Uncatalogued object', found: 'Simply Universe', metric: 'unlisted',
  a: 34, e: 0.6, inc: 0.5, node: 2.4, period: 150, nu: -1.15,
};
