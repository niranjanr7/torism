import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { DashboardNavLink } from './components';
import { roleHome } from './utils';

const publicLinks = [
  { to: '/destinations', label: 'Destinations' },
  { to: '/packages', label: 'Experiences' },
  { to: '/about', label: 'Our story' }
];

const menus = {
  customer: [
    { to: '/customer/dashboard', icon: '⌂', label: 'Overview' },
    { to: '/customer/budget', icon: '₹', label: 'Smart budget' },
    { to: '/customer/bookings', icon: '▣', label: 'My bookings' },
    { to: '/customer/wishlist', icon: '♡', label: 'Saved journeys' },
    { to: '/customer/reviews', icon: '☆', label: 'My reviews' },
    { to: '/customer/notifications', icon: '♧', label: 'Notifications' },
    { to: '/customer/profile', icon: '◉', label: 'My profile' }
  ],
  guide: [
    { to: '/guide/dashboard', icon: '⌂', label: 'Overview' },
    { to: '/guide/tours', icon: '▣', label: 'Assigned tours' },
    { to: '/guide/availability', icon: '◷', label: 'Availability' },
    { to: '/guide/notifications', icon: '♧', label: 'Notifications' },
    { to: '/guide/profile', icon: '◉', label: 'My profile' }
  ],
  admin: [
    { to: '/admin/dashboard', icon: '⌂', label: 'Dashboard' },
    { to: '/admin/destinations', icon: '⌖', label: 'Destinations' },
    { to: '/admin/packages', icon: '✧', label: 'Tour packages' },
    { to: '/admin/bookings', icon: '▣', label: 'Bookings' },
    { to: '/admin/hotels', icon: '▤', label: 'Hotels' },
    { to: '/admin/transport', icon: '↗', label: 'Transport' },
    { to: '/admin/customers', icon: '♙', label: 'Customers' },
    { to: '/admin/guides', icon: '♧', label: 'Tour guides' },
    { to: '/admin/payments', icon: '$', label: 'Payments' },
    { to: '/admin/reviews', icon: '☆', label: 'Reviews' },
    { to: '/admin/reports', icon: '▥', label: 'Reports' },
    { to: '/admin/notifications', icon: '♧', label: 'Notifications' },
    { to: '/admin/settings', icon: '⚙', label: 'Settings' },
    { to: '/admin/profile', icon: '◉', label: 'My profile' }
  ]
};

export function PublicLayout() {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAuthPage = ['/login', '/register', '/forgot-password'].includes(location.pathname);

  async function handleLogout() {
    await logout();
    navigate('/');
    setMenuOpen(false);
  }

  return (
    <div className="public-shell">
      <header className="public-header">
        <Link to="/" className="brand"><span className="brand-mark">t.</span><span>tourism<span className="brand-period">.</span><small>TRAVEL, THOUGHTFULLY</small></span></Link>
        <button className="mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? '×' : '☰'}</button>
        <nav className={`public-nav${menuOpen ? ' is-open' : ''}`}>
          {publicLinks.map((item) => <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)}>{item.label}</Link>)}
          <Link to="/contact" onClick={() => setMenuOpen(false)}>Contact</Link>
          <span className="nav-divider" />
          {profile ? (
            <>
              <Link to={roleHome(profile.role)} className="nav-account">{profile.name?.split(' ')[0] || 'My account'} <span>↗</span></Link>
              <button className="button button-outline button-small" onClick={handleLogout}>Sign out</button>
            </>
          ) : (
            <>
              <Link className="nav-login" to="/login" onClick={() => setMenuOpen(false)}>Log in</Link>
              <Link className="button button-primary button-small" to="/register" onClick={() => setMenuOpen(false)}>Start exploring <span>↗</span></Link>
            </>
          )}
        </nav>
      </header>
      <main><Outlet /></main>
      {!isAuthPage && <footer className="public-footer">
        <div className="footer-main">
          <div><Link to="/" className="brand brand-light"><span className="brand-mark">t.</span><span>tourism<span className="brand-period">.</span><small>TRAVEL, THOUGHTFULLY</small></span></Link><p>Thoughtful journeys. Meaningful places. Memories that stay with you.</p></div>
          <div><strong>Explore</strong><Link to="/destinations">Destinations</Link><Link to="/packages">Experiences</Link></div>
          <div><strong>Good to know</strong><Link to="/about">Our story</Link><Link to="/contact">Contact us</Link></div>
          <div><strong>Get in touch</strong><span>hello@tourism.travel</span><span>Mon – Sat · 9am–6pm IST</span></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Tourism Travel Co.</span><span>Made for the journeys that matter.</span></div>
      </footer>}
    </div>
  );
}

export function DashboardLayout({ role }) {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const title = role === 'admin' ? 'Workspace' : role === 'guide' ? 'Guide desk' : 'My travels';

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <div className="dashboard-shell">
      <aside className={`dashboard-sidebar${drawerOpen ? ' drawer-open' : ''}`}>
        <Link to="/" className="brand dashboard-brand"><span className="brand-mark">t.</span><span>tourism<span className="brand-period">.</span><small>{title.toUpperCase()}</small></span></Link>
        <div className="sidebar-section-label">MENU</div>
        <nav className="dashboard-menu">
          {menus[role].map((item) => (
            <DashboardNavLink key={item.to} to={item.to} icon={item.icon} onClick={() => setDrawerOpen(false)}>{item.label}</DashboardNavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><span>✦</span><strong>Need a hand?</strong><small>Our travel team is here for you.</small><Link to="/contact">Get support ↗</Link></div>
          <button className="dashboard-nav-link logout-link" onClick={handleLogout}><span className="nav-icon">↪</span><span>Sign out</span></button>
          <Link to="/" className="back-to-site">← Back to travel site</Link>
        </div>
      </aside>
      {drawerOpen && <button className="drawer-backdrop" onClick={() => setDrawerOpen(false)} aria-label="Close navigation" />}
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button className="sidebar-toggle" onClick={() => setDrawerOpen(!drawerOpen)} aria-label="Open dashboard menu">☰</button>
          <div className="breadcrumb"><span>{title}</span><span>/</span><strong>Welcome back</strong></div>
          <div className="topbar-actions">
            <Link to={`/${role}/notifications`} className="topbar-icon" aria-label="Notifications">♧<i /></Link>
            <Link to={`/${role}/profile`} className="topbar-user">
              <span className="avatar">{profile?.name?.slice(0, 1)?.toUpperCase() || 'T'}</span>
              <span><strong>{profile?.name || 'Traveler'}</strong><small>{role === 'admin' ? 'Administrator' : role === 'guide' ? 'Tour guide' : 'Traveler'}</small></span>
              <span className="chevron">⌄</span>
            </Link>
          </div>
        </header>
        <main className="dashboard-content"><Outlet /></main>
      </div>
    </div>
  );
}
