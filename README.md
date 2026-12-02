# 坑位雷达 · PEE RADAR（Cloudflare 版）

> 带薪如厕，全组知悉。  
> 同一个像素风带薪如厕 RPG，运行在 Cloudflare Workers + Durable Objects 上。

源码仓库：https://github.com/zhengtz0822/pee-radar-cloudflare

## 线上地址

**https://pee-radar-rpg.wuchi1042.workers.dev/**

当前是全新、空数据的云端厕斗场。原来的内网版在 `..\pee-radar`，数据没有迁移过来。

![坑位雷达 Cloudflare 版](docs/cloudflare-preview.png)

## 架构

```text
浏览器
  ├─ /              → Workers Static Assets（public/）
  ├─ /api/*         → Worker → LooRoom Durable Object
  └─ /api/events    → Durable Object 内的 SSE 长连接
```

- **Worker**：路由、静态资源、把 API 请求转发给固定房间的 Durable Object。
- **Durable Object `LooRoom`**：
  - 唯一权威状态：坑位、玩家、XP、任务、成就、巡查、烟火、冲水惩罚
  - 用 `ctx.storage` 持久化整个房间状态
  - `alarm()` 驱动巡查员、抽烟倒计时、超时回收
  - 内存中的 SSE 客户端集合负责实时广播
- **Static Assets**：`public/` 下的页面、样式、Canvas 小人代码，和原版完全一致。
- 没有 Node 文件系统、没有进程内定时器、没有 JSON 数据文件。

## 本地开发

```powershell
npm install
.\dev.ps1
```

打开 `http://localhost:8787`。

如果 npm 拦截了 Wrangler 的原生依赖安装脚本，执行一次：

```powershell
npm install-scripts approve esbuild workerd
npm rebuild esbuild workerd
```

> Windows 上直接 `wrangler dev` 可能遇到 workerd 创建临时 Email store 的权限问题；`dev.ps1` 会把 `TMP`/`TEMP` 指到项目内的 `.tmp`。

## 部署

需要本机存在：

```text
CLOUDFLARE_API_TOKEN
CLOUDFLARE_ACCOUNT_ID
```

然后：

```powershell
npm install
npm run deploy
```

配置在 `wrangler.jsonc`：

- Worker 名：`pee-radar-rpg`
- Durable Object binding：`LOO_ROOM`
- Durable Object class：`LooRoom`
- 静态资源目录：`public/`

## 数据与状态

- 云端数据保存在 Durable Object storage，不写入本地文件。
- 重新部署 Worker 不会清空坑位和玩家。
- 管理清空接口：`POST /api/admin/reset`，需要设置 `ADMIN_KEY` secret（`wrangler secret put ADMIN_KEY`）。

本地开发使用 `.wrangler/state` 下的独立本地存储，不会碰线上 Durable Object。

## 安全说明

这是公开的 `workers.dev` 地址，**目前没有登录/访问控制**，只做了 `noindex` 和 `robots.txt` 防搜索引擎收录。

- 建议只在群里分享。
- 如果要长期使用，建议加 Cloudflare Access（需要自定义域名）或给 Worker 加共享口令。
- 不要把真实姓名、工号等敏感信息写进昵称。

## 验证

```powershell
npm run check
```

已验证：

- 页面和静态资源正常返回
- HTTPS Cookie 注册/登录
- 报备、冲水 QTE、结算、不冲水广播
- 每日任务、成就、排行榜
- SSE 实时状态推送
- Durable Object 巡查闹钟
- 部署到 `https://pee-radar-rpg.wuchi1042.workers.dev/`

## 目录

```text
pee-radar-cloudflare/
├─ worker.mjs          # Worker + LooRoom Durable Object
├─ wrangler.jsonc
├─ dev.ps1
├─ public/             # 原版静态页面
├─ docs/               # 截图
└─ README.md
```

原版 Node 服务：`D:\zhengtzworkspace\pee-radar`
