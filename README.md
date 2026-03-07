# 🔥 StoryFire

A story-sharing platform where admins post stories and readers react with 🔥.

Built with: **Vanilla HTML/CSS/JS** · **Vercel Serverless Functions** · **Vercel Postgres (Neon)**

---

## 🚀 Deploy to Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
gh repo create storyfire --public --push
```

### 2. Import to Vercel
Go to [vercel.com/new](https://vercel.com/new) → Import your GitHub repo.

### 3. Create a Postgres Database
In your Vercel project dashboard:
- Go to **Storage** tab
- Click **Create Database** → choose **Postgres** (powered by Neon)
- Click **Connect** — environment variables are injected automatically

### 4. Add Environment Variable
In Vercel project → **Settings** → **Environment Variables**:

| Key | Value |
|-----|-------|
| `ADMIN_PASSWORD` | `your-secret-password` |

### 5. Deploy & Initialize DB
After deploying, visit your admin panel:
```
https://your-app.vercel.app/admin.html
```
- Log in with your `ADMIN_PASSWORD`
- Click **⚙ Setup DB** to create the database table
- Start posting stories!

---

## 📁 Project Structure

```
├── api/
│   ├── stories.js    # GET all / POST new / DELETE story
│   ├── like.js       # POST fire reaction
│   └── setup.js      # Initialize DB tables
├── public/
│   ├── index.html    # Reader page
│   └── admin.html    # Admin dashboard
├── package.json
└── vercel.json
```

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stories` | Fetch all stories |
| POST | `/api/stories` | Publish story (requires `Authorization: Bearer <password>`) |
| DELETE | `/api/stories?id=X` | Delete story (requires auth) |
| POST | `/api/like?id=X` | Add a 🔥 reaction |
| POST | `/api/setup?secret=X` | Initialize database |

---

## 💡 Notes

- **Vercel KV is deprecated** — this app uses **Vercel Postgres** (Neon) instead
- Fire reactions are stored per-browser in `localStorage` to prevent double-firing
- Admin password is verified server-side via the `ADMIN_PASSWORD` env var
