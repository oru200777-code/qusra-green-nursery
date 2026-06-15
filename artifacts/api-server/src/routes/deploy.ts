import { Router } from "express";
import { execSync } from "child_process";
import { writeFileSync, mkdirSync, readFileSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

const router = Router();

const FILES: Record<string, string> = {
  "docker-compose.yml": `version: "3.9"
services:
  db:
    image: postgres:16
    restart: always
    environment:
      POSTGRES_DB: nursery
      POSTGRES_USER: nursery
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U nursery"]
      interval: 5s
      timeout: 5s
      retries: 5

  api:
    build:
      context: .
      dockerfile: Dockerfile.api
    restart: always
    environment:
      DATABASE_URL: postgresql://nursery:\${DB_PASSWORD}@db:5432/nursery
      PORT: 8080
      NODE_ENV: production
      SESSION_SECRET: \${SESSION_SECRET}
    volumes:
      - uploads:/app/uploads
    depends_on:
      db:
        condition: service_healthy
    ports:
      - "8080:8080"

  web:
    build:
      context: .
      dockerfile: Dockerfile.web
    restart: always
    environment:
      PORT: 3000
    ports:
      - "3000:3000"

  nginx:
    image: nginx:alpine
    restart: always
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    ports:
      - "80:80"
    depends_on:
      - api
      - web

volumes:
  pg_data:
  uploads:
`,

  "nginx.conf": `server {
    listen 80;
    server_name _;
    client_max_body_size 50m;

    location /api/ {
        proxy_pass http://api:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 300s;
    }

    location / {
        proxy_pass http://web:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
`,

  "Dockerfile.api": `FROM node:24-slim
WORKDIR /app
RUN npm install -g pnpm
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @workspace/api-server run build
WORKDIR /app/artifacts/api-server
EXPOSE 8080
CMD ["node", "dist/index.mjs"]
`,

  "Dockerfile.web": `FROM node:24-slim AS builder
WORKDIR /app
RUN npm install -g pnpm
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @workspace/nursery run build

FROM node:24-slim
WORKDIR /app
RUN npm install -g serve
COPY --from=builder /app/artifacts/nursery/dist ./dist
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
`,

  ".env.example": `# عدّل هذه القيم قبل التشغيل
DB_PASSWORD=ضع_كلمة_مرور_قوية_هنا
SESSION_SECRET=ضع_مفتاح_سري_طويل_هنا
`,

  "setup.sh": `#!/bin/bash
set -e
echo "=== مشتل قصرة الخضراء — إعداد السيرفر ==="

if ! command -v docker &> /dev/null; then
    echo "تثبيت Docker..."
    curl -fsSL https://get.docker.com | sh
    sudo usermod -aG docker $USER
    echo "أعد تسجيل الدخول ثم شغّل السكريبت مرة ثانية"
    exit 0
fi

if [ ! -f .env ]; then
    cp .env.example .env
    echo "⚠️  عدّل ملف .env بكلمات المرور المطلوبة، ثم أعد تشغيل: ./setup.sh"
    exit 1
fi

docker compose up -d --build

echo ""
echo "✅ تم تشغيل الموقع بنجاح!"
IP=$(curl -s ifconfig.me 2>/dev/null || echo localhost)
echo "   الرابط: http://$IP"
echo "   لمتابعة السجلات: docker compose logs -f"
`,

  "README.md": `# مشتل قصرة الخضراء — دليل التثبيت على السيرفر

## المتطلبات
- سيرفر Linux (Ubuntu 22.04 أو أحدث)
- ذاكرة RAM: 1 GB على الأقل
- مساحة القرص: 5 GB على الأقل

## خطوات التثبيت

### 1. ارفع ملفات المشروع على السيرفر
\`\`\`bash
scp -r /path/to/project user@YOUR-SERVER-IP:/home/user/nursery
ssh user@YOUR-SERVER-IP
cd nursery
\`\`\`

### 2. شغّل سكريبت الإعداد
\`\`\`bash
chmod +x setup.sh
./setup.sh
\`\`\`

### 3. عدّل ملف البيئة وأعد التشغيل
\`\`\`bash
nano .env
docker compose up -d
\`\`\`

## أوامر مفيدة
\`\`\`bash
docker compose logs -f          # متابعة السجلات
docker compose restart          # إعادة التشغيل
docker compose down             # إيقاف كامل
docker compose up -d --build    # تحديث بعد تعديل الكود
\`\`\`

## الوصول للأدمن
- اضغط أيقونة المفتاح في أسفل الصفحة
- كلمة المرور الافتراضية: **1234** — غيّرها فوراً من الإعدادات
`,
};

router.get("/", (_req, res) => {
  const tmpDir = join(tmpdir(), `nursery-deploy-${Date.now()}`);
  const zipPath = join(tmpdir(), `nursery-deploy-${Date.now()}.zip`);

  try {
    mkdirSync(tmpDir, { recursive: true });

    for (const [name, content] of Object.entries(FILES)) {
      writeFileSync(join(tmpDir, name), content, "utf8");
    }

    execSync(`cd "${tmpDir}" && zip -r "${zipPath}" .`, { stdio: "ignore" });

    const zipBuffer = readFileSync(zipPath);

    res.setHeader("Content-Type", "application/zip");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="nursery-deploy-${new Date().toISOString().slice(0, 10)}.zip"`
    );
    res.send(zipBuffer);
  } catch (err) {
    res.status(500).json({ error: "Failed to generate deploy package" });
  } finally {
    try { rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    try { rmSync(zipPath, { force: true }); } catch {}
  }
});

export default router;
