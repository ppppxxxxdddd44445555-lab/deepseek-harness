/** Prepare an isolated profile fixture; the application itself still launches through dsh web. */
import { mkdir, readFile, writeFile, symlink, lstat } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initProfile } from '../../../packages/boot/app-boot/lib/index.js';

const repository=fileURLToPath(new URL('../../../',import.meta.url));
const directory=resolve(repository,'.artifacts/data-interconnect');
const profile=join(directory,'home/profiles/web');
const workspace=join(directory,'workspace');
await mkdir(workspace,{recursive:true});
const names=['data-access','erp','selection-agent','platform-workbench','market-analysis','listing-agent'];
const bundles=['@deepseek-ai/dsh-base','@deepseek-ai/dsh-web-app'];
const dependencies={};
for(const name of names){
  const path=join(repository,'plugins',name);
  const manifest=JSON.parse(await readFile(join(path,'package.json'),'utf8'));
  dependencies[manifest.name]='link:'+path.replaceAll('\\','/');bundles.push(manifest.name);
  const link=join(profile,'node_modules',manifest.name);
  await mkdir(dirname(link),{recursive:true});
  try{await symlink(path,link,process.platform==='win32'?'junction':'dir');}
  catch(error){if(error.code!=='EEXIST'||!(await lstat(link)).isSymbolicLink())throw error;}
}
initProfile(profile,bundles);
await writeFile(join(profile,'package.json'),JSON.stringify({name:'dsh-development-data-profile',private:true,dependencies,dsh:{profile:{bundles}}},null,2)+'\n');
const q=value=>JSON.stringify(value.replaceAll('\\','/'));
const patch=`# Isolated TEST DATA composition. No production profile is modified.
- id: ui-settings-general
  config:
    welcomeNoticeVersion: 2026-09-28.1
- id: local-dsh-erp
  config:
    developmentData: true
- id: agent-default-model
  config:
    provider: development-data
    model: test-data-model
- id: llm-deepseek
  disabled: true
- id: llm-deepseek-account
  disabled: true
- id: llm-pi-ai
  disabled: true
- id: web-search-deepseek
  disabled: true
- id: session-log-deepseek
  config:
    enabled: false
- id: hmr
  disabled: true
- insert:
    - id: development-shared-products
      name: ${q(join(repository,'plugins/data-access/development/index.mjs'))}
      config:
        enabled: true
        seedPath: ${q(join(repository,'plugins/data-access/development/products.json'))}
        workspacePath: ${q(workspace)}
        defaultScope: { platform: amazon, site: US, storeId: test-amazon }
        allowedScopes:
          - { platform: amazon, site: US, storeId: test-amazon }
    - id: development-data-model
      name: ${q(join(repository,'plugins/data-access/development/model.mjs'))}
`;
await writeFile(join(profile,'cordis.patch.yml'),patch);
console.log('Prepared isolated development home: '+join(directory,'home'));
console.log('Workspace: '+workspace);
console.log('Launch with DSH_DATA_DEVELOPMENT=1 and DSH_HOME above using dsh web and the documented browse-picker patch.');
