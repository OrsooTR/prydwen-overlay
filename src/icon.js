// Genera a runtime una piccola icona PNG (per tray e finestra) senza file binari.
// Disegna un quadrato con angoli arrotondati e una "P" stilizzata.

const zlib = require('zlib');

const CRC_TABLE = (() => {
  const table = new Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

// Costruisce un PNG RGBA da una funzione pixel (x,y) -> [r,g,b,a].
function makePng(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  let p = 0;
  for (let y = 0; y < size; y++) {
    raw[p++] = 0; // filtro "none" per riga
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x, y);
      raw[p++] = r;
      raw[p++] = g;
      raw[p++] = b;
      raw[p++] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

function buildIcon(size = 32) {
  const radius = size * 0.22;
  const bg = [123, 108, 255]; // viola accento
  const fg = [255, 255, 255];

  const inRoundedRect = (x, y) => {
    const minX = radius, maxX = size - radius;
    const minY = radius, maxY = size - radius;
    let cx = x, cy = y;
    if (x < minX) cx = minX; else if (x > maxX) cx = maxX;
    if (y < minY) cy = minY; else if (y > maxY) cy = maxY;
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= radius * radius;
  };

  // "P" disegnata con coordinate normalizzate.
  const inLetterP = (x, y) => {
    const nx = x / size, ny = y / size;
    const stem = nx > 0.32 && nx < 0.45 && ny > 0.28 && ny < 0.74;
    const bowlOuter =
      Math.pow((nx - 0.45) / 0.26, 2) + Math.pow((ny - 0.42) / 0.16, 2) <= 1;
    const bowlInner =
      Math.pow((nx - 0.45) / 0.13, 2) + Math.pow((ny - 0.42) / 0.07, 2) <= 1;
    return stem || (bowlOuter && !bowlInner && nx > 0.4);
  };

  return makePng(size, (x, y) => {
    if (!inRoundedRect(x, y)) return [0, 0, 0, 0];
    if (inLetterP(x, y)) return [fg[0], fg[1], fg[2], 255];
    return [bg[0], bg[1], bg[2], 255];
  });
}

module.exports = { buildIcon };
