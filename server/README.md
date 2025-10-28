# CipherStudio Server

Simple Express + MongoDB server for saving/loading CipherStudio projects.

Environment

- Create a `.env` file from `.env.example` and set `MONGODB_URI` and `PORT`.

Run

```powershell
cd server
npm install
npm run dev
```

API

- POST /api/projects { projectId, data } - create/update
- GET /api/projects/:id - get project
- DELETE /api/projects/:id - delete project
