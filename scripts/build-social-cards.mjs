#!/usr/bin/env node
// Draws the 1200 by 630 link previews in public/social. Run it after changing a title or a photo.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'public/social');
const { pages } = await import(new URL('../src/config/pages.ts', import.meta.url));

/** Image under src/assets, and which part of it to keep. Cards without one are set in type alone. */
const art = {
  home: ['projects/moon-miners-field-test.jpg', '50% 80%'],
  projects: ['models/weld-close.webp'],
  about: ['portrait.svg', '50% 20%'],
  'moon-miners': ['projects/moon-miners-digging.jpg', '60% 70%'],
  'emit-lab': ['projects/emit-weld-closeup.jpg', '50% 60%'],
  'spirit-buggy': ['projects/spirit-buggy.jpg', '45% 50%'],
  'moon-ranger': ['projects/moon-ranger.jpg'],
  'rethink-the-rink': ['projects/aegisvest-prototype.jpg', '50% 45%'],
  'first-global-uae': ['projects/first-global-uae-2.jpg'],
  skyryder: ['projects/skyryder.jpg'],
  'flight-simulator': ['models/flight-bank.webp'],
  halcon: ['projects/halcon-wake.png', '50% 50%', 'contain'],
  'surface-frame': ['projects/surface-frame-room.jpg'],
};
const types = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const embed = async (file) => `data:${types[path.extname(file)]};base64,${(await readFile(file)).toString('base64')}`;
const font = (name) => embed(path.join(root, `node_modules/@fontsource-variable/${name}/files/${name}-latin-wght-normal.woff2`));
const [serif, sans] = await Promise.all([font('hepta-slab'), font('hanken-grotesk')]);

await mkdir(output, { recursive: true });
const browser = await chromium.launch();
async function draw({ card, title }) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const parts = title.split(' · ');
  const [name, detail] = card === 'home' ? ['Vian Garg', 'ECE + Robotics at Carnegie Mellon'] : [parts[0], parts.slice(1, -1).join(' · ')];
  const image = art[card] && await embed(path.join(root, 'src/assets', art[card][0]));
  await page.setContent(`<style>
    @font-face { font-family: Hepta; src: url(${serif}); font-weight: 1 900; }
    @font-face { font-family: Hanken; src: url(${sans}); font-weight: 100 900; }
    body { margin: 0; display: grid; grid-template-columns: ${image ? '560px 640px' : '1200px'}; height: 630px; color: #221f1b; background: #f8f5ed; font-family: Hanken; }
    div { box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; padding: 56px 40px 56px 56px; }
    h1 { margin: 0; font: 500 ${image ? 76 : 150}px/1.04 Hepta; letter-spacing: -.055em; }
    h1 + p { margin: 20px 0 0; font-size: 34px; line-height: 1.25; }
    .by { margin: 0; padding-top: 16px; border-top: 3px solid #a04124; color: #a04124; font-size: 26px; font-weight: 600; }
    img { width: 640px; height: 630px; object-fit: ${art[card]?.[2] ?? 'cover'}; object-position: ${art[card]?.[1] ?? '50% 50%'}; background: #efe9dc; }
  </style><div><section><h1>${name}</h1>${detail ? `<p>${detail}</p>` : ''}</section><p class="by">${card === 'home' ? 'andrew.cmu.edu/user/viang' : 'Vian Garg · Portfolio'}</p></div>${image ? `<img src="${image}">` : ''}`);
  // Long words such as “SurfaceFrame” shrink until they fit their column.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((item) => item.decode()));
    const heading = document.querySelector('h1');
    for (let size = parseFloat(getComputedStyle(heading).fontSize); heading.scrollWidth > heading.clientWidth && size > 30; size -= 2) heading.style.fontSize = `${size}px`;
  });
  const png = (await page.screenshot()).toString('base64');
  const webp = await page.evaluate(async (data) => {
    const picture = new Image();
    picture.src = `data:image/png;base64,${data}`;
    await picture.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: 630 });
    canvas.getContext('2d').drawImage(picture, 0, 0);
    return canvas.toDataURL('image/webp', 0.86).split(',')[1];
  }, png);
  await writeFile(path.join(output, `${card}.webp`), Buffer.from(webp, 'base64'));
  await page.close();
}
for (const page of pages) await draw(page);
await browser.close();
console.log(`Wrote ${pages.length} cards to ${path.relative(root, output)}.`);
