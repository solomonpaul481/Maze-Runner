# AKSHAY – THE NIGHTMARE MAZE
3D horror-survival maze (Three.js, no build step).

## Run locally
ES modules need a web server (double-clicking index.html will not work):
    npx serve .        # or: python3 -m http.server 8080

## Deploy (static hosting)
- Netlify: drag-and-drop this whole folder at app.netlify.com/drop
- Vercel: `npx vercel --prod` inside this folder
- GitHub Pages / Cloudflare Pages: push the folder, set root as publish dir
Needs internet at play time for Three.js (jsDelivr CDN) and the Creepster font.

## Files
index.html · style.css · game.js · assets/akshay.jpg, akhil.jpg, jatin.jpg
Swap the photos in assets/ (same filenames) to change faces; face crop boxes are in FACES at the top of game.js.
