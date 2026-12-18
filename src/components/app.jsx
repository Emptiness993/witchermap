import { useEffect, useMemo, useRef, useState } from "react";
import { fetchGwentCards, FALLBACK_CARDS } from "../api/gwent";
import { LOCATIONS, LOCATION_TYPES, REGIONS } from "../data/locations";
import { LocationList } from "./launchList";
import { Map } from "./map";

function App() {
  const [activeType, setActiveType] = useState("all");
  const [activeRegion, setActiveRegion] = useState("Все регионы");
  const [search, setSearch] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [hoveredLocationId, setHoveredLocationId] = useState(null);
  const [showMarkers, setShowMarkers] = useState(true);
  const [cards, setCards] = useState(FALLBACK_CARDS);
  const [cardsState, setCardsState] = useState("loading");
  const searchInputRef = useRef(null);

  useEffect(() => {
    let active = true;

    fetchGwentCards()
      .then((data) => {
        if (!active) return;
        if (data.length === 0) throw new Error("Gwent API не вернул карты");
        setCards(data);
        setCardsState("ready");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Не удалось загрузить карты Гвинта", error);
        setCardsState("fallback");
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
    () => LOCATIONS.filter((location) => activeRegion === "Все регионы" || location.region === activeRegion),
    [activeRegion],
  );

  const visibleLocations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("ru");
    return regionLocations.filter((location) => {
      const matchesType = activeType === "all" || location.type === activeType;
      const matchesSearch = !query
        || `${location.name} ${location.region} ${location.description}`.toLocaleLowerCase("ru").includes(query);
      return matchesType && matchesSearch;
    });
  }, [activeType, regionLocations, search]);

  function countForType(typeId) {
    if (typeId === "all") return regionLocations.length;
    return regionLocations.filter((location) => location.type === typeId).length;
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
        <div className="map-total"><span />{regionLocations.length} ОТМЕТОК</div>
      </header>

      <main className="atlas-layout">
        <aside className="sidebar">
          <div className="sidebar-heading">
            <div>
              <p className="overline">КАРТА МЕСТНОСТИ</p>
              <h1>{activeRegion === "Все регионы" ? "Северные королевства" : activeRegion}</h1>
            </div>
            <span className="region-stamp">КАРТА<br />{String(REGIONS.indexOf(activeRegion) + 1).padStart(2, "0")}</span>
          </div>

          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="Поиск по локациям"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Поиск по местам"
              ref={searchInputRef}
              value={search}
            />
            <kbd>Ctrl K</kbd>
          </label>

          <div className="sidebar-section-heading">
            <h2>Отметки на карте</h2>
            <span>{visibleLocations.length}</span>
          </div>
          <nav className="category-list" aria-label="Фильтр по типу">
            {LOCATION_TYPES.map((type) => (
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
            <h2>Места</h2>
            <span>{visibleLocations.length} найдено</span>
          </div>
          <LocationList
            locations={visibleLocations}
            selectedLocationId={selectedLocation?.id}
            onSelect={setSelectedLocation}
            onHover={setHoveredLocationId}
          />

          <section className="gwent-strip" aria-label="Карты Гвинта из внешнего API">
            <div className="gwent-heading">
              <span className="gwent-mark">G</span>
              <div><h2>Карты Гвинта</h2><p>{cardsState === "ready" ? "ДАННЫЕ API" : "КОЛЛЕКЦИЯ"}</p></div>
              <span className="gwent-state">{cardsState === "ready" ? "●" : "—"}</span>
            </div>
            <div className="gwent-preview">
              {cards.slice(0, 2).map((card) => (
                <span key={card.id} title={`${card.name} · ${card.faction}`}>{card.name}</span>
              ))}
            </div>
            {cardsState === "fallback" && <p className="api-notice" role="status">API недоступно, показаны примеры.</p>}
          </section>
        </aside>

        <section className="map-panel" aria-label="Интерактивная карта">
          <Map
            activeRegion={activeRegion}
            locations={visibleLocations}
            selectedLocationId={selectedLocation?.id}
            hoveredLocationId={hoveredLocationId}
            showMarkers={showMarkers}
            onSelect={setSelectedLocation}
            onToggleMarkers={() => setShowMarkers((current) => !current)}
          />
          {selectedLocation && visibleLocations.some((location) => location.id === selectedLocation.id) && (
            <article className="location-card">
              <button className="card-close" type="button" aria-label="Закрыть карточку" onClick={() => setSelectedLocation(null)}>×</button>
              <p className="location-kicker">{selectedLocation.region} <span>/</span> {LOCATION_TYPES.find((type) => type.id === selectedLocation.type)?.label}</p>
              <h2>{selectedLocation.name}</h2>
              <p>{selectedLocation.description}</p>
              <div className="location-card-footer">
                <span className={`legend-dot category-${selectedLocation.type}`} />
                <span>ЗАПИСЬ В ПОЛЕВОМ ЖУРНАЛЕ</span>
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
