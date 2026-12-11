import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DESKTOP_DIR = path.join(ROOT_DIR, 'desktop');
const GENERATED_ASSETS_FILE = path.join(DESKTOP_DIR, '.generated-assets.ts');
const ICON_FILE = path.join(DESKTOP_DIR, 'eios-icon.ico');
const RELEASE_DIR = path.join(ROOT_DIR, 'release');

const STUB_CONTENT = `// Auto-populated by scripts/build-exe.ts during standalone executable compilation.
// Keep this empty stub in source control.
export interface EmbeddedAssetEntry {
  contentType: string;
  gzipBase64: string;
}

export const EMBEDDED_ASSETS: Record<string, EmbeddedAssetEntry> = {};
`;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

/**
 * Generates a crisp 256x256 PNG-in-ICO Windows icon with the EIOS slate/sky layered mark.
 */
function ensureWindowsIcon(targetPath: string) {
  if (fs.existsSync(targetPath)) return;

  const size = 256;
  const raw = Buffer.alloc((size * 4 + 1) * size);

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter type 0
    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 4;
      const nx = (x - size / 2) / (size / 2);
      const ny = (y - size / 2) / (size / 2);

      // Rounded square mask
      const rx = Math.max(0, Math.abs(nx) - 0.72);
      const ry = Math.max(0, Math.abs(ny) - 0.72);
      const cornerDist = Math.hypot(rx, ry);
      if (cornerDist > 0.24) {
        raw[px] = 0;
        raw[px + 1] = 0;
        raw[px + 2] = 0;
        raw[px + 3] = 0;
        continue;
      }

      // Deep navy-slate gradient background
      let r = Math.round(11 + (1 - (ny + 1) / 2) * 14);
      let g = Math.round(23 + (1 - (ny + 1) / 2) * 26);
      let b = Math.round(46 + (1 - (ny + 1) / 2) * 44);
      const a = 255;

      // Subtle inner border
      if (cornerDist > 0.215) {
        r = 56;
        g = 189;
        b = 248;
      }

      // Three layered isometric diamonds (EIOS Layers emblem)
      const inDiamond = (cy: number, scaleX: number, scaleY: number) =>
        Math.abs(nx) / scaleX + Math.abs(ny - cy) / scaleY <= 1;

      const onBottomLayer = inDiamond(0.28, 0.54, 0.22) && !inDiamond(0.18, 0.52, 0.2);
      const onMidLayer = inDiamond(0.05, 0.54, 0.22) && !inDiamond(-0.05, 0.52, 0.2);
      const onTopLayer = inDiamond(-0.22, 0.52, 0.22);

      if (onTopLayer) {
        r = 56;
        g = 189;
        b = 248; // sky-400
      } else if (onMidLayer) {
        r = 14;
        g = 165;
        b = 233; // sky-500
      } else if (onBottomLayer) {
        r = 3;
        g = 105;
        b = 161; // sky-700
      }

      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = a;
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

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);

  // Wrap PNG inside a standard Windows ICO container (width/height 0 means 256px)
  const icoHeader = Buffer.alloc(6 + 16);
  icoHeader.writeUInt16LE(0, 0); // reserved
  icoHeader.writeUInt16LE(1, 2); // icon type
  icoHeader.writeUInt16LE(1, 4); // 1 image
  icoHeader[6] = 0; // 256px width
  icoHeader[7] = 0; // 256px height
  icoHeader[8] = 0; // color palette
  icoHeader[9] = 0; // reserved
  icoHeader.writeUInt16LE(1, 10); // color planes
  icoHeader.writeUInt16LE(32, 12); // bpp
  icoHeader.writeUInt32LE(png.length, 14); // image size
  icoHeader.writeUInt32LE(22, 18); // image offset

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, Buffer.concat([icoHeader, png]));
}

function collectFiles(dir: string, baseDir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(baseDir, full).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      if (rel === 'assets/aistudio') continue;
      results.push(...collectFiles(full, baseDir));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function generateEmbeddedAssetsFile() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ directory not found after Vite build.');
  }
  const files = collectFiles(DIST_DIR, DIST_DIR).sort();
  const lines: string[] = [
    '// Auto-generated by scripts/build-exe.ts — do not edit manually.',
    'export interface EmbeddedAssetEntry {',
    '  contentType: string;',
    '  gzipBase64: string;',
    '}',
    '',
    'export const EMBEDDED_ASSETS: Record<string, EmbeddedAssetEntry> = {',
  ];

  let rawBytes = 0;
  let gzipBytes = 0;

  for (const file of files) {
    const rel = '/' + path.relative(DIST_DIR, file).replace(/\\/g, '/');
    const ext = path.extname(file).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const raw = fs.readFileSync(file);
    const gzip = zlib.gzipSync(raw, { level: 9 });
    rawBytes += raw.length;
    gzipBytes += gzip.length;
    lines.push(
      `  ${JSON.stringify(rel)}: { contentType: ${JSON.stringify(contentType)}, gzipBase64: ${JSON.stringify(gzip.toString('base64'))} },`
    );
  }

  lines.push('};', '');
  fs.writeFileSync(GENERATED_ASSETS_FILE, lines.join('\n'), 'utf8');
  console.log(
    `Packed ${files.length} frontend assets (${(rawBytes / 1024 / 1024).toFixed(2)} MB raw -> ${(gzipBytes / 1024 / 1024).toFixed(2)} MB gzip)`
  );
}

function runCmd(cmd: string, args: string[], env: NodeJS.ProcessEnv) {
  const res = spawnSync(cmd, args, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    env,
  });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(`Command failed (${res.status}): ${cmd} ${args.join(' ')}`);
  }
}

function main() {
  const args = process.argv.slice(2);
  const targetArg = args.find((a) => a.startsWith('--target='))?.split('=')[1] || 'windows';
  const keepConsole = args.includes('--console');

  const bunHome = path.join(os.homedir(), '.bun');
  const bunCache = path.join(bunHome, 'install', 'cache');
  fs.mkdirSync(bunCache, { recursive: true });
  fs.mkdirSync(RELEASE_DIR, { recursive: true });

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    BUN_INSTALL: process.env.BUN_INSTALL && fs.existsSync(process.env.BUN_INSTALL) ? bunHome : bunHome,
    BUN_INSTALL_CACHE_DIR: bunCache,
  };

  console.log('1/3 Building production frontend with Vite...');
  runCmd('npx', ['vite', 'build'], env);

  console.log('2/3 Generating icon and packing frontend assets...');
  ensureWindowsIcon(ICON_FILE);
  generateEmbeddedAssetsFile();

  try {
    const isWindows = targetArg === 'windows' || targetArg === 'win' || targetArg === 'bun-windows-x64';
    const bunTarget = isWindows ? 'bun-windows-x64' : 'bun-linux-x64';
    const outFile = isWindows
      ? path.join(RELEASE_DIR, keepConsole ? 'EIOS-Platform-win-x64-console.exe' : 'EIOS-Platform-win-x64.exe')
      : path.join(RELEASE_DIR, 'EIOS-Platform-linux-x64');

    const compileArgs = [
      'build',
      '--compile',
      `--target=${bunTarget}`,
      '--minify',
      path.join(DESKTOP_DIR, 'main.ts'),
      '--outfile',
      outFile,
    ];

    if (isWindows && process.platform === 'win32') {
      compileArgs.push(`--windows-icon=${ICON_FILE}`);
      if (!keepConsole) {
        compileArgs.push('--windows-hide-console');
      }
    } else if (isWindows) {
      console.log(
        '  Note: Cross-compiling from non-Windows host — PE icon/hide-console flags apply when built on Windows (see .github/workflows/build-exe.yml).'
      );
    }

    console.log(`3/3 Compiling standalone executable (${bunTarget}) -> ${path.relative(ROOT_DIR, outFile)}...`);
    runCmd('bun', compileArgs, env);

    const stat = fs.statSync(outFile);
    const sha256 = crypto.createHash('sha256').update(fs.readFileSync(outFile)).digest('hex');
    console.log(`\nBuild complete!`);
    console.log(`  Output : ${outFile}`);
    console.log(`  Size   : ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`  SHA256 : ${sha256}`);
  } finally {
    fs.writeFileSync(GENERATED_ASSETS_FILE, STUB_CONTENT, 'utf8');
  }
}

main();
