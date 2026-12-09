import { useState } from 'react';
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

export function StatCard({ icon, label, value, note, tone = 'blue' }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <span className="stat-icon">{icon}</span>
      <span className="stat-label">{label}</span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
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
