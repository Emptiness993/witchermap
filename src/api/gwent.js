const API_URL = "https://api.gwentapi.com/v0/cards";

const FALLBACK_CARDS = [
  { id: "geralt", name: "Geralt of Rivia", faction: "Neutral", rarity: "Legendary", info: "A monster slayer for hire." },
  { id: "yennefer", name: "Yennefer of Vengerberg", faction: "Neutral", rarity: "Legendary", info: "The sorceress of Vengerberg." },
  { id: "ciri", name: "Ciri", faction: "Neutral", rarity: "Legendary", info: "The Lion Cub of Cintra." },
];

function asText(value) {
  if (typeof value === "string" || typeof value === "number") return String(value);
  return "";
}

function normalizeCard(card, index) {
  const name = asText(card.name ?? card.title ?? card.englishName);
  if (!name) return null;

  return {
    id: asText(card.id ?? card.cardId) || `${name}-${index}`,
    name,
    faction: asText(card.faction ?? card.factionName) || "Фракция не указана",
    rarity: asText(card.rarity ?? card.rarityName) || "Редкость не указана",
    info: asText(card.info ?? card.text ?? card.ability) || "Описание карты отсутствует.",
    image: asText(card.image ?? card.imageUrl ?? card.art),
  };
}

async function fetchGwentCards() {
  const response = await fetch(API_URL, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) {
    throw new Error(`Gwent API ответил с кодом ${response.status}`);
  }

  const payload = await response.json();
  const cards = Array.isArray(payload)
    ? payload
    : payload.cards ?? payload.results ?? payload.data;

  if (!Array.isArray(cards)) {
    throw new Error("Gwent API вернул неожиданный формат данных");
  }

  return cards.map(normalizeCard).filter(Boolean).slice(0, 3);
}

export { FALLBACK_CARDS, fetchGwentCards };
