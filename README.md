This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/pages/api-reference/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.ts`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/pages/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn-pages-router) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/pages/building-your-application/deploying) for more details.


# Your-Tube — 6 Feature Pack

Additive files only — nothing here overwrites your existing files, so it's
safe to drop in. You still need to wire a few things into files I can't see
(your User model, your login route, your server/index.js). Every file below
has a comment block at the top telling you exactly what to change.

## 1. Install dependencies

Frontend (`yourtube/`):
```
npm install socket.io-client peerjs
```

Backend (`server/`):
```
npm install nodemailer axios bad-words razorpay socket.io
```

## 2. Copy files into your project

```
frontend/components/*        -> yourtube/src/components/
frontend/lib/*                -> yourtube/src/lib/
backend/routes/*              -> server/routes/
backend/models/Comment.js     -> server/models/
backend/utils/*               -> server/utils/
```

## 3. Env vars

`yourtube/.env.local`:
```
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

`server/.env`:
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=youremail@gmail.com
SMTP_PASS=your_gmail_app_password
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx
```

## 4. Wire routes into server/index.js

```js
app.use("/comment", require("./routes/comments"));
app.use("/download", require("./routes/downloads"));
app.use("/payment", require("./routes/payment"));
app.use("/auth", require("./routes/auth-security").router);
```

Then follow `backend/socket-server-snippet.js` to switch `app.listen` to
`server.listen` and add the Socket.io watch-party signaling.

## 5. Add fields to your User model

See the comment blocks at the bottom of `auth-security.js` and
`downloads.js` — copy those fields into your existing User schema.

## 6. Where each feature plugs into your existing pages

- **Video player** — replace the contents of `src/components/Videoplayer.tsx`
  with `VideoPlayerCustom.tsx`'s export (or import it directly on your
  `watch/[id]` page instead of whatever renders `<video>` now).
- **Theme** — call `initTheme(user.theme)` in `_app.tsx`'s `useEffect` after
  login; call `getAutoTheme()` right after login succeeds and POST it to
  `/auth/theme`.
- **OTP** — call `checkNewLocation` + `sendOtp` from your existing login
  route (exact snippet is in `auth-security.js`), then show an OTP input
  screen if `requiresOtp: true` comes back, and POST the code to
  `/auth/verify-otp`.
- **Comments** — drop `<CommentSection videoId={...} userId={...} username={...} />`
  under the video player on your `watch/[id]` page.
- **Downloads** — drop `<DownloadButton userId videoId />` on the watch
  page and `<DownloadsSection userId />` on the profile page.
- **Subscription** — new page e.g. `src/pages/upgrade.tsx` that renders
  `<PlansPage userId userEmail currentPlan />`.
- **Watch party** — drop `<WatchPartyRoom roomId={videoId} userName={...} />`
  next to the player on the watch page; `roomId` can just be the video ID
  so everyone watching the same video's page with the same link joins the
  same call.

## Suggested build order given a 7-day deadline

1. Video player (self-contained, no backend)
2. Theme + OTP
3. Comments
4. Downloads
5. Subscription/Razorpay
6. Watch party (hardest — start it with 2+ days left, not on the last day)

## Demo notes

- Razorpay test card: `4111 1111 1111 1111`, any future expiry, any CVV.
- Translate uses the free public LibreTranslate instance — it can be slow
  or rate-limited; if it flakes during your demo, mention you'd self-host
  it in production.
- Watch party uses PeerJS's free public broker + mesh calling — fine for a
  demo with 2-4 people in the same room; don't try to demo it with 10+
  participants.
