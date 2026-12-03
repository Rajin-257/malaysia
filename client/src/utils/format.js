export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function statusLabel(status) {
  const map = {
    PENDING: 'Pending',
    UPLOADED: 'Uploaded',
    FIT: 'Fit',
    UNFIT: 'Unfit',
    FAILED_UP: 'Failed Up',
    UNDER_REVIEW: 'Under Review',
  };
  return map[status] || status;
}

export function statusTone(status) {
  switch (status) {
    case 'FIT':
      return 'bg-teal-soft text-teal-deep';
    case 'UNFIT':
      return 'bg-rose-100 text-rose-700';
    case 'FAILED_UP':
      return 'bg-amber-100 text-amber-800';
    case 'UNDER_REVIEW':
      return 'bg-sky-100 text-sky-800';
    case 'UPLOADED':
      return 'bg-slate-100 text-slate-700';
    default:
      return 'bg-stone-100 text-stone-700';
  }
}

export function dashboardPathForRole(role) {
  switch (role) {
    case 'SUPER_ADMIN':
      return '/admin';
    case 'HOSPITAL':
      return '/hospital';
    case 'AGENCY':
      return '/agency';
    case 'AGENT':
      return '/agent';
    default:
      return '/login';
  }
}
