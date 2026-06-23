// Genera build/icon.png (512x512) usato da electron-builder per l'eseguibile e
// l'installer. Riusa il disegno di src/icon.js.

const fs = require('fs');
const path = require('path');
const { buildIcon } = require('../src/icon');

const outDir = path.join(__dirname, '..', 'build');
fs.mkdirSync(outDir, { recursive: true });

const png = buildIcon(512);
const outPath = path.join(outDir, 'icon.png');
fs.writeFileSync(outPath, png);
console.log('Icona scritta:', outPath, '(' + png.length + ' byte)');
