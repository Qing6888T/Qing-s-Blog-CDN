# My Blog CDN Gateway

基于 cmliu/Blog-CDN-Gateway 的个人改造版。保留原项目的卡片布局、玻璃拟态、浅/深色自适应、移动端适配和主要动画；删除 `/ads.txt` 与 EdgeOne 专用配置。

## 功能

- 浏览器端并发测速所有 CDN。
- 每个节点测速 3 次，成功样本取中位数排序。
- 所有节点完成后才确定最低延迟节点，不再采用“首个返回”策略。
- 跳转前再次验证候选节点；失效则按排名尝试下一节点。
- 保留原始访问路径与查询参数。
- 支持 Cloudflare Pages Functions 和 Cloudflare Workers 两种部署入口。

> 浏览器测速需要 CDN 允许跨域读取响应。请在每个 CDN 节点上配置 `Access-Control-Allow-Origin`，至少允许你的网关域名；HEAD 请求也必须允许。若跨域失败，浏览器无法区分 CDN 故障与 CORS 阻止。

## 配置

Cloudflare 环境变量 / Vars：

| 变量 | 示例 | 说明 |
|---|---|---|
| `URLS` | `https://blog.example.com#主线路,https://cdn1.example.com#备用线路` | 必填，多个地址用逗号或换行分隔 |
| `NAME` | `My Blog` | 页面顶部站点名称 |
| `TITLE` | `BlogCDN 智能路由` | 页面主标题 |
| `ICO` | `https://static.example.com/favicon.ico` | 可选，favicon 地址 |
| `PNG` | `https://static.example.com/avatar.png` | 可选，头像 / Logo |
| `IMG` | `https://static.example.com/bg.jpg` | 可选，背景图片 |
| `BEIAN` | `© 2026 My Blog` | 页脚 HTML |
| `JUMP_DELAY` | `600` | 跳转等待毫秒 |
| `TEST_TIMEOUT` | `3500` | 单次测速超时毫秒 |
| `RECHECK_TIMEOUT` | `2500` | 跳转前复测超时毫秒 |

测速次数固定为 3，算法固定为中位数。URLS 每行一条也可以，格式为 `https://域名#显示名称`。

## Cloudflare Pages 部署

1. 将本目录推送到自己的 GitHub 仓库。
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git。
3. Framework preset 选择 None；Build command 留空；Build output directory 填 `.`。
4. 保存部署。
5. Pages 项目 Settings → Variables and Secrets → 添加上述变量。

本项目使用 Pages Functions，因此必须通过 Git 集成或 Wrangler 部署，不能只上传静态文件。Pages 使用独立的 `wrangler.pages.toml`；Workers 使用 `wrangler.toml`，两个入口共享同一份 `src/handler.js`。

命令行部署：

```bash
npm install
npx wrangler pages project create my-blog-cdn-gateway
npm run deploy:pages -- --project-name my-blog-cdn-gateway
```

本地调试：

```bash
npm install
npm run dev:pages
```

## Cloudflare Workers 部署

1. 在 Workers & Pages 创建 Worker，或通过 Wrangler CLI 部署。
2. 使用仓库根目录的 `worker.js` 作为入口。
3. 在 Worker Settings → Variables 中配置相同环境变量。

命令行：

```bash
npm install
npm run dev:worker
npm run deploy:worker
```

## 调度行为说明

- 对每个节点并发执行 3 轮 HEAD 请求；同一节点的 3 次采样按顺序执行，节点之间并发。
- 有效状态为 2xx/3xx（fetch 会跟随重定向）；成功样本的中位数作为该节点延迟。
- 按中位数从低到高排序。
- 跳转前对候选节点做一次额外 HEAD 复测，失败则继续尝试下一候选。
- 这是一种“跳转前故障切换”。浏览器完成跳转后，如果目标 CDN 才发生故障，网关无法接管已经离开的页面。
- 当前测量的是浏览器到 CDN 测试 URL 的 HEAD 响应时间，不等同于完整页面加载速度或大文件吞吐量。

## License

本项目改造自 cmliu/Blog-CDN-Gateway，原项目采用 MIT License。保留原作者版权与许可声明；请在分发时一并保留上游 LICENSE 文件。
