export function formatIdNumber(value = '', prefix = 'C.I. '): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return trimmed.toUpperCase().startsWith(prefix.trim().toUpperCase()) ? trimmed : `${prefix}${trimmed}`;
}

export function isValidEmail(email = ''): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone = ''): boolean {
  return /^[+()\-\s\d]{7,20}$/.test(phone.trim());
}

export function isValidUrl(url = ''): boolean {
  const v = url.trim();
  if (!v) return false;
  return /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([/?#][^\s]*)?$/i.test(v);
}

export function displayUrl(url = ''): string {
  return url.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

export function slug(text = ''): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
