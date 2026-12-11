import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { db, initDatabaseSchema } from '../server/db.ts';
import { seedSystemMetadata } from '../server/seed.ts';
import { seedEconomicMetadata } from '../server/seedEconomic.ts';
import { seedTransmissionMetadata } from '../server/seedTransmission.ts';
import { seedScenarioLabMetadata } from '../server/seedScenarioLab.ts';
import { seedSensitivityMetadata } from '../server/seedSensitivity.ts';
import { seedOntologyGraphMetadata } from '../server/seedOntologyGraph.ts';
import { ensureInitialSnapshots } from '../server/engines/economicOntologyEngine.ts';
import { seedResearchCopilotMetadata } from '../server/seedResearchCopilot.ts';
import { seedKnowledgeCenterMetadata } from '../server/seedKnowledgeCenter.ts';
import { seedDemographicRegionalMetadata } from '../server/seedDemographicRegional.ts';
import { seedInvestmentDecisionMetadata } from '../server/seedInvestmentDecision.ts';
import { initPinAuthDefaults } from '../server/services/pinAuthService.ts';
import { registerDesktopShutdownHandler } from '../server/routes/authRoutes.ts';
import { apiRouter } from '../server/routes.ts';
import { EMBEDDED_ASSETS } from './.generated-assets.ts';

const decodedAssetCache = new Map<string, { raw: Buffer; gzip: Buffer; contentType: string }>();

function getEmbeddedAsset(requestPath: string): { raw: Buffer; gzip: Buffer; contentType: string } | null {
  const normalized = requestPath.startsWith('/') ? requestPath : `/${requestPath}`;
  const cached = decodedAssetCache.get(normalized);
  if (cached) return cached;

  const entry = EMBEDDED_ASSETS[normalized];
  if (!entry) return null;

  const gzip = Buffer.from(entry.gzipBase64, 'base64');
  const raw = zlib.gunzipSync(gzip);
  const resolved = { raw, gzip, contentType: entry.contentType };
  decodedAssetCache.set(normalized, resolved);
  return resolved;
}

export function initializeDesktopApp(options: {
  onShutdownRequest: () => void;
  fallbackDistDir?: string;
}) {
  initDatabaseSchema();
  initPinAuthDefaults({ clearSessionsOnBoot: true });
  seedSystemMetadata();
  seedEconomicMetadata();
  seedTransmissionMetadata();
  seedScenarioLabMetadata();
  seedSensitivityMetadata();
  seedOntologyGraphMetadata();
  ensureInitialSnapshots();
  seedResearchCopilotMetadata();
  seedKnowledgeCenterMetadata();
  seedDemographicRegionalMetadata();
  seedInvestmentDecisionMetadata();

  registerDesktopShutdownHandler(options.onShutdownRequest);

  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/v1/health', (_req, res) => {
    res.json({
      status: 'ok',
      platform: 'Enterprise Intelligence OS',
      desktopMode: true,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/v1', apiRouter);

  const hasEmbeddedAssets = Object.keys(EMBEDDED_ASSETS).length > 0;

  if (hasEmbeddedAssets) {
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return next();
      }
      if (req.path.startsWith('/api/')) {
        return next();
      }

      const cleanPath = req.path === '/' ? '/index.html' : req.path;
      const asset = getEmbeddedAsset(cleanPath) || getEmbeddedAsset('/index.html');
      if (!asset) {
        return res.status(404).send('Not Found');
      }

      res.setHeader('Content-Type', asset.contentType);
      if (cleanPath.startsWith('/assets/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        res.setHeader('Cache-Control', 'no-cache');
      }

      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      if (acceptEncoding.includes('gzip')) {
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        return res.send(asset.gzip);
      }
      return res.send(asset.raw);
    });
  } else if (options.fallbackDistDir && fs.existsSync(options.fallbackDistDir)) {
    app.use(express.static(options.fallbackDistDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(options.fallbackDistDir!, 'index.html'));
    });
  } else {
    app.get('*', (_req, res) => {
      res.status(503).send('Frontend assets not bundled. Run bun run build:exe to compile.');
    });
  }

  return { app, db };
}

export function triggerEconomicWarmup() {
  try {
    const obsCnt = (
      db.prepare(`SELECT COUNT(*) as cnt FROM economic_observations`).get() as { cnt: number }
    ).cnt;
    if (obsCnt === 0) {
      import('../server/services/economicConnectors.ts')
        .then(async ({ syncWorldBankConnector, syncFrankfurterFxConnector }) => {
          await Promise.allSettled([
            syncWorldBankConnector('SYSTEM_WARMUP'),
            syncFrankfurterFxConnector('SYSTEM_WARMUP'),
          ]);
        })
        .catch(() => {});
    }
  } catch {
    // Ignore warm-up errors on offline machines
  }
}
