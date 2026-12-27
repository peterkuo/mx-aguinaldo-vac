// Minimalist calendar + sun badge icon for MX Aguinaldo & Vacaciones.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const cx = n / 2;
  const cy = n / 2;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const nx = (px - cx) / n;
      const ny = (py - cy) / n;

      // Outer calendar card frame + top header bar + inner percentage/sun glyph
      const inCard = Math.abs(nx) < 0.28 && Math.abs(ny) < 0.26;
      const inHole = Math.abs(nx) < 0.22 && ny > -0.10 && ny < 0.20;
      const isRing = (Math.abs(nx + 0.12) < 0.032 || Math.abs(nx - 0.12) < 0.032) && ny > -0.32 && ny < -0.22;
      const rDot = Math.hypot(nx, ny - 0.05);
      const isSun = rDot < 0.075;
      const isCheck =
        (Math.abs(nx - (-0.08 + (ny - 0.08))) < 0.022 && nx >= -0.09 && nx <= -0.02 && ny >= 0.03 && ny <= 0.13);

      const ink = (inCard && !inHole) || isRing || isSun || isCheck;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x285441, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
