import { Compass, ShieldCheck, UserRound } from 'lucide-react';
import PersonaCard from './PersonaCard';

const personas = [
  {
    role: 'admin',
    label: 'Admin',
    description: 'Manage packages, bookings, customers and reports',
    icon: ShieldCheck
  },
  {
    role: 'customer',
    label: 'Traveller',
    description: 'Explore tours, manage bookings and view trip history',
    icon: UserRound
  },
  {
    role: 'guide',
    label: 'Tour Guide',
    description: 'View assigned tours, travellers and schedules',
    icon: Compass
  }
];

export default function PersonaSelector({ value, onChange, disabled = false }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 text-sm font-semibold text-[#12355B]">Who are you logging in as?</legend>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {personas.map((persona) => (
          <PersonaCard
            key={persona.role}
            persona={persona}
            selected={value === persona.role}
            onSelect={onChange}
            disabled={disabled}
          />
        ))}
      </div>
    </fieldset>
  );
}
