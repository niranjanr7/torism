import { Check } from 'lucide-react';

export default function PersonaCard({ persona, selected, onSelect, disabled }) {
  const Icon = persona.icon;
  const inputId = `persona-${persona.role}`;

  return (
    <label
      htmlFor={inputId}
      className={`relative flex min-h-[112px] cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-within:ring-4 focus-within:ring-teal-100 sm:min-h-[124px] sm:flex-col sm:gap-2.5 sm:p-4 ${selected ? 'border-[#0F8B8D] bg-teal-50/70 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'} ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      <input
        id={inputId}
        className="peer sr-only"
        type="radio"
        name="persona"
        value={persona.role}
        checked={selected}
        onChange={() => onSelect(persona.role)}
        disabled={disabled}
      />
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${selected ? 'bg-[#0F8B8D] text-white' : 'bg-slate-100 text-[#12355B]'}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 sm:flex-auto">
        <span className="block text-sm font-bold text-[#12355B]">{persona.label}</span>
        <span className="mt-1 block text-[11px] leading-4 text-slate-600 sm:text-xs sm:leading-5">{persona.description}</span>
      </span>
      <span className={`absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full border transition ${selected ? 'border-[#0F8B8D] bg-[#0F8B8D] text-white' : 'border-slate-300 bg-white text-transparent'}`}>
        <Check className="h-3 w-3" aria-hidden="true" />
      </span>
    </label>
  );
}
