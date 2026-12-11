import { useSession } from '../context/SessionContext';
import PortalHeader from '../components/PortalHeader';
import MapsTab, { useAllowedMaps } from './MapsTab';
import { BRAND_NAME_UPPER } from '../constants';
import { IconInfo } from '../icons';

export default function GuestHome() {
  const { user, signOut } = useSession();
  const { maps, loading, reload } = useAllowedMaps();
  return (
    <div className="page li-portal-page">
      <PortalHeader user={user} roleLabel="Guest" onSignOut={signOut} />

      <div className="pt-shell">
        <section className="pt-hero" aria-labelledby="guest-greeting">
          <div className="pt-hero-copy">
            <div className="pt-eyebrow-row">
              <span className="pt-dot" aria-hidden="true" />
              <span className="pt-eyebrow">{BRAND_NAME_UPPER} · GUEST ACCESS</span>
            </div>
            <h1 id="guest-greeting" className="pt-display">Explore Layout Maps</h1>
            <p className="pt-lede">Welcome, {user.name}</p>
          </div>

          <div className="pt-kpis">
            <div className="glass-note">
              <IconInfo size={20} />
              <span>Guest users can view maps and plot details but cannot create quotations</span>
            </div>
          </div>
        </section>

        <main className="li-workspace-main">
          <MapsTab maps={maps} loading={loading} reload={reload} />
        </main>
      </div>
    </div>
  );
}
