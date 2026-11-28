import { MagnifyingGlass as Search, X } from '@phosphor-icons/react';

const filters = [
  ['all', 'All findings'], ['critical', 'Critical'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low'], ['informational', 'Info'],
];

export default function FindingsToolbar({ filter, setFilter, query, setQuery, counts }) {
  return (
    <div className="findings-toolbar">
      <div className="filter-tabs" role="group" aria-label="Filter findings by severity">
        {filters.map(([value, label]) => (
          <button key={value} type="button" className={`filter-tab ${filter === value ? 'active' : ''}`} aria-pressed={filter === value} onClick={() => setFilter(value)}>
            {label}<span className="filter-count">{value === 'all' ? counts.all : counts[value]}</span>
          </button>
        ))}
      </div>
      <label className="search-box">
        <Search size={16} aria-hidden="true" />
        <span className="sr-only">Search findings</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search findings..." />
        {query && <button type="button" className="clear-search" aria-label="Clear search" onClick={() => setQuery('')}><X size={15} /></button>}
      </label>
    </div>
  );
}
