import { useEffect, useMemo, useRef, useState } from "react";
import { fetchWitcherGwentCards } from "../api/gwent";
import { LOCATIONS, LOCATION_TYPES, REGIONS } from "../data/locations";
import { GWENT_SOURCES, GWENT_SOURCE_TYPES } from "../data/gwentRoutes";
import { LocationList } from "./launchList";
import { Map } from "./map";

function formatSourceCount(count) {
  const mod100 = count % 100;
  const mod10 = count % 10;
  const noun = mod100 >= 11 && mod100 <= 14
    ? "источников"
    : mod10 === 1
      ? "источник"
      : mod10 >= 2 && mod10 <= 4
        ? "источника"
        : "источников";
  return `${count} ${noun}`;
}

function App() {
  const [mode, setMode] = useState("explore");
  const [activeType, setActiveType] = useState("all");
  const [activeRegion, setActiveRegion] = useState("Все регионы");
  const [search, setSearch] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [hoveredLocationId, setHoveredLocationId] = useState(null);
  const [showMarkers, setShowMarkers] = useState(true);
  const [collectedCards, setCollectedCards] = useState([]);
  const [apiCardsOffset, setApiCardsOffset] = useState(0);
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [cards, setCards] = useState([]);
  const [cardsTotal, setCardsTotal] = useState(0);
  const [cardsState, setCardsState] = useState("loading");
  const searchInputRef = useRef(null);
  const isGwentMode = mode === "gwent";
  const categories = isGwentMode ? GWENT_SOURCE_TYPES : LOCATION_TYPES;
  const selectedCard = cards.find((card) => card.id === selectedCardId);

  useEffect(() => {
    let active = true;

    fetchWitcherGwentCards()
      .then((data) => {
        if (!active) return;
        if (data.cards.length === 0) throw new Error("Вики Ведьмака не вернула карты");
        setCards(data.cards);
        setCardsTotal(data.total);
        setApiCardsOffset(0);
        setCardsState("ready");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Не удалось загрузить карты мини-игры из Ведьмака 3", error);
        setCardsState("error");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleSearchShortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleSearchShortcut);
    return () => window.removeEventListener("keydown", handleSearchShortcut);
  }, []);

  const regionLocations = useMemo(
    () => (isGwentMode ? GWENT_SOURCES : LOCATIONS)
      .filter((location) => activeRegion === "Все регионы" || location.region === activeRegion),
    [activeRegion, isGwentMode],
  );

  const visibleLocations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("ru");
    return regionLocations.filter((location) => {
      const matchesType = activeType === "all" || location.type === activeType;
      const matchesSearch = !query
        || `${location.name} ${location.region} ${location.description} ${location.howToGet ?? ""} ${(location.cards ?? []).join(" ")}`
          .toLocaleLowerCase("ru")
          .includes(query);
      return matchesType && matchesSearch;
    });
  }, [activeType, regionLocations, search]);

  function countForType(typeId) {
    if (typeId === "all") return regionLocations.length;
    return regionLocations.filter((location) => location.type === typeId).length;
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setActiveType("all");
    setSelectedLocation(null);
  }

  function toggleCollected(cardName) {
    setCollectedCards((current) => current.includes(cardName)
      ? current.filter((name) => name !== cardName)
      : [...current, cardName]);
  }

  function changeApiCardPage(direction) {
    setApiCardsOffset((current) => Math.max(
      0,
      Math.min(cardsTotal - 3, current + direction * 3),
    ));
    setSelectedCardId(null);
  }

  return (
    <div className="atlas">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">W3</span>
          <span className="brand-copy">
            <strong>ПОЛЕВОЙ АТЛАС</strong>
            <small>ВЕДЬМАК 3 · ДИКАЯ ОХОТА</small>
          </span>
        </div>
        <nav className="region-tabs" aria-label="Регион карты">
          {REGIONS.map((region) => (
            <button
              className={activeRegion === region ? "is-active" : ""}
              aria-pressed={activeRegion === region}
              key={region}
              onClick={() => {
                setActiveRegion(region);
                setSelectedLocation(null);
              }}
              type="button"
            >
              {region}
            </button>
          ))}
        </nav>
        <div className="map-total">
          <span />{isGwentMode ? formatSourceCount(regionLocations.length).toLocaleUpperCase("ru") : `${regionLocations.length} ОТМЕТОК`}
        </div>
      </header>

      <main className="atlas-layout">
        <aside className="sidebar">
          <div className="sidebar-heading">
            <div>
              <p className="overline">{isGwentMode ? "КАРТЫ И ИГРОКИ" : "КАРТА МЕСТНОСТИ"}</p>
              <h1>{isGwentMode ? "Охота за картами" : activeRegion === "Все регионы" ? "Северные королевства" : activeRegion}</h1>
            </div>
            <span className="region-stamp">КАРТА<br />{String(REGIONS.indexOf(activeRegion) + 1).padStart(2, "0")}</span>
          </div>

          <div className="view-switch" role="group" aria-label="Режим атласа">
            <button className={!isGwentMode ? "is-active" : ""} onClick={() => changeMode("explore")} type="button">Места</button>
            <button className={isGwentMode ? "is-active" : ""} onClick={() => changeMode("gwent")} type="button">Гвинт</button>
          </div>

          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <input
              aria-label={isGwentMode ? "Поиск по картам и источникам" : "Поиск по локациям"}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={isGwentMode ? "Карта, игрок или торговец" : "Поиск по местам"}
              ref={searchInputRef}
              value={search}
            />
            <kbd>Ctrl K</kbd>
          </label>

          <div className="sidebar-section-heading">
            <h2>{isGwentMode ? "Источники получения" : "Отметки на карте"}</h2>
            <span>{visibleLocations.length}</span>
          </div>
          <nav className="category-list" aria-label="Фильтр по типу">
            {categories.map((type) => (
              <button
                className={`category-row ${activeType === type.id ? "is-active" : ""}`}
                aria-pressed={activeType === type.id}
                key={type.id}
                onClick={() => setActiveType(type.id)}
                type="button"
              >
                <span className={`category-icon category-${type.id}`}>{type.icon}</span>
                <span className="category-name">{type.label}</span>
                <span className="category-count">{countForType(type.id)}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-section-heading places-heading">
            <h2>{isGwentMode ? "Точки на карте" : "Места"}</h2>
            <span>{isGwentMode ? formatSourceCount(visibleLocations.length) : `${visibleLocations.length} найдено`}</span>
          </div>
          <LocationList
            locations={visibleLocations}
            selectedLocationId={selectedLocation?.id}
            onSelect={setSelectedLocation}
            onHover={setHoveredLocationId}
          />

          {isGwentMode ? (
            <section className="gwent-strip gwent-progress" aria-label="Прогресс карт">
              <div className="gwent-heading">
                <span className="gwent-mark">G</span>
                <div><h2>Моя коллекция</h2><p>{collectedCards.length} ОТМЕЧЕНО</p></div>
                <span className="gwent-state">♠</span>
              </div>
              <p className="gwent-footnote">33 точки — это источники, а не число карт: 27 именных мест и 6 областей случайных наград. В случайном пуле 47 карт; полный список из 163 карт мини-игры ещё не добавлен.</p>
            </section>
          ) : (
            <section className="gwent-strip" aria-label="Карты из мини-игры Ведьмака 3">
              <div className="gwent-heading">
                <span className="gwent-mark">G</span>
                <div>
                  <h2>Гвинт из «Ведьмака 3»</h2>
                  <p>
                    {cardsState === "ready"
                      ? `${cardsTotal.toLocaleString("ru-RU")} СТРАНИЦ КАРТ`
                      : cardsState === "error" ? "КАТАЛОГ НЕДОСТУПЕН" : "ЗАГРУЗКА КАТАЛОГА"}
                  </p>
                </div>
                <span className="gwent-state">{cardsState === "ready" ? "●" : "—"}</span>
              </div>
              <div className="gwent-preview">
                {cards.slice(apiCardsOffset, apiCardsOffset + 3).map((card) => (
                  <button
                    aria-pressed={selectedCardId === card.id}
                    className={`gwent-api-card ${selectedCardId === card.id ? "is-selected" : ""}`}
                    key={card.id}
                    onClick={() => setSelectedCardId((current) => current === card.id ? null : card.id)}
                    title={`${card.name} · ${card.edition}`}
                    type="button"
                  >
                    {card.image
                      ? <img alt={card.name} loading="lazy" src={card.image} />
                      : <span className="api-art-placeholder">W3</span>}
                    <span className="api-card-name">{card.name}</span>
                    <small className="api-card-meta">{card.edition}</small>
                  </button>
                ))}
              </div>
              {cardsState === "ready" && (
                <div className="api-pagination">
                  <button aria-label="Предыдущие карты" disabled={apiCardsOffset === 0} onClick={() => changeApiCardPage(-1)} type="button">‹</button>
                  <span>{apiCardsOffset + 1}–{Math.min(apiCardsOffset + 3, cardsTotal)} / {cardsTotal}</span>
                  <button aria-label="Следующие карты" disabled={apiCardsOffset + 3 >= cardsTotal} onClick={() => changeApiCardPage(1)} type="button">›</button>
                </div>
              )}
              {selectedCard && (
                <a className="api-card-source" href={selectedCard.source} rel="noreferrer" target="_blank">
                  Открыть страницу этой карты
                </a>
              )}
              <p className="api-caption">
                Карты мини-игры из The Witcher 3 — данные и изображения через{" "}
                <a href="https://witcher.fandom.com/wiki/Gwent" rel="noreferrer" target="_blank">API Wiki Ведьмака</a>.
                Вики возвращает 185 страниц карточек;{" "}
                <a href="https://www.ign.com/wikis/the-witcher-3-wild-hunt/Gwent_Card_Locations" rel="noreferrer" target="_blank">IGN указывает 163 уникальные карты для сбора</a>,
                не считая стартовых и дубликатов.
              </p>
              {cardsState === "error" && (
                <p className="api-notice" role="status">Не удалось загрузить каталог мини-игры. Проверь интернет и попробуй позже.</p>
              )}
            </section>
          )}
        </aside>

        <section className="map-panel" aria-label="Интерактивная карта">
          <Map
            activeRegion={activeRegion}
            locations={visibleLocations}
            selectedLocationId={selectedLocation?.id}
            hoveredLocationId={hoveredLocationId}
            showMarkers={showMarkers}
            spreadMarkers={isGwentMode}
            onSelect={setSelectedLocation}
            onToggleMarkers={() => setShowMarkers((current) => !current)}
          />
          {selectedLocation && visibleLocations.some((location) => location.id === selectedLocation.id) && (
            <article className="location-card">
              <button className="card-close" type="button" aria-label="Закрыть карточку" onClick={() => setSelectedLocation(null)}>×</button>
              <p className="location-kicker">{selectedLocation.region} <span>/</span> {LOCATION_TYPES.find((type) => type.id === selectedLocation.type)?.label}</p>
              <h2>{selectedLocation.name}</h2>
              <p>{selectedLocation.description}</p>
              {selectedLocation.howToGet && (
                <div className="acquisition-note">
                  <h3>Как получить</h3>
                  <p>{selectedLocation.howToGet}</p>
                </div>
              )}
              {selectedLocation.cards?.length > 0 && (
                <div className="reward-list">
                  <h3>Карты в этом источнике</h3>
                  <div className="reward-chips">
                    {selectedLocation.cards.map((cardName) => {
                      const collected = collectedCards.includes(cardName);
                      return (
                        <button
                          className={`reward-chip ${collected ? "is-collected" : ""}`}
                          key={cardName}
                          onClick={() => toggleCollected(cardName)}
                          type="button"
                        >
                          <span>{collected ? "✓" : "＋"}</span>{cardName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="location-card-footer">
                <span className={`legend-dot category-${selectedLocation.type}`} />
                <span>{isGwentMode ? "ИСТОЧНИК КАРТ ГВИНТА" : "ЗАПИСЬ В ПОЛЕВОМ ЖУРНАЛЕ"}</span>
              </div>
            </article>
          )}
          {search && visibleLocations.length === 0 && (
            <div className="map-empty">Места по запросу «{search}» не найдены.</div>
          )}
        </section>
      </main>
    </div>
  );
}

export { App };
