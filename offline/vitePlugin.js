import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const hash = content => createHash('sha256').update(content).digest('base64');

// Every browser with service workers uses the .woff2 fonts instead of .woff.
const isNeeded = path => !/(\.woff|\.map|robots\.txt|sw\.js)$/.test(path);

// Adds sw.js to the build, listing the files to keep for offline use.
export default function offline() {
  let outDir;

  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const files = Object.fromEntries(
        readdirSync(outDir, { recursive: true, withFileTypes: true })
          .filter(entry => entry.isFile())
          .map(entry => join(entry.parentPath, entry.name))
          .filter(isNeeded)
          .sort()
          .map(path => {
            const url = path.slice(outDir.length).replaceAll('\\', '/');

            return [url === '/index.html' ? '/' : url, `sha256-${hash(readFileSync(path))}`];
          }),
      );
      const source = readFileSync(join(import.meta.dirname, 'serviceWorker.js'), 'utf8');
      const list = JSON.stringify(files, null, 2);
      const version = createHash('sha256').update(list + source).digest('hex').slice(0, 12);

      writeFileSync(join(outDir, 'sw.js'), `const version = '${version}';\nconst files = ${list};\n\n${source}`);
    },
  };
}
