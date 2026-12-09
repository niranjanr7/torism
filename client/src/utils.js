export function money(value, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

export function shortDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return 'Date to be confirmed';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('en-IN', options).format(date);
}

export function imageUrl(value, fallback = 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=85') {
  if (Array.isArray(value)) return value[0] || fallback;
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed[0] || fallback;
      if (typeof parsed === 'string') return parsed;
    } catch {
      return value;
    }
  }
  return fallback;
}

export function destinationName(destination, destinations = []) {
  if (!destination) return 'India';
  if (typeof destination === 'object') return destination.name || 'India';
  return destinations.find((item) => item.id === destination)?.name || 'India';
}

export function roleHome(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'guide') return '/guide/dashboard';
  return '/customer/dashboard';
}
