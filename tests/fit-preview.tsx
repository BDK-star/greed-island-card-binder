// Browser-only fixture built locally after next build. Not part of the site.
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { CardFace } from "../app/CardFace";
import { cards } from "../app/catalog.mjs";

const root = createRoot(document.querySelector("main")!);
const result = document.querySelector("output")!;
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
const failures: string[] = [];
let checked = 0, reduced = 0, minimum = Infinity;
const languages = ["zh", "ja", "en"] as const;

async function run() {
  for (const width of [256, 326, 366, 36, 42]) {
    for (const language of languages) {
      const kind = width < 100 ? "thumbs" : "cards";
      flushSync(() => root.render(<div style={{ display: "grid", gridTemplateColumns: "repeat(5,"+width+"px)" }}>
        {cards.map(card => <CardFace key={language+card.number+width} card={card} kind={kind} language={language} />)}
      </div>));
      await document.fonts.ready;
      await frame();
      await frame();
      document.querySelectorAll<HTMLElement>(".translated-face").forEach((face, i) => {
        const text = face.querySelector<HTMLElement>(".effect-text")!;
        const box = text.parentElement!;
        const tags = face.querySelector<HTMLElement>(".spell-tags");
        const panel = face.querySelector<HTMLElement>(".face-effect")!.getBoundingClientRect();
        const rect = text.getBoundingClientRect();
        const bounds = box.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(text);
        const ink = range.getBoundingClientRect();
        const label = tags?.getBoundingClientRect();
        const size = parseFloat(getComputedStyle(text).fontSize);
        checked++;
        if (size < width * 0.044 - 0.01) reduced++;
        if (kind === "cards") minimum = Math.min(minimum, size);
        if (!size || !rect.height || Math.abs(width-face.clientWidth)>1 ||
            text.innerText !== cards[i][language].effect ||
            rect.bottom > bounds.bottom + .01 || text.scrollWidth > text.clientWidth ||
            ink.bottom > panel.bottom || ink.top < panel.top || ink.left < panel.left || ink.right > panel.right ||
            (label && (label.top < ink.bottom || label.bottom > panel.bottom || label.left < panel.left || label.right > panel.right))) {
          failures.push([language, cards[i].number,width,size,rect.bottom-bounds.bottom,ink.bottom-panel.bottom,ink.right-panel.right,label && ink.bottom-label.top].join(":"));
        }
      });
      result.textContent = JSON.stringify({checked, reduced, minimum, failures: failures.length, examples: failures.slice(0,10)});
    }
  }
  flushSync(() => root.render(null));
  result.textContent += " COMPLETE";
}
run().catch(error=>result.textContent=String(error));
