import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';

const CONTENT_TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

function isFile(path: string): boolean {
  return existsSync(path) && statSync(path).isFile();
}

/**
 * Copied from pirateApp (e2e/helpers/static-server.ts). Resolves a request
 * path the same way the Apache of app.urbanpirate.de does:
 * dotfiles are hidden, extensionless routes map to `<route>.html`, and
 * directories are never listed. Returns null when Apache would answer 404.
 */
export function resolveStaticFile(root: string, pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  if (/\/\.(?!well-known\/)/.test(decoded)) return null;

  const target = normalize(join(root, decoded));
  if (target !== root && !target.startsWith(`${root}${sep}`)) return null;

  if (decoded === '/') return isFile(join(root, 'index.html')) ? join(root, 'index.html') : null;
  if (isFile(target)) return target;

  const route = target.replace(/[\\/]+$/, '');
  return isFile(`${route}.html`) ? `${route}.html` : null;
}

/**
 * Serve the static export from `root` on `host:port`, mirroring the Apache
 * rules the deployed site relies on, including `no-cache` for /api/.
 */
export function startStaticServer(root: string, host: string, port: number): Promise<Server> {
  const server = createServer((req, res) => {
    const { pathname } = new URL(req.url ?? '/', 'http://localhost');
    const file = resolveStaticFile(root, pathname);
    const status = file ? 200 : 404;
    const body = file ?? join(root, '404.html');

    res.writeHead(status, {
      'Content-Type': CONTENT_TYPES[extname(body)] ?? 'application/octet-stream',
      ...(pathname.startsWith('/api/') ? { 'Cache-Control': 'no-cache' } : {}),
    });
    createReadStream(body).pipe(res);
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve(server));
  });
}
