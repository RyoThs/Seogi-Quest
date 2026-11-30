// node outils/fiche/produire.mjs <dossier>  → écrit la fiche en Markdown et en PDF.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { NIVEAUX } from '../../js/donnees/niveaux.js';
import { MOTS } from '../../js/donnees/mots.js';
import { ficheProfesseur } from './fiche-professeur.js';
import { POOMSAE } from '../../js/donnees/poomsae.js';
import { VOCABULAIRE } from '../../js/donnees/vocabulaire.js';
import { SCEAUX } from '../../js/logique/sceaux.js';

const dossier = process.argv[2] ?? '.';
const md = ficheProfesseur(NIVEAUX, MOTS, POOMSAE, VOCABULAIRE, SCEAUX);
writeFileSync(`${dossier}/Fiche professeur Seogi Quest.md`, md);

// PDF : petit rendu HTML imprimé par Chromium
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = md.split('\n').map(l => {
  if (l.startsWith('# ')) return `<h1>${esc(l.slice(2))}</h1>`;
  if (l.startsWith('## ')) return `<h2>${esc(l.slice(3))}</h2>`;
  if (l.startsWith('|---')) return '';
  if (l.startsWith('| ')) return '<tr>' + l.slice(2, -2).split(' | ').map(c => `<td>${esc(c)}</td>`).join('') + '</tr>';
  return l ? `<p>${esc(l)}</p>` : '';
}).join('\n').replace(/(<tr>[\s\S]*?<\/tr>)(?=\s*(<h2>|$))/g, m => `<table>${m}</table>`);
const style = 'body{font:11px Inter,Arial,sans-serif;color:#1a1814;margin:24px}h1{font-size:18px}h2{font-size:13px;margin:16px 0 4px;color:#b3262e}table{border-collapse:collapse;width:100%}td{border:1px solid #ccc;padding:4px 6px}tr:first-child td{font-weight:700;background:#f5f2ec}td:last-child{width:30%}h2{break-after:avoid}table{break-inside:auto}';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const nav = await chromium.launch();
const page = await nav.newPage();
await page.setContent(`<!doctype html><meta charset="utf-8"><style>${style}</style>${html}`);
await page.pdf({ path: `${dossier}/Fiche professeur Seogi Quest.pdf`, format: 'A4', margin: { top: '12mm', bottom: '12mm', left: '10mm', right: '10mm' } });
await nav.close();
console.log('fiche écrite dans', dossier);
