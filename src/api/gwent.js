const API_URL = "https://witcher.fandom.com/api.php";

const CARD_CATEGORIES = [
  { id: "The_Witcher_3_gwent", label: "Основная игра" },
  { id: "Hearts_of_Stone_gwent", label: "Каменные сердца" },
  { id: "Blood_and_Wine_gwent", label: "Кровь и вино" },
];

async function fetchCategoryCards(category) {
  const params = new URLSearchParams({
    action: "query",
    generator: "categorymembers",
    gcmtitle: `Category:${category.id}`,
    gcmnamespace: "0",
    gcmlimit: "500",
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: "240",
    format: "json",
    origin: "*",
  });
  const response = await fetch(`${API_URL}?${params}`, {
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Вики Ведьмака ответила с кодом ${response.status}`);
  }

  const payload = await response.json();
  const pages = payload.query?.pages;
  if (!pages || typeof pages !== "object") {
    throw new Error("Вики Ведьмака вернула неожиданный формат данных");
  }

  return Object.values(pages)
    .filter((page) => page.title.endsWith("(gwent card)"))
    .map((page) => ({
      id: String(page.pageid),
      name: page.title.replace(/\s+\(gwent card\)$/i, ""),
      edition: category.label,
      image: page.thumbnail?.source ?? "",
      source: `https://witcher.fandom.com/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`,
    }));
}

async function fetchWitcherGwentCards() {
  const cardGroups = await Promise.all(CARD_CATEGORIES.map(fetchCategoryCards));
  const cards = [...new Map(cardGroups.flat().map((card) => [card.id, card])).values()]
    .sort((left, right) => left.name.localeCompare(right.name, "en"));

  return {
    cards,
    total: cards.length,
  };
}

export { fetchWitcherGwentCards };
