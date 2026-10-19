/**
 * Add per-profile inherited-skill isolation while preserving future managed imports.
 * @param source - Registry source from the pinned skill-manager archive.
 * @returns Registry source with a validated includeOriginalSkills configuration flag.
 */
export function patchSkillIsolation(source) {
  const replace = (from, to) => {
    if (source.split(from).length !== 2) throw new Error('Skill registry source differs: ' + from);
    source = source.replace(from, () => to);
  };
  replace('import SkillRegistry from "@deepseek-ai/dsh-skill";', 'import SkillRegistry from "@deepseek-ai/dsh-skill";\nimport Schema from "@deepseek-ai/schemastery";');
  replace('  static inject = ["skillManagerState"];', `  static inject = ["skillManagerState"];
  static Config = Schema.intersect([SkillRegistry.Config, Schema.object({ includeOriginalSkills: Schema.boolean().default(true) })]);
  constructor(ctx, config = {}) {
    super(ctx, config);
    this.includeOriginalSkills = config.includeOriginalSkills ?? true;
  }`);
  replace('    return super.snapshot(options);', '    options.signal?.throwIfAborted();\n    return this.includeOriginalSkills ? super.snapshot(options) : { skills: [], complete: true };');
  replace('    return super.get(name, options);', '    options.signal?.throwIfAborted();\n    return this.includeOriginalSkills ? super.get(name, options) : undefined;');
  replace('    const base = await super.snapshot(options);', '    const base = await this.originalSnapshot(options);');
  replace('    if (!options.cwd) return super.get(name, options);', '    if (!options.cwd) return this.originalGet(name, options);');
  replace(' : await super.get(name, options);', ' : await this.originalGet(name, options);');
  return source;
}
