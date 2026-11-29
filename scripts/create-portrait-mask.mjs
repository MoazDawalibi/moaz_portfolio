import sharp from "sharp";
import { writeFile } from "node:fs/promises";
// Analyze the original only to trace a vector silhouette. The displayed RGB image is unchanged.
const source =
  "C:/Projects/Basma/Internal/Website/src/assets/images/moaz-founder.png";
const { data, info } = await sharp(source)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const left = [],
  right = [];
for (let y = 180; y <= 1120; y += 2) {
  const hits = [];
  for (let x = 120; x < 980; x++) {
    const i = (y * info.width + x) * info.channels;
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2];
    if (
      Math.max(r, g, b) < 170 ||
      (Math.max(r, g, b) - Math.min(r, g, b) > 28 && Math.min(r, g, b) < 170)
    )
      hits.push(x);
  }
  if (hits.length < 12) continue;
  left.push([hits[0] + 1, y]);
  right.push([hits.at(-1) - 1, y]);
}
const points = [...left, ...right.reverse()].map((p) => p.join(",")).join(" ");
await writeFile(
  "apps/web/public/media/portrait-silhouette-v2.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1536"><polygon fill="white" points="${points}"/></svg>`,
);
console.log(
  JSON.stringify({ rows: left.length, top: left[0], sourceUnchanged: true }),
);
