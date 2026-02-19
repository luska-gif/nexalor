# Backend Nexalor (persistant)

## 1) Installer
cd backend
npm install

## 2) Config
Copier `.env.example` en `.env` puis ajuster:
- `ADMIN_PASSWORD`
- `JWT_SECRET`
- `PORT`
- `CORS_ORIGIN`

## 3) Lancer
npm start

Note: pour partir sans video par defaut, supprime `backend/data/nexalor.db` avant le premier demarrage (si le fichier existe deja).

API exposee sur `/api`:
- `GET /api/health`
- `POST /api/admin/login`
- `GET /api/videos`
- `GET /api/videos/:id/stream` (temps reel SSE: likes/commentaires/vues)
- `POST /api/videos` (admin)
- `PUT /api/videos/:id` (admin)
- `DELETE /api/videos/:id` (admin)
- `POST /api/videos/:id/view`
- `POST /api/videos/:id/like`
- `GET /api/videos/:id/comments`
- `POST /api/videos/:id/comments`
- `DELETE /api/comments/:id`

## 4) Hebergement
Heberger ce backend sur une plateforme Node (Render, Railway, VPS, etc.)
et faire pointer le frontend sur l'URL API via:
`window.NEXALOR_API_BASE` ou `localStorage.setItem('nexalor_api_base', 'https://ton-api/api')`
