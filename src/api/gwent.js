const API_URL = "https://api.gwent.one/?key=data";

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
  const attributes = card.attributes ?? {};
  const cardId = typeof card.id === "object" ? card.id.card : card.id;
  const name = asText(card.name ?? card.title ?? card.englishName);
  if (!name) return null;

  return {
    id: asText(cardId ?? card.cardId) || `${name}-${index}`,
    name,
    faction: asText(card.faction ?? card.factionName ?? attributes.faction) || "Фракция не указана",
    rarity: asText(card.rarity ?? card.rarityName ?? attributes.rarity) || "Редкость не указана",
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
  const cardData = payload.response ?? payload.cards ?? payload.results ?? payload.data;
  const cards = Array.isArray(cardData)
    ? cardData
    : cardData && typeof cardData === "object"
      ? Object.values(cardData)
      : null;

  if (!Array.isArray(cards)) {
    throw new Error("Gwent API вернул неожиданный формат данных");
  }

  return cards.map(normalizeCard).filter(Boolean).slice(0, 3);
}

export { FALLBACK_CARDS, fetchGwentCards };
