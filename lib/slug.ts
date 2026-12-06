const SLUG_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

/** Convierte un texto en slug amigable para URLs (soporta acentos del español). */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/^-+|-+$/g, "");
}

/** Sufijo aleatorio criptográficamente seguro para evitar colisiones de slug. */
export function randomSuffix(length = 6): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let out = "";
  for (const byte of bytes) {
    out += SLUG_ALPHABET[byte % SLUG_ALPHABET.length];
  }
  return out;
}

/** Construye un slug único tipo "mi-proyecto-k3x9za". */
export function buildSlug(title: string): string {
  const base = slugify(title) || "proyecto";
  return `${base}-${randomSuffix()}`;
}
