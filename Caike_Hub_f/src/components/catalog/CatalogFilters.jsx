export function CatalogFilters({ filters, onChange }) {
  return (
    <section className="filter-grid">
      <label>
        Category
        <select
          value={filters.category}
          onChange={(event) => onChange({ ...filters, category: event.target.value })}
        >
          <option value="all">All</option>
          <option value="classic">Classic</option>
          <option value="wedding">Wedding</option>
          <option value="birthday">Birthday</option>
          <option value="custom">Custom</option>
        </select>
      </label>
      <label>
        Price up to
        <input
          type="number"
          min="0"
          value={filters.maxPrice}
          onChange={(event) => onChange({ ...filters, maxPrice: Number(event.target.value) || 0 })}
        />
      </label>
      <label>
        Minimum rating
        <input
          type="number"
          min="0"
          max="5"
          step="0.1"
          value={filters.minRating}
          onChange={(event) => onChange({ ...filters, minRating: Number(event.target.value) || 0 })}
        />
      </label>
    </section>
  );
}
