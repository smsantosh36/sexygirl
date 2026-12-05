# Reels Site (Next.js) - bina database

Reels `data/reels.json` file mein save hoti hain.

## Local par chalana
1. `npm install`
2. `.env.example` ko copy karke `.env` banayein (ADMIN_PASSWORD, AUTH_SECRET)
3. `npm run dev` -> http://localhost:3000
4. http://localhost:3000/dashboard par login karke reels add karein

## Vercel par deploy
1. Local par reels add karein (data/reels.json update ho jati hai)
2. Project GitHub par push karein (data/reels.json samet)
3. Vercel me import karein, ADMIN_PASSWORD aur AUTH_SECRET daalein, Deploy
4. Nayi reel add karni ho to local par add karein, push karein, Vercel khud redeploy kar dega

Note: Vercel par live site se dashboard ke zariye save nahi hota (wahan file likhna allowed nahi).

## Supported links
YouTube (watch/shorts), Instagram (reel/p/tv), Facebook (watch/reel/videos), TikTok (lamba video link), Vimeo, direct .mp4/.webm.
Dusre links "open" button ke saath naye tab me khulte hain.

## Thumbnails
Reel add karte waqt thumbnail khud dhoondha jata hai (public/thumbs/ me save hota hai).
Instagram/Facebook kabhi block kar dete hain; tab dashboard me thumbnail image upload ya image URL dein.
Vercel par push karte waqt public/thumbs/ bhi push karein.
