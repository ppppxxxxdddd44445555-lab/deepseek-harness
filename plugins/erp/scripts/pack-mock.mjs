/** Add an opt-in shared-mock Host export while retaining the pinned release entry and Client bytes. */
import {readFile,mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {createRequire} from 'node:module';

const root=fileURLToPath(new URL('../../../',import.meta.url));
const baseline=join(root,'plugins/local-dsh-erp-1.0.1-olda.3.tgz');
if(createHash('sha256').update(await readFile(baseline)).digest('hex')!=='e4903a67f384d11438f80683e0407d85033acb121f87ff82b2d3283422e5eb26')throw Error('ERP baseline differs from the pinned release');
await mkdir(join(root,'.artifacts'),{recursive:true});
const stage=await mkdtemp(join(root,'.artifacts/erp-shared-mock-'));
const webRequire=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
const dependencyRequire=createRequire(webRequire.resolve('vite/package.json'));
const {build}=dependencyRequire('esbuild');
await build({entryPoints:[join(root,'plugins/erp/src/host/development.mjs')],outfile:join(stage,'shared-mock.js'),bundle:true,format:'esm',platform:'node',target:'node22',external:['@deepseek-ai/*']});
const script=join(stage,'pack.py');
await writeFile(join(stage,'entry.js'),`/** Keep the release workflow unless the shared mock bundle explicitly selects mock data. */
import Schema from '@deepseek-ai/schemastery';
import * as release from './index.js';
import * as mock from './shared-mock.js';
export const inject=release.inject;
export const storageSpec=release.storageSpec;
export const Config=Schema.intersect([release.Config,Schema.object({sharedMock:Schema.boolean().default(false)})]);
export function apply(ctx,config){
 if(config.sharedMock)return ctx.inject(['localProductData'],bound=>mock.apply(bound));
 return release.apply(ctx,config);
}
`);
await writeFile(script,`import io,json,tarfile,sys,hashlib
from pathlib import Path
base,extra,wrapper,output=sys.argv[1:]
with tarfile.open(base,'r:gz') as src,tarfile.open(output,'w:gz') as dest:
 for entry in src.getmembers():
  if not entry.name.startswith('package/') or '..' in Path(entry.name).parts: raise ValueError('Unexpected archive path')
  data=src.extractfile(entry).read() if entry.isfile() else None
  if entry.name=='package/package.json':
   m=json.loads(data);m['version']='1.0.1-olda.6+dsh.0.3.0-beta.1';m['engines']['dsh']='0.2.1-alpha.4 || 0.3.0-beta.1';m['peerDependencies']={k:('0.3.0-beta.1' if k.startswith('@deepseek-ai/dsh-') else v) for k,v in m.get('peerDependencies',{}).items()};m['exports']['./mock']='./lib/shared-mock.js';m['exports']['.']='./lib/entry.js';data=(json.dumps(m,ensure_ascii=False,indent=2)+'\\n').encode()
  if data is not None: entry.size=len(data)
  dest.addfile(entry,io.BytesIO(data) if data is not None else None)
 data=Path(extra).read_bytes();entry=tarfile.TarInfo('package/lib/shared-mock.js');entry.size=len(data);dest.addfile(entry,io.BytesIO(data))
 data=Path(wrapper).read_bytes();entry=tarfile.TarInfo('package/lib/entry.js');entry.size=len(data);dest.addfile(entry,io.BytesIO(data))
with tarfile.open(base,'r:gz') as a,tarfile.open(output,'r:gz') as b:
 for key in ['package/lib/index.js','package/lib/client.js','package/cordis.patch.yml']:
  assert a.extractfile(key).read()==b.extractfile(key).read(),key
 b.getmembers()
print('Packaged shared-mock export; original ERP Host, Client and default patch retained.')
`);
execFileSync('python',[script,baseline,join(stage,'shared-mock.js'),join(stage,'entry.js'),join(root,'plugins/local-dsh-erp-1.0.1-olda.6+dsh.0.3.0-beta.1.tgz')],{stdio:'inherit'});
