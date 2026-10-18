/** Built-entry smoke using an isolated linked profile and the shipped runtime resolver. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { lstat, mkdir, mkdtemp, readFile, realpath, rm, symlink, unlink, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Context } from '../../../vendor/cordis/lib/index.js';
import { createRuntimeResolution, evaluatePluginCompatibility, initProfile, loadProfileDirectory, PluginPackages } from '../../../packages/boot/app-boot/lib/index.js';

test('the built bundle activates with current Host APIs and has no default business provider',async t=>{
  const ctx=new Context();
  const anchor=fileURLToPath(new URL('../../../apps/cli/package.json',import.meta.url));
  const bundleDirectory=fileURLToPath(new URL('../',import.meta.url));
  const manifest=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
  assert.equal(evaluatePluginCompatibility(manifest),undefined);
  const temporaryParent=await realpath(tmpdir());
  const home=await realpath(await mkdtemp(join(temporaryParent,'dsh-data-access-built-')));
  const profileDirectory=join(home,'profiles','built-query');
  const bundleLink=join(profileDirectory,'node_modules',manifest.name);
  let linked=false;
  t.after(async()=>{
    try{await ctx.fiber.dispose();}
    finally{
      if(linked){
        assert.equal((await lstat(bundleLink)).isSymbolicLink(),true);
        await unlink(bundleLink);
      }
      const resolvedHome=await realpath(home);
      assert.equal(resolvedHome,home);
      assert.equal(dirname(resolvedHome),temporaryParent);
      assert.ok(basename(resolvedHome).startsWith('dsh-data-access-built-'));
      assert.ok(relative(resolvedHome,profileDirectory).startsWith('profiles'));
      await rm(resolvedHome,{recursive:true,force:true});
      assert.equal((await lstat(bundleDirectory)).isDirectory(),true);
    }
  });
  initProfile(profileDirectory,[manifest.name]);
  const profileManifestPath=join(profileDirectory,'package.json');
  const profileManifest=JSON.parse(await readFile(profileManifestPath,'utf8'));
  profileManifest.dependencies={[manifest.name]:manifest.version};
  await writeFile(profileManifestPath,JSON.stringify(profileManifest,null,2)+'\n');
  await mkdir(dirname(bundleLink),{recursive:true});
  await symlink(bundleDirectory,bundleLink,process.platform==='win32'?'junction':'dir');
  linked=true;
  const profile=loadProfileDirectory('dsh',profileDirectory,anchor);
  assert.deepEqual(profile.skippedBundles,[]);
  assert.equal(profile.layers.length,1);
  const resolution=await createRuntimeResolution({home,installAnchor:anchor,profile});
  assert.ok(resolution.linkedRoots.some(root=>root.name===manifest.name));
  await ctx.plugin(PluginPackages,{resolution});
  const entry=new URL(manifest.exports['.'].default,new URL('../',import.meta.url));
  const plugin=await import(entry.href);
  assert.equal('default' in plugin,false);
  const {default:Tools}=await import('../../../packages/core/tools/lib/index.js');
  const {default:SystemPrompt}=await import('../../../packages/core/system-prompt/lib/index.js');
  const {Session,SessionId}=await import('../../../packages/core/session/lib/index.js');
  const {ToolCallId}=await import('../../../packages/llm/llm/lib/index.js');
  const session=Session.create(SessionId('built-query-session'));
  ctx.provide('workspaceRegistry',{list:()=>[{id:'built-query-workspace',sessionIds:[session.id]}]});
  await ctx.plugin(SystemPrompt);
  await ctx.plugin(Tools);
  const fiber=await ctx.plugin(plugin,{});
  assert.equal(ctx.tools.schemas().some(tool=>tool.name==='data_query'),true);
  const result=await ctx.tools.execute({name:'data_query',arguments:{action:'discover',dataset:'product'},
    callId:ToolCallId('built-query-call'),agent:{session},signal:new AbortController().signal});
  assert.equal(result.value.status,'error');
  assert.equal(result.value.error.code,'UNAVAILABLE');
  assert.ok(!('records' in result.value));
  assert.deepEqual(result.content,[{type:'text',text:JSON.stringify(result.value)}]);
  await fiber.dispose();
  assert.equal(ctx.get('localDataAccess'),undefined);
  assert.deepEqual(ctx.tools.schemas(),[]);
});
