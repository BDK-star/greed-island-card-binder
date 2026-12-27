import specified from "./card-data.json" with { type: "json" };
import general from "./general-cards.json" with { type: "json" };

export const CARDS_PER_PAGE = 10;
export const cards = [...specified, ...general];
export const firstGeneralPage = specified.length / CARDS_PER_PAGE;
export const pageCount = Math.ceil(cards.length / CARDS_PER_PAGE);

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
      card.en.name, card.en.effect].some(field => field.toLowerCase().includes(term))
  );
  if (exact >= 0) results.unshift(cards[exact]);
  return results;
}
