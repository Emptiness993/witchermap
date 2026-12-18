function LocationList({ locations, selectedLocationId, onSelect, onHover }) {
  return (
    <div className="location-list">
      {locations.map((location) => (
        <button
          className={`location-row ${selectedLocationId === location.id ? "is-selected" : ""}`}
          key={location.id}
          onClick={() => onSelect(location)}
          onFocus={() => onHover(location.id)}
          onMouseEnter={() => onHover(location.id)}
          onMouseLeave={() => onHover(null)}
          onBlur={() => onHover(null)}
          type="button"
        >
          <span className={`location-marker category-${location.type}`} aria-hidden="true" />
          <span className="location-row-text">
            <strong>{location.name}</strong>
            <small>{location.region}</small>
          </span>
          <span className="row-chevron">›</span>
        </button>
      ))}
      {locations.length === 0 && <p className="empty-list">Ничего не найдено. Попробуй изменить запрос.</p>}
    </div>
  );
}

export { LocationList };
