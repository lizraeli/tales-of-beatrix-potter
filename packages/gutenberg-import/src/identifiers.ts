const IDENTIFIER_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugifyIdentifier(value: string): string {
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!IDENTIFIER_PATTERN.test(slug)) {
    throw new Error(
      `Cannot derive a book id from "${value}". Pass --id explicitly.`,
    );
  }

  return slug;
}

export function displayAuthor(raw: string): string {
  const withoutYears = raw.replace(/,?\s*\d{4}\s*[–-]\s*\d{4}\s*$/u, '').trim();
  const comma = /^([^,]+),\s*(.+)$/.exec(withoutYears);
  if (!comma?.[1] || !comma[2]) {
    return withoutYears;
  }
  return `${comma[2].trim()} ${comma[1].trim()}`;
}

export function pageId(index: number, total: number): string {
  const width = Math.max(2, String(total).length);
  return `page-${String(index + 1).padStart(width, '0')}`;
}
