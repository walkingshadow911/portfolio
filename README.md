# Sakshi Kumari · portfolio

Next.js 16 (App Router, TypeScript) and Tailwind CSS 4. Every page is prerendered as static HTML.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build; also type-checks
```

## Change the content

The page is the picture in `src/assets/observatory.png` with one thread per project hanging from its tree.

| File | What's in it |
|---|---|
| `src/data/projects.ts` | Your projects; each tag shows the name and first three stack items, and links to the app or code |
| `src/components/Threads.tsx` | `ties`: where each thread is tied to a branch, and how long it is, for wide and tall screens; also the wind and swing physics |
| `public/ideaboard/` | Idea Board's install page and APK, served at `/ideaboard`. To ship a new build, copy the new `idea-board.apk` over this one |
| `src/components/Ambience.tsx` | Stars, shooting star, sunrise glow, mist, falling leaves and motes of light |

A new project needs an entry in both: the project in `projects.ts`, and its tie point in `ties`.

## Host an app and list it

1. Deploy the app (see below).
2. In `src/data/projects.ts`, set its `app`:
   ```ts
   app: { status: "live", url: "https://knightmare.yourdomain.com", host: "Render" }
   ```
3. Push. Vercel redeploys the portfolio.

## Where each kind of app goes

No Docker needed for any of these; each host builds from your GitHub repo.

| App | Host | Notes |
|---|---|---|
| This portfolio, React or Next.js front ends | **Vercel** | Import the repo at vercel.com/new. Every push to `main` deploys. |
| Java (Spring Boot), Node.js or Python APIs | **Render** or **Railway** | Detects `pom.xml`, `build.gradle`, `package.json` or `requirements.txt`. Free tiers sleep when idle, so the first request is slow. |
| ML demos (Gradio or Streamlit) | **Hugging Face Spaces** or **Streamlit Cloud** | Free CPU. Good fit for SpamGPT and a future VERA demo. |
| MongoDB | **MongoDB Atlas** | The free cluster is enough for KnightMare's player data. |

KnightMare, for example: the React front end on Vercel, the Node.js API on Render, the database on Atlas. Stockfish.js runs in the browser, so it costs nothing to host.

## One domain for everything

1. Buy a domain from any registrar, such as Cloudflare or Namecheap.
2. Add it to the portfolio's project in Vercel → Settings → Domains; Vercel shows the DNS records to set.
3. For each app, add its subdomain (for example `knightmare.yourdomain.com`) in that host's custom-domain settings, then create the CNAME record it gives you at your registrar.
