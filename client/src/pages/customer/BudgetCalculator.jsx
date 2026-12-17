import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ErrorState, Loading, PageHeading } from '../../components';
import { useList } from '../../hooks';
import { destinationName, money } from '../../utils';

const categories = [
  { key: 'transport', label: 'Transport', icon: '↗' },
  { key: 'accommodation', label: 'Accommodation', icon: '⌂' },
  { key: 'food', label: 'Food', icon: '♨' },
  { key: 'tickets', label: 'Tickets & activities', icon: '✧' }
];

function amount(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

function travelerCount(value) {
  return Math.min(50, Math.max(1, Math.floor(amount(value)) || 1));
}

function emptyPlan() {
  return {
    destinationId: '',
    packageId: '',
    travelers: '1',
    budget: '',
    expenses: Object.fromEntries(categories.map(({ key }) => [key, { estimate: '0' }]))
  };
}

function readPlan(key) {
  const saved = window.localStorage.getItem(key);
  if (!saved) return emptyPlan();
  try {
    const parsed = JSON.parse(saved);
    const blank = emptyPlan();
    return {
      ...blank,
      ...parsed,
      expenses: Object.fromEntries(categories.map(({ key: category }) => [
        category,
        { estimate: parsed.expenses?.[category]?.estimate ?? blank.expenses[category].estimate }
      ]))
    };
  } catch {
    return emptyPlan();
  }
}

export default function BudgetCalculator() {
  const { profile } = useAuth();
  const storageKey = `tourism-budget-${profile?.uid || profile?.email || 'traveller'}`;
  const [plan, setPlan] = useState(() => readPlan(storageKey));
  const [storageError, setStorageError] = useState('');
  const { data: destinations, loading: destinationsLoading, error: destinationsError, refresh: refreshDestinations } = useList('/destinations?limit=100');
  const { data: packages, loading: packagesLoading, error: packagesError, refresh: refreshPackages } = useList('/packages?limit=100');

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(plan));
      setStorageError('');
    } catch (error) {
      setStorageError(`Your plan could not be saved on this device: ${error.message}`);
    }
  }, [plan, storageKey]);

  const estimatedExpenses = useMemo(() => categories.reduce((total, { key }) =>
    total + amount(plan.expenses[key].estimate), 0), [plan.expenses]);
  const estimatedTotal = amount(plan.budget) || estimatedExpenses;
  const selectedPackage = packages.find((item) =>
    item.id === plan.packageId && (!plan.destinationId || item.destination_id === plan.destinationId)
  );
  const unitPrice = selectedPackage ? amount(selectedPackage.discount_price ?? selectedPackage.price) : 0;
  const packageTotal = unitPrice * travelerCount(plan.travelers);
  const groupLimit = Number(selectedPackage?.max_group_size) || 50;
  const groupSizeValid = travelerCount(plan.travelers) <= groupLimit;
  const priceDifference = estimatedTotal - packageTotal;
  const regularPackageTotal = selectedPackage ? amount(selectedPackage.price) * travelerCount(plan.travelers) : 0;
  const packageDiscount = Math.max(0, regularPackageTotal - packageTotal);

  const suggestions = useMemo(() => {
    const travelers = travelerCount(plan.travelers);
    const budget = estimatedTotal;
    const cheapestByDestination = new Map();
    packages.forEach((item) => {
      const price = Number(item.discount_price ?? item.price);
      if (!item.destination_id || !Number.isFinite(price) || price <= 0 ||
          (item.max_group_size && travelers > Number(item.max_group_size))) return;
      const existing = cheapestByDestination.get(item.destination_id);
      if (!existing || price < existing.price) cheapestByDestination.set(item.destination_id, { item, price });
    });
    return Array.from(cheapestByDestination.entries())
      .map(([destinationId, { item, price }]) => ({
        destinationId,
        item,
        total: price * travelers,
        destination: destinationName(destinationId, destinations)
      }))
      .filter((suggestion) => budget > 0 && suggestion.total <= budget)
      .sort((a, b) => a.total - b.total)
      .slice(0, 6);
  }, [destinations, packages, estimatedTotal, plan.travelers]);

  function updatePlan(field, value) {
    setPlan((current) => ({ ...current, [field]: value }));
  }

  function selectDestination(destinationId) {
    setPlan((current) => ({ ...current, destinationId, packageId: '' }));
  }

  function selectPackage(packageId) {
    const item = packages.find((candidate) => candidate.id === packageId);
    setPlan((current) => ({
      ...current,
      packageId,
      destinationId: item?.destination_id || current.destinationId
    }));
  }

  function updateEstimate(category, value) {
    setPlan((current) => ({
      ...current,
      expenses: {
        ...current.expenses,
        [category]: { estimate: value }
      }
    }));
  }

  function resetPlan() {
    setPlan(emptyPlan());
  }

  const recommendationLoading = destinationsLoading || packagesLoading;
  const recommendationError = destinationsError;
  const travelers = travelerCount(plan.travelers);
  const availablePackages = packages.filter((item) => !plan.destinationId || item.destination_id === plan.destinationId);

  return (
    <div className="dashboard-page">
      <PageHeading
        eyebrow="PLAN WITH PEACE OF MIND"
        title="Smart budget calculator"
        description="Estimate your trip expenses, compare your total with current package pricing, and discover destinations that fit."
        action={<button className="button button-outline" type="button" onClick={resetPlan}>Reset plan</button>}
      />
      {storageError && <div className="form-alert" role="alert">{storageError}</div>}
      {packagesError && <ErrorState message={`Package pricing could not be loaded: ${packagesError}`} onRetry={refreshPackages} />}

      <section className="dashboard-panel budget-setup">
        <div className="panel-heading">
          <div><span className="eyebrow">YOUR TRIP AT A GLANCE</span><h2>Set your travel plans</h2></div>
          <span className="budget-save-note">Saved on this device</span>
        </div>
        <div className="budget-trip-fields">
          <label>
            Destination
            <select value={plan.destinationId} onChange={(event) => selectDestination(event.target.value)}>
              <option value="">Choose a destination</option>
              {destinations.map((destination) => <option key={destination.id} value={destination.id}>{destination.name}</option>)}
            </select>
          </label>
          <label>
            Travellers
            <input type="number" min="1" max={selectedPackage?.max_group_size || 50} step="1" value={plan.travelers} onChange={(event) => updatePlan('travelers', event.target.value)} />
          </label>
          <label>
            Package
            <select value={plan.packageId} disabled={packagesLoading || !availablePackages.length} onChange={(event) => selectPackage(event.target.value)}>
              <option value="">{packagesLoading ? 'Loading packages…' : 'Choose a package'}</option>
              {availablePackages.map((item) => <option key={item.id} value={item.id}>{item.title} · {money(item.discount_price ?? item.price)} / person</option>)}
            </select>
          </label>
          <label>
            Your estimated total cost
            <span className="budget-input-wrap"><span>₹</span><input type="number" min="0" step="100" placeholder="e.g. 30000" value={plan.budget} onChange={(event) => updatePlan('budget', event.target.value)} /></span>
          </label>
        </div>
      </section>

      <div className="budget-content-grid">
        <section className="dashboard-panel budget-expenses">
          <div className="panel-heading">
            <div><span className="eyebrow">YOUR BREAKDOWN</span><h2>Estimated expenses</h2></div>
            <span className="budget-currency">INR · total for your trip</span>
          </div>
          <div className="budget-table budget-estimates-only" role="table" aria-label="Estimated trip expenses">
            <div className="budget-table-head" role="row"><span role="columnheader">CATEGORY</span><span role="columnheader">ESTIMATED</span></div>
            {categories.map(({ key, label, icon }) => {
              return <div className="budget-table-row" role="row" key={key}>
                <strong role="rowheader"><i>{icon}</i>{label}</strong>
                <label className="sr-only" htmlFor={`${key}-estimate`}>{label} estimated expense</label>
                <input id={`${key}-estimate`} aria-label={`${label} estimated expense`} type="number" min="0" step="100" value={plan.expenses[key].estimate} onChange={(event) => updateEstimate(key, event.target.value)} />
              </div>;
            })}
            <div className="budget-table-total"><strong>Category estimate total</strong><strong>{money(estimatedExpenses)}</strong></div>
          </div>
          <p className="budget-footnote">Use the total cost above for your comparison. Category estimates help you plan, but may not match the package inclusions exactly.</p>
        </section>

        <aside className={`dashboard-panel budget-summary budget-package-quote${priceDifference < 0 ? ' is-over-budget' : ''}`}>
          <span className="eyebrow">OUR CURRENT PACKAGE PRICING</span>
          <h2>{selectedPackage ? selectedPackage.title : 'Choose a package to see your price'}</h2>
          {selectedPackage ? <>
            <div className="budget-quote-rate"><span>Listed price per traveller</span><strong>{money(unitPrice)}</strong></div>
            {packageDiscount > 0 && <p className="budget-quote-discount">Save {money(packageDiscount)} vs. the regular package price for your group</p>}
            {!groupSizeValid ? <p className="budget-quote-warning" role="alert">This package is limited to {groupLimit} travellers. Reduce your group size to see a valid quote.</p> : <>
              <div className="budget-quote-total"><span>{money(unitPrice)} × {travelers} {travelers === 1 ? 'traveller' : 'travellers'}</span><strong>{money(packageTotal)}</strong></div>
              {estimatedTotal > 0 && <div className={`budget-quote-comparison${priceDifference < 0 ? ' is-over' : ''}`}>
                <span>{priceDifference > 0 ? 'Potential savings vs. your estimate' : priceDifference < 0 ? 'Above your estimate' : 'Matches your estimate'}</span>
                <strong>{priceDifference > 0 ? money(priceDifference) : priceDifference < 0 ? money(Math.abs(priceDifference)) : money(0)}</strong>
                <small>{priceDifference > 0 ? 'Potential difference vs. your estimate' : priceDifference < 0 ? 'Additional cost vs. your estimate' : 'Package price and estimate are equal'}</small>
              </div>}
              <p className="budget-quote-note">Listed package price before taxes at checkout. Compare package inclusions and exclusions with your estimate.</p>
              <Link to={`/packages/${encodeURIComponent(selectedPackage.id)}`} className="button button-primary button-full">View package details <span>↗</span></Link>
            </>}
          </> : <p className="budget-quote-note">Choose a destination and package to compare its current listed price with your estimate.</p>}
        </aside>
      </div>

      <section className="dashboard-panel budget-recommendations">
        <div className="panel-heading">
          <div><span className="eyebrow">A GOOD FIT FOR YOUR WALLET</span><h2>Destinations within your budget</h2></div>
          <Link to="/packages" className="text-link">Explore all packages <span>↗</span></Link>
        </div>
        <p className="budget-recommendation-note">Based on the lowest listed package price per traveller, multiplied by your group size. Package prices may not include all expenses in your estimate.</p>
        {recommendationLoading ? <Loading /> : recommendationError ? <ErrorState message={recommendationError} onRetry={() => { refreshDestinations(); refreshPackages(); }} /> : suggestions.length ? (
          <div className="budget-suggestion-list">
            {suggestions.map(({ destinationId, item, total, destination }) => (
              <article className={`budget-suggestion${plan.destinationId === destinationId ? ' is-selected' : ''}`} key={destinationId}>
                <div><span className="eyebrow">{item.days ? `${item.days} DAYS` : 'TRAVEL PACKAGE'}</span><h3>{destination}</h3><p>{item.title} · from {money(item.discount_price ?? item.price)} / person</p></div>
                <div className="budget-suggestion-price"><strong>{money(total)}</strong><small>for {travelers} {travelers === 1 ? 'traveller' : 'travellers'}</small></div>
                <button className="button button-outline button-small" type="button" onClick={() => setPlan((current) => ({ ...current, destinationId, packageId: item.id }))}>{plan.destinationId === destinationId && plan.packageId === item.id ? 'Selected' : 'Plan this trip'}</button>
              </article>
            ))}
          </div>
        ) : packagesError ? null : <div className="budget-empty-suggestions">{estimatedTotal > 0 ? 'No listed packages fit this estimate yet. Try a higher estimate or fewer travellers.' : 'Enter your estimated total cost to see destination suggestions.'}</div>}
      </section>
    </div>
  );
}
