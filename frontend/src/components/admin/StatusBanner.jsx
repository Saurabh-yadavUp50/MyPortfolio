import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function StatusBanner({ status }) {
  if (!status?.message) return null;
  const isSuccess = status.type === 'success';

  return (
    <div
      role="alert"
      className={`mb-5 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
        isSuccess
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
          : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
      ) : (
        <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
      )}
      <span>{status.message}</span>
    </div>
  );
}
