import { LoaderCircle } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading your account…', fullScreen = false }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 text-sm text-slate-600 ${fullScreen ? 'min-h-[65vh]' : 'py-8'}`}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle className="h-5 w-5 animate-spin text-[#0F8B8D]" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
