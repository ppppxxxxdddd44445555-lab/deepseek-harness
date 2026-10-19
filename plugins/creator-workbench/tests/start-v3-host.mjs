import {spawn} from 'node:child_process';
import {openSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),workspace=path.dirname(root),log=path.join(root,'.test-data/host-v3.log');
const fd=openSync(log,'a');
const child=spawn('C:\\Users\\LEGION\\AppData\\Local\\Programs\\DeepSeek Harness\\DeepSeek Harness.exe',['--expose-internals','C:\\Users\\LEGION\\AppData\\Local\\Programs\\DeepSeek Harness\\resources\\app.asar\\dsh\\node_modules\\@deepseek-ai\\dsh-desktop-host\\lib\\cli.js','--profile','olda-v2','--no-open','--host','127.0.0.1','--port','3153'],{windowsHide:true,detached:true,stdio:['ignore',fd,fd],env:{...process.env,ELECTRON_RUN_AS_NODE:'1',DSH_HOME:path.join(workspace,'OLDA-DSH-v2验证环境')}});
child.unref();writeFileSync(path.join(root,'.test-data/host-v3-process.json'),JSON.stringify({pid:child.pid,log,port:3153}));console.log('QA Host PID',child.pid);
