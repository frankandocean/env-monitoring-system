# 前端统一入口（无需安装 nginx）

利用 main-vue 自带的 Vite 反向代理（`server.proxy`），把 4 个独立站点聚合到同一个地址，**不用下载安装任何额外软件**。

| 访问路径 | 站点 | 本地端口 | 说明 |
| --- | --- | --- | --- |
| `/` | main-vue | 5176 | 主门户，含三个端的入口链接（统一入口） |
| `/sup/` | sup-vue | 5173 | 监督员端 |
| `/grid/` | grid-vue | 5174 | 网格员端 |
| `/admin/` | admin-vue | 5175 | 管理员端 |

后端接口仍由各站点 axios 直连 `http://localhost:8080`，与代理无关。

## 启动

确保后端（8080）已启动，双击项目根目录 `xz\` 下的 **`启动统一入口.bat`**（与"启动前端.bat"同级），浏览器只打开一个地址：<http://localhost:5176>

> 注意：该 bat 为 GBK 编码（中文 Windows 必需，勿另存为 UTF-8，否则中文会导致命令解析报错）；脚本内路径按它位于项目根目录编写，移动位置后需同步修改。

手动方式：在四个工程目录分别 `npm run dev`，然后访问 <http://localhost:5176>。

## 原理

main-vue 的 `vite.config.js` 中配置了：

```js
server: {
  port: 5176,
  proxy: {
    '/sup':   { target: 'http://127.0.0.1:5173', ws: true },
    '/grid':  { target: 'http://127.0.0.1:5174', ws: true },
    '/admin': { target: 'http://127.0.0.1:5175', ws: true },
  },
}
```

- 访问 `/sup/...` 时由 main-vue 原样转发给 5173，其余两个同理；`ws: true` 保证子站热更新（HMR）可用。
- **不要加 `rewrite`**：子站 `vite.config.js` 配了 `base: '/xxx/'`，前缀必须保留，剥掉会 404。

## 配套改动

- 三个子站 `vite.config.js`：`base: '/xxx/'` + 固定端口。
- 三个子站 `src/axios/index.js`：401 跳转由 `'/#/login'` 改为 `'./#/login'`，避免跳回主门户。
- 子站均为 hash 路由，无需路由回退配置。

## 可选：想用 nginx（80 端口）也可以

目录里保留了一份 `nginx.conf`，逻辑与上面的 Vite proxy 完全等价。安装 nginx 后在本目录执行
`nginx -p . -c nginx.conf`，访问 <http://localhost> 即可；两种方式二选一，不要同时用。
