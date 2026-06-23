/**
 * Gera `src/components/map/leaflet-assets.ts` embutindo o Leaflet (JS + CSS)
 * como base64. Rode após atualizar a versão do pacote `leaflet`:
 *
 *   node scripts/gen-leaflet-assets.js
 *
 * Embutir o Leaflet (em vez de carregá-lo de um CDN) garante que o motor do
 * mapa funcione mesmo sem DNS para CDNs externos. Só os tiles exigem rede.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'node_modules/leaflet/dist/leaflet.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'node_modules/leaflet/dist/leaflet.css'), 'utf8');

const jsB64 = Buffer.from(js, 'utf8').toString('base64');
const cssB64 = Buffer.from(css, 'utf8').toString('base64');

const out = `/**
 * Leaflet 1.9.4 embutido (JS + CSS) como base64.
 *
 * GERADO automaticamente — NÃO editar à mão. Regenerar com:
 *   node scripts/gen-leaflet-assets.js
 *
 * Embutimos o Leaflet no app (em vez de carregar do CDN unpkg) para que o
 * motor do mapa funcione mesmo quando o emulador/dispositivo não consegue
 * resolver DNS de CDNs externos. Apenas os *tiles* do mapa precisam de rede.
 */
/* eslint-disable */
export const LEAFLET_JS_BASE64 = ${JSON.stringify(jsB64)};
export const LEAFLET_CSS_BASE64 = ${JSON.stringify(cssB64)};
`;

fs.writeFileSync(path.join(root, 'src/components/map/leaflet-assets.ts'), out);
console.log('wrote src/components/map/leaflet-assets.ts');
