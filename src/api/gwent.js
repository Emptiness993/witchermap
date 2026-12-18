const API_URL = "https://api.gwent.one/?key=data&language=ru";

const FALLBACK_CARDS = [
  { id: "geralt", name: "Геральт из Ривии", faction: "Нейтральная", rarity: "Легендарная", info: "Ведьмак, охотник на чудовищ." },
  { id: "yennefer", name: "Йеннифэр из Венгерберга", faction: "Нейтральная", rarity: "Легендарная", info: "Чародейка из Венгерберга." },
  { id: "ciri", name: "Цири", faction: "Нейтральная", rarity: "Легендарная", info: "Львенок из Цинтры." },
];

function asText(value) {
  if (typeof value === "string" || typeof value === "number") return String(value);
  return "";
}

function normalizeCard(card, index) {
  const attributes = card.attributes ?? {};
  const identifiers = typeof card.id === "object" && card.id !== null ? card.id : {};
  const cardId = identifiers.card ?? card.id ?? card.cardId;
  const artId = identifiers.art;
  const name = asText(card.name ?? card.title ?? card.englishName);
  if (!name) return null;

  return {
    id: asText(cardId ?? card.cardId) || `${name}-${index}`,
    name,
    faction: asText(card.faction ?? card.factionName ?? attributes.faction) || "Фракция не указана",
    rarity: asText(card.rarity ?? card.rarityName ?? attributes.rarity) || "Редкость не указана",
    info: asText(card.info ?? card.text ?? card.ability) || "Описание карты отсутствует.",
    image: asText(card.image ?? card.imageUrl) || (artId
      ? `https://gwent.one/image/gwent/assets/card/art/medium/${artId}.jpg`
      : ""),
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

  const normalizedCards = cards.map(normalizeCard).filter(Boolean);
  return {
    cards: normalizedCards,
    total: normalizedCards.length,
  };
}

export { FALLBACK_CARDS, fetchGwentCards };
