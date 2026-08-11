# TestPlatform 🎓

Zamonaviy online test platformasi — .NET 10 backend, React + TypeScript frontend, PostgreSQL bazasi.

## Texnologiyalar

| Qatlam     | Texnologiya                          |
|------------|--------------------------------------|
| Backend    | .NET 10 (ASP.NET Core Web API)       |
| Frontend   | React 19, TypeScript, Vite           |
| Baza       | PostgreSQL 17                        |
| Proxy      | Nginx                                |
| Container  | Docker + Docker Compose              |

---

## Lokal ishga tushirish (Development)

### Talablar
- .NET 10 SDK
- Node.js 22+
- PostgreSQL (lokal yoki Docker)

### Backend
```bash
cd TestPlatform.WebApi
dotnet run
# API: http://localhost:5231
# Scalar docs: http://localhost:5231/scalar/v1
```

### Frontend
```bash
cd TestPlatform.Client
npm install
npm run dev
# App: http://localhost:5173
```

---

## 🚀 VPS Deploy (Contabo + Docker)

### 1. VPS ga Docker o'rnatish

```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker
```

### 2. Reponi clone qilish

```bash
git clone https://github.com/YOUR_USERNAME/TestPlatform.git
cd TestPlatform
```

### 3. `.env` faylini sozlash

```bash
cp .env.example .env
nano .env
```

`.env` ichida faqat bitta o'zgaruvchi bor:
```env
POSTGRES_PASSWORD=YourStrongPasswordHere123!
```

> ⚠️ **Parolni albatta o'zgartiring!**

### 4. Ishga tushirish

```bash
chmod +x deploy.sh
./deploy.sh
```

Yoki qo'lda:
```bash
docker compose build
docker compose up -d
```

### 5. Tekshirish

```bash
docker compose ps         # barcha konteynerlar running bo'lishi kerak
docker compose logs -f    # loglarni kuzatish
```

App manzili: `http://YOUR_VPS_IP`

---

## Arxitektura

```
Internet
    │
    ▼
[Nginx :80]          ← Frontend React SPA serve qiladi
    │
    ├── /api/*  ──►  [Backend .NET :8080]
    │                     │
    └── /*      ──►       └──► [PostgreSQL :5432]
         React index.html
```

---

## Fayllar tuzilishi

```
TestPlatform/
├── Dockerfile.backend          # .NET multi-stage Dockerfile
├── Dockerfile.frontend         # React + Nginx multi-stage Dockerfile
├── docker-compose.yml          # Barcha servislarni boshqaradi
├── nginx/
│   └── nginx.conf              # Nginx konfiguratsiyasi
├── .env.example                # .env namunasi
├── .gitignore
├── .dockerignore
├── deploy.sh                   # VPS deployment scripti
│
├── TestPlatform.Domain/        # Entity va konfiguratsiyalar
├── TestPlatform.Data/          # EF Core, Repository pattern
├── TestPlatform.Service/       # Business logic, DTOs
├── TestPlatform.WebApi/        # ASP.NET Core controllers
└── TestPlatform.Client/        # React frontend
```

---

## Docker konteynerlarni boshqarish

```bash
# To'xtatish
docker compose down

# To'xtatish + ma'lumotlar bazasini o'chirish
docker compose down -v

# Loglarni ko'rish
docker compose logs backend
docker compose logs frontend

# Qayta build
docker compose build --no-cache
docker compose up -d
```
