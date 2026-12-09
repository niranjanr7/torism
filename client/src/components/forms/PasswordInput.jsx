import { useState } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';

export default function PasswordInput({ value, onChange, error, disabled = false, onClearError }) {
  const inputId = 'login-password';
  const errorId = 'login-password-error';
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block text-sm font-semibold text-[#12355B]">Password</label>
      <div className={`flex h-12 items-center rounded-xl border bg-white px-3 transition focus-within:ring-4 ${error ? 'border-rose-400 focus-within:ring-rose-100' : 'border-slate-200 focus-within:border-[#0F8B8D] focus-within:ring-teal-50'}`}>
        <LockKeyhole className="mr-3 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
        <input
          id={inputId}
          name="password"
          type={visible ? 'text' : 'password'}
          autoComplete="current-password"
          required
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            onClearError();
          }}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          placeholder="Enter your password"
          className="min-w-0 flex-1 border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
        <button
          type="button"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-[#12355B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F8B8D]"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      {error && <p id={errorId} className="mt-1.5 text-xs text-rose-700">{error}</p>}
    </div>
  );
}
