// Best-effort language detection from the visitor's own browser settings.
// This isn't IP-based geolocation — it reads navigator.language, which the
// browser already sets based on the visitor's OS/locale. It's free, doesn't
// require a third-party geo-IP service or any extra API cost, and is correct
// for the large majority of real visitors (someone browsing from Germany
// with German OS/browser settings gets "de", someone in the US gets "en",
// etc.). It can be wrong for a visitor using a browser set to a language
// that isn't their own — there's no perfect client-side way to know true
// physical location without a paid geo-IP lookup.
const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  de: "German",
  es: "Spanish",
  fr: "French",
  it: "Italian",
  pt: "Portuguese",
  nl: "Dutch",
  pl: "Polish",
  tr: "Turkish",
  ar: "Arabic",
  hi: "Hindi",
  zh: "Chinese",
  ja: "Japanese",
  ko: "Korean",
  ru: "Russian",
  sv: "Swedish",
  da: "Danish",
  no: "Norwegian",
  fi: "Finnish",
  el: "Greek",
  cs: "Czech",
  ro: "Romanian",
  hu: "Hungarian",
  uk: "Ukrainian",
  vi: "Vietnamese",
  th: "Thai",
  id: "Indonesian",
  he: "Hebrew",
  ms: "Malay",
  fa: "Persian",
};

export function detectVisitorLanguage(): string {
  if (typeof navigator === "undefined") return "English";
  const raw = (navigator.language || "en-US").toLowerCase();
  const code = raw.split("-")[0];
  return LANGUAGE_NAMES[code] ?? "English";
}
