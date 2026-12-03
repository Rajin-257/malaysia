import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import { statusLabel, statusTone } from '../utils/format';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function Button({
  children,
  className,
  variant = 'primary',
  type = 'button',
  ...props
}) {
  const styles = {
    primary: 'bg-teal text-white hover:bg-teal-deep',
    secondary: 'bg-white text-ink border border-line hover:bg-surface',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
    ghost: 'bg-transparent text-ink-soft hover:text-ink hover:bg-white/60',
    light: 'bg-white text-ink hover:bg-teal-soft',
    outlineDark: 'border border-white/35 bg-white/10 text-white hover:bg-white/20',
  };

  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        styles[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ label, className, ...props }) {
  return (
    <label className="block space-y-1.5">
      {label ? <span className="text-sm font-medium text-ink-soft">{label}</span> : null}
      <input
        className={clsx(
          'w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-teal focus:ring-2 focus:ring-teal/20',
          className
        )}
        {...props}
      />
    </label>
  );
}

export function Select({ label, children, className, ...props }) {
  return (
    <label className="block space-y-1.5">
      {label ? <span className="text-sm font-medium text-ink-soft">{label}</span> : null}
      <select
        className={clsx(
          'w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/20',
          className
        )}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function TextArea({ label, className, ...props }) {
  return (
    <label className="block space-y-1.5">
      {label ? <span className="text-sm font-medium text-ink-soft">{label}</span> : null}
      <textarea
        className={clsx(
          'w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-teal focus:ring-2 focus:ring-teal/20',
          className
        )}
        {...props}
      />
    </label>
  );
}

export function Card({ children, className }) {
  return (
    <div className={clsx('rounded-2xl border border-line bg-panel p-5 shadow-sm', className)}>
      {children}
    </div>
  );
}

export function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-line bg-panel p-5 animate-rise">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="mt-2 font-display text-4xl text-ink">{value}</p>
      {hint ? <p className="mt-2 text-xs text-ink-soft">{hint}</p> : null}
    </div>
  );
}

export function Badge({ status }) {
  return (
    <span className={clsx('inline-flex rounded-md px-2.5 py-1 text-xs font-semibold', statusTone(status))}>
      {statusLabel(status)}
    </span>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl text-ink md:text-4xl">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-ink-soft">{subtitle}</p> : null}
      </div>
      {actions}
    </div>
  );
}

export function Alert({ tone = 'error', children }) {
  const tones = {
    error: 'border-rose-200 bg-rose-50 text-rose-800',
    success: 'border-teal-200 bg-teal-soft text-teal-deep',
    info: 'border-sky-200 bg-sky-50 text-sky-800',
  };
  return (
    <div className={clsx('rounded-xl border px-4 py-3 text-sm', tones[tone])}>{children}</div>
  );
}

export function EmptyState({ title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white/70 px-6 py-12 text-center">
      <p className="font-display text-2xl text-ink">{title}</p>
      <p className="mt-2 text-sm text-ink-soft">{description}</p>
    </div>
  );
}

export function Table({ columns, rows, emptyTitle = 'No records' }) {
  if (!rows?.length) {
    return <EmptyState title={emptyTitle} description="Nothing to show yet." />;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line bg-surface/80 text-ink-soft">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 font-medium">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-line/70 last:border-0">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 align-middle text-ink">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
