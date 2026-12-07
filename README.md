# Lamipak QC – Retest Doctoring (2 websites)
1. MySQL: `mysql -u root -p < server/schema.sql`
2. API: `cd server && cp .env.example .env` (edit DB + ADMIN_KEY) `&& npm i && npm start`  (port 3001)
3. Web: `cd web && npm i && npm run dev`
   - Employee form: http://localhost:5173/
   - QC admin:      http://localhost:5173/admin.html  (login with ADMIN_KEY)
Production: `npm run build` → dist/employee (index.html) and dist/admin.html; host them as two sites and proxy /api to the server.
