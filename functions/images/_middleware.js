// 作品图片防盗链（Cloudflare Pages Functions 中间件）
// 仅放行本站 Referer；空 Referer（新标签直接打开、邮件、剪贴板粘贴）放行，避免图片裂图。
// 注意：如果部署方式是直接上传 out/ 静态目录（而非 Pages 连接 Git 构建），
// Functions 不会执行，需在 Cloudflare 控制台用 WAF / Redirect Rule 实现同等校验，
// 规则见 docs/security-protection.md。

const ALLOWED_HOSTS = ["figma.loc.cc", "www.figma.loc.cc"];

export async function onRequest({ request, next }) {
  const referer = request.headers.get("referer");

  if (referer) {
    try {
      const host = new URL(referer).hostname;
      if (!ALLOWED_HOSTS.includes(host)) {
        return new Response("Forbidden: hotlinking is not allowed.", {
          status: 403,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    } catch {
      return new Response("Forbidden: invalid referer.", {
        status: 403,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
  }

  return next();
}
