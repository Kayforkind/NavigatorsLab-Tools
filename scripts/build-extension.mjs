#!/usr/bin/env node
/**
 * Builds deterministic, store-ready Manifest V3 ZIP packages for:
 *   - Mozilla Add-ons (Firefox AMO, $0 fee): dist/downloads/navigatorslab-studio-firefox.zip
 *   - Microsoft Edge Add-ons ($0 fee):       dist/downloads/navigatorslab-studio-edge.zip
 * Generates crisp 16x16, 48x48, and 128x128 RGBA PNG icons using Node's built-in zlib.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const EXT_DIR = path.join(ROOT, "browser-extension");
const OUT_DIR = path.join(ROOT, "dist", "downloads");

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function generateStudioIconPng(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const radius = size * 0.22;
  const cx = size / 2;
  const cy = size / 2;

  for (let y = 0; y < size; y += 1) {
    const rowOff = y * (size * 4 + 1);
    raw[rowOff] = 0; // filter None
    for (let x = 0; x < size; x += 1) {
      const px = rowOff + 1 + x * 4;
      // Rounded square mask
      const dx = Math.max(0, Math.abs(x + 0.5 - cx) - (size / 2 - radius));
      const dy = Math.max(0, Math.abs(y + 0.5 - cy) - (size / 2 - radius));
      const inBox = dx * dx + dy * dy <= radius * radius;
      if (!inBox) {
        raw[px] = 0;
        raw[px + 1] = 0;
        raw[px + 2] = 0;
        raw[px + 3] = 0;
        continue;
      }

      // Base navy gradient (#0a1a32 -> #050b18)
      const t = (x + y) / (2 * size);
      let r = Math.round(10 * (1 - t) + 6 * t);
      let g = Math.round(28 * (1 - t) + 15 * t);
      let b = Math.round(54 * (1 - t) + 32 * t);

      // Subtle teal border glow
      const nx = (x + 0.5) / size;
      const ny = (y + 0.5) / size;

      // Crisp geometric prism / chevron (NavigatorsLab mark)
      const apexX = 0.5;
      const apexY = 0.24;
      const baseY = 0.76;
      const leftX = 0.22;
      const rightX = 0.78;
      const stroke = 0.085;

      // Distance from point to segment helper
      const distSeg = (x1, y1, x2, y2) => {
        const vx = x2 - x1;
        const vy = y2 - y1;
        const wx = nx - x1;
        const wy = ny - y1;
        const c1 = wx * vx + wy * vy;
        if (c1 <= 0) return Math.hypot(nx - x1, ny - y1);
        const c2 = vx * vx + vy * vy;
        if (c2 <= c1) return Math.hypot(nx - x2, ny - y2);
        const bProj = c1 / c2;
        return Math.hypot(nx - (x1 + bProj * vx), ny - (y1 + bProj * vy));
      };

      const dLeft = distSeg(leftX, baseY, apexX, apexY);
      const dRight = distSeg(apexX, apexY, rightX, baseY);
      const dApex = Math.hypot(nx - apexX, ny - apexY);

      if (dApex <= 0.085) {
        // Teal apex beacon (#2dd4bf)
        r = 45;
        g = 212;
        b = 191;
      } else if (dLeft <= stroke / 2 || dRight <= stroke / 2) {
        // Sky-cyan prism stroke (#38bdf8 -> #5eead4)
        r = Math.round(56 * (1 - ny) + 94 * ny);
        g = Math.round(189 * (1 - ny) + 234 * ny);
        b = Math.round(248 * (1 - ny) + 212 * ny);
      }

      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

async function buildTarget(browserName, manifestFile, icons) {
  const zip = new JSZip();
  const manifestRaw = fs.readFileSync(path.join(EXT_DIR, manifestFile), "utf8");
  JSON.parse(manifestRaw); // validate JSON
  zip.file("manifest.json", manifestRaw);

  for (const f of ["background.js", "popup.html", "popup.css", "popup.js"]) {
    zip.file(f, fs.readFileSync(path.join(EXT_DIR, f), "utf8"));
  }
  for (const [size, pngBuf] of icons.entries()) {
    zip.file(`icons/icon-${size}.png`, pngBuf);
  }

  const outZip = path.join(OUT_DIR, `navigatorslab-studio-${browserName}.zip`);
  const buf = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } });
  fs.writeFileSync(outZip, buf);
  return { outZip, bytes: buf.length };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const icons = new Map([
    [16, generateStudioIconPng(16)],
    [48, generateStudioIconPng(48)],
    [128, generateStudioIconPng(128)],
  ]);

  const ff = await buildTarget("firefox", "manifest.firefox.json", icons);
  const edge = await buildTarget("edge", "manifest.edge.json", icons);
  console.log(
    `build-extension: built Firefox (${ff.bytes} B) and Edge (${edge.bytes} B) MV3 bundles in ${OUT_DIR}`,
  );
}

main().catch((err) => {
  console.error("build-extension failed:", err);
  process.exit(1);
});
