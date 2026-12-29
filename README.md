# Eshwar Chowdary T

A personal portfolio built with React, TypeScript and Vite.

## Run locally

Use Node.js 22.12 or newer and run `npm ci`, then `npm run dev`. Run `npm run build` for the production site and `npm run preview` to inspect it. The certificate gallery lives at `/#certifications`. Old links to `/certifications` open that section of the portfolio.

## Content

- Edit the profile in `src/components/Hero.tsx` and the supporting content in `src/components/sections/`.
- The badge shows availability for work. Update that line when availability changes.
- The CV is a separate static PDF at `public/Eshwar-Chowdary-T.pdf`. Replace it when the experience or education changes.
- Certificate records in `src/data/certificates.ts` point to local files in `public/assets/Certificates/`. For each PDF or image, add a thumbnail at `public/assets/credentials/<id>-thumb.webp` and a larger preview at `public/assets/credentials/<id>.webp`. The Open file link points to the original.
- The original portrait is preserved at `public/assets/eshwar.jpg`. The web-optimized portrait and scenery are documented in [Artwork](ARTWORK.md).

## Enquiries

The form posts to FormSubmit using the recipient in `src/components/sections/Footer.tsx`. It keeps the previous site's AJAX delivery method with CAPTCHA disabled and adds a hidden honeypot field. The browser displays success only if the service acknowledges the request. Before publishing, confirm the recipient is activated and verify actual delivery from the deployed domain. The mail link works independently of this service.

On desktop, the on-screen keyboard is visible by default. Touch devices and narrow screens start with the native keyboard. Use Show keyboard to switch. Shift changes a single character. Enter advances between single-line fields or inserts a newline in the message. The right arrow cycles through fields.

## Rendering

On the first visit in a tab, the clock in `src/components/clockReveal.ts` moves the six letters of the actual heading from the hand into place. Skip with Escape, the Skip intro button or by scrolling. Replay intro starts the sequence again. The theme and motion settings persist locally. Reduced motion starts with a stationary hero.

`ParticlePortrait.tsx` drives the clock and particle flight from the same animation frame. `particleEngine.ts` samples the transparent WebP with tighter spacing around the face. The flying dots blend into a denser, stationary dot portrait over 600 ms. Completing or skipping the intro removes the animation canvas and leaves the dots visible. The stationary canvas only redraws when the theme or layout switches. Hovering, touching and scrolling have no effect on it. Adjust timings, dot counts and palettes in `animationConfig.ts`.

### Scroll journey

The portfolio uses native scrolling. `src/journey/Journey.tsx` measures the sections and maps their anchor positions to a single reversible flight. Change the control points in `route.ts` to adjust the path and camera angles. The starry opening sky fades into a lake and a forested inlet, a passage under the aurora, a mountain valley, a summit above the clouds and a descent to the open sea.

A Web Worker builds the terrain on first scroll. The WebGL 2 renderer draws a reflected view into a smaller buffer and samples it on the water. It redraws when the scroll position or viewport changes. A Canvas 2D renderer projects the same elevation data when WebGL 2 is disabled. The lake texture loads on first scroll. Turning motion off keeps the opening sky still and skips terrain generation.

The worker groups terrain and trees into patches. Each frame draws only the patches within the camera or reflection view. Touch devices and narrow screens use a smaller terrain mesh. A fast swipe holds the background still. As the swipe slows, the landscape eases toward the current section at up to about 30 frames per second. During camera movement, the renderer uses a smaller drawing buffer, coarser terrain and simpler pine silhouettes. Full detail returns when the camera and scroll have settled.

On mobile, native proximity snapping helps a flick stop near a chapter heading. Sections fade in once and stay visible on subsequent visits. Turning motion off also disables snapping.
