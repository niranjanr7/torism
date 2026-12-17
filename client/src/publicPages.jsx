import { useMemo, useState } from 'react';
import { Globe } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from './api';
import { useAuth } from './AuthContext';
import { getAuthErrorMessage } from './services/authService';
import {
  DestinationCard, EmptyState, ErrorState, Loading, PackageCard, PageHeading, SectionHeading, StatusBadge
} from './components';
import { useList, useRecord } from './hooks';
import { destinationName, imageUrl, money, shortDate } from './utils';

const travelPhotos = [
  'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1100&q=85',
  'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1100&q=85',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1100&q=85'
];

export function HomePage() {
  const navigate = useNavigate();
  const { data: destinations, loading: destinationsLoading } = useList('/destinations?limit=8');
  const { data: packages, loading: packagesLoading } = useList('/packages?limit=8');
  const { data: reviews } = useList('/reviews');
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');

  function searchTrips(event) {
    event.preventDefault();
    const query = new URLSearchParams();
    if (search.trim()) query.set('search', search.trim());
    if (date) query.set('date', date);
    navigate(`/packages?${query}`);
  }

  return (
    <>
      <section className="hero-section">
        <div className="hero-image" />
        <div className="hero-overlay" />
        <div className="hero-content page-container">
          <div className="hero-copy">
            <span className="hero-kicker"><span /> GO BEYOND THE ORDINARY</span>
            <h1>Find your kind<br />of <em>somewhere.</em></h1>
            <p>Handpicked escapes, local stories and the little details that make a trip feel like yours.</p>
            <form className="hero-search" onSubmit={searchTrips}>
              <label className="hero-search-field"><span>⌖</span><span className="hero-input-copy"><small>Where to?</small><input aria-label="Destination" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Choose a destination" /></span></label>
              <label className="hero-search-field hero-date-field"><span>▣</span><span className="hero-input-copy"><small>When?</small><input aria-label="Travel date" type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} /></span></label>
              <button className="button button-primary hero-search-button">Find my trip <span>↗</span></button>
            </form>
            <div className="hero-trust"><div className="mini-avatars"><span>R</span><span>A</span><span>M</span><span>+</span></div><span><strong>4.9/5</strong> from 2,400+ happy travelers</span><span className="trust-divider" /><span>✦ Curated with care</span></div>
          </div>
          <div className="hero-side-note"><span>01 — 03</span><span className="hero-note-line" /><span>THE WESTERN GHATS, INDIA</span></div>
        </div>
        <div className="hero-bottom page-container"><span>SCROLL TO EXPLORE</span><span className="scroll-mark">↓</span><span>01 / 04</span></div>
      </section>

      <section className="section-block page-container">
        <SectionHeading eyebrow="PLACES THAT STAY WITH YOU" title="A little inspiration" description="From slow mornings in the hills to salt-air evenings by the sea." action="All destinations" to="/destinations" />
        {destinationsLoading ? <Loading /> : destinations.length
          ? <div className="destination-grid">{destinations.slice(0, 3).map((destination) => <DestinationCard key={destination.id} destination={destination} packages={packages} />)}</div>
          : <EmptyState title="Your next favourite place is waiting" message="Our destination collection is being prepared. Check back soon." action="Browse experiences" />}
      </section>

      <section className="soft-section">
        <div className="page-container section-block">
          <SectionHeading eyebrow="MADE FOR THE WAY YOU TRAVEL" title="Journeys worth the detour" description="Thoughtful itineraries, trusted stays and room to make it your own." action="Explore all trips" to="/packages" />
          {packagesLoading ? <Loading /> : packages.length
            ? <div className="package-grid">{packages.slice(0, 3).map((pack) => <PackageCard key={pack.id} pack={pack} destinations={destinations} />)}</div>
            : <EmptyState title="New journeys are on their way" message="Our team is finding the special places. Come back in a little while." action="Explore destinations" to="/destinations" />}
        </div>
      </section>

      <section className="story-section page-container">
        <div className="story-photo-wrap"><img src={travelPhotos[1]} alt="Mountain lake at golden hour" loading="lazy" /><span className="story-photo-label">SLOW DOWN. LOOK CLOSER.</span><div className="story-stamp"><span>made for</span><strong>the<br />moments<br />in between</strong><span>✳</span></div></div>
        <div className="story-copy"><span className="eyebrow">TRAVEL, THOUGHTFULLY</span><h2>Not just a place<br />to go. A feeling<br />to <em>come home with.</em></h2><p>We believe the best trips leave space for the unexpected — a long lunch, a hidden trail, a conversation that turns into a story. We bring the right pieces together, then let you make the memories.</p><Link className="button button-dark" to="/about">A little about us <span>↗</span></Link><div className="story-stat-row"><div><strong>32<span>+</span></strong><small>handpicked destinations</small></div><div><strong>2.4<span>k</span></strong><small>stories shared</small></div><div><strong>4.9<span>/5</span></strong><small>traveler happiness</small></div></div></div>
      </section>

      <section className="quote-section">
        <div className="page-container quote-inner"><span className="eyebrow">KIND WORDS FROM THE ROAD</span><div className="quote-mark">“</div><blockquote>{reviews[0]?.comment || 'We came back with a camera roll full of sunsets and the feeling that we had found our own little corner of the world.'}</blockquote><div className="quote-person"><span className="avatar avatar-sand">{reviews[0]?.customer_name?.slice(0, 1) || 'S'}</span><span><strong>{reviews[0]?.customer_name || 'Sahana & Arjun'}</strong><small>{reviews[0]?.package_title || 'A week in the Western Ghats'} · Verified travelers</small></span><span className="quote-stars">★★★★★</span></div></div>
      </section>

      <section className="newsletter-section page-container"><div><span className="eyebrow">POSTCARDS, NOT SPAM</span><h2>A little inspiration<br />for your inbox.</h2><p>Slow travel ideas, local finds and the occasional very good deal.</p></div><form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); event.currentTarget.reset(); }}><label className="sr-only" htmlFor="newsletter-email">Your email address</label><input id="newsletter-email" type="email" placeholder="Your email address" required /><button className="button button-dark">Count me in <span>↗</span></button><small>By subscribing, you agree to our friendly little privacy policy.</small></form></section>
    </>
  );
}

export function DestinationsPage() {
  const [params] = useSearchParams();
  const { data: destinations, loading, error, refresh } = useList('/destinations?limit=100');
  const { data: packages } = useList('/packages?limit=100');
  const [search, setSearch] = useState(params.get('search') || '');
  const [category, setCategory] = useState('');
  const [country, setCountry] = useState('');
  const destinationFilter = params.get('destination');
  const filtered = useMemo(() => destinations.filter((item) => {
    const text = `${item.name || ''} ${item.city || ''} ${item.country || ''}`.toLowerCase();
    return (!search || text.includes(search.toLowerCase())) &&
      (!category || item.category === category) &&
      (!country || item.country === country) &&
      (!destinationFilter || item.id === destinationFilter);
  }), [destinations, search, category, country, destinationFilter]);
  const countries = [...new Set(destinations.map((item) => item.country).filter(Boolean))];

  return (
    <div className="listing-page page-container">
      <PageHeading eyebrow="GO A LITTLE FURTHER" title="Find your somewhere." description="Places with a point of view, a slower pace and a story worth hearing." />
      <div className="listing-tools"><label className="search-control"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a place, region or country" /></label><select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All landscapes</option>{['beach', 'hill_station', 'heritage', 'adventure', 'religious', 'wildlife', 'city'].map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}</select><select aria-label="Filter by country" value={country} onChange={(event) => setCountry(event.target.value)}><option value="">Everywhere</option>{countries.map((value) => <option key={value}>{value}</option>)}</select></div>
      {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : filtered.length
        ? <div className="destination-grid destination-grid-list">{filtered.map((destination) => <DestinationCard key={destination.id} destination={destination} packages={packages} />)}</div>
        : <EmptyState title="No places match just yet" message="Try a different search or clear a filter to discover more places." action="See all journeys" to="/packages" />}
      <div className="listing-footnote">Showing {filtered.length} {filtered.length === 1 ? 'destination' : 'destinations'} · More places, thoughtfully selected</div>
    </div>
  );
}

export function DestinationDetailsPage() {
  const { id } = useParams();
  const { data: destination, loading, error } = useRecord(`/destinations/${encodeURIComponent(id)}`);
  const { data: packages, loading: packagesLoading } = useList('/packages?limit=100');
  const related = packages.filter((pack) => pack.destination_id === id);
  if (loading) return <div className="page-container padded-page"><Loading /></div>;
  if (error || !destination) return <div className="page-container padded-page"><ErrorState message={error || 'Destination not found'} /></div>;
  return (
    <div className="destination-details">
      <div className="details-cover" style={{ backgroundImage: `url("${imageUrl(destination.image)}")` }}>
        <div className="details-cover-shade" />
        <div className="page-container details-cover-content"><Link to="/destinations" className="back-link">← All destinations</Link><span className="hero-kicker"><span /> {destination.country || 'INDIA'} · {destination.category || 'A PLACE TO DISCOVER'}</span><h1>{destination.name}</h1><p>{destination.city}{destination.city && destination.country ? ', ' : ''}{destination.country}</p></div>
      </div>
      <section className="page-container destination-story"><div><span className="eyebrow">A PLACE WITH A STORY</span><h2>Stay a little longer.<br /><em>Look a little closer.</em></h2></div><div><p>{destination.description || `${destination.name} is full of little discoveries, warm welcomes and reasons to slow down.`}</p><div className="destination-facts"><span><small>BEST SEASON</small><strong>{destination.season || 'All year round'}</strong></span><span><small>IDEAL STAY</small><strong>{destination.ideal_duration || 'A few unhurried days'}</strong></span><span><small>TRAVEL STYLE</small><strong>{String(destination.category || 'Thoughtful travel').replaceAll('_', ' ')}</strong></span></div></div></section>
      <section className="page-container section-block related-trips"><SectionHeading eyebrow="A GOOD WAY TO GET THERE" title={`A few ways to see ${destination.name}`} description="Handpicked experiences with the right mix of planning and possibility." />{packagesLoading ? <Loading /> : related.length ? <div className="package-grid">{related.map((pack) => <PackageCard key={pack.id} pack={pack} destinations={[destination]} />)}</div> : <EmptyState title="We're putting together a few ideas" message="Our travel team is curating experiences for this destination. Check back soon." action="Explore all trips" />}</section>
    </div>
  );
}

export function PackagesPage() {
  const [params, setParams] = useSearchParams();
  const { data: packs, loading, error, refresh } = useList('/packages?limit=100');
  const { data: destinations } = useList('/destinations?limit=100');
  const [search, setSearch] = useState(params.get('search') || '');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('featured');
  const [maxPrice, setMaxPrice] = useState('');
  const filtered = useMemo(() => {
    const rows = packs.filter((pack) => {
      const location = destinationName(pack.destination_id, destinations);
      const text = `${pack.title || ''} ${pack.category || ''} ${location}`.toLowerCase();
      return (!search || text.includes(search.toLowerCase())) &&
        (!category || pack.category === category) &&
        (!maxPrice || Number(pack.discount_price ?? pack.price) <= Number(maxPrice));
    });
    if (sort === 'featured') rows.sort((a, b) => Number(b.rating_average || 0) - Number(a.rating_average || 0));
    if (sort === 'price-low') rows.sort((a, b) => Number(a.discount_price ?? a.price) - Number(b.discount_price ?? b.price));
    if (sort === 'price-high') rows.sort((a, b) => Number(b.discount_price ?? b.price) - Number(a.discount_price ?? a.price));
    return rows;
  }, [packs, destinations, search, category, sort, maxPrice]);

  return (
    <div className="listing-page page-container">
      <PageHeading eyebrow="THE GOOD KIND OF GETTING LOST" title="Find a trip that feels like you." description="Small-group escapes and thoughtfully planned getaways, with all the right details taken care of." />
      <div className="listing-tools listing-tools-wide"><label className="search-control"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search trips or destinations" /></label><select aria-label="Filter by type" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All trip styles</option>{['family', 'honeymoon', 'adventure', 'group', 'luxury', 'customised'].map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}</select><input className="price-filter" aria-label="Maximum price" type="number" min="0" placeholder="Max price ₹" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} /><select aria-label="Sort packages" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div>
      {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : filtered.length
        ? <div className="package-grid package-grid-list">{filtered.map((pack) => <PackageCard key={pack.id} pack={pack} destinations={destinations} />)}</div>
        : <EmptyState title="No journeys found" message="Try another search or loosen a filter. Your somewhere is out there." action="Explore destinations" to="/destinations" />}
      <div className="listing-footnote">Showing {filtered.length} {filtered.length === 1 ? 'journey' : 'journeys'} · Every trip is selected with care</div>
    </div>
  );
}

export function PackageDetailsPage() {
  const { id } = useParams();
  const { data: pack, loading, error } = useRecord(`/packages/${encodeURIComponent(id)}`);
  const { data: destinations } = useList('/destinations?limit=100');
  const { data: reviews } = useList(`/reviews?package_id=${encodeURIComponent(id)}`);
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [bookingDate, setBookingDate] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  if (loading) return <div className="page-container padded-page"><Loading /></div>;
  if (error || !pack) return <div className="page-container padded-page"><ErrorState message={error || 'Package not found'} /></div>;

  async function createBooking(event) {
    event.preventDefault();
    if (!profile) {
      navigate(`/login?returnTo=${encodeURIComponent(`/packages/${pack.id}`)}`);
      return;
    }
    if (profile.role !== 'customer') {
      setBookingError('Bookings are available from a customer account.');
      return;
    }
    setBooking(true);
    setBookingError('');
    try {
      const response = await api('/bookings', {
        method: 'POST',
        body: { package_id: pack.id, travel_date: bookingDate, adults: Number(adults), children: Number(children) }
      });
      navigate(`/booking/success/${response.data.id}`, { state: { booking: response.data, pack } });
    } catch (reason) {
      setBookingError(reason.message);
    } finally {
      setBooking(false);
    }
  }

  const price = Number(pack.discount_price ?? pack.price ?? 0);
  const headCount = Number(adults) + Number(children);
  return (
    <div className="details-page">
      <div className="details-cover" style={{ backgroundImage: `url("${imageUrl(pack.gallery, imageUrl(pack.image))}")` }}>
        <div className="details-cover-shade" />
        <div className="page-container details-cover-content"><Link to="/packages" className="back-link">← All experiences</Link><span className="hero-kicker"><span /> {destinationName(pack.destination_id, destinations).toUpperCase()}</span><h1>{pack.title}</h1><p>{pack.days || '—'} days · {pack.nights ?? '—'} nights <span>·</span> {String(pack.category || 'Journey').replaceAll('_', ' ')}</p></div>
      </div>
      <div className="page-container details-layout">
        <div className="details-main">
          <div className="detail-highlights"><span>★ <strong>{Number(pack.rating_average || 4.8).toFixed(1)}</strong> ({reviews.length} reviews)</span><span>◷ {pack.days} days / {pack.nights} nights</span><span>⌖ {destinationName(pack.destination_id, destinations)}</span></div>
          <section className="detail-section"><span className="eyebrow">THE FEELING</span><h2>A few days to see things differently.</h2><p>{pack.description || 'A thoughtfully put-together escape with handpicked stays, local experiences, and plenty of room to make it your own.'}</p></section>
          {pack.highlights?.length > 0 && <section className="detail-section"><span className="eyebrow">THE LITTLE HIGHLIGHTS</span><h2>Good things along the way</h2><div className="highlight-list">{pack.highlights.map((item, index) => <span key={index}><i>✦</i>{typeof item === 'string' ? item : item.title || item.name}</span>)}</div></section>}
          <section className="detail-section"><span className="eyebrow">A DAY-BY-DAY FEELING</span><h2>A little plan, lots of possibility.</h2><div className="itinerary-list">
            {pack.itinerary?.length > 0 ? pack.itinerary.map((day, index) => <article className="itinerary-item" key={day.id || index}><span className="itinerary-day">DAY {day.day_no || index + 1}</span><div><h3>{day.title || `Day ${index + 1}`}</h3><p>{day.description}</p></div></article>)
              : <article className="itinerary-item"><span className="itinerary-day">DAY BY DAY</span><div><h3>Your days, thoughtfully planned</h3><p>Get in touch for the full itinerary and a few local favourites along the way.</p></div></article>}
          </div></section>
          <div className="inclusion-columns"><section className="detail-section"><span className="eyebrow">WE'VE GOT YOU</span><h3>Included</h3>{(pack.inclusions || []).length ? pack.inclusions.map((item, i) => <p className="include-item" key={i}>✓ {typeof item === 'string' ? item : item.title || item.name}</p>) : <p>Stay, local experiences and travel support.</p>}</section><section className="detail-section"><span className="eyebrow">GOOD TO KNOW</span><h3>Not included</h3>{(pack.exclusions || []).length ? pack.exclusions.map((item, i) => <p className="exclude-item" key={i}>− {typeof item === 'string' ? item : item.title || item.name}</p>) : <p>Flights and personal expenses.</p>}</section></div>
          <section className="detail-section"><span className="eyebrow">TRAVELER NOTES</span><h2>Stories from the road</h2>{reviews.length ? reviews.slice(0, 3).map((review) => <div className="detail-review" key={review.id}><span className="quote-stars">{'★'.repeat(review.rating)}</span><p>{review.comment}</p><small>{review.customer_name || 'Verified traveler'}</small></div>) : <p>Traveler stories will show up here after your first trip.</p>}</section>
        </div>
        <aside className="booking-panel">
          <span className="eyebrow">YOUR LITTLE ESCAPE</span><div className="booking-price">{money(price)}<small> / person</small></div><p className="booking-panel-note">A few days away can go a long way.</p>
          <form onSubmit={createBooking} className="booking-form">
            <label>When would you like to go?<input type="date" min={new Date().toISOString().slice(0, 10)} required value={bookingDate} onChange={(event) => setBookingDate(event.target.value)} /></label>
            <div className="guest-controls"><label>Adults<input type="number" min="1" max={pack.max_group_size || 20} value={adults} onChange={(event) => setAdults(event.target.value)} /></label><label>Children<input type="number" min="0" max={pack.max_group_size || 20} value={children} onChange={(event) => setChildren(event.target.value)} /></label></div>
            <div className="price-summary"><span>{money(price)} × {headCount} travelers</span><strong>{money(price * headCount)}</strong><span>Taxes at checkout</span></div>
            {bookingError && <p className="form-error">{bookingError}</p>}
            <button className="button button-primary button-full" disabled={booking}>{booking ? 'Saving your trip…' : 'Reserve your spot'} <span>↗</span></button>
          </form>
          <small className="secure-note">♧ No payment is taken at this step</small>
        </aside>
      </div>
    </div>
  );
}

export function BookingSuccessPage() {
  const { id } = useParams();
  const location = useLocation();
  const booking = location.state?.booking;
  const pack = location.state?.pack;
  const { data, loading, error } = useRecord(`/bookings/${encodeURIComponent(id)}`);
  const record = booking || data;
  return (
    <div className="success-page page-container">
      <div className="success-check">✓</div><span className="eyebrow">A LITTLE SOMETHING TO LOOK FORWARD TO</span>
      <h1>Your journey is<br /><em>on its way.</em></h1>
      <p>Your booking request is with our travel team. We’ll confirm the details with you soon.</p>
      {loading && !record ? <Loading label="Loading your booking…" /> : error && !record ? <ErrorState message={error} /> : record && <div className="success-card"><span className="eyebrow">BOOKING REFERENCE</span><strong className="success-reference">{record.id || id}</strong><div><span>Experience</span><strong>{pack?.title || record.package_title || 'Your Tourism journey'}</strong></div><div><span>Travel date</span><strong>{shortDate(record.travel_date)}</strong></div><div><span>Travelers</span><strong>{Number(record.adults || 0) + Number(record.children || 0)}</strong></div><div><span>Total</span><strong>{money(record.total)}</strong></div><div><span>Status</span><StatusBadge status={record.status} /></div></div>}
      <div className="success-actions"><Link className="button button-primary" to="/customer/bookings">View my bookings <span>↗</span></Link><Link className="button button-outline" to="/packages">Keep exploring</Link></div>
    </div>
  );
}

export function RegisterPage() {
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', terms: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  function update(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }
  async function submit(event) {
    event.preventDefault();
    if (form.password.length < 8) return setError('Use at least 8 characters for your password.');
    if (form.password !== form.confirm) return setError('Those passwords don’t match yet.');
    if (!form.terms) return setError('Please accept the terms to create your account.');
    setBusy(true);
    setError('');
    try {
      await register(form);
      navigate('/customer/dashboard');
    } catch (reason) {
      setError(friendlyAuthError(reason.message));
    } finally {
      setBusy(false);
    }
  }
  async function continueWithGoogle() {
    if (!form.terms) return setError('Please accept the terms to create your account.');
    setBusy(true);
    setGoogleBusy(true);
    setError('');
    try {
      await loginWithGoogle(true);
      navigate('/customer/dashboard');
    } catch (reason) {
      setError(getAuthErrorMessage(reason));
    } finally {
      setGoogleBusy(false);
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-visual register-visual"><div className="auth-visual-copy"><span className="eyebrow">GOOD THINGS START SOMEWHERE</span><h2>Come for the<br />place. Stay for<br /><em>the feeling.</em></h2><p>A few thoughtful details make all the difference.</p></div><span className="auth-photo-caption">UDAIPUR, RAJASTHAN · 24°35′N 73°41′E</span></div>
      <div className="auth-form-side"><form className="auth-card" onSubmit={submit}><span className="eyebrow">A PLACE FOR EVERY JOURNEY</span><h1>Let’s get to know you.</h1><p>Your next favourite story starts right here.</p>
        {error && <div className="form-alert">{error}</div>}
        <label>Full name<input name="name" autoComplete="name" required value={form.name} onChange={update} placeholder="What should we call you?" /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required value={form.email} onChange={update} placeholder="you@example.com" /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" required value={form.phone} onChange={update} placeholder="+91 98765 43210" /></label>
        <div className="guest-controls"><label>Password<input name="password" type="password" autoComplete="new-password" minLength="8" required value={form.password} onChange={update} placeholder="8 characters or more" /></label><label>Confirm password<input name="confirm" type="password" autoComplete="new-password" required value={form.confirm} onChange={update} placeholder="One more time" /></label></div>
        <label className="remember-check terms-check"><input name="terms" type="checkbox" checked={form.terms} onChange={update} /> I agree to the terms and privacy policy.</label>
        <button className="button button-primary button-full" disabled={busy}>{googleBusy ? 'Connecting to Google…' : busy ? 'Creating your account…' : 'Create my account'} <span>↗</span></button>
        <div className="auth-divider"><span />or sign up with<span /></div>
        <button type="button" className="button button-outline button-full" disabled={busy} onClick={continueWithGoogle}><Globe size={16} aria-hidden="true" />{googleBusy ? 'Connecting to Google…' : 'Continue with Google'}</button>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </form></div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await resetPassword(email);
      setMessage('If an account exists for that email, Firebase has sent a password reset link.');
    } catch (reason) {
      setError(friendlyAuthError(reason.message));
    } finally {
      setBusy(false);
    }
  }
  return <div className="auth-page auth-single"><form className="auth-card" onSubmit={submit}><span className="eyebrow">A FRESH START</span><h1>Forgot your password?</h1><p>We’ll send a reset link to the email address on your account.</p>{error && <div className="form-alert">{error}</div>}{message && <div className="form-success">{message}</div>}<label>Email address<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label><button className="button button-primary button-full" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'} ↗</button><Link className="auth-back-link" to="/login">← Back to sign in</Link></form></div>;
}

export function AboutPage() {
  return <div className="editorial-page"><div className="editorial-hero"><span className="eyebrow">A DIFFERENT KIND OF TRAVEL COMPANY</span><h1>We believe the best<br />souvenirs are <em>feelings.</em></h1><p>And the best trips leave room for the things you didn't plan.</p></div><div className="editorial-body"><div><span className="eyebrow">OUR LITTLE PHILOSOPHY</span><h2>Travel should feel less like a checklist and more like a conversation.</h2></div><div><p>Tourism brings together thoughtful itineraries, welcoming local hosts and places that make you want to linger a little longer. We handle the details, so you can be present for the moments that matter.</p><p>Every destination in our collection is chosen for the people, food and stories that make it feel like nowhere else.</p><Link className="button button-primary" to="/destinations">Find your somewhere ↗</Link></div></div></div>;
}

export function ContactPage() {
  const [sent, setSent] = useState(false);
  return <div className="contact-page page-container"><div><span className="eyebrow">A REAL PERSON, ALWAYS</span><h1>Let’s plan<br />something <em>good.</em></h1><p>Questions, a half-formed idea, or just want to say hello? We’re listening.</p><div className="contact-detail"><span>✉</span><div><small>WRITE US A NOTE</small><strong>hello@tourism.travel</strong></div></div><div className="contact-detail"><span>◷</span><div><small>WHEN WE’RE AROUND</small><strong>Monday – Saturday, 9am–6pm IST</strong></div></div></div>{sent ? <div className="form-success contact-success"><span className="success-check">✓</span><h2>Note received.</h2><p>We’ll be in touch soon. Until then, happy daydreaming.</p></div> : <form className="contact-form" onSubmit={(event) => { event.preventDefault(); setSent(true); }}><label>Your name<input required placeholder="A name we can say hello to" /></label><label>Email address<input type="email" required placeholder="you@example.com" /></label><label>What’s on your mind?<textarea rows="5" required placeholder="Tell us a little about the trip you have in mind..." /></label><button className="button button-primary">Send us a note ↗</button><small>This demo form doesn’t submit messages yet. Email hello@tourism.travel to reach the team.</small></form>}</div>;
}

function friendlyAuthError(message) {
  if (/auth\/invalid-credential|auth\/wrong-password|auth\/user-not-found/.test(message)) return 'That email and password combination didn’t match.';
  if (/auth\/email-already-in-use/.test(message)) return 'An account already exists for this email. Try signing in instead.';
  if (/auth\/weak-password/.test(message)) return 'Choose a stronger password with at least 8 characters.';
  if (/auth\/invalid-email/.test(message)) return 'That email address doesn’t look quite right.';
  if (/auth\/network-request-failed|Failed to fetch/.test(message)) return 'We couldn’t reach the service. Check your connection and try again.';
  return message;
}
