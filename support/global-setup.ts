import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { startStaticServer } from './static-server';

/**
 * Im Offline-Modus liefert ein kleiner Server die lokale Kopie der Pirate App
 * aus `app/` aus, genau wie der echte Server. Sonst passiert hier nichts.
 */
export default async function globalSetup(): Promise<(() => Promise<void>) | void> {
  if (process.env.OFFLINE !== '1' || process.env.BASE_URL) return;

  const root = join(process.cwd(), 'app');
  if (!existsSync(join(root, 'index.html'))) {
    throw new Error('Keine lokale Kopie der Pirate App gefunden. Erst `npm run offline:prepare` ausführen (mit Internet).');
  }

  const server = await startStaticServer(root, '127.0.0.1', 4173);
  console.error('⚓ Offline-Modus: Pirate App läuft unter http://127.0.0.1:4173');
  return () =>
    new Promise<void>((resolve) => {
      server.closeAllConnections();
      server.close(() => resolve());
    });
}
