import { promises as fs } from "node:fs";
import path from "node:path";

const isStaticExport = process.env.PINME_STATIC_EXPORT === "1";

export const dynamic = "force-static";
export const runtime = "nodejs";

const uploadDirectory = path.join(
  process.cwd(),
  "public",
  "images",
  "portfolio",
  "zheng",
  "uploads",
);

// 后台上传接口鉴权：生产环境需在宿主环境变量中设置 ADMIN_TOKEN；
// 未配置时默认拒绝上传，避免匿名写文件。
function isAuthorized(request: Request): boolean {
  const token = process.env.ADMIN_TOKEN;
  return Boolean(token) && request.headers.get("x-admin-token") === token;
}

function sanitizeFilename(filename: string) {
  const extension = path.extname(filename).toLowerCase() || ".png";
  const basename = path
    .basename(filename, extension)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return `${basename || "portfolio-image"}-${Date.now()}${extension}`;
}

export async function POST(request: Request) {
  if (isStaticExport) {
    return Response.json(
      { error: "Static export does not support uploads." },
      { status: 405 },
    );
  }

  if (!isAuthorized(request)) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "没有收到图片文件。" }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return Response.json({ error: "请上传图片文件。" }, { status: 400 });
  }

  await fs.mkdir(uploadDirectory, { recursive: true });

  const filename = sanitizeFilename(file.name);
  const bytes = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(uploadDirectory, filename), bytes);

  return Response.json({
    path: `/images/portfolio/zheng/uploads/${filename}`,
  });
}
