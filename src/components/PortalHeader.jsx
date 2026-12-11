import { useMemo } from 'react';
import { BRAND } from '../constants';
import { IconLogout, IconVerified } from '../icons';

/** Sticky top bar shared by the associate and guest homes (UI only). */
export default function PortalHeader({ user, roleLabel = 'Associate', onSignOut }) {
  const initials = useMemo(() => {
    if (!user?.name) return BRAND.shortName;
    return user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }, [user?.name]);

  return (
    <header className="pt-header">
      <div className="pt-header-inner">
        <div className="pt-brand">
          <div className="pt-brand-lockup">
            <div className="pt-brand-mark">
              <img src={BRAND.logoMark} alt="" />
            </div>
            <div className="pt-brand-text">
              <span className="pt-brand-name">{BRAND.name}</span>
              <span className="pt-brand-sub">{BRAND.tagline || 'Real Estate Development'}</span>
            </div>
          </div>

          <span className="pt-divider" aria-hidden="true" />

          <span className="pt-chip">
            <IconVerified size={16} />
            <span>{BRAND.portalLabel}</span>
          </span>
        </div>

        <div className="pt-user">
          <div className="pt-user-chip">
            <span className="pt-avatar" aria-hidden="true">{initials}</span>
            <div className="pt-user-meta">
              <strong className="pt-user-name">{user?.name}</strong>
              <span className="pt-user-role">{roleLabel}</span>
            </div>
          </div>

          <button
            type="button"
            className="pt-btn pt-btn-secondary pt-signout"
            onClick={onSignOut}
            title="Sign Out"
            aria-label="Sign Out"
          >
            <IconLogout size={18} />
            <span className="pt-signout-text">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
