import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import * as tar from 'tar';
import { fileURLToPath } from 'node:url';
import { patchSkillIsolation } from '../src/skill-isolation.mjs';

async function registry() {
  let source;
  await tar.t({ file: fileURLToPath(new URL('../../local-dsh-skill-manager-1.0.0-olda.1+dsh.0.2.1-alpha.4.tgz', import.meta.url)), onReadEntry(entry) {
    if (entry.path !== 'package/lib/registry.js') { entry.resume(); return; }
    const chunks = [];
    entry.on('data', chunk => chunks.push(chunk));
    entry.on('end', () => { source = Buffer.concat(chunks).toString('utf8'); });
  } });
  let scans = 0;
  const original = { name: 'shared-skill', description: 'Shared skill', invocation: {} };
  class Base {
    static Config = {};
    constructor(ctx) { this.ctx = ctx; }
    async snapshot() { scans++; return { skills: [original], complete: true }; }
    async get(name) { scans++; return name === original.name ? original : undefined; }
  }
  const Schema = { intersect: list => list, object: value => value, boolean: () => ({ default: value => value }) };
  const runtime = patchSkillIsolation(source).replace(/^import .*;\r?$/gm, '').replace(/export \{[\s\S]*?\};/, 'globalThis.Registry = ManagedSkillRegistry;');
  const context = vm.createContext({ SkillRegistry: Base, Schema });
  new vm.Script(runtime).runInContext(context);
  return { Registry: context.Registry, scans: () => scans };
}

test('isolated DSH does not list or load shared and built-in skills in any scope', async () => {
  const { Registry, scans } = await registry();
  const ctx = { skillManagerState: { project: async () => ({}), read: () => ({ policies: {}, managed: {} }) } };
  const instance = new Registry(ctx, { includeOriginalSkills: false });
  assert.equal((await instance.snapshot()).skills.length, 0);
  assert.equal((await instance.snapshot({ cwd: 'workspace', scope: {} })).skills.length, 0);
  assert.equal(await instance.get('shared-skill'), undefined);
  assert.equal(await instance.get('shared-skill', { cwd: 'workspace' }), undefined);
  assert.equal(await instance.originalGet('shared-skill'), undefined);
  assert.equal((await instance.originalSnapshot()).skills.length, 0);
  assert.equal(scans(), 0);
});

test('new managed skills remain available after inherited sources are isolated', async () => {
  const { Registry, scans } = await registry();
  const skill = { name: 'new-project-skill', description: 'Imported later', content: 'Body', invocation: {} };
  const ctx = { skillManagerState: {
    project: async () => ({}), read: () => ({ policies: {}, managed: { [skill.name]: { id: 'version', name: skill.name } } }),
    definition: async () => skill,
  } };
  const instance = new Registry(ctx, { includeOriginalSkills: false });
  assert.equal((await instance.snapshot({ cwd: 'workspace' })).skills[0].name, skill.name);
  assert.equal((await instance.get(skill.name, { cwd: 'workspace' })).content, 'Body');
  assert.equal(scans(), 0);
});

test('profiles without isolation retain inherited skill behavior', async () => {
  const { Registry } = await registry();
  const instance = new Registry({}, {});
  assert.equal((await instance.snapshot()).skills[0].name, 'shared-skill');
  assert.equal((await instance.get('shared-skill')).name, 'shared-skill');
});
