/**
 * Get the language of the document from the `lang` attribute of `<html>`,
 * canonicalized as a BCP 47 tag ("en-us" becomes "en-US").
 */
export function getLocale(): string | null {
  const lang = document.documentElement.lang.trim();
  if (!lang) {
    return null;
  }
  try {
    return Intl.getCanonicalLocales(lang)[0] ?? null;
  } catch {
    // Not a valid BCP 47 tag.
    return null;
  }
}
