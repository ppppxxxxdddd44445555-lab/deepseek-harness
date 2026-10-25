/** Build the recovered Host sources and preserve the release-derived Client. */
import { build } from 'esbuild';
import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url);
await mkdir(new URL('lib/', root), { recursive: true });
await build({
 entryPoints: [fileURLToPath(new URL('src/index.js', root))],
 outfile: fileURLToPath(new URL('lib/index.js', root)),
 tsconfigRaw: {}, bundle: true, platform: 'node', format: 'esm', packages: 'external', sourcemap: true,
});
await copyFile(new URL('src/client.js', root), new URL('lib/client.js', root));
