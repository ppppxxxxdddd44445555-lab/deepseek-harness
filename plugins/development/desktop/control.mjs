import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const action = process.argv[2]
if (!['refresh', 'quit'].includes(action)) throw new Error('Expected refresh or quit.')
const port = action === 'refresh' ? 19332 : 19339
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(3000) })).json()
const target = action === 'refresh' ? targets.find(page => page.url.startsWith('dsh-app://app')) : targets[0]
if (!target) throw new Error('The desktop development window is not available.')
const socket = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((accept, reject) => {
  const timer = setTimeout(() => reject(new Error('Desktop control timed out.')), 5000)
  socket.addEventListener('error', reject)
  socket.addEventListener('open', () => {
    if (action === 'refresh') socket.send(JSON.stringify({ id: 1, method: 'Page.reload', params: { ignoreCache: true } }))
    else {
      const expression = `(()=>{const app=process.getBuiltinModule('module').createRequire(${JSON.stringify(join(root, 'apps/desktop/package.json'))})('electron').app;if(app.getPath('userData')!==${JSON.stringify(join(root, '.artifacts/desktop-dev/electron'))})throw new Error('Refusing to control another desktop instance');app.quit();return true})()`
      socket.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression } }))
    }
  })
  socket.addEventListener('message', event => {
    const result = JSON.parse(event.data)
    if (result.id !== 1) return
    clearTimeout(timer)
    socket.close()
    if (result.error || result.result?.exceptionDetails) reject(new Error(JSON.stringify(result.error ?? result.result.exceptionDetails)))
    else accept()
  })
  socket.addEventListener('close', () => { clearTimeout(timer); accept() })
})
