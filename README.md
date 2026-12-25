# Eshwar Chowdary T

A personal portfolio built with React, TypeScript and Vite.

## Run locally

Use Node.js 22.12 or newer and run `npm ci`, then `npm run dev`. Run `npm run build` for the production site and `npm run preview` to inspect it. The certificate gallery lives at `/#certifications`. Old links to `/certifications` open that section of the portfolio.

## Content

- Edit the profile in `src/components/Hero.tsx` and the supporting content in `src/components/sections/`.
- The badge shows availability for work. Update that line when availability changes.
- The CV is a separate static PDF at `public/Eshwar-Chowdary-T.pdf`. Replace it when the experience or education changes.
- Certificate records in `src/data/certificates.ts` point to local files in `public/assets/Certificates/`. Each record has a small WebP thumbnail at `public/assets/credentials/<id>-thumb.webp`. For single-page PDFs, also render a copy at `public/assets/credentials/<id>.webp` for the in-page preview. The Open file link points to the original.
- The original portrait is preserved at `public/assets/eshwar.jpg`. The web-optimized portrait and scenery are documented in [Artwork](ARTWORK.md).

## Enquiries

The form posts to FormSubmit using the recipient in `src/components/sections/Footer.tsx`. It keeps the previous site's AJAX delivery method with CAPTCHA disabled and adds a hidden honeypot field. The browser displays success only if the service acknowledges the request. Before publishing, confirm the recipient is activated and verify actual delivery from the deployed domain. The mail link works independently of this service.

On desktop, the on-screen keyboard is visible by default. Touch devices start with the native keyboard. Use Show keyboard to switch. Shift changes a single character. Enter advances between single-line fields or inserts a newline in the message. The right arrow cycles through fields.

## Rendering

The portrait in `src/components/ParticlePortrait.tsx` samples the transparent portrait into dots on a canvas. The dots animate on arrival and pointer interaction, then stop drawing when settled.

The hero loads its local WebGL module after the landscape decodes. Sphere normals and reflected and refracted light are calculated in the fragment shader. The renderer stops outside the viewport or in a hidden tab. CSS spheres provide a fallback. The motion control and the light or dark theme persist locally. Reduced motion is honored on initial load.

### Scroll journey

The portfolio uses native scrolling. `src/journey/Journey.tsx` measures the sections and maps their anchor positions to a single reversible flight. Change the control points in `route.ts` to adjust the path and camera angles. The opening lake leads to a forested inlet, a passage under the aurora, a mountain valley, a summit above the clouds and a descent to the open sea.

A Web Worker builds the terrain once. The WebGL 2 renderer draws a reflected view into a smaller buffer and samples it on the water. It redraws when the scroll position or viewport changes. A Canvas 2D renderer projects the same elevation data when WebGL 2 is disabled. Turning motion off keeps the original lake still and skips terrain generation.

The worker groups terrain and trees into patches. Each frame draws only the patches within the camera or reflection view. On touch devices and narrow screens the landscape uses a smaller drawing buffer during scrolling, then returns to its normal resolution after 180 ms of inactivity. Rapid scrolling in either direction switches to a lower-resolution view using a second set of terrain indices and simpler pine silhouettes. The camera and water reflection follow the same route at every speed. The glass temporarily uses a tint in place of backdrop blur, and card entrances that start during a flick use shorter timings.
