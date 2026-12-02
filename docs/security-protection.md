# 作品集内容防护说明（ZHENG · figma.loc.cc）

## 一、防护边界（先看这条）

公开静态网站**无法真正禁止下载**：浏览器要显示图片就必须先把完整图片取到本地，开发者工具、网络请求、浏览器缓存、截屏都能绕过前端限制。本站防护的目标是：

1. 抬高普通用户顺手保存、拖拽、盗链的门槛；
2. 在图片和页面上留下署名与版权痕迹，便于权属举证；
3. 封堵后台接口裸奔、被 iframe 套壳等真实安全缺口。

前端禁右键、禁拖拽、DOM 水印都只是辅助层，不能当作防盗用的唯一手段。

## 二、已落地的改动

| 文件 | 作用 |
|---|---|
| `public/_headers` | 全站安全响应头：禁止 iframe 嵌入、CSP 资源来源约束、关闭硬件权限、Referer 策略、MIME 嗅探防护、HSTS |
| `functions/images/_middleware.js` | 图片防盗链中间件：仅放行本站 Referer，空 Referer（直接打开 / 邮件 / 新标签）放行，避免裂图 |
| `src/components/content-protection.tsx` | 图片和视频禁用右键菜单、拖拽、选中；后台输入控件不拦截 |
| `src/components/site-footer.tsx` | 全站版权页脚（中英双语）：© 2026 ZHENG，保留所有权利 |
| `src/app/layout.tsx` | 挂载防护组件与版权页脚；保持页面可被搜索收录（未加 noindex） |
| `src/app/globals.css` | 图片防拖拽选中样式、`.protected-media` 展示层水印覆盖层、页脚与后台令牌输入框样式 |
| `src/components/admin-page-client.tsx` | 后台写操作携带 `x-admin-token` 请求头；令牌存浏览器 localStorage（键 `admin-token`），页面提供密码输入框 |
| `src/app/api/admin/content/route.ts` | 后台内容写入接口增加 Token 鉴权，未配置 `ADMIN_TOKEN` 时默认拒绝 |
| `src/app/api/admin/upload/route.ts` | 后台图片上传接口增加 Token 鉴权，未配置时默认拒绝 |

## 三、部署后核对清单

1. 响应头：`curl -I https://figma.loc.cc/`，确认存在 `X-Frame-Options: DENY`、`Content-Security-Policy`、`Permissions-Policy`、`Referrer-Policy`、`Strict-Transport-Security`。
2. 防盗链：带外部 Referer 请求图片应返回 403；不带 Referer 直接打开图片应正常显示。
3. 页面检查：案例大图、列表卡片、首页项目卡片上应显示浅色 `ZHENG © 2026` 水印覆盖层；页脚显示版权声明。
4. 收录：首页和作品页仍可被搜索引擎检索（未加 `noindex`）。

## 四、Functions 不执行时的 Cloudflare 兜底规则

如果部署方式是直接上传 `out/` 静态目录（Pages Functions 不会随静态包发布），在 Cloudflare 控制台自建规则：

- **WAF 自定义规则**（Security → WAF → Custom rules）
  - 匹配：`(http.request.uri.path matches "^/images/") and not (http.referer matches "^https://(www\.)?figma\.loc\.cc/")`
  - 动作：Block
  - 注意：允许空 Referer 的场景由浏览器行为天然覆盖；规则只拦截带外部 Referer 的请求。

## 五、后台与服务器侧安全提醒

- 生产环境（非静态导出）必须在宿主环境变量设置 `ADMIN_TOKEN`；后台页面填写同一令牌后，写接口凭 `x-admin-token` 请求头校验。令牌只存当前浏览器 localStorage，不写入仓库或页面源码。
- `/admin` 页面建议再用 Cloudflare Access（邮箱白名单）单独锁定，不要只靠前端隐藏入口。
- 静态导出构建（`PINME_STATIC_EXPORT=1`）下后台保存与上传接口本就返回 405，不会对外写入。

## 六、图片素材本身的建议（代码之外最关键）

- 站点只放预览分辨率（宽度 1600–2000px 足够），不要上传 2x/3x 高清图；Figma / PSD / AI 源文件不进仓库和 `public/`。
- 当前水印是浏览器展示层覆盖，**下载到的原图不带水印**。如需图片本体水印，在导出图片时用设计工具或脚本批量烘焙署名文字。
- 保留源文件、工程记录和创作时间作为权属证据；重要作品可做版权登记；发现盗用先截图取证，再向托管方提侵权下架投诉。
