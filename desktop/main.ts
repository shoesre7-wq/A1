import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import dotenv from 'dotenv';

function isDirWritable(dirPath: string): boolean {
  try {
    fs.mkdirSync(dirPath, { recursive: true });
    const probe = path.join(dirPath, `.write-test-${process.pid}`);
    fs.writeFileSync(probe, 'ok');
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

function resolveDataDir(exeDir: string): string {
  if (process.env.EIOS_DATA_DIR) {
    const custom = path.resolve(process.env.EIOS_DATA_DIR);
    fs.mkdirSync(custom, { recursive: true });
    return custom;
  }

  const portableDir = path.join(exeDir, 'eios-data');
  if (isDirWritable(portableDir)) {
    return portableDir;
  }

  const fallbackRoot =
    process.platform === 'win32'
      ? process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local')
      : os.homedir();
  const fallbackDir = path.join(fallbackRoot, process.platform === 'win32' ? 'EIOS' : '.eios');
  fs.mkdirSync(fallbackDir, { recursive: true });
  return fallbackDir;
}

function createLogger(dataDir: string) {
  const logFile = path.join(dataDir, 'eios-desktop.log');
  return (level: 'INFO' | 'WARN' | 'ERROR', message: string) => {
    const line = `[${new Date().toISOString()}] [${level}] ${message}\n`;
    try {
      fs.appendFileSync(logFile, line);
    } catch {
      // Ignore file log failure
    }
    if (level === 'ERROR') {
      console.error(line.trim());
    } else {
      console.log(line.trim());
    }
  };
}

function findAvailablePort(startPort: number, host: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const tryPort = (port: number) => {
      if (port > startPort + 50) {
        reject(new Error(`Tidak menemukan port lokal yang tersedia (${startPort}–${startPort + 50}).`));
        return;
      }
      const tester = net.createServer();
      tester.once('error', () => {
        tester.close(() => tryPort(port + 1));
      });
      tester.once('listening', () => {
        tester.close(() => resolve(port));
      });
      tester.listen(port, host);
    };
    tryPort(startPort);
  });
}

function findWindowsAppBrowser(): string | null {
  const pf = process.env['ProgramFiles'] || 'C:\\Program Files';
  const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  const localAppData = process.env['LOCALAPPDATA'] || '';

  const candidates = [
    path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    localAppData ? path.join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe') : '',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function launchDesktopWindow(
  url: string,
  dataDir: string,
  log: (level: 'INFO' | 'WARN' | 'ERROR', msg: string) => void,
  onDedicatedWindowClosed: () => void
) {
  if (process.platform === 'win32') {
    const browserExe = findWindowsAppBrowser();
    if (browserExe) {
      const profileDir = path.join(dataDir, 'webview-profile');
      try {
        fs.mkdirSync(profileDir, { recursive: true });
      } catch {
        // Ignore profile dir errors
      }
      const startedAt = Date.now();
      log('INFO', `Membuka jendela aplikasi desktop via ${browserExe} (${url})`);
      const child = spawn(
        browserExe,
        [
          `--app=${url}`,
          `--user-data-dir=${profileDir}`,
          '--window-size=1440,900',
          '--no-first-run',
          '--no-default-browser-check',
        ],
        {
          detached: false,
          stdio: 'ignore',
          windowsHide: false,
        }
      );

      child.on('exit', () => {
        const elapsedMs = Date.now() - startedAt;
        if (elapsedMs >= 4000) {
          log('INFO', 'Jendela aplikasi desktop ditutup oleh pengguna. Mematikan server lokal...');
          onDedicatedWindowClosed();
        } else {
          log('INFO', 'Browser app meneruskan jendela ke proses aktif; server tetap berjalan.');
        }
      });

      child.on('error', (err) => {
        log('WARN', `Gagal membuka mode app (${err.message}); fallback ke browser default.`);
        spawn('cmd.exe', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
      });
      return;
    }

    log('INFO', `Membuka browser default Windows ke ${url}`);
    spawn('cmd.exe', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
    return;
  }

  if (process.platform === 'darwin') {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    return;
  }

  spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
}

async function checkExistingInstance(instanceFile: string): Promise<string | null> {
  if (!fs.existsSync(instanceFile)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(instanceFile, 'utf8')) as { url?: string };
    if (!parsed?.url) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(`${parsed.url}/api/v1/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      return parsed.url;
    }
  } catch {
    // Stale lock file
  }
  try {
    fs.unlinkSync(instanceFile);
  } catch {
    // Ignore cleanup errors
  }
  return null;
}

async function main() {
  const noBrowser = process.env.EIOS_NO_BROWSER === '1' || process.argv.includes('--no-browser');
  const exeDir = path.dirname(process.execPath);
  const dataDir = resolveDataDir(exeDir);
  const log = createLogger(dataDir);

  // Configure runtime environment BEFORE loading database module
  process.env.EIOS_DATA_DIR = dataDir;
  process.env.EIOS_DESKTOP_MODE = '1';
  process.env.NODE_ENV = 'production';

  for (const envCandidate of [path.join(exeDir, '.env'), path.join(dataDir, '.env')]) {
    if (fs.existsSync(envCandidate)) {
      dotenv.config({ path: envCandidate, override: false });
    }
  }

  const instanceFile = path.join(dataDir, 'instance.json');
  const existingUrl = await checkExistingInstance(instanceFile);
  if (existingUrl) {
    log('INFO', `Instansi EIOS sudah berjalan di ${existingUrl}. Membuka jendela aplikasi...`);
    if (!noBrowser) {
      launchDesktopWindow(existingUrl, dataDir, log, () => {});
    }
    return;
  }

  const host = process.env.HOST || '127.0.0.1';
  const preferredPort = Number(process.env.PORT || 3000);
  const port = await findAvailablePort(preferredPort, host);
  const url = `http://${host === '0.0.0.0' ? '127.0.0.1' : host}:${port}`;

  let serverRef: ReturnType<typeof import('express')>['listen'] extends (...a: any[]) => infer R ? R | null : any = null;
  let dbRef: { exec: (sql: string) => void; close: () => void } | null = null;
  let shuttingDown = false;

  const gracefulShutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    log('INFO', 'Menjalankan shutdown aman EIOS Desktop...');
    try {
      if (fs.existsSync(instanceFile)) {
        fs.unlinkSync(instanceFile);
      }
    } catch {
      // Ignore instance file removal error
    }
    try {
      dbRef?.exec('PRAGMA wal_checkpoint(TRUNCATE);');
      dbRef?.close();
    } catch {
      // Ignore DB close errors
    }
    if (serverRef) {
      serverRef.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 1500).unref();
    } else {
      process.exit(0);
    }
  };

  process.once('SIGINT', gracefulShutdown);
  process.once('SIGTERM', gracefulShutdown);

  const { initializeDesktopApp, triggerEconomicWarmup } = await import('./bootstrapServer.ts');
  const { app, db } = initializeDesktopApp({
    onShutdownRequest: gracefulShutdown,
    fallbackDistDir: path.resolve(process.cwd(), 'dist'),
  });
  dbRef = db;

  serverRef = app.listen(port, host, () => {
    log('INFO', `Enterprise Intelligence OS Desktop aktif di ${url} (Data: ${dataDir})`);
    try {
      fs.writeFileSync(
        instanceFile,
        JSON.stringify({ pid: process.pid, port, url, startedAt: new Date().toISOString() }, null, 2)
      );
    } catch {
      // Ignore lock file write errors
    }

    triggerEconomicWarmup();

    if (!noBrowser) {
      launchDesktopWindow(url, dataDir, log, gracefulShutdown);
    }
  });
}

main().catch((err) => {
  console.error('Fatal desktop startup error:', err);
  process.exit(1);
});
