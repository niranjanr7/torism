import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api } from './api';
import { useAuth } from './AuthContext';
import { destinationName, imageUrl, money } from './utils';

export function Loading({ label = 'Loading your travel plans...' }) {
  return <div className="loading-state"><span className="spinner" />{label}</div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-card error-state">
      <span className="state-icon">!</span>
      <div><strong>We couldn’t load this right now</strong><p>{message}</p></div>
      {onRetry && <button className="button button-outline button-small" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ icon = '✦', title, message, action, to }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{message}</p>
      {action && <Link className="button button-primary button-small" to={to || '/packages'}>{action}</Link>}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, description, action, to }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && <Link to={to || '/packages'} className="text-link">{action}<span>↗</span></Link>}
    </div>
  );
}

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function DashboardWelcome({ role, eyebrow, title, description, action }) {
  const artwork = {
    customer: { label: 'YOUR ESCAPE PLANNER', icon: '⌖', note: 'A new story is waiting' },
    admin: { label: 'TRAVEL OPERATIONS', icon: '✳', note: 'Every detail in motion' },
    guide: { label: 'FIELD NOTES', icon: '↗', note: 'The road ahead looks good' }
  }[role];

  return (
    <section className={`dashboard-welcome dashboard-welcome-${role}`}>
      <div className="dashboard-welcome-copy">
        <span className="dashboard-welcome-eyebrow"><i />{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="dashboard-welcome-actions">{action}</div>
      </div>
      <div className="dashboard-welcome-art" aria-hidden="true">
        <svg viewBox="0 0 480 270" role="presentation">
          <defs>
            <linearGradient id={`welcome-sky-${role}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="rgba(255,255,255,.2)" />
              <stop offset="1" stopColor="rgba(255,255,255,.02)" />
            </linearGradient>
            <clipPath id={`welcome-clip-${role}`}><rect x="22" y="18" width="426" height="230" rx="22" /></clipPath>
          </defs>
          <g clipPath={`url(#welcome-clip-${role})`}>
            <rect x="22" y="18" width="426" height="230" fill={`url(#welcome-sky-${role})`} />
            <circle cx="345" cy="73" r="32" fill="var(--welcome-sun)" />
            <path d="M15 188 130 74l101 107 67-70 145 116v42H15z" fill="var(--welcome-hill-back)" />
            <path d="m190 161 41 20-54-57-47 51 24-9 13 16 15-21 8 10z" fill="rgba(255,255,255,.38)" />
            <path d="m33 209 108-91 74 69 68-47 151 87v32H33z" fill="var(--welcome-hill-front)" />
            <path d="M13 227c86-28 122 22 200 3s138-25 243 6v31H13z" fill="var(--welcome-water)" />
            <path d="M68 226c55-33 110-22 146-4 44 22 92 19 144-8" fill="none" stroke="rgba(255,255,255,.78)" strokeDasharray="5 8" strokeLinecap="round" strokeWidth="3" />
            <circle cx="358" cy="205" r="18" fill="var(--welcome-pin-halo)" />
            <path d="M358 195c-6 0-10 5-10 10 0 8 10 19 10 19s10-11 10-19c0-5-4-10-10-10zm0 13a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" fill="var(--welcome-pin)" />
          </g>
        </svg>
        <div className="dashboard-welcome-art-card">
          <span>{artwork.icon}</span>
          <div><small>{artwork.label}</small><strong>{artwork.note}</strong></div>
          <i>↗</i>
        </div>
        <span className="dashboard-welcome-sparkle sparkle-one">✦</span>
        <span className="dashboard-welcome-sparkle sparkle-two">✧</span>
      </div>
      <span className="dashboard-welcome-orbit" aria-hidden="true" />
    </section>
  );
}

export function StatusBadge({ status }) {
  const label = String(status || 'pending').replaceAll('_', ' ');
  return <span className={`status-badge status-${label.toLowerCase().replaceAll(' ', '-')}`}>{label}</span>;
}

export function DestinationCard({ destination, packages = [] }) {
  const numberOfPackages = packages.filter((pack) => pack.destination_id === destination.id).length;
  const fromPrice = packages
    .filter((pack) => pack.destination_id === destination.id)
    .reduce((lowest, pack) => Math.min(lowest, Number(pack.discount_price ?? pack.price ?? Infinity)), Infinity);
  return (
    <Link to={`/destinations/${encodeURIComponent(destination.id)}`} className="destination-card">
      <img src={imageUrl(destination.image)} alt={destination.name || 'Travel destination'} loading="lazy" />
      <div className="destination-card-shade" />
      <div className="destination-card-copy">
        <span className="destination-country">{destination.country || destination.state || 'India'}</span>
        <h3>{destination.name}</h3>
        <span>{numberOfPackages} curated {numberOfPackages === 1 ? 'journey' : 'journeys'}</span>
      </div>
      <span className="destination-arrow">↗</span>
      {Number.isFinite(fromPrice) && <span className="destination-price">From {money(fromPrice)}</span>}
    </Link>
  );
}

export function PackageCard({ pack, destinations = [] }) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const location = destinationName(pack.destination_id, destinations);
  const price = pack.discount_price ?? pack.price;

  async function toggleWishlist(event) {
    event.preventDefault();
    event.stopPropagation();
    if (profile?.role !== 'customer') {
      navigate('/login?returnTo=%2Fpackages');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      if (saved) {
        await api(`/profile/wishlist/${encodeURIComponent(pack.id)}`, { method: 'DELETE' });
        setSaved(false);
      } else {
        await api('/profile/wishlist', { method: 'POST', body: { package_id: pack.id } });
        setSaved(true);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="package-card">
      <Link to={`/packages/${pack.id}`} className="package-image-link">
        <img src={imageUrl(pack.gallery, imageUrl(pack.image))} alt={pack.title || 'Tour package'} loading="lazy" />
        <span className="package-category">{String(pack.category || 'Journey').replaceAll('_', ' ')}</span>
      </Link>
      <button
        className={`wishlist-toggle ${saved ? 'is-saved' : ''}`}
        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
        title={saved ? 'Saved to wishlist' : 'Save to wishlist'}
        onClick={toggleWishlist}
        disabled={saving}
      >{saved ? '♥' : '♡'}</button>
      <div className="package-content">
        <span className="package-location"><span>⌖</span> {location}</span>
        <Link to={`/packages/${pack.id}`} className="package-title"><h3>{pack.title || 'Untitled escape'}</h3></Link>
        <div className="package-meta">
          <span>◷ {pack.days || '—'} days · {pack.nights ?? '—'} nights</span>
          <span className="package-rating">★ {Number(pack.rating_average || 4.8).toFixed(1)}</span>
        </div>
        <div className="package-card-bottom">
          <div>
            <span className="price-caption">Starting from</span>
            <strong>{money(price)}<small> / person</small></strong>
          </div>
          <Link className="round-arrow" to={`/packages/${pack.id}`} aria-label={`View ${pack.title}`}>↗</Link>
        </div>
        {message && <small className="inline-error">{message}</small>}
      </div>
    </article>
  );
}

export function DashboardNavLink({ to, icon, children, end = false, onClick }) {
  return (
    <NavLink to={to} end={end} onClick={onClick} className={({ isActive }) => `dashboard-nav-link${isActive ? ' active' : ''}`}>
      <span className="nav-icon">{icon}</span><span>{children}</span>
    </NavLink>
  );
}

export function StatCard({ icon, label, value, note, tone = 'blue', animate = false, actionLabel, actionTo }) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (!animate || typeof value !== 'number' || !Number.isFinite(value)) {
      setDisplayValue(value);
      return undefined;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(value);
      return undefined;
    }

    const startedAt = performance.now();
    const duration = 650;
    let frameId;
    function tick(now) {
      const progress = Math.min(1, (now - startedAt) / duration);
      setDisplayValue(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frameId = window.requestAnimationFrame(tick);
    }
    setDisplayValue(0);
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [animate, value]);

  return (
    <article className={`stat-card stat-${tone}`}>
      <span className="stat-icon">{icon}</span>
      <span className="stat-label">{label}</span>
      <strong>{animate ? displayValue : value}</strong>
      {note && <small>{note}</small>}
      {actionLabel && actionTo && <Link className="stat-action" to={actionTo}>{actionLabel}<span>↗</span></Link>}
    </article>
  );
}

export function DataTable({ columns, rows, emptyTitle = 'Nothing here yet', emptyMessage = 'Records will appear here when available.' }) {
  if (!rows.length) return <EmptyState title={emptyTitle} message={emptyMessage} />;
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key] ?? '—'}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
