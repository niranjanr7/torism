import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Clock, Mail, MapPin, Phone, Plane, Search, Sparkles, Users } from 'lucide-react';
import { EmptyState, ErrorState, Loading, StatusBadge } from '../../components';
import { destinationName, imageUrl, money, shortDate } from '../../utils';

const mapPositions = {
  'leh-ladakh': [48, 12],
  rishikesh: [59, 27],
  jaipur: [40, 35],
  udaipur: [35, 46],
  hampi: [52, 65],
  gokarna: [41, 69],
  coorg: [48, 74],
  wayanad: [54, 80],
  munnar: [59, 85],
  alleppey: [53, 89]
};

function heroDestinations(destinations) {
  const selected = [
    destinations.find((destination) => destination.category === 'hill_station' || destination.category === 'adventure'),
    destinations.find((destination) => destination.category === 'beach'),
    destinations.find((destination) => destination.category === 'heritage')
  ].filter(Boolean);
  destinations.forEach((destination) => {
    if (selected.length < 3 && !selected.some((item) => item.id === destination.id)) selected.push(destination);
  });
  return selected.slice(0, 3);
}

export function TravellerHero({ name, destinations }) {
  const featured = heroDestinations(destinations);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const matches = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    if (!searchTerm) return [];
    return destinations.filter((destination) => [
      destination.name,
      destination.city,
      destination.country,
      destination.category
    ].some((value) => String(value || '').toLowerCase().includes(searchTerm))).slice(0, 5);
  }, [destinations, query]);

  function submitSearch(event) {
    event.preventDefault();
    const searchTerm = query.trim().toLowerCase();
    const destination = destinations.find((item) => String(item.name || '').toLowerCase() === searchTerm) || matches[0];
    navigate(destination ? `/destinations/${encodeURIComponent(destination.id)}` : '/destinations');
    setSearchOpen(false);
  }

  return (
    <section className={`traveller-hero${searchOpen && query.trim() ? ' has-search-results' : ''}`}>
      <div className="traveller-hero-copy">
        <span className="traveller-hero-kicker"><Sparkles size={14} /> YOUR NEXT CHAPTER STARTS HERE</span>
        <h1>Good to see you,<br /><em>{name || 'traveler'}!</em></h1>
        <p>Explore the world, one destination at a time <Plane size={14} aria-hidden="true" /></p>
        <form className="traveller-destination-search" role="search" onSubmit={submitSearch}>
          <label className="sr-only" htmlFor="traveller-destination-query">Search destinations</label>
          <Search size={16} aria-hidden="true" />
          <input
            id="traveller-destination-query"
            type="search"
            placeholder="Search destinations"
            value={query}
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={searchOpen && Boolean(query.trim())}
            aria-controls="traveller-destination-results"
            onFocus={() => setSearchOpen(true)}
            onChange={(event) => { setQuery(event.target.value); setSearchOpen(true); }}
          />
          <button type="submit" aria-label="Search destinations"><ArrowUpRight size={16} /></button>
          {searchOpen && query.trim() && <div className="traveller-search-results" id="traveller-destination-results" role="listbox">
            {matches.length ? matches.map((destination) => (
              <Link
                key={destination.id}
                role="option"
                aria-selected="false"
                to={`/destinations/${encodeURIComponent(destination.id)}`}
                onClick={() => setSearchOpen(false)}
              >
                <MapPin size={13} /><span><strong>{destination.name}</strong><small>{[destination.city, destination.country].filter(Boolean).join(', ') || 'Explore destination'}</small></span><ArrowUpRight size={13} />
              </Link>
            )) : <span className="traveller-search-empty">No matches yet. Press search to browse all destinations.</span>}
          </div>}
        </form>
        <div className="traveller-hero-actions">
          <Link className="button button-primary" to="/customer/budget">Plan a new trip <ArrowUpRight size={15} /></Link>
          <Link className="traveller-hero-secondary" to="/packages">Explore journeys</Link>
          <Link className="traveller-hero-secondary" to="/destinations">All destinations</Link>
        </div>
      </div>
      <div className="traveller-hero-art" aria-label="Featured travel destinations">
        <span className="traveller-flight-trail" aria-hidden="true" />
        <Plane className="traveller-airplane" size={20} aria-hidden="true" />
        <svg className="traveller-hot-air-balloon" viewBox="0 0 42 60" aria-hidden="true">
          <path d="M21 3C10 3 4 12 6 22c1 7 7 14 12 19h6c5-5 11-12 12-19C38 12 32 3 21 3Z" fill="rgba(244,202,137,.92)" stroke="rgba(255,255,255,.9)" strokeWidth="1.5" />
          <path d="M8 20h26M12 31h18M17 40h8l-1 6h-6zM17 46l-4 9m12-9 4 9" fill="none" stroke="rgba(255,255,255,.86)" strokeLinecap="round" strokeWidth="1.5" />
        </svg>
        <svg className="traveller-landmark-art" viewBox="0 0 220 180" aria-hidden="true">
          <g fill="none" stroke="rgba(255,255,255,.55)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
            <path d="M23 156h76M31 151l10-25 11-27 9-40 8-17 8 17 9 40 11 27 10 25M48 126h38M55 99h24M62 59h14M69 42V31M65 151l4-22 4-23 4-24" />
            <path d="M116 156h87M123 151v-52l12-12 8-18 17-11 17 11 8 18 12 12v52M135 99h50M143 79q17-28 34 0M159 58V50M153 156v-32q0-12 12-12t12 12v32M133 108v43M185 108v43M142 151h39" />
          </g>
        </svg>
        {featured.map((destination, index) => (
          <Link
            className={`traveller-hero-photo traveller-hero-photo-${index + 1}`}
            key={destination.id}
            to={`/destinations/${encodeURIComponent(destination.id)}`}
            aria-label={`Discover ${destination.name}`}
          >
            <img src={imageUrl(destination.image)} alt="" />
            <span className="traveller-hero-photo-shade" />
            <span className="traveller-hero-photo-copy">
              <small>{destination.category?.replaceAll('_', ' ') || destination.country || 'A place to discover'}</small>
              <strong>{destination.name}</strong>
            </span>
            <span className="traveller-hero-photo-arrow"><ArrowUpRight size={14} /></span>
          </Link>
        ))}
        <span className="traveller-hero-sticker">FIND YOUR<br />SOMEWHERE <span>✦</span></span>
      </div>
    </section>
  );
}

export function AssignedGuideContact({ guide }) {
  if (!guide) return null;

  const name = guide.name || 'Tour guide';
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const phone = String(guide.phone || '').trim();
  const phoneHref = phone.replace(/[^\d+*#,;]/g, '');
  const email = String(guide.email || '').trim();
  const languages = Array.isArray(guide.languages) ? guide.languages.filter(Boolean).join(', ') : '';
  const details = [guide.expertise, languages, guide.experience_years ? `${guide.experience_years} years’ experience` : '']
    .filter(Boolean)
    .join(' · ');

  return (
    <aside className="assigned-guide-card" aria-label={`Contact your tour guide, ${name}`}>
      <span className="assigned-guide-avatar">
        {guide.photoURL ? <img src={guide.photoURL} alt="" /> : initials || 'G'}
      </span>
      <span className="assigned-guide-copy">
        <span className="eyebrow">YOUR TOUR GUIDE</span>
        <strong>{name}</strong>
        {details && <small>{details}</small>}
      </span>
      {(phoneHref || email) && (
        <span className="assigned-guide-actions">
          {phoneHref && <a href={`tel:${phoneHref}`}><Phone size={13} />Call</a>}
          {email && <a href={`mailto:${email}`}><Mail size={13} />Email</a>}
        </span>
      )}
    </aside>
  );
}

export function UpcomingTrips({ trips, loading }) {
  return (
    <section className="traveller-section">
      <div className="traveller-section-heading">
        <div><span className="eyebrow">YOUR JOURNEYS</span><h2>Trips on the horizon</h2><p>All the little details for the days you’re looking forward to.</p></div>
        <Link className="text-link" to="/customer/bookings">View all <ArrowUpRight size={14} /></Link>
      </div>
      {loading ? <Loading /> : trips.length ? (
        <div className="upcoming-trip-grid">
          {trips.slice(0, 3).map((trip) => (
            <article className="upcoming-trip-card" key={trip.id}>
              <Link className="upcoming-trip-photo" to={trip.package_id ? `/packages/${encodeURIComponent(trip.package_id)}` : '/customer/bookings'}>
                <img src={imageUrl(trip.package_image)} alt="" loading="lazy" />
                <span className="upcoming-trip-photo-shade" />
                <span className="upcoming-trip-status"><StatusBadge status={trip.status} /></span>
                <span className="upcoming-trip-date"><CalendarDays size={14} />{shortDate(trip.travel_date, { day: 'numeric', month: 'short' })}</span>
              </Link>
              <div className="upcoming-trip-content">
                <span className="upcoming-trip-location"><MapPin size={13} />{trip.destination_name || 'A thoughtfully planned getaway'}</span>
                <h3>{trip.package_title || 'Your next escape'}</h3>
                <div className="upcoming-trip-meta">
                  <span><Users size={13} />{Number(trip.adults || 0) + Number(trip.children || 0)} travellers</span>
                  {trip.package_days && <span><Clock size={13} />{trip.package_days} days</span>}
                  <strong>{money(trip.total)}</strong>
                </div>
                <AssignedGuideContact guide={trip.guide} />
                <div className="upcoming-trip-actions">
                  <Link className="upcoming-trip-link" to={trip.package_id ? `/packages/${encodeURIComponent(trip.package_id)}` : '/customer/bookings'}>
                    View itinerary <ArrowUpRight size={14} />
                  </Link>
                  <Link className="upcoming-trip-booking-link" to="/customer/bookings">Booking details</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : <div className="traveller-empty-trip"><EmptyState title="Your next chapter is still unwritten" message="Choose a journey and your trip details will be waiting here." action="Find an experience" to="/packages" /></div>}
    </section>
  );
}

export function DestinationExplorer({ destinations, loading, error, refresh }) {
  const [selectedId, setSelectedId] = useState('');
  const selected = destinations.find((destination) => destination.id === selectedId) || destinations[0];
  const pins = useMemo(() => destinations.map((destination, index) => ({
    destination,
    position: mapPositions[destination.id] || [27 + (index * 19) % 46, 22 + (index * 17) % 55]
  })), [destinations]);

  return (
    <section className="traveller-section explorer-section">
      <div className="traveller-section-heading">
        <div><span className="eyebrow">OPEN THE ATLAS</span><h2>Somewhere is calling</h2><p>Tap a marker to get a closer look at places from our travel collection.</p></div>
        <Link className="text-link" to="/destinations">All destinations <ArrowUpRight size={14} /></Link>
      </div>
      {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : destinations.length ? (
        <div className="destination-explorer-card">
          <div className="destination-map" role="group" aria-label="Interactive destination map">
            <svg className="destination-map-art" viewBox="0 0 430 360" aria-hidden="true">
              <defs>
                <linearGradient id="india-land" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#e9f4ed" />
                  <stop offset="1" stopColor="#c8e5dc" />
                </linearGradient>
              </defs>
              <path className="map-route" d="M198 50c-24 47 28 47-3 100s29 42 3 91 8 60-10 85" />
              <path className="map-country" d="m75 29 47-9 37 15 34-3 34 19 29 3 33 21 32 9 18 23-10 19-17 11 13 21-7 24 15 21-12 21-16 20-12 23-14 23-10 28-14 24-13-20-11-25-13-24-17-21-13-23-15-23-16-18-11-21-18-16-17-19-13-22 4-21 16-18 8-22 13-21z" />
              <path className="map-border-detail" d="M101 68c43 19 76 16 111 2m-147 47c42-6 69 17 98 32m-63 30c38-12 71-5 101 21m-61 20c36-11 67 5 93 30m-54 21c21-3 41 13 51 35" />
              <path className="map-watermark" d="M350 283c21-18 46-17 62-4m-45 19c14-8 26-9 40-3" />
            </svg>
            <span className="map-label map-label-north">NORTH</span>
            <span className="map-label map-label-south">SOUTH</span>
            {pins.map(({ destination, position }) => (
              <button
                type="button"
                key={destination.id}
                className={`destination-map-pin${selected?.id === destination.id ? ' is-selected' : ''}`}
                style={{ left: `${position[0]}%`, top: `${position[1]}%` }}
                aria-label={`Show ${destination.name}`}
                aria-pressed={selected?.id === destination.id}
                onClick={() => setSelectedId(destination.id)}
              >
                <img src={imageUrl(destination.image)} alt="" loading="lazy" />
              </button>
            ))}
            <span className="map-not-to-scale">ILLUSTRATED MAP · NOT TO SCALE</span>
          </div>
          {selected && <article className="destination-map-detail">
            <div className="destination-map-detail-image"><img src={imageUrl(selected.image)} alt={selected.name} loading="lazy" /><span>{selected.country || 'India'}</span></div>
            <div className="destination-map-detail-copy">
              <span className="eyebrow">{selected.category?.replaceAll('_', ' ') || 'A PLACE TO DISCOVER'}</span>
              <h3>{selected.name}</h3>
              <p>{[selected.city, selected.country].filter(Boolean).join(', ') || 'A destination from our travel collection'}</p>
              <Link className="text-link" to={`/destinations/${encodeURIComponent(selected.id)}`}>Explore this place <ArrowUpRight size={14} /></Link>
            </div>
          </article>}
        </div>
      ) : <div className="traveller-empty-trip"><EmptyState title="New places are on their way" message="Our destination collection will appear here as soon as it’s ready." /></div>}
    </section>
  );
}

export function TravelInspiration({ packages, destinations, loading, error, refresh }) {
  const featured = useMemo(() => packages
    .slice()
    .sort((a, b) => Number(b.rating_average || 0) - Number(a.rating_average || 0))
    .slice(0, 3), [packages]);
  const travelNotes = useMemo(() => destinations
    .filter((destination) => destination.season || destination.ideal_duration)
    .slice(0, 3), [destinations]);
  const tipDestination = destinations.find((destination) => destination.image) || destinations[0];

  return (
    <section className="traveller-section">
      <div className="traveller-section-heading">
        <div><span className="eyebrow">A LITTLE INSPIRATION</span><h2>Ideas for your next escape</h2><p>Thoughtful trips and places, selected from the experiences in our collection.</p></div>
        <Link className="text-link" to="/packages">Explore all journeys <ArrowUpRight size={14} /></Link>
      </div>
      {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={refresh} /> : featured.length ? (
        <>
          <div className="inspiration-grid">
            {featured.map((item, index) => (
              <Link className={`inspiration-card inspiration-card-${index + 1}`} to={`/packages/${encodeURIComponent(item.id)}`} key={item.id}>
                <img src={imageUrl(item.gallery, imageUrl(item.image))} alt={item.title || 'Travel experience'} loading="lazy" />
                <span className="inspiration-card-shade" />
                <span className="inspiration-card-category">{item.category?.replaceAll('_', ' ') || 'Curated escape'}</span>
                <span className="inspiration-card-copy">
                  <small><MapPin size={12} />{destinationName(item.destination_id, destinations)}</small>
                  <strong>{item.title || 'A thoughtfully planned escape'}</strong>
                  <span>From {money(item.discount_price ?? item.price)} <i>/ person</i><ArrowUpRight size={15} /></span>
                </span>
              </Link>
            ))}
          </div>
          {tipDestination && <article className="travel-quote-card">
            <img src={imageUrl(tipDestination.image)} alt="" loading="lazy" />
            <span className="travel-quote-shade" />
            <div className="travel-quote-copy">
              <span className="eyebrow"><Sparkles size={13} /> TRAVEL TIP</span>
              <h3>“Always carry a water bottle and explore responsibly!”</h3>
              <Link to={`/destinations/${encodeURIComponent(tipDestination.id)}`}>Learn more <ArrowUpRight size={14} /></Link>
            </div>
          </article>}
          {travelNotes.length > 0 && <div className="travel-tip-grid" aria-label="Destination travel tips">
            {travelNotes.map((destination) => (
              <Link className="travel-tip-card" to={`/destinations/${encodeURIComponent(destination.id)}`} key={destination.id}>
                <img src={imageUrl(destination.image)} alt="" loading="lazy" />
                <span className="travel-tip-card-shade" />
                <span className="travel-tip-card-copy">
                  <small>LOCAL KNOW-HOW · {destination.name}</small>
                  {destination.season && <span><CalendarDays size={13} /><span><i>Best season</i><strong>{destination.season}</strong></span></span>}
                  {destination.ideal_duration && <span><Clock size={13} /><span><i>Ideal stay</i><strong>{destination.ideal_duration}</strong></span></span>}
                </span>
                <ArrowUpRight className="travel-tip-arrow" size={16} />
              </Link>
            ))}
          </div>}
        </>
      ) : <div className="traveller-empty-trip"><EmptyState title="Inspiration is taking the scenic route" message="Curated experiences will appear here when available." action="Browse destinations" to="/destinations" /></div>}
    </section>
  );
}
