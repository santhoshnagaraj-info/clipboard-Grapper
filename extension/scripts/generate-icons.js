const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function createPng(width, height, drawFn) {
  // CRC32 table
  const crcTable = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      if (c & 1) {
        c = 0xedb88320 ^ (c >>> 1);
      } else {
        c = c >>> 1;
      }
    }
    crcTable[n] = c;
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const len = data.length;
    const buf = Buffer.alloc(len + 12);
    buf.writeUInt32BE(len, 0);
    buf.write(type, 4, 4, 'ascii');
    data.copy(buf, 8);
    const typeAndData = buf.subarray(4, len + 8);
    buf.writeUInt32BE(crc32(typeAndData), len + 8);
    return buf;
  }

  // Header: 8 bytes
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData.writeUInt8(8, 8); // bit depth
  ihdrData.writeUInt8(6, 9); // RGBA
  ihdrData.writeUInt8(0, 10); // compression
  ihdrData.writeUInt8(0, 11); // filter
  ihdrData.writeUInt8(0, 12); // interlace
  const ihdr = makeChunk('IHDR', ihdrData);

  // Raw image scanlines
  const rowBytes = width * 4;
  const rawData = Buffer.alloc(height * (rowBytes + 1));

  for (let y = 0; y < height; y++) {
    const rowOffset = y * (rowBytes + 1);
    rawData.writeUInt8(0, rowOffset); // filter type: None

    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;
      const [r, g, b, a] = drawFn(x, y, width, height);
      rawData.writeUInt8(r, pixelOffset);
      rawData.writeUInt8(g, pixelOffset + 1);
      rawData.writeUInt8(b, pixelOffset + 2);
      rawData.writeUInt8(a, pixelOffset + 3);
    }
  }

  const compressed = zlib.deflateSync(rawData);
  const idat = makeChunk('IDAT', compressed);
  const iend = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdr, idat, iend]);
}

// Draw a modern ClipCatch icon: Rounded square with indigo/blue background and white arrow/catch symbol
function drawIcon(x, y, w, h) {
  const cx = w / 2;
  const cy = h / 2;
  const radius = w * 0.44;

  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Rounded rectangle / circle mask
  if (dist > radius) {
    return [0, 0, 0, 0]; // Transparent outside
  }

  // Gradient background: Electric Blue to Indigo (#2563EB to #4F46E5)
  const normY = y / h;
  const rBg = Math.round(37 * (1 - normY) + 79 * normY);
  const gBg = Math.round(99 * (1 - normY) + 70 * normY);
  const bBg = Math.round(235 * (1 - normY) + 229 * normY);

  // Icon symbol: Downward download arrow + catch cup/tray
  const nx = (x - cx) / (w * 0.5);
  const ny = (y - cy) / (h * 0.5);

  let isSymbol = false;

  // Arrow stem
  if (Math.abs(nx) <= 0.18 && ny >= -0.55 && ny <= 0.1) {
    isSymbol = true;
  }
  // Arrow head (downward triangle)
  if (ny >= -0.05 && ny <= 0.35) {
    const arrowWidthAtY = 0.55 * (1 - (ny - -0.05) / 0.4);
    if (Math.abs(nx) <= arrowWidthAtY) {
      isSymbol = true;
    }
  }
  // Bottom catch tray
  if (ny >= 0.45 && ny <= 0.65 && Math.abs(nx) <= 0.65) {
    isSymbol = true;
  }

  if (isSymbol) {
    return [255, 255, 255, 255]; // Crisp white icon
  }

  return [rBg, gBg, bBg, 255];
}

const iconsDir = path.join(__dirname, '..', 'public', 'icons');
fs.mkdirSync(iconsDir, { recursive: true });

[16, 48, 128].forEach((size) => {
  const pngBuf = createPng(size, size, drawIcon);
  const filePath = path.join(iconsDir, `icon-${size}.png`);
  fs.writeFileSync(filePath, pngBuf);
  console.log(`Generated ${filePath} (${pngBuf.length} bytes)`);
});
