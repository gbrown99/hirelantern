const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export const formatSalary = (salary) => dollars.format(salary);

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

// A photo keeps its address when it's replaced. A new version makes the browser ask again.
export const photoUrl = (username, version = 0) =>
  `/api/profiles/${encodeURIComponent(username)}/photo?v=${version}`;

export const profilePath = (username) => `/user/${encodeURIComponent(username)}`;
