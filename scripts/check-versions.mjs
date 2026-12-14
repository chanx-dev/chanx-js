// The major is contract * 100 + api (https://chanx.dev/#versions), and api starts at 1:
// refuse a major ending in 00. CHANX_NEW_CONTRACT=1 skips the check.
import { readdir, readFile } from 'node:fs/promises';

const packagesDir = new URL('../packages/', import.meta.url);

const bad = [];
for (const dir of await readdir(packagesDir)) {
  const manifest = await readFile(new URL(`${dir}/package.json`, packagesDir), 'utf-8')
    .then(JSON.parse)
    .catch(() => null);
  if (!manifest || manifest.private) continue;
  const major = Number(manifest.version.split('.')[0]);
  if (major > 0 && major % 100 === 0) bad.push(`${manifest.name}@${manifest.version}`);
}

if (bad.length > 0 && process.env.CHANX_NEW_CONTRACT !== '1') {
  console.error(
    `The major version is contract * 100 + api, and api starts at 1:\n  ${bad.join('\n  ')}\n` +
      'A multiple of 100 would read as the next contract. See docs/design.md, "Versions".',
  );
  process.exit(1);
}
