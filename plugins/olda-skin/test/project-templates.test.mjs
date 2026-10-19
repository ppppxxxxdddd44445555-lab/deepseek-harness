import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import * as tar from 'tar';
import { getProjectTemplates, patchProjectTemplates } from '../src/project-templates.mjs';

async function patchedService(directory) {
  const files = new Map();
  await tar.t({ file: fileURLToPath(new URL('../../local-dsh-project-center-0.1.3-olda.1+dsh.0.2.1-alpha.4.tgz', import.meta.url)), onReadEntry(entry) {
    if (entry.type !== 'File') return;
    const chunks = [];
    entry.on('data', chunk => chunks.push(chunk));
    entry.on('end', () => files.set(entry.path, Buffer.concat(chunks)));
  } });
  const patched = patchProjectTemplates(files);
  const modulePath = join(directory, 'service.mjs');
  await writeFile(modulePath, patched.get('package/lib/service.js'));
  return import(pathToFileURL(modulePath).href);
}

async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), 'olda-project-template-'));
  t.after(async () => {
    if (!resolve(directory).startsWith(resolve(tmpdir()) + sep) || !directory.split(sep).at(-1).startsWith('olda-project-template-')) throw new Error('Unexpected test directory');
    await rm(directory, { recursive: true, force: true });
  });
  const { Repository, ProjectService } = await patchedService(directory);
  let stored;
  const repository = new Repository(async () => stored, async state => { stored = structuredClone(state); });
  return { directory, repository, service: new ProjectService({ repository, projectsRoot: directory }) };
}

test('catalog offers five ecommerce workflows in Chinese and English', () => {
  assert.deepEqual(getProjectTemplates('zh').map(template => template.name), ['选品调研与验证', '新品上架全流程', '广告投放与优化', 'TikTok 内容与带货', '店铺经营与补货']);
  assert.equal(getProjectTemplates('en').length, 5);
  assert.match(getProjectTemplates('en')[0].name, /Research/);
});

test('template creation persists actionable plans, editable goals and registered asset files', async t => {
  const { service, repository } = await fixture(t);
  const home = await service.dispatch('projects.list', { templateLocale: 'zh' });
  assert.equal(home.templates.length, 5);
  for (const template of home.templates) {
    const project = await service.dispatch('project.create', { name: '测试-' + template.name, template: template.id, description: '商品：收纳盒；站点：Amazon US；目标：完成首轮验证' });
    assert.ok(project.tasks.length >= 5);
    assert.ok(project.tasks.every(task => task.status === 'todo' && task.description.length > 30 && task.sessionId === null));
    assert.equal(project.assets.filter(asset => asset.kind === 'folder').length, 4);
    const goals = project.assets.find(asset => asset.name === '项目目标.md');
    const checklist = project.assets.find(asset => asset.name === '交付清单.md');
    const goalContent = await readFile(join(project.rootPath, 'assets', goals.relativePath), 'utf8');
    assert.match(goalContent, /收纳盒/);
    assert.match(goalContent, /^# 项目目标\n\n/);
    assert.ok((await readFile(join(project.rootPath, 'assets', checklist.relativePath), 'utf8')).includes('- [ ]'));
    assert.equal(project.sessionIds.length, 0);
  }
  assert.equal((await repository.state()).projects.length, 5);
});

test('English selection seeds English content and blank projects remain empty', async t => {
  const { service } = await fixture(t);
  const home = await service.dispatch('projects.list', { templateLocale: 'en' });
  const project = await service.dispatch('project.create', { name: 'Launch', template: home.templates[1].id, templateLocale: 'en' });
  assert.ok(project.tasks.every(task => !/[\u4e00-\u9fff]/u.test(task.title + task.description)));
  assert.ok(project.assets.some(asset => asset.name === 'Project goals.md'));
  const blank = await service.dispatch('project.create', { name: 'Blank' });
  assert.deepEqual(blank.tasks, []);
  assert.deepEqual(blank.assets, []);
});

test('template files never overwrite an existing asset and failure does not publish a project', async t => {
  const { directory, service, repository } = await fixture(t);
  await mkdir(join(directory, 'assets'));
  await writeFile(join(directory, 'assets', '项目目标.md'), '保留原资料');
  await assert.rejects(service.dispatch('project.create', { name: 'Existing', rootPath: directory, template: 'product-research' }), /已存在|EEXIST/);
  assert.equal(await readFile(join(directory, 'assets', '项目目标.md'), 'utf8'), '保留原资料');
  assert.equal((await repository.state()).projects.length, 0);
});
