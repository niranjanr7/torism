import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CircleCheck, Heart, Star } from 'lucide-react';
import { api } from './api';
import { useAuth } from './AuthContext';
import {
  DashboardWelcome, DataTable, EmptyState, ErrorState, Loading, PageHeading, SectionHeading, StatCard, StatusBadge
} from './components';
import { useList, useRecord } from './hooks';
import { destinationName, imageUrl, money, shortDate } from './utils';
import { uploadImage } from './upload';
import BudgetCalculator from './pages/customer/BudgetCalculator';
import {
  AssignedGuideContact, DestinationExplorer, TravelInspiration, TravellerHero, UpcomingTrips
} from './pages/customer/TravellerDashboardSections';

export function CustomerBudgetPage() {
  return <BudgetCalculator />;
}

export function CustomerDashboard() {
  const { profile } = useAuth();
  const { data: bookings, loading, error, refresh } = useList('/bookings?limit=50');
  const { data: wishlist, loading: wishlistLoading, error: wishlistError, refresh: refreshWishlist } = useList('/profile/wishlist');
  const { data: reviews, loading: reviewsLoading, error: reviewsError, refresh: refreshReviews } = useList('/reviews/mine');
  const { data: destinations, loading: destinationsLoading, error: destinationsError, refresh: refreshDestinations } = useList('/destinations?limit=100');
  const { data: packages, loading: packagesLoading, error: packagesError, refresh: refreshPackages } = useList('/packages?limit=100');
  const date = new Date();
  const today = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const upcoming = bookings
    .filter((item) => ['pending', 'confirmed'].includes(item.status) && item.travel_date >= today)
    .sort((a, b) => String(a.travel_date).localeCompare(String(b.travel_date)))
    .map((trip) => {
      const pack = packages.find((item) => item.id === trip.package_id);
      return {
        ...trip,
        package_title: trip.package_title || pack?.title,
        package_image: pack ? imageUrl(pack.gallery, imageUrl(pack.image)) : trip.package_image,
        package_days: pack?.days,
        destination_name: pack?.destination_id
          ? destinationName(pack.destination_id, destinations)
          : trip.destination_name
      };
    });

  return (
    <div className="dashboard-page traveller-dashboard">
      <TravellerHero name={profile?.name?.split(' ')[0]} destinations={destinations} />
      {error && <ErrorState message={error} onRetry={refresh} />}
      {wishlistError && <ErrorState message={wishlistError} onRetry={refreshWishlist} />}
      {reviewsError && <ErrorState message={reviewsError} onRetry={refreshReviews} />}
      <div className="stats-grid traveller-stats-grid">
        <StatCard icon={<CalendarDays size={19} strokeWidth={1.8} />} label="Upcoming trips" value={loading ? '—' : upcoming.length} note="Your next journeys" tone="blue" animate actionLabel="Plan a trip" actionTo="/packages" />
        <StatCard icon={<CircleCheck size={19} strokeWidth={1.8} />} label="Bookings confirmed" value={loading ? '—' : bookings.filter((item) => item.status === 'confirmed').length} note="Ready for take-off" tone="green" animate actionLabel="View bookings" actionTo="/customer/bookings" />
        <StatCard icon={<Star size={19} strokeWidth={1.8} />} label="Total reviews" value={reviewsLoading || reviewsError ? '—' : reviews.length} note="Stories you have shared" tone="orange" animate actionLabel="My reviews" actionTo="/customer/reviews" />
        <StatCard icon={<Heart size={19} strokeWidth={1.8} />} label="Wishlist items" value={wishlistLoading || wishlistError ? '—' : wishlist.length} note="Places to dream about" tone="purple" animate actionLabel="Open wishlist" actionTo="/customer/wishlist" />
      </div>
      <UpcomingTrips trips={upcoming} loading={loading} />
      <DestinationExplorer destinations={destinations} loading={destinationsLoading} error={destinationsError} refresh={refreshDestinations} />
      <TravelInspiration packages={packages} destinations={destinations} loading={packagesLoading} error={packagesError} refresh={refreshPackages} />
      <section className="dashboard-panel table-panel"><div className="panel-heading"><div><span className="eyebrow">THE PAPER TRAIL</span><h2>Recent bookings</h2></div><Link to="/customer/bookings">Booking history ↗</Link></div><DataTable columns={[{ key: 'id', label: 'REFERENCE', render: (row) => <strong className="table-id">{row.id?.slice(-8).toUpperCase()}</strong> }, { key: 'package_title', label: 'JOURNEY' }, { key: 'travel_date', label: 'TRAVEL DATE', render: (row) => shortDate(row.travel_date) }, { key: 'total', label: 'TOTAL', render: (row) => money(row.total) }, { key: 'status', label: 'STATUS', render: (row) => <StatusBadge status={row.status} /> }]} rows={bookings.slice(0, 5)} emptyTitle="No bookings just yet" emptyMessage="When you find your next escape, the details will show up here." /></section>
    </div>
  );
}

export function CustomerBookingsPage() {
  const { data, loading, error, refresh } = useList('/bookings?limit=100');
  const [filter, setFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const rows = data.filter((booking) => filter === 'all' || booking.status === filter ||
    (filter === 'upcoming' && ['pending', 'confirmed'].includes(booking.status)));

  async function cancel(booking) {
    if (!window.confirm(`Cancel booking ${booking.id}? Refund eligibility must be confirmed by the travel team.`)) return;
    setMessage('');
    try {
      await api(`/bookings/${encodeURIComponent(booking.id)}/cancel`, { method: 'POST' });
      setMessage('Booking cancelled. The travel team will follow up about any eligible refund.');
      refresh();
    } catch (reason) {
      setMessage(reason.message);
    }
  }

  async function submitReview(event) {
    event.preventDefault();
    try {
      await api('/reviews', {
        method: 'POST',
        body: { package_id: reviewTarget.package_id, rating: Number(reviewRating), comment: reviewComment }
      });
      setMessage('Thanks for sharing. Your review is waiting for moderation.');
      setReviewTarget(null);
      setReviewComment('');
      setReviewRating(5);
    } catch (reason) {
      setMessage(reason.message);
    }
  }

  return <div className="dashboard-page"><PageHeading eyebrow="YOUR TRAVEL JOURNAL" title="My bookings" description="Every journey, from the first little plan to the stories you brought home." action={<Link className="button button-primary" to="/packages">Find a trip ↗</Link>} />{message && <div className={message.startsWith('Thanks') ? 'form-success' : 'form-alert'}>{message}</div>}<div className="filter-pills">{[['all', 'All trips'], ['upcoming', 'Upcoming'], ['completed', 'Completed'], ['cancelled', 'Cancelled']].map(([value, label]) => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{label}</button>)}</div>{loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : rows.length ? <div className="booking-list">{rows.map((booking) => <article className="booking-row" key={booking.id}><img src={imageUrl(booking.package_image)} alt="" /><div className="booking-row-main"><span className="eyebrow">REF {booking.id?.slice(-8).toUpperCase()}</span>  <h3>{booking.package_title || 'Tourism journey'}</h3><p>{shortDate(booking.travel_date)} · {Number(booking.adults || 0) + Number(booking.children || 0)} travelers</p><AssignedGuideContact guide={booking.guide} /></div><div className="booking-row-price"><StatusBadge status={booking.status} /><strong>{money(booking.total)}</strong></div>{['pending', 'confirmed'].includes(booking.status) && <button className="button button-outline button-small" onClick={() => cancel(booking)}>Cancel</button>}{booking.status === 'completed' && <button className="button button-outline button-small" onClick={() => setReviewTarget(booking)}>Write a review</button>}</article>)}</div> : <EmptyState title="Nothing in this chapter yet" message="Your bookings will appear here when you reserve a journey." action="Explore packages" to="/packages" />}{reviewTarget && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setReviewTarget(null); }}><form className="modal-card review-form" onSubmit={submitReview}><div className="panel-heading"><div><span className="eyebrow">A NOTE FROM THE ROAD</span><h2>How was {reviewTarget.package_title || 'your journey'}?</h2></div><button type="button" className="modal-close" onClick={() => setReviewTarget(null)} aria-label="Close">×</button></div><label>Your rating<select value={reviewRating} onChange={(event) => setReviewRating(event.target.value)}>{[5, 4, 3, 2, 1].map((score) => <option key={score} value={score}>{'★'.repeat(score)} ({score}/5)</option>)}</select></label><label>Your review<textarea rows="5" required minLength="3" maxLength="4000" value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} placeholder="What made this trip special?" /></label><div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setReviewTarget(null)}>Maybe later</button><button className="button button-primary">Send review ↗</button></div></form></div>}</div>;
}

export function WishlistPage() {
  const { data, loading, error, refresh } = useList('/profile/wishlist');
  return <div className="dashboard-page"><PageHeading eyebrow="SAVED FOR A SUNNY DAY" title="Your wishlist" description="The journeys you’ve been dreaming about, all in one place." action={<Link className="button button-outline" to="/packages">Explore more ↗</Link>} />{loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : data.length ? <div className="package-grid package-grid-list">{data.map((pack) => <article className="package-card" key={pack.id}><Link to={`/packages/${pack.id}`} className="package-image-link"><img src={imageUrl(pack.gallery, imageUrl(pack.image))} alt={pack.title} /></Link><div className="package-content"><span className="package-location">⌖ {pack.category || 'Journey'}</span><Link className="package-title" to={`/packages/${pack.id}`}><h3>{pack.title}</h3></Link><div className="package-card-bottom"><strong>{money(pack.discount_price ?? pack.price)}<small> / person</small></strong><Link className="round-arrow" to={`/packages/${pack.id}`}>↗</Link></div></div></article>)}</div> : <EmptyState icon="♡" title="Keep a little list of maybes" message="Save a journey you love and it’ll be waiting right here." action="Discover journeys" to="/packages" />}</div>;
}

export function GuideDashboard() {
  const { profile } = useAuth();
  const { data: tours, loading, error, refresh } = useList('/bookings?limit=100');
  const active = tours.filter((tour) => ['confirmed', 'ongoing'].includes(tour.status));
  const today = new Date().toISOString().slice(0, 10);
  const todayTours = active.filter((tour) => tour.travel_date === today);
  return (
    <div className="dashboard-page">
      <DashboardWelcome
        role="guide"
        eyebrow="YOUR FIELD NOTES"
        title={`Hello, ${profile?.name?.split(' ')[0] || 'guide'}.`}
        description="A clear view of the people and places you’re guiding next."
        action={<Link className="button button-primary" to="/guide/tours">View assigned tours ↗</Link>}
      />
      {error && <ErrorState message={error} onRetry={refresh} />}
      <div className="stats-grid">
        <StatCard icon="▣" label="Today's tours" value={todayTours.length} tone="orange" />
        <StatCard icon="⌖" label="Upcoming journeys" value={active.length} tone="blue" />
        <StatCard icon="✓" label="Completed tours" value={tours.filter((tour) => tour.status === 'completed').length} tone="green" />
      </div>
      <section className="dashboard-panel table-panel">
        <div className="panel-heading"><div><span className="eyebrow">YOUR UPCOMING DAYS</span><h2>Assigned tours</h2></div><Link to="/guide/tours">All tours ↗</Link></div>
        {loading ? <Loading /> : <DataTable columns={[
          { key: 'travel_date', label: 'DATE', render: (row) => shortDate(row.travel_date) },
          { key: 'package_title', label: 'EXPERIENCE' },
          { key: 'customer_name', label: 'TRAVELER' },
          { key: 'customer_phone', label: 'CONTACT' },
          { key: 'status', label: 'STATUS', render: (row) => <StatusBadge status={row.status} /> }
        ]} rows={active} emptyTitle="A little breathing room" emptyMessage="New tour assignments will appear here." />}
      </section>
    </div>
  );
}

export function GuideToursPage() {
  const { data, loading, error, refresh } = useList('/bookings?limit=100');
  const [message, setMessage] = useState('');
  async function updateStatus(tour, status) {
    setMessage('');
    try {
      await api(`/bookings/${encodeURIComponent(tour.id)}`, { method: 'PATCH', body: { status } });
      setMessage(`Tour marked ${status}.`);
      refresh();
    } catch (reason) {
      setMessage(reason.message);
    }
  }
  return <div className="dashboard-page"><PageHeading eyebrow="THE PEOPLE & PLACES" title="Assigned tours" description="Your upcoming itineraries and the travelers you’ll meet along the way." />{message && <div className="form-success">{message}</div>}{loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : data.length ? <div className="booking-list">{data.map((tour) => <article className="booking-row" key={tour.id}><div className="guide-date-tile"><strong>{new Date(`${tour.travel_date}T00:00:00`).getDate() || '—'}</strong><span>{shortDate(tour.travel_date, { month: 'short' })}</span></div><div className="booking-row-main"><span className="eyebrow">BOOKING {tour.id?.slice(-8).toUpperCase()}</span><h3>{tour.package_title || 'Tour experience'}</h3><p>{tour.customer_name || 'Traveler'} · {tour.customer_phone || 'Contact in booking details'}</p></div><div className="booking-row-price"><StatusBadge status={tour.status} /><span>{Number(tour.adults || 0) + Number(tour.children || 0)} travelers</span></div>{tour.status === 'confirmed' && <button className="button button-primary button-small" onClick={() => updateStatus(tour, 'ongoing')}>Start tour</button>}{tour.status === 'ongoing' && <button className="button button-dark button-small" onClick={() => updateStatus(tour, 'completed')}>Complete tour</button>}</article>)}</div> : <EmptyState title="Your itinerary will appear here" message="Once an administrator assigns a tour, the details will be ready for you." />}</div>;
}

export function AdminDashboard() {
  const { data, loading, error, refresh } = useRecord('/reports/dashboard');
  const stats = data?.stats || {};
  const bars = data?.monthlyBookings || [];
  const max = Math.max(1, ...bars.map((item) => Number(item.bookings)));
  return (
    <div className="dashboard-page">
      <DashboardWelcome
        role="admin"
        eyebrow="THE BIG PICTURE, AT A GLANCE"
        title="Good morning, admin."
        description="Here’s how things are moving across your travel business today."
        action={<Link className="button button-primary" to="/admin/packages">+ Add a package</Link>}
      />
      {error && <ErrorState message={error} onRetry={refresh} />}
      <div className="stats-grid">
        <StatCard icon="▣" label="Total bookings" value={loading ? '—' : stats.total_bookings ?? 0} note="All-time reservations" tone="blue" />
        <StatCard icon="⌖" label="Active tours" value={loading ? '—' : stats.active_tours ?? 0} note="Confirmed and underway" tone="green" />
        <StatCard icon="₹" label="Revenue received" value={loading ? '—' : money(stats.total_revenue)} note="Successful payments" tone="orange" />
        <StatCard icon="♙" label="Travelers" value={loading ? '—' : stats.registered_customers ?? 0} note={`${stats.pending_payments || 0} pending payments`} tone="purple" />
      </div>
      <div className="admin-dash-grid">
        <section className="dashboard-panel chart-panel">
          <div className="panel-heading"><div><span className="eyebrow">A YEAR IN THE MAKING</span><h2>Booking rhythm</h2></div><span className="chart-period">Last 12 months</span></div>
          {loading ? <Loading /> : bars.length ? <div className="bar-chart">{bars.map((item) => (
            <div className="chart-column" key={item.month}>
              <div className="chart-bar-wrap"><span className="chart-tooltip">{item.bookings} trips</span><i style={{ height: `${Math.max(7, Number(item.bookings) / max * 100)}%` }} /></div>
              <small>{new Date(`${item.month}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</small>
            </div>
          ))}</div> : <EmptyState title="Your story starts with the first booking" message="Booking trends will show up here as your business grows." />}
        </section>
        <section className="dashboard-panel quick-actions-panel">
          <span className="eyebrow">MAKE A LITTLE PROGRESS</span><h2>Quick actions</h2>
          <Link to="/admin/destinations"><span className="quick-icon">⌖</span><span><strong>Add destination</strong><small>Give travelers somewhere to dream about</small></span><i>↗</i></Link>
          <Link to="/admin/packages"><span className="quick-icon">✧</span><span><strong>Create a package</strong><small>Build the next memorable escape</small></span><i>↗</i></Link>
          <Link to="/admin/bookings"><span className="quick-icon">▣</span><span><strong>Review bookings</strong><small>Keep every journey moving</small></span><i>↗</i></Link>
          <Link to="/admin/reports"><span className="quick-icon">▥</span><span><strong>View reports</strong><small>See the bigger picture</small></span><i>↗</i></Link>
        </section>
      </div>
      <section className="dashboard-panel table-panel">
        <div className="panel-heading"><div><span className="eyebrow">JUST CAME IN</span><h2>Recent bookings</h2></div><Link to="/admin/bookings">All bookings ↗</Link></div>
        <DataTable columns={[
          { key: 'id', label: 'REFERENCE', render: (row) => <strong className="table-id">{String(row.id).slice(-8).toUpperCase()}</strong> },
          { key: 'customer', label: 'TRAVELER' },
          { key: 'package', label: 'EXPERIENCE' },
          { key: 'travel_date', label: 'TRAVEL DATE', render: (row) => shortDate(row.travel_date) },
          { key: 'amount', label: 'AMOUNT', render: (row) => money(row.amount) },
          { key: 'status', label: 'STATUS', render: (row) => <StatusBadge status={row.status} /> }
        ]} rows={data?.recentBookings || []} emptyTitle="Your first booking is a good one" emptyMessage="New customer bookings will show up here." />
      </section>
    </div>
  );
}

const resourceConfig = {
  destinations: {
    title: 'Destination management', description: 'The places and stories that bring each journey to life.',
    endpoint: '/destinations', fields: [
      f('name', 'Destination name', 'text', true), f('city', 'City'), f('country', 'Country'),
      f('category', 'Category', 'select', true, ['beach', 'hill_station', 'heritage', 'adventure', 'religious', 'wildlife', 'city']),
      f('season', 'Best season'), f('ideal_duration', 'Ideal duration'), f('image', 'Cover image', 'file'),
      f('description', 'Description', 'textarea'), f('status', 'Status', 'select', false, ['active', 'inactive'])
    ]
  },
  packages: {
    title: 'Tour package management', description: 'Thoughtful escapes, built one lovely detail at a time.',
    endpoint: '/packages', fields: [
      f('title', 'Package title', 'text', true), f('destination_id', 'Destination document ID', 'text', true),
      f('category', 'Category', 'select', true, ['family', 'honeymoon', 'adventure', 'group', 'luxury', 'customised']),
      f('days', 'Days', 'number', true), f('nights', 'Nights', 'number', true),
      f('price', 'Price per traveler', 'number', true), f('discount_price', 'Sale price', 'number'),
      f('max_group_size', 'Maximum travelers', 'number'), f('status', 'Status', 'select', false, ['active', 'upcoming', 'expired', 'archived']),
      f('image', 'Cover image', 'file'), f('gallery', 'Photo gallery', 'file', false, [], true),
      f('start_dates', 'Available dates (JSON array)', 'textarea'),
      f('highlights', 'Highlights (JSON array)', 'textarea'), f('inclusions', 'Inclusions (JSON array)', 'textarea'),
      f('exclusions', 'Exclusions (JSON array)', 'textarea'), f('description', 'Description', 'textarea')
    ]
  },
  hotels: {
    title: 'Hotel management', description: 'Comfortable stays and the little touches that matter.',
    endpoint: '/hotels', fields: [
      f('name', 'Hotel name', 'text', true), f('city', 'City', 'text', true), f('star_rating', 'Star rating', 'number', true),
      f('address', 'Address', 'textarea'), f('contact', 'Contact number'), f('photos', 'Hotel photos', 'file', false, [], true),
      f('amenities', 'Amenities (JSON array)', 'textarea'), f('image', 'Cover image', 'file'),
      f('status', 'Status', 'select', false, ['active', 'inactive'])
    ]
  },
  transport: {
    title: 'Transport management', description: 'The routes, rides and in-between moments.',
    endpoint: '/transport', fields: [
      f('mode', 'Mode', 'select', true, ['flight', 'train', 'bus', 'cab', 'coach']),
      f('operator', 'Operator', 'text', true), f('from_location', 'From', 'text', true), f('to_location', 'To', 'text', true),
      f('departure_at', 'Departure', 'datetime-local', true), f('arrival_at', 'Arrival', 'datetime-local'),
      f('class_type', 'Class / type'), f('seat_capacity', 'Seat capacity', 'number', true),
      f('seats_available', 'Seats available', 'number', true), f('fare', 'Fare', 'number', true)
    ]
  },
  customers: {
    title: 'Travelers', description: 'The people who make every journey worth planning.',
    endpoint: '/users?role=customer', readOnly: true,
    columns: [{ key: 'name', label: 'NAME' }, { key: 'email', label: 'EMAIL' }, { key: 'phone', label: 'PHONE' }, { key: 'city', label: 'CITY' }, { key: 'status', label: 'STATUS', render: (row) => <StatusBadge status={row.status} /> }]
  },
  guides: {
    title: 'Tour guides', description: 'Meet the local experts who bring a place to life.',
    endpoint: '/guides', createEndpoint: '/guides/account', createTitle: 'Create a guide account',
    createButtonLabel: 'Create guide account',
    columns: [
      { key: 'name', label: 'NAME' }, { key: 'email', label: 'EMAIL' }, { key: 'phone', label: 'PHONE' },
      { key: 'expertise', label: 'SPECIALISATION' }, { key: 'availability', label: 'AVAILABILITY' }
    ],
    createFields: [
      f('name', 'Full name', 'text', true), f('email', 'Email address', 'email', true),
      f('password', 'Initial password', 'password', true), f('phone', 'Phone number', 'tel'),
      f('languages', 'Languages (JSON array)', 'textarea'), f('expertise', 'Specialisation'),
      f('experience_years', 'Years of experience', 'number'),
      f('employment_type', 'Employment type', 'select', false, ['full_time', 'part_time', 'contract']),
      f('fee', 'Daily fee', 'number')
    ],
    fields: [
      f('languages', 'Languages (JSON array)', 'textarea'),
      f('expertise', 'Specialisation'), f('experience_years', 'Years of experience', 'number'),
      f('employment_type', 'Employment type', 'select', false, ['full_time', 'part_time', 'contract']),
      f('fee', 'Daily fee', 'number'), f('availability', 'Availability', 'select', false, ['free', 'assigned', 'on_leave'])
    ]
  },
  payments: {
    title: 'Payments', description: 'Keep an eye on payment records and their current status.',
    endpoint: '/payments', fields: [
      f('booking_id', 'Booking document ID', 'text', true), f('amount', 'Amount', 'number', true),
      f('method', 'Method', 'select', true, ['card', 'upi', 'net_banking', 'wallet', 'cash', 'office']),
      f('status', 'Status', 'select', false, ['pending', 'success', 'failed', 'refunded'])
    ],
    columns: [{ key: 'id', label: 'PAYMENT' }, { key: 'booking_id', label: 'BOOKING' }, { key: 'amount', label: 'AMOUNT', render: (row) => money(row.amount) }, { key: 'method', label: 'METHOD' }, { key: 'status', label: 'STATUS', render: (row) => <StatusBadge status={row.status} /> }]
  },
  settings: {
    title: 'System settings', description: 'A few central details to keep your business consistent.',
    endpoint: '/settings', fields: [f('setting_key', 'Setting key', 'text', true), f('setting_value', 'Setting value (JSON or text)', 'textarea')]
  }
};

function f(name, label, type = 'text', required = false, options = [], multiple = false) {
  return { name, label, type, required, options, multiple };
}

export function AdminResourcePage({ resource }) {
  const config = resourceConfig[resource];
  const { data, loading, error, refresh } = useList(config.endpoint);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const formFields = editing ? config.fields : (config.createFields || config.fields);
  if (!config) return <EmptyState title="Page not found" message="This management page is not available." />;

  const columns = [...(config.columns || config.fields
    .filter((field) => !['description', 'start_dates', 'highlights', 'inclusions', 'exclusions', 'amenities', 'photos'].includes(field.name))
    .slice(0, 5)
    .map((field) => ({ key: field.name, label: field.label.toUpperCase() })))];
  if (resource === 'customers') {
    columns.push({
      key: 'account_action',
      label: 'ACCOUNT',
      render: (row) => <button className="table-action-link" onClick={() => toggleAccount(row)}>{row.status === 'active' ? 'Block account' : 'Unblock account'}</button>
    });
  }
  async function toggleAccount(row) {
    try {
      await api(`/users/${encodeURIComponent(row.id)}`, {
        method: 'PATCH',
        body: { status: row.status === 'active' ? 'disabled' : 'active' }
      });
      refresh();
    } catch (reason) {
      setMessage(reason.message);
    }
  }
  async function remove(row) {
    if (!window.confirm(`Permanently remove this ${resource.slice(0, -1)} record?`)) return;
    try {
      await api(`${config.endpoint.split('?')[0]}/${encodeURIComponent(row.id)}`, { method: 'DELETE' });
      refresh();
    } catch (reason) {
      setMessage(reason.message);
    }
  }
  async function save(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const body = {};
    setSaving(true);
    setMessage('');
    try {
      for (const field of formFields) {
        if (field.type === 'file') {
          const files = formData.getAll(field.name).filter((value) => value instanceof File && value.size > 0);
          if (files.length) {
            const urls = await Promise.all(files.map((file) => uploadImage(file, `travel-content/${resource}`)));
            body[field.name] = field.multiple ? urls : urls[0];
          }
          continue;
        }
        const value = formData.get(field.name);
        if (value === null || value === '') continue;
        body[field.name] = field.type === 'number' ? Number(value)
          : ['start_dates', 'highlights', 'inclusions', 'exclusions', 'amenities', 'photos', 'languages', 'setting_value'].includes(field.name)
            ? parseJSONIfPossible(value)
            : value;
      }
      const endpoint = config.endpoint.split('?')[0];
      await api(editing
        ? `${endpoint}/${encodeURIComponent(editing.id)}`
        : (config.createEndpoint || endpoint), {
        method: editing ? 'PATCH' : 'POST',
        body
      });
      setFormOpen(false);
      setEditing(null);
      refresh();
      setMessage(resource === 'guides' && !editing ? 'Guide account created successfully.' : 'Saved successfully.');
    } catch (reason) {
      setMessage(reason.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="dashboard-page">
      <PageHeading eyebrow="THE DETAILS THAT MAKE IT WORK" title={config.title} description={config.description} action={!config.readOnly && <button className="button button-primary" onClick={() => { setEditing(null); setFormOpen(true); }}>+ Add new</button>} />
      {resource === 'payments' && <aside className="payment-guidance" aria-label="Payment processing information"><span className="eyebrow">PAYMENT PROCESS</span><ul><li>A payment is created as a pending record.</li><li>Staff confirm it manually.</li><li>Refunds are processed by an administrator.</li></ul></aside>}
      {message && <div className={message.includes('successfully') ? 'form-success' : 'form-alert'}>{message}</div>}
      {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : <section className="dashboard-panel table-panel"><DataTable columns={[...columns, ...(config.readOnly ? [] : [{ key: 'actions', label: 'ACTIONS', render: (row) => <div className="table-actions"><button onClick={() => { setEditing(row); setFormOpen(true); }}>Edit</button><button className="danger-text" onClick={() => remove(row)}>Delete</button></div> }])]} rows={data} emptyTitle="A fresh page, ready for ideas" emptyMessage="Add your first record to get this collection started." /></section>}
      {formOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}><form className="modal-card" onSubmit={save}><div className="panel-heading"><div><span className="eyebrow">{editing ? 'MAKE A CHANGE' : 'ADD SOMETHING GOOD'}</span><h2>{editing ? 'Edit record' : (config.createTitle || 'Create a record')}</h2></div><button type="button" className="modal-close" onClick={() => setFormOpen(false)} aria-label="Close">×</button></div><div className="modal-fields">{formFields.map((field) => <label key={field.name}>{field.label}{field.type === 'textarea' ? <textarea name={field.name} rows="3" required={field.required} defaultValue={formatFormValue(editing?.[field.name])} /> : field.type === 'select' ? <select name={field.name} required={field.required} defaultValue={editing?.[field.name] || field.options[0]}>{field.options.map((option) => <option key={option} value={option}>{option.replaceAll('_', ' ')}</option>)}</select> : field.type === 'file' ? <><input name={field.name} type="file" accept="image/jpeg,image/png,image/webp" multiple={field.multiple} required={field.required && !editing} />{editing?.[field.name] && <small>Existing image saved. Choose files only to replace it.</small>}</> : <input name={field.name} type={field.type} required={field.required} min={field.type === 'number' ? '0' : undefined} minLength={field.name === 'password' ? 8 : undefined} autoComplete={field.name === 'password' ? 'new-password' : field.name === 'email' ? 'email' : undefined} step={field.type === 'number' ? 'any' : undefined} defaultValue={editing?.[field.name] ?? ''} />}</label>)}</div>{resource === 'packages' && <small className="form-help">Use the destination’s Firestore document ID. JSON fields accept arrays, for example [&quot;Breakfast&quot;, &quot;Local guide&quot;]. Upload JPEG, PNG or WebP images up to 5 MB.</small>}{resource === 'guides' && !editing && <small className="form-help">A Firebase account and guide ID will be created automatically. The guide signs in with this email and password. Languages should be a JSON array, for example [&quot;English&quot;, &quot;Hindi&quot;].</small>}{message && <p className="form-error">{message}</p>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setFormOpen(false)}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : (config.createButtonLabel || 'Create record')}</button></div></form></div>}
    </div>
  );
}

export function AdminBookingsPage() {
  const { data, loading, error, refresh } = useList('/bookings?limit=100');
  const { data: guides } = useList('/guides?limit=100');
  const [message, setMessage] = useState('');
  async function update(booking, changes) {
    setMessage('');
    if (changes.status === 'cancelled' &&
        !window.confirm(`Cancel booking ${booking.id}? Refund eligibility must be handled separately.`)) return;
    try {
      await api(`/bookings/${encodeURIComponent(booking.id)}`, { method: 'PATCH', body: changes });
      refresh();
    } catch (reason) {
      setMessage(reason.message);
    }
  }
  const columns = [
    { key: 'id', label: 'REFERENCE', render: (row) => <strong className="table-id">{row.id.slice(-8).toUpperCase()}</strong> },
    { key: 'customer_name', label: 'TRAVELER' }, { key: 'package_title', label: 'EXPERIENCE' },
    { key: 'travel_date', label: 'TRAVEL DATE', render: (row) => shortDate(row.travel_date) },
    { key: 'total', label: 'TOTAL', render: (row) => money(row.total) },
    { key: 'status', label: 'STATUS', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'actions', label: 'ACTIONS', render: (row) => <div className="table-actions">
      {row.status === 'pending' && <button onClick={() => update(row, { status: 'confirmed' })}>Confirm</button>}
      {['pending', 'confirmed'].includes(row.status) && <button className="danger-text" onClick={() => update(row, { status: 'cancelled' })}>Cancel</button>}
      {row.status === 'confirmed' && <select aria-label="Assign guide" value={row.guide_id || ''} onChange={(event) => update(row, { guide_id: event.target.value || null })}><option value="">Assign guide</option>{guides.map((guide) => <option key={guide.id} value={guide.id}>{guide.name || guide.expertise || guide.user_id}</option>)}</select>}
    </div> }
  ];
  return <div className="dashboard-page"><PageHeading eyebrow="EVERY JOURNEY IN MOTION" title="Booking management" description="Confirm plans, assign your local experts and keep travelers in the loop." />{message && <div className="form-alert">{message}</div>}{loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : <section className="dashboard-panel table-panel"><DataTable columns={columns} rows={data} emptyTitle="No bookings to review" emptyMessage="New booking requests will appear here." /></section>}</div>;
}

export function AdminReviewsPage() {
  const { data, loading, error, refresh } = useList('/reviews/moderation');
  const [message, setMessage] = useState('');
  async function moderate(review, status) {
    try {
      await api(`/reviews/${encodeURIComponent(review.id)}/moderate`, { method: 'PATCH', body: { status } });
      setMessage(`Review ${status}.`);
      refresh();
    } catch (reason) {
      setMessage(reason.message);
    }
  }
  return <div className="dashboard-page"><PageHeading eyebrow="THE THINGS TRAVELERS REMEMBER" title="Review moderation" description="A thoughtful feedback loop makes every next trip a little better." />{message && <div className="form-success">{message}</div>}{loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : <section className="review-moderation-list">{data.map((review) => <article className="dashboard-panel review-moderation-card" key={review.id}><div><span className="eyebrow">{review.package_title || 'Traveler review'} · {shortDate(review.created_at)}</span><div className="quote-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div><p>{review.comment}</p><small>{review.customer_name || 'Traveler'}</small></div><div className="review-admin-actions"><StatusBadge status={review.status} />{review.status !== 'approved' && <button className="button button-primary button-small" onClick={() => moderate(review, 'approved')}>Approve</button>}{review.status !== 'hidden' && <button className="button button-outline button-small" onClick={() => moderate(review, 'hidden')}>Hide</button>}</div></article>)}{!data.length && <EmptyState title="No reviews waiting" message="New traveler feedback will appear here for moderation." />}</section>}</div>;
}

export function ReportsPage() {
  const { data, loading, error, refresh } = useRecord('/reports/dashboard');
  const report = data || {};
  return <div className="dashboard-page"><PageHeading eyebrow="THE VIEW FROM ABOVE" title="Reports & insights" description="Numbers, patterns and a clearer view of where the journeys are taking you." /><div className="report-actions"><Link className="button button-outline" to="/admin/bookings">Booking details ↗</Link><button className="button button-primary" onClick={() => window.print()}>Print this report ↗</button></div>{loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : <><div className="stats-grid"><StatCard icon="▣" label="Total bookings" value={report.stats?.total_bookings || 0} tone="blue" /><StatCard icon="₹" label="Revenue received" value={money(report.stats?.total_revenue)} tone="green" /><StatCard icon="♙" label="Travelers" value={report.stats?.registered_customers || 0} tone="orange" /><StatCard icon="◷" label="Pending payments" value={report.stats?.pending_payments || 0} tone="purple" /></div><div className="admin-dash-grid"><section className="dashboard-panel chart-panel"><span className="eyebrow">DEPARTURES, MONTH BY MONTH</span><h2>Booking rhythm</h2><div className="bar-chart">{(report.monthlyBookings || []).map((item) => <div className="chart-column" key={item.month}><div className="chart-bar-wrap"><i style={{ height: `${Math.max(8, item.bookings * 5)}%` }} /></div><small>{item.month.slice(5)}</small></div>)}</div></section><section className="dashboard-panel"><span className="eyebrow">PLACES ON THE MAP</span><h2>Popular destinations</h2>{(report.popularDestinations || []).map((place, index) => <div className="rank-row" key={place.id}><span>{String(index + 1).padStart(2, '0')}</span><strong>{place.name}</strong><small>{place.bookings} bookings</small></div>)}</section></div><section className="dashboard-panel table-panel"><div className="panel-heading"><div><span className="eyebrow">LOOKING AHEAD</span><h2>Upcoming tours</h2></div></div><DataTable columns={[{ key: 'travel_date', label: 'DATE', render: (row) => shortDate(row.travel_date) }, { key: 'package', label: 'EXPERIENCE' }, { key: 'guide', label: 'GUIDE' }, { key: 'id', label: 'BOOKING' }]} rows={report.upcomingTours || []} emptyTitle="A clear calendar" emptyMessage="Upcoming confirmed tours will show here." /></section></>}</div>;
}

export function NotificationsPage() {
  const { data, loading, error, refresh } = useList('/notifications?unread=false');
  const [message, setMessage] = useState('');
  async function markRead(item) {
    try {
      await api(`/notifications/${encodeURIComponent(item.id)}/read`, { method: 'PATCH' });
      refresh();
    } catch (reason) {
      setMessage(reason.message);
    }
  }
  return <div className="dashboard-page"><PageHeading eyebrow="THE LITTLE UPDATES" title="Notifications" description="Booking updates and travel notes, all in one place." />{message && <div className="form-alert">{message}</div>}{loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : data.length ? <div className="notification-list">{data.map((item) => <article className={`notification-item${item.read_status ? '' : ' is-unread'}`} key={item.id}><span className="notification-symbol">{item.type === 'booking' ? '▣' : '✦'}</span><div><strong>{item.title}</strong><p>{item.message}</p><small>{shortDate(item.created_at, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></div>{!item.read_status && <button className="text-link" onClick={() => markRead(item)}>Mark read</button>}</article>)}</div> : <EmptyState title="All caught up" message="New booking and travel updates will land here." />}</div>;
}

export function ProfilePage() {
  const { profile, setProfile } = useAuth();
  const { data, loading, error } = useRecord('/profile');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  async function save(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const body = Object.fromEntries(['name', 'phone', 'city', 'date_of_birth', 'gender', 'address']
      .map((key) => [key, formData.get(key)]));
    const avatar = formData.get('avatar');
    setSaving(true);
    setMessage('');
    try {
      if (avatar instanceof File && avatar.size > 0) {
        body.avatar = await uploadImage(avatar, 'profile-images', 2);
      }
      const result = await api('/profile', { method: 'PATCH', body });
      setProfile(result.data);
      setMessage('Your profile is up to date.');
    } catch (reason) {
      setMessage(reason.message);
    } finally {
      setSaving(false);
    }
  }
  return <div className="dashboard-page"><PageHeading eyebrow="YOUR CORNER OF TOURISM" title="A little about you" description="Keep the details up to date so every trip feels personal." />{loading ? <Loading /> : error ? <ErrorState message={error} /> : <form className="dashboard-panel profile-form" onSubmit={save}><div className="profile-summary">{data?.photoURL || data?.avatar ? <img className="profile-large-avatar" src={data.photoURL || data.avatar} alt="" /> : <span className="profile-large-avatar">{profile?.name?.slice(0, 1)?.toUpperCase() || 'T'}</span>}<div><span className="eyebrow">{data?.role || profile?.role}</span><h2>{data?.name || profile?.name}</h2><p>{data?.email || profile?.email}</p></div></div><div className="profile-fields"><label>Full name<input name="name" required defaultValue={data?.name || ''} /></label><label>Email address<input value={data?.email || ''} readOnly /></label><label>Phone<input name="phone" defaultValue={data?.phone || ''} /></label><label>City<input name="city" defaultValue={data?.city || ''} /></label><label>Date of birth<input name="date_of_birth" type="date" defaultValue={data?.date_of_birth || ''} /></label><label>Gender<input name="gender" defaultValue={data?.gender || ''} /></label><label>Profile image<input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" /></label><label className="profile-address">Address<textarea name="address" rows="3" defaultValue={data?.address || ''} /></label></div>{message && <div className="form-success">{message}</div>}<div className="profile-form-bottom"><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save my details'} ↗</button><small>Password and sign-in security are managed by Firebase Authentication.</small></div></form>}</div>;
}

export function CustomerReviewsPage() {
  const { data, loading, error, refresh } = useList('/reviews/mine');
  return <div className="dashboard-page"><PageHeading eyebrow="NOTES FROM YOUR JOURNEYS" title="My reviews" description="A few words from you can help someone else find their somewhere." />{loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : data.length ? <div className="review-moderation-list">{data.map((review) => <article className="dashboard-panel review-moderation-card" key={review.id}><div><span className="eyebrow">{review.package_title || 'Your journey'} · {shortDate(review.created_at)}</span><div className="quote-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div><p>{review.comment}</p></div><StatusBadge status={review.status} /></article>)}</div> : <EmptyState title="Your stories belong here" message="After completing a journey, share what made it special." action="Browse packages" to="/packages" />}</div>;
}

export function AdminBookingsExport({ rows }) {
  const csv = useMemo(() => rows.map((row) => [row.id, row.customer_name, row.package_title, row.travel_date, row.total, row.status].join(',')).join('\n'), [rows]);
  return <a className="button button-outline" href={`data:text/csv;charset=utf-8,${encodeURIComponent(`id,customer,package,travel_date,total,status\n${csv}`)}`} download="tourism-bookings.csv">Export CSV</a>;
}

function parseJSONIfPossible(value) {
  try { return JSON.parse(value); } catch { return value; }
}

function formatFormValue(value) {
  if (value === undefined || value === null) return '';
  return typeof value === 'string' ? value : JSON.stringify(value);
}
