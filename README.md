# Vibey – Aura Glow Social Platform

Bu repo; Go backend, Next.js frontend ve Chrome extension içeren Vibey demo projesini içerir.

## 1. Lokal geliştirme

### Backend + Postgres

1. Postgres container'ı başlat:

```bash
docker run --name vibey_db \
  -e POSTGRES_USER=vibey_user \
  -e POSTGRES_PASSWORD=vibey_password \
  -e POSTGRES_DB=vibey_social_db \
  -p 5432:5432 \
  -d postgres:15-alpine
```

2. Backend'i çalıştır:

```bash
cd backend
export DATABASE_URL="postgres://vibey_user:vibey_password@localhost:5432/vibey_social_db?sslmode=disable"
export PORT=8080
go run .
```

3. Sağlık kontrolü:

```bash
curl http://localhost:8080/health
```

### Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Uygulama: http://localhost:3000  
Global feed: http://localhost:3000/feed

### Chrome Extension

1. Chrome'da `chrome://extensions` aç, **Developer mode**'u aktif et.
2. **Load unpacked** ile `frontend/extension` klasörünü seç.
3. Popup'ta:
   - `User ID` gir → **Save & Login**.
   - Mood ve renk seç → **Quick Sync**.

## 2. Önemli endpointler

- `GET /health` – Backend sağlık kontrolü.
- `POST /api/vibe` – Story 1: Aura kaydı.
- `GET /api/search/users` – Story 2: Kullanıcı arama.
- `POST /api/friends` – Story 2: Arkadaşlık isteği (pending).
- `POST /api/friends/accept` – Story 2: İsteği accepted yapma.
- `GET /api/friends?user_id=...` – Story 2 & 3: Arkadaş listesi + son vibe.

## 3. Docker image'ları

### Backend

```bash
cd backend
docker build -t vibey-backend .
docker run -p 8080:8080 \
  -e DATABASE_URL="postgres://vibey_user:vibey_password@host.docker.internal:5432/vibey_social_db?sslmode=disable" \
  vibey-backend
```

### Frontend

```bash
cd frontend
docker build -t vibey-frontend .
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL="http://localhost:8080" \
  vibey-frontend
```

## 4. GitHub ve production deploy

### İlk kez git başlatma

```bash
git init
git add .
git commit -m "Vibey initial implementation"
```

Sonra GitHub'da boş bir repo oluştur ve:

```bash
git branch -M main
git remote add origin <senin-repo-urlin>
git push -u origin main
```

### Örnek production stratejisi

- **Backend**: Render / Railway / Fly.io üzerinde build edip `DATABASE_URL` ve `PORT` environment variable'ları ile çalıştır.
- **Frontend**: Vercel'de `frontend` klasörünü deploy et, `NEXT_PUBLIC_API_URL`'i production backend URL'i ile ayarla.

