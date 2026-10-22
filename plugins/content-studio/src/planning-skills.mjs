/** Bundled user-supplied video directing instructions, resolved independently for each mode. */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { StudioError } from './storage.mjs';

const bindings = {
  amazon: { id: 'seedance-ugc', name: 'Seedance UGC', files: ['SKILL.md'] },
  talking: { id: 'talking-director', name: '口播视频设计', files: ['SKILL.md'] },
  remix: { id: 'viral-video-replicate', name: '爆款复刻', files: ['SKILL.md', 'references/prompts.md', 'references/intake.md', 'references/data-fields.md', 'references/workflow.md', 'references/api.md'] },
};

/**
 * Load the exact bundled Skill and its planning references; missing resources stop planning.
 * @param mode Explicit video workflow: amazon, remix or talking.
 * @returns Independent instruction text and a digest identifying the consumed resources.
 */
export function loadPlanningSkill(mode) {
  const binding = Object.hasOwn(bindings, mode) ? bindings[mode] : null;
  if (!binding) throw new StudioError('planning-skill-missing', '此视频场景尚未绑定创作 Skill，请选择商品视频、爆款复刻或口播视频。');
  let resources;
  try {
    resources = binding.files.map(file => ({ file, text: readFileSync(new URL(`../skills/${binding.id}/${file}`, import.meta.url), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n') }));
  } catch (error) {
    throw new StudioError('planning-skill-missing', '视频创作 Skill 文件不完整，未生成方案，请恢复内容工作室的 Skill 文件后重试。');
  }
  const content = resources.map(({ file, text }) => `\n--- Skill resource: ${binding.id}/${file} ---\n${text}`).join('\n');
  return { id: binding.id, name: binding.name, sha256: createHash('sha256').update(content).digest('hex'), content };
}
