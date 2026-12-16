/**
 * env-sys 前端一键启动 —— 全部服务跑在同一个终端窗口里，不再弹出多个黑窗口。
 *
 * 用法：
 *   node tools/dev-all.mjs            （或双击根目录的 启动统一入口.bat）
 *   NO_OPEN=1 node tools/dev-all.mjs  （不自动打开浏览器，自动化测试用）
 *
 * 行为：
 *   1. 先清理上一次残留、占着端口的前端进程（避免"启动脚本起不来"）
 *   2. 缺依赖的项目自动 npm install
 *   3. 并行启动 4 个前端，日志带上 [main]/[sup]/[grid]/[admin] 前缀，输出到本窗口
 *   4. 等门户 5176 真正就绪后再自动打开浏览器
 *   5. 按 Ctrl+C 一次性停掉全部服务
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const isWin = process.platform === 'win32'

const APPS = [
  { tag: 'main ', dir: 'vue/main-vue/main-vue', port: 5176, name: '统一入口门户' },
  { tag: 'sup  ', dir: 'vue/sup-vue',           port: 5173, name: '公众监督员端' },
  { tag: 'grid ', dir: 'vue/grid-vue',          port: 5174, name: '网格员端' },
  { tag: 'admin', dir: 'vue/admin-vue',         port: 5175, name: '管理员端（含决策者大屏）' },
]
// 顺带把独立大屏端的端口也纳入清理，避免历史残留
const PORTS = [...APPS.map(a => a.port), 8084]
const ENTRY = 'http://localhost:5176'

const children = []
let shuttingDown = false

const log = msg => process.stdout.write(msg + '\n')
const sleep = ms => new Promise(r => setTimeout(r, ms))

/* ---------------- 端口清理 ---------------- */

/** 找出正在监听指定端口的进程 PID（Windows 用 netstat，其它平台用 lsof） */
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

/** 杀掉上一次残留的前端进程，保证本次能正常占用端口 */
function freePorts() {
  const found = listenersOn(PORTS)
  if (found.size === 0) return
  log('[清理] 检测到端口被占用，先结束残留进程：')
  for (const [pid, port] of found) {
    log(`       端口 ${port} -> PID ${pid}`)
    if (isWin) spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
    else { try { process.kill(pid, 'SIGKILL') } catch { /* 已退出 */ } }
  }
}

/* ---------------- 依赖 ---------------- */

function ensureDeps(app) {
  if (existsSync(path.join(root, app.dir, 'node_modules'))) return
  log(`[${app.tag}] 首次运行，正在安装依赖（约 1-3 分钟，请耐心等待）...`)
  const r = spawnSync('npm', ['install', '--registry=https://registry.npmmirror.com'], {
    cwd: path.join(root, app.dir), stdio: 'inherit', shell: isWin,
  })
  if (r.status !== 0) log(`[${app.tag}] ⚠ 依赖安装失败，请检查网络后重试`)
}

/* ---------------- 启动 / 日志 ---------------- */

function pipeWithTag(child, tag) {
  const handle = buf => {
    // 去掉 vite 的 ANSI 颜色控制符，避免在某些终端里显示成乱码
    const text = buf.toString('utf8').replace(/\x1b\[[0-9;]*m/g, '')
    for (const line of text.split(/\r?\n/)) {
      if (line.trim()) log(`[${tag}] ${line.trimEnd()}`)
    }
  }
  child.stdout?.on('data', handle)
  child.stderr?.on('data', handle)
}

function startAll() {
  for (const app of APPS) {
    const child = spawn('npm', ['run', 'dev'], {
      cwd: path.join(root, app.dir),
      shell: isWin,
      windowsHide: true,
      env: { ...process.env, FORCE_COLOR: '0' },
    })
    pipeWithTag(child, app.tag)
    child.on('exit', code => {
      if (!shuttingDown && code !== 0 && code !== null) log(`[${app.tag}] ⚠ 进程已退出（code=${code}）`)
    })
    child.on('error', err => log(`[${app.tag}] ⚠ 无法启动：${err.message}`))
    children.push(child)
  }
}

/* ---------------- 就绪探测 ---------------- */

function probe(port) {
  return new Promise(resolve => {
    const req = http.get({ host: '127.0.0.1', port, path: '/', timeout: 1500 }, res => {
      res.resume()
      resolve(true)
    })
    req.on('error', () => resolve(false))
    req.on('timeout', () => { req.destroy(); resolve(false) })
  })
}

async function waitReady(port, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await probe(port)) return true
    await sleep(700)
  }
  return false
}

function openBrowser(url) {
  if (process.env.NO_OPEN === '1') { log(`[提示] 已跳过自动打开浏览器（NO_OPEN=1）：${url}`); return }
  if (isWin) {
    spawn('cmd', ['/c', 'start', '""', url], { detached: true, stdio: 'ignore', windowsHide: true }).unref()
  } else {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref()
  }
}

/* ---------------- 退出清理 ---------------- */

function killTree(child) {
  if (!child || child.exitCode !== null) return
  if (isWin) spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
  else { try { child.kill('SIGTERM') } catch { /* 已退出 */ } }
}

function shutdown(code = 0) {
  if (shuttingDown) return
  shuttingDown = true
  log('')
  log('正在停止全部前端服务 ...')
  for (const c of children) killTree(c)
  setTimeout(() => process.exit(code), 600)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

/* ---------------- 主流程 ---------------- */

log('================================================')
log('  env-sys 统一入口 —— 一键启动全部前端')
log('================================================')
log('')

freePorts()
for (const app of APPS) ensureDeps(app)

log('正在启动 4 个前端服务（日志全部汇聚在本窗口）...')
log('')
startAll()

const ready = await waitReady(5176, 90000)

log('')
log('================================================')
for (const app of APPS) {
  log(`  [${app.tag.trim()}]  http://localhost:${app.port}    ${app.name}`)
}
log('------------------------------------------------')
log(`  统一入口：${ENTRY}   ← 只需要访问这一个地址！`)
log('  三个端都在首页用卡片进入，不要单独打开 5173 / 5174 / 5175')
log('  决策者大屏已内嵌在管理员端「决策支撑」菜单里，无需单独启动')
log('  后端请单独运行：IDEA 里跑 EnvSysApplication（8080）')
log('  停止全部服务：在本窗口按 Ctrl+C')
log('================================================')

if (ready) {
  log('')
  log('门户已就绪，正在打开浏览器 ...')
  openBrowser(ENTRY)
} else {
  log('')
  log('⚠ 门户 5176 在 90 秒内没有就绪，请看上面的日志排查。')
  log('  常见原因：依赖没装好、Node 版本过低（需 18+）、端口被别的程序占用。')
}

// 保持前台运行，子进程退出前不会结束
