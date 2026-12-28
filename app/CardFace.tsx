"use client";

import { useLayoutEffect, useRef } from "react";
import { cards, CARDS_PER_PAGE, firstSpellPage, firstGeneralPage, lookup, spellTags } from "./catalog.mjs";
import scans from "./scan-insets.json";

type Language = "zh" | "ja" | "en";
type Card = (typeof cards)[number];

// Fit the actual line boxes, including fractional widths on small screens.
// The tags occupy their own grid row and never share space with the body.
function useFitText(effect: string, language: Language) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const box = ref.current!;
    const text = box.firstElementChild as HTMLElement;
    function fit() {
      const bounds = box.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const fits = () => {
        const rect = text.getBoundingClientRect();
        return rect.height <= bounds.height && rect.width <= bounds.width + 0.02
          && text.scrollWidth <= text.clientWidth;
      };
      text.style.fontSize = "";
      if (fits()) return;
      let low = 0;
      let high = parseFloat(getComputedStyle(text).fontSize);
      for (let i = 0; i < 9; i++) {
        const mid = (low + high) / 2;
        text.style.fontSize = mid + "px";
        if (fits()) low = mid;
        else high = mid;
      }
      text.style.fontSize = low + "px";
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    document.fonts.addEventListener("loadingdone", fit);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", fit);
    };
  }, [effect, language]);
  return ref;
}

export function CardFace({ kind, language, card }: {
  kind: "cards" | "thumbs";
  language: Language;
  card: Card;
}) {
  const page = Math.floor(lookup(card.number) / CARDS_PER_PAGE);
  const folder = page >= firstGeneralPage ? "general" : page >= firstSpellPage ? "spells" : language;
  const scan = folder === "zh" || folder === "ja" ? scans[folder] : undefined;
  const inset = scan?.[card.number as keyof typeof scans.zh];
  const tags = spellTags(card, language);
  const fitRef = useFitText(card[language].effect, language);
  return (
    <span className={`translated-face ${folder} ${kind}`} lang={language}>
      <img
        src={`./${kind}/${folder}/${card.number}.webp`}
        alt={kind === "cards" ? `No.${card.number} ${card[language].name}` : ""}
        loading={kind === "cards" ? "eager" : "lazy"}
      />
      {folder !== language && language !== "en" && (
        <span className="face-title" aria-hidden="true">{card[language].name}</span>
      )}
      <span className="face-effect" style={{ inset }} aria-hidden="true">
        <span className="effect-layout">
          <span className="effect-box" ref={fitRef}>
            <span className="effect-text">{card[language].effect}</span>
          </span>
          {tags.length > 0 && <span className="spell-tags">{tags.join(" · ")}</span>}
        </span>
      </span>
    </span>
  );
}
