/** Register the five packaged workflows with their local resource directories. */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const inject = ['skills'];

/**
 * Load every packaged instruction before publishing reversible registry entries.
 * @param ctx - Host context carrying the skill registry.
 */
export async function apply(ctx) {
  const catalog = JSON.parse(await readFile(new URL('./catalog.json', import.meta.url), 'utf8'));
  const skills = await Promise.all(catalog.map(async row => {
    const directory = new URL(`./skills/${row.directory}/`, import.meta.url);
    const path = fileURLToPath(new URL('SKILL.md', directory));
    const raw = await readFile(path, 'utf8');
    const header = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/u.exec(raw);
    if (!header) throw new Error(`Missing skill frontmatter: ${path}`);
    return { name: row.id, description: row.description, content: raw.slice(header[0].length).trim(),
      path, source: 'bundled', metadata: { display_name: row.name },
      resourceBase: { kind: 'directory', path: fileURLToPath(directory).replaceAll('\\', '/') } };
  }));
  for (const skill of skills) ctx.effect(() => ctx.skills.register(skill));
}
