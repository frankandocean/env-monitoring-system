/**
 * env-sys 前端一键停止 —— 按端口结束所有前端服务。
 *
 * 用法：
 *   node tools/stop-all.mjs     （或双击根目录的 停止前端.bat）
 *
 * 说明：正常用 dev-all.mjs 启动时，直接 Ctrl+C 或关窗即可全部停止；
 *      这个脚本用于「窗口被强制关掉、进程残留」时兜底清理。
 */
import { spawnSync } from 'node:child_process'

const PORTS = [5176, 5173, 5174, 5175, 8084]
const isWin = process.platform === 'win32'

function listenersOn(ports) {
  const found = new Map() // pid -> port
  if (isWin) {
    const out = spawnSync('netstat', ['-ano'], { encoding: 'utf8' }).stdout || ''
    for (const line of out.split(/\r?\n/)) {
      const t = line.trim().split(/\s+/)
      // 形如： TCP    127.0.0.1:5176    0.0.0.0:0    LISTENING    96344
      if (t.length < 5 || t[3] !== 'LISTENING') continue
      const i = t[1].lastIndexOf(':')
      const port = Number(t[1].slice(i + 1))
      if (!ports.includes(port)) continue
      const pid = Number(t[4])
      if (pid > 0) found.set(pid, port)
    }
  } else {
    for (const port of ports) {
      const out = spawnSync('lsof', ['-ti:' + port], { encoding: 'utf8' }).stdout || ''
      for (const s of out.split(/\s+/)) {
        const pid = Number(s)
        if (pid > 0) found.set(pid, port)
      }
    }
  }
  return found
}

console.log('================================================')
console.log('  停止 env-sys 全部前端服务')
console.log('  端口：' + PORTS.join(' / '))
console.log('================================================')
console.log('')

const found = listenersOn(PORTS)
if (found.size === 0) {
  console.log('没有发现正在运行的前端服务，无需处理。')
} else {
  for (const [pid, port] of found) {
    console.log(`[停止] 端口 ${port}  ->  PID ${pid}`)
    if (isWin) spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
    else { try { process.kill(pid, 'SIGKILL') } catch { /* 已退出 */ } }
  }
  console.log('')
  console.log(`完成，共结束 ${found.size} 个进程。`)
}
