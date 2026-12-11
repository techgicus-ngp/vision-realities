import { useState } from 'react';
import { useSession } from '../context/SessionContext';
import MapsTab, { useAllowedMaps } from './MapsTab';
import PortalHeader from '../components/PortalHeader';
import { BRAND, BRAND_NAME_UPPER } from '../constants';
import { IconMap } from '../icons';

// QUOTATIONS + SITE VISITS — disabled for this client for now (code kept, just commented out).
// To enable later: uncomment the imports, TABS entries, KPI cards and <main> lines marked below.
// import QuotationsTab, { useEmployeeQuotations } from './QuotationsTab';
// import SiteVisitTab from './SiteVisitTab';
// import { formatCurrency } from '../utils/format';
// import { IconCamera, IconDoc } from '../icons';

// Banner / logo / brand name all come from .env (VITE_APP_BANNER, VITE_APP_LOGO, VITE_APP_NAME).
const BANNER_SRC = BRAND.banner;
const BRAND_NAME = BRAND_NAME_UPPER;

const TABS = [
  ['maps', 'Layout Maps', IconMap],
  // ['quotations', 'Quotations', IconDoc],
  // ['visits', 'Site Visit', IconCamera],
];

export default function EmployeeHome() {
  const { user, signOut } = useSession();
  const [tab, setTab] = useState('maps');
  const [bannerError, setBannerError] = useState(!BANNER_SRC);

  const mapsState = useAllowedMaps();
  // const qState = useEmployeeQuotations(user.uid);
  // const list = qState.list ?? [];
  // const total = list.reduce((s, q) => s + (q.finalTotalAmount ?? 0), 0);
  const mapCount = mapsState.maps?.length ?? 0;

  const tabCounts = {
    maps: mapCount,
    // quotations: list.length,
    // visits: null,
  };

  return (
    <div className="page li-portal-page">
      {/* ================= TOP BAR ================= */}
      <PortalHeader user={user} roleLabel="Associate" onSignOut={signOut} />

      <div className="pt-shell">
        {/* ================= HERO: greeting + KPI ================= */}
        <section className="pt-hero" aria-labelledby="portal-greeting">
          <div className="pt-hero-copy">
            <div className="pt-eyebrow-row">
              <span className="pt-dot" aria-hidden="true" />
              <span className="pt-eyebrow">{BRAND_NAME} · {BRAND.portalLabel.toUpperCase()}</span>
            </div>
            <h1 id="portal-greeting" className="pt-display">Hello, {user?.name}</h1>
            <p className="pt-lede">
              Access interactive site layout maps, parcel inventories, and road networks across your
              active developments.
            </p>
          </div>

          <div className="pt-kpis">
            {/* QUOTATIONS KPI cards — disabled for now
            <div className="pt-kpi">
              <div className="pt-kpi-body">
                <span className="pt-kpi-label">Quotations</span>
                <div className="pt-kpi-line"><strong>{list.length}</strong><span>Generated proposals</span></div>
              </div>
              <div className="pt-kpi-icon"><IconDoc size={24} /></div>
            </div>

            <div className="pt-kpi">
              <div className="pt-kpi-body">
                <span className="pt-kpi-label">Total Value</span>
                <div className="pt-kpi-line"><strong title={formatCurrency(total)}>{formatCurrency(total)}</strong><span>Pipeline volume</span></div>
              </div>
              <div className="pt-kpi-icon"><span className="li-currency-glyph">₹</span></div>
            </div>
            */}

            <div className="pt-kpi">
              <div className="pt-kpi-body">
                <span className="pt-kpi-label">Layout Maps</span>
                <div className="pt-kpi-line">
                  <strong>{mapCount}</strong>
                  <span>Active site layout{mapCount === 1 ? '' : 's'}</span>
                </div>
              </div>
              <div className="pt-kpi-icon">
                <IconMap size={24} />
              </div>
            </div>
          </div>
        </section>

        {/* Optional banner artwork (only when VITE_APP_BANNER is set in .env) */}
        {!bannerError && (
          <div className="pt-banner">
            <img
              src={BANNER_SRC}
              alt={BRAND.name}
              className="pt-banner-img"
              decoding="async"
              onError={() => setBannerError(true)}
            />
          </div>
        )}

        {/* Tabs — only drawn once there is more than one workspace */}
        {TABS.length > 1 && (
          <nav className="pt-tabs" aria-label="Workspace navigation">
            {TABS.map(([id, label, Icon]) => {
              const active = tab === id;
              const count = tabCounts[id];

              return (
                <button
                  type="button"
                  key={id}
                  className={`pt-tab ${active ? 'active' : ''}`}
                  onClick={() => setTab(id)}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                  {count !== null && count !== undefined && (
                    <span className="pt-tab-badge">{count}</span>
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* ================= WORKSPACE CONTENT ================= */}
        <main className="li-workspace-main">
          {tab === 'maps' && <MapsTab {...mapsState} />}
          {/* QUOTATIONS + SITE VISITS — disabled for now
          {tab === 'quotations' && <QuotationsTab state={qState} />}
          {tab === 'visits' && <SiteVisitTab user={user} maps={mapsState.maps} />}
          */}
        </main>
      </div>
    </div>
  );
}
