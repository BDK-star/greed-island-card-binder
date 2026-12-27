import specified from "./card-data.json" with { type: "json" };
import spells from "./spell-cards.json" with { type: "json" };
import general from "./general-cards.json" with { type: "json" };

export const CARDS_PER_PAGE = 10;
export const cards = [...specified, ...spells, ...general];
export const firstSpellPage = specified.length / CARDS_PER_PAGE;
export const firstGeneralPage = firstSpellPage + spells.length / CARDS_PER_PAGE;
export const pageCount = Math.ceil(cards.length / CARDS_PER_PAGE);

const labels = {
  zh: { short: "近距离", long: "远距离", regular: "普通咒语", attack: "攻击咒语", defense: "防御咒语", special: "特殊咒语", guard: "防护", lasting: "持续" },
  ja: { short: "近距離", long: "遠距離", regular: "通常呪文", attack: "攻撃呪文", defense: "防御呪文", special: "特殊呪文", guard: "防御", lasting: "継続" },
  en: { short: "Short range", long: "Long range", regular: "Regular spell", attack: "Attack spell", defense: "Defensive spell", special: "Special spell", guard: "Protection", lasting: "Continuity" },
};

export function spellTags(card, language) {
  return card.tags?.map(tag => labels[language][tag]) ?? [];
}

const byNumber = new Map(cards.map((card, index) => [card.number, index]));
// Also accept the English archive's filename for the gatekeeper.
byNumber.set("10338", byNumber.get("10388"));

export function lookup(value) {
  if (!/^\d{1,5}$/.test(value)) return -1;
  return byNumber.get(String(Number(value)).padStart(3, "0")) ?? -1;
}

export function searchCards(query) {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  const exact = lookup(term);
  const results = cards.filter((card, index) =>
    index !== exact && [card.number, card.zh.name, card.zh.effect, card.ja.name, card.ja.effect,
      card.en.name, card.en.effect, ...spellTags(card, "zh"), ...spellTags(card, "ja"),
      ...spellTags(card, "en")].some(field => field.toLowerCase().includes(term))
  );
  if (exact >= 0) results.unshift(cards[exact]);
  return results;
}
