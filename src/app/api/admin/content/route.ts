import { promises as fs } from "node:fs";
import path from "node:path";
import staticContent from "@/content/cms-content.json";

const isStaticExport = process.env.PINME_STATIC_EXPORT === "1";

export const dynamic = "force-static";
export const runtime = "nodejs";

const contentPath = path.join(process.cwd(), "src", "content", "cms-content.json");

// 后台写接口鉴权：生产环境需在宿主环境变量中设置 ADMIN_TOKEN；
// 未配置时默认拒绝写入，避免后台接口裸奔。
function isAuthorized(request: Request): boolean {
  const token = process.env.ADMIN_TOKEN;
  return Boolean(token) && request.headers.get("x-admin-token") === token;
}

export async function GET() {
  if (isStaticExport) {
    return Response.json(staticContent);
  }

  const cmsContent = await fs.readFile(contentPath, "utf8");
  return Response.json(JSON.parse(cmsContent));
}

export async function POST(request: Request) {
  if (isStaticExport) {
    return Response.json(
      { error: "Static export does not support admin saves." },
      { status: 405 },
    );
  }

  if (!isAuthorized(request)) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const nextContent = (await request.json()) as unknown;

  if (!nextContent || typeof nextContent !== "object") {
    return Response.json({ error: "内容格式不正确。" }, { status: 400 });
  }

  await fs.writeFile(
    contentPath,
    `${JSON.stringify(nextContent, null, 2)}\n`,
    "utf8",
  );

  return Response.json({ ok: true });
}
