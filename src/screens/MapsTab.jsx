




import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadAllowedMaps } from '../services/mapService';
import { CenterSpinner, EmptyState, SearchBar } from '../components/Common';
import { toDate, formatDate } from '../utils/format';
import { IconMap, IconRefresh, IconOpenNew, IconLayers, IconApartment } from '../icons';

const FILTERS = [
  { id: 'all', label: 'All Layouts' },
  { id: 'large', label: 'Most Plots' },
  { id: 'small', label: 'Compact' },
];

export function useAllowedMaps() {
  const [maps, setMaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    try {
      setMaps(await loadAllowedMaps());
    } catch (e) {
      console.error('Error loading maps:', e);
    }
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);
  return { maps, loading, reload: load };
}

/* A small plan of the layout, drawn from the plots' own corner points. Pure UI. */
const THUMB_FILL = { plot: '#E7D6BB', road: '#2F332F', open_space: '#86AF99', amenity: '#8FB3C9', utility: '#A9B4C0', htl: '#B7C4A5' };
const THUMB_STROKE = { plot: '#B08D57', road: '#2F332F', open_space: '#5E8A74', amenity: '#5F8BA8', utility: '#7C8896', htl: '#8FA37A' };

function MapThumb({ plots }) {
  const shapes = useMemo(() => {
    const polys = [];
    plots.forEach((p) => {
      const pts = (p.corners ?? [])
        .map((c) => [Number(c?.lat), Number(c?.lng)])
        .filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
      if (pts.length >= 3) polys.push({ type: p.type ?? 'plot', pts });
    });
    if (!polys.length) return null;

    let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
    polys.forEach(({ pts }) => pts.forEach(([la, ln]) => {
      if (la < minLat) minLat = la;
      if (la > maxLat) maxLat = la;
      if (ln < minLng) minLng = ln;
      if (ln > maxLng) maxLng = ln;
    }));
    const k = Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180));
    const w = Math.max((maxLng - minLng) * k, 1e-9);
    const h = Math.max(maxLat - minLat, 1e-9);
    const S = 1000 / Math.max(w, h);
    const pad = 40;
    const W = w * S + pad * 2;
    const H = h * S + pad * 2;
    const draw = (t) => polys
      .filter((p) => (t === 'road' ? p.type === 'road' : p.type !== 'road'))
      .map((p) => ({
        type: p.type,
        d: `${p.pts.map(([la, ln], i) => `${i ? 'L' : 'M'}${(((ln - minLng) * k) * S + pad).toFixed(1)} ${((maxLat - la) * S + pad).toFixed(1)}`).join('')}Z`,
      }));
    return { W, H, roads: draw('road'), rest: draw('rest') };
  }, [plots]);

  if (!shapes) {
    return (
      <div className="pt-thumb-empty" aria-hidden="true">
        <IconMap size={44} />
      </div>
    );
  }

  return (
    <svg
      className="pt-thumb"
      viewBox={`0 0 ${shapes.W.toFixed(0)} ${shapes.H.toFixed(0)}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-hidden="true"
    >
      {shapes.roads.map((s, i) => (
        <path key={`r${i}`} d={s.d} fill={THUMB_FILL.road} stroke={THUMB_STROKE.road} strokeWidth="1" />
      ))}
      {shapes.rest.map((s, i) => (
        <path
          key={`p${i}`}
          d={s.d}
          fill={THUMB_FILL[s.type] ?? THUMB_FILL.plot}
          stroke={THUMB_STROKE[s.type] ?? THUMB_STROKE.plot}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

function MapCard({ map, index = 0, onOpen }) {
  const plots = map.plots ?? [];
  const count = (t) => plots.filter((p) => p.type === t).length;
  const created = toDate(map.createdDate);

  const plotCount = count('plot');
  const roadCount = count('road');
  const spaceCount = count('open_space');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen();
    }
  };

  return (
    <article
      className="card map-card pt-map-card"
      style={{ animationDelay: `${index * 40}ms` }}
      onClick={onOpen}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Open ${map.name ?? 'Unnamed Map'}`}
    >
      {/* Left: masterplan render */}
      <div className="pt-map-media">
        <MapThumb plots={plots} />
        <div className="pt-map-badge">
          <IconLayers size={16} />
          <span>Masterplan · {plots.length} Parcels</span>
        </div>
      </div>

      {/* Right: dossier & metrics */}
      <div className="pt-map-body">
        <div className="pt-map-top">
          <header className="pt-map-head">
            <div className="pt-map-titles">
              <span className="pt-eyebrow">Site Layout</span>
              <h3 className="pt-map-title">{map.name ?? 'Unnamed Map'}</h3>
              <span className="pt-map-date">Created {created ? formatDate(created) : '—'}</span>
            </div>
            <span className="pt-map-glyph" aria-hidden="true">
              <IconApartment size={22} />
            </span>
          </header>

          <div className="pt-metrics">
            <div className="pt-metric">
              <strong>{plotCount}</strong>
              <span>Plots</span>
            </div>
            <div className="pt-metric">
              <strong>{roadCount}</strong>
              <span>Roads</span>
            </div>
            <div className="pt-metric">
              <strong>{spaceCount}</strong>
              <span>Spaces</span>
            </div>
          </div>

          <p className="pt-map-desc">
            Interactive masterplan parcel map with plot boundaries, arterial road classifications,
            and dedicated open spaces.
          </p>
        </div>

        <footer className="pt-map-foot">
          <button
            type="button"
            className="pt-btn pt-btn-primary pt-btn-block"
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
          >
            <IconMap size={18} />
            <span>Open Layout Map</span>
            <IconOpenNew size={18} />
          </button>
        </footer>
      </div>
    </article>
  );
}

export default function MapsTab({ maps, loading, reload }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    let list = maps.filter((m) =>
      (m.name ?? '').toLowerCase().includes(q.toLowerCase()),
    );
    const plotCount = (m) =>
      (m.plots ?? []).filter((p) => p.type === 'plot').length;

    if (filter === 'large') {
      list = [...list].sort((a, b) => plotCount(b) - plotCount(a));
    } else if (filter === 'small') {
      list = [...list].sort((a, b) => plotCount(a) - plotCount(b));
    }
    return list;
  }, [maps, q, filter]);

  if (loading) return <CenterSpinner />;

  return (
    <div className="tab-body li-maps-tab">
      {/* Search & Filter Toolbar */}
      <section id="layout-directory" className="li-maps-toolbar" aria-label="Layout maps directory controls">
        <div className="li-maps-search-row">
          <div className="li-maps-search-wrap">
            <SearchBar
              value={q}
              onChange={setQ}
              placeholder="Search site layouts by name..."
            />
          </div>

          <button
            type="button"
            className="pt-btn pt-btn-secondary li-refresh-btn"
            onClick={reload}
            title="Refresh maps"
          >
            <IconRefresh size={18} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="li-maps-subbar">
          <div className="li-filter-group" role="group" aria-label="Sort maps">
            {FILTERS.map((f) => (
              <button
                type="button"
                key={f.id}
                className={`li-filter-pill ${filter === f.id ? 'active' : ''}`}
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="li-maps-count">
            <span className="li-maps-count-dot" />
            <span>
              <strong>{filtered.length}</strong> Map{filtered.length !== 1 ? 's' : ''} Available
            </span>
          </div>
        </div>
      </section>

      {/* Empty State or Responsive Card Grid */}
      {filtered.length === 0 ? (
        <div className="li-empty-box">
          <EmptyState
            icon={<IconMap size={42} />}
            title={q ? 'No matching layouts found' : 'No maps available'}
            subtitle={
              q
                ? 'Try searching with a different project or layout name'
                : 'Active site layouts will appear here once published'
            }
          />
        </div>
      ) : (
        <div className="li-maps-grid">
          {filtered.map((m, idx) => (
            <MapCard
              key={m.id}
              map={m}
              index={idx}
              onOpen={() => navigate(`/map/${m.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}