export interface LanguageEntry {
  code: string;
  name: string;
  nativeName: string;
  rtl?: boolean;
  aliases?: string[];
}

export const SUPPORTED_LANGUAGES: LanguageEntry[] = [
  { code: "en", name: "English", nativeName: "English", aliases: ["eng", "us", "uk"] },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", aliases: ["hindustani"] },
  { code: "es", name: "Spanish", nativeName: "Español", aliases: ["espanol", "espaniol", "espanhol", "castellano"] },
  { code: "fr", name: "French", nativeName: "Français", aliases: ["francais"] },
  { code: "de", name: "German", nativeName: "Deutsch", aliases: ["allemand"] },
  { code: "ar", name: "Arabic", nativeName: "العربية", rtl: true, aliases: ["arabi"] },
  { code: "zh-CN", name: "Chinese (Simplified)", nativeName: "简体中文", aliases: ["chinese", "mandarin", "zh", "zhongwen"] },
  { code: "zh-TW", name: "Chinese (Traditional)", nativeName: "繁體中文", aliases: ["cantonese", "taiwanese"] },
  { code: "ja", name: "Japanese", nativeName: "日本語", aliases: ["nihongo", "jp"] },
  { code: "ko", name: "Korean", nativeName: "한국어", aliases: ["hangul", "kr"] },
  { code: "pt", name: "Portuguese", nativeName: "Português", aliases: ["portugues", "brazilian"] },
  { code: "ru", name: "Russian", nativeName: "Русский", aliases: ["russkiy"] },
  { code: "it", name: "Italian", nativeName: "Italiano" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", aliases: ["flemish"] },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", aliases: ["turkce"] },
  { code: "pl", name: "Polish", nativeName: "Polski" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", aliases: ["tieng viet"] },
  { code: "th", name: "Thai", nativeName: "ไทย" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", aliases: ["bahasa"] },
  { code: "ms", name: "Malay", nativeName: "Bahasa Melayu" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", aliases: ["bangla"] },
  { code: "ur", name: "Urdu", nativeName: "اردو", rtl: true },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు" },
  { code: "mr", name: "Marathi", nativeName: "मराठी" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", aliases: ["panjabi"] },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം" },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ", aliases: ["oriya"] },
  { code: "fa", name: "Persian", nativeName: "فارسی", rtl: true, aliases: ["farsi"] },
  { code: "he", name: "Hebrew", nativeName: "עברית", rtl: true },
  { code: "uk", name: "Ukrainian", nativeName: "Українська" },
  { code: "sv", name: "Swedish", nativeName: "Svenska" },
  { code: "no", name: "Norwegian", nativeName: "Norsk" },
  { code: "da", name: "Danish", nativeName: "Dansk" },
  { code: "fi", name: "Finnish", nativeName: "Suomi" },
  { code: "el", name: "Greek", nativeName: "Ελληνικά" },
  { code: "cs", name: "Czech", nativeName: "Čeština", aliases: ["cestina"] },
  { code: "ro", name: "Romanian", nativeName: "Română", aliases: ["romana"] },
  { code: "hu", name: "Hungarian", nativeName: "Magyar" },
  { code: "bg", name: "Bulgarian", nativeName: "Български" },
  { code: "hr", name: "Croatian", nativeName: "Hrvatski" },
  { code: "sr", name: "Serbian", nativeName: "Српски" },
  { code: "sk", name: "Slovak", nativeName: "Slovenčina" },
  { code: "tl", name: "Filipino", nativeName: "Tagalog", aliases: ["tagalog"] },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili" },
  { code: "am", name: "Amharic", nativeName: "አማርኛ" },
  { code: "ne", name: "Nepali", nativeName: "नेपाली" },
  { code: "si", name: "Sinhala", nativeName: "සිංහල" },
  { code: "my", name: "Burmese", nativeName: "မြန်မာ" },
  { code: "km", name: "Khmer", nativeName: "ខ្មែរ", aliases: ["cambodian"] },
];

const STORAGE_LANG_KEY = "hive_user_lang_code";
const CACHE_PREFIX = "hive_tr_cache_";
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG", "TEXTAREA", "INPUT"]);

const originalTextMap = new WeakMap<Text, string>();
const originalPlaceholderMap = new WeakMap<HTMLElement, string>();
const originalFontSizeMap = new WeakMap<HTMLElement, string>();
const adjustedElements = new Set<HTMLElement>();

let activeLangCode = "en";
let observer: MutationObserver | null = null;
let pendingTimer: number | null = null;
let isApplying = false;

function normalize(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function resolveLanguage(input: string): LanguageEntry | null {
  const q = normalize(input);
  if (!q) return null;

  for (const lang of SUPPORTED_LANGUAGES) {
    if (
      normalize(lang.code) === q ||
      normalize(lang.name) === q ||
      normalize(lang.nativeName) === q ||
      lang.aliases?.some((a) => normalize(a) === q)
    ) {
      return lang;
    }
  }

  for (const lang of SUPPORTED_LANGUAGES) {
    if (
      normalize(lang.name).startsWith(q) ||
      normalize(lang.nativeName).startsWith(q) ||
      lang.aliases?.some((a) => normalize(a).startsWith(q))
    ) {
      return lang;
    }
  }

  for (const lang of SUPPORTED_LANGUAGES) {
    if (
      normalize(lang.name).includes(q) ||
      lang.aliases?.some((a) => normalize(a).includes(q))
    ) {
      return lang;
    }
  }

  return null;
}

export function getSavedUserLanguage(): LanguageEntry {
  try {
    const code = localStorage.getItem(STORAGE_LANG_KEY);
    if (code) {
      const found = resolveLanguage(code);
      if (found) return found;
    }
  } catch {
    // ignore storage errors
  }
  return SUPPORTED_LANGUAGES[0];
}

function loadCache(langCode: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + langCode);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCache(langCode: string, cache: Record<string, string>) {
  try {
    const entries = Object.entries(cache);
    const trimmed = entries.length > 600 ? Object.fromEntries(entries.slice(-600)) : cache;
    localStorage.setItem(CACHE_PREFIX + langCode, JSON.stringify(trimmed));
  } catch {
    // ignore quota errors
  }
}

function shouldSkipText(text: string): boolean {
  const t = text.trim();
  if (t.length < 2) return true;
  if (/^[\d\s.,:%$€£₹+\-–—/()@#•×↓↑]+$/.test(t)) return true;
  if (t.includes("@") || t.startsWith("http://") || t.startsWith("https://")) return true;
  return false;
}

function isInsideNoTranslate(node: Node | null): boolean {
  let el: HTMLElement | null =
    node?.nodeType === Node.ELEMENT_NODE
      ? (node as HTMLElement)
      : node?.parentElement ?? null;
  while (el) {
    if (el.dataset?.noTranslate === "true") return true;
    el = el.parentElement;
  }
  return false;
}

/** Shrink an element's font size by 2px when translated text is longer than English. */
function shrinkFontBy2px(el: HTMLElement | null) {
  if (!el || adjustedElements.has(el)) return;
  const computed = parseFloat(window.getComputedStyle(el).fontSize);
  if (Number.isNaN(computed) || computed <= 10) return;
  originalFontSizeMap.set(el, el.style.fontSize);
  el.style.fontSize = `${Math.max(10, Math.round(computed - 2))}px`;
  adjustedElements.add(el);
}

function restoreElementFont(el: HTMLElement | null) {
  if (!el || !adjustedElements.has(el)) return;
  el.style.fontSize = originalFontSizeMap.get(el) ?? "";
  adjustedElements.delete(el);
}

function restoreAllFontSizes() {
  for (const el of adjustedElements) {
    el.style.fontSize = originalFontSizeMap.get(el) ?? "";
  }
  adjustedElements.clear();
}

async function fetchTranslations(texts: string[], targetLang: string): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const DELIM = "\n§§§\n";

  const batches: string[][] = [];
  let current: string[] = [];
  let currentLen = 0;

  for (const t of texts) {
    if (current.length > 0 && currentLen + t.length + DELIM.length > 1200) {
      batches.push(current);
      current = [];
      currentLen = 0;
    }
    current.push(t);
    currentLen += t.length + DELIM.length;
  }
  if (current.length > 0) batches.push(current);

  for (const batch of batches) {
    const joined = batch.join(DELIM);
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
        targetLang
      )}&dt=t&q=${encodeURIComponent(joined)}`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const translatedFull = Array.isArray(data?.[0])
        ? data[0].map((seg: [string]) => seg?.[0] ?? "").join("")
        : "";
      const parts = translatedFull.split(/\s*§§§\s*/);
      if (parts.length === batch.length) {
        batch.forEach((orig, i) => {
          if (parts[i]?.trim()) result[orig] = parts[i].trim();
        });
      } else {
        for (const single of batch) {
          const singleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
            targetLang
          )}&dt=t&q=${encodeURIComponent(single)}`;
          const r = await fetch(singleUrl);
          if (!r.ok) continue;
          const d = await r.json();
          const tr = Array.isArray(d?.[0])
            ? d[0].map((seg: [string]) => seg?.[0] ?? "").join("").trim()
            : "";
          if (tr) result[single] = tr;
        }
      }
    } catch {
      // Ignore transient network errors gracefully
    }
  }

  return result;
}

async function translateDocument(langCode: string) {
  if (!document.body || isApplying) return;

  const textNodes: { node: Text; parent: HTMLElement; orig: string; lead: string; trail: string }[] = [];
  const placeholderEls: { el: HTMLInputElement | HTMLTextAreaElement; orig: string }[] = [];

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let cur: Node | null;
  while ((cur = walker.nextNode())) {
    const parent = cur.parentElement;
    if (!parent || SKIP_TAGS.has(parent.tagName) || isInsideNoTranslate(parent)) continue;
    const textNode = cur as Text;
    const currentVal = textNode.nodeValue ?? "";
    if (!originalTextMap.has(textNode)) {
      if (shouldSkipText(currentVal)) continue;
      originalTextMap.set(textNode, currentVal);
    }
    const origFull = originalTextMap.get(textNode) ?? currentVal;
    const trimmed = origFull.trim();
    if (shouldSkipText(trimmed)) continue;
    const lead = origFull.match(/^\s*/)?.[0] ?? "";
    const trail = origFull.match(/\s*$/)?.[0] ?? "";
    textNodes.push({ node: textNode, parent, orig: trimmed, lead, trail });
  }

  document
    .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input[placeholder], textarea[placeholder]")
    .forEach((el) => {
      if (isInsideNoTranslate(el)) return;
      if (!originalPlaceholderMap.has(el)) {
        const p = el.getAttribute("placeholder") ?? "";
        if (!shouldSkipText(p)) originalPlaceholderMap.set(el, p);
      }
      const orig = originalPlaceholderMap.get(el);
      if (orig) placeholderEls.push({ el, orig: orig.trim() });
    });

  if (langCode === "en") {
    isApplying = true;
    try {
      restoreAllFontSizes();
      for (const { node, orig, lead, trail } of textNodes) {
        const restored = lead + orig + trail;
        if (node.nodeValue !== restored) node.nodeValue = restored;
      }
      for (const { el, orig } of placeholderEls) {
        if (el.getAttribute("placeholder") !== orig) el.setAttribute("placeholder", orig);
      }
    } finally {
      isApplying = false;
    }
    return;
  }

  const cache = loadCache(langCode);
  const missingSet = new Set<string>();
  for (const item of textNodes) {
    if (!cache[item.orig]) missingSet.add(item.orig);
  }
  for (const item of placeholderEls) {
    if (!cache[item.orig]) missingSet.add(item.orig);
  }

  if (missingSet.size > 0) {
    const fetched = await fetchTranslations(Array.from(missingSet), langCode);
    Object.assign(cache, fetched);
    saveCache(langCode, cache);
  }

  if (activeLangCode !== langCode) return;

  isApplying = true;
  try {
    for (const { node, parent, orig, lead, trail } of textNodes) {
      const tr = cache[orig];
      if (tr) {
        const nextVal = lead + tr + trail;
        if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
        // Shrink font by 2px if translated text is longer than the English original
        if (tr.length > orig.length * 1.1) {
          shrinkFontBy2px(parent);
        } else {
          restoreElementFont(parent);
        }
      }
    }
    for (const { el, orig } of placeholderEls) {
      const tr = cache[orig];
      if (tr && el.getAttribute("placeholder") !== tr) {
        el.setAttribute("placeholder", tr);
      }
    }
  } finally {
    isApplying = false;
  }
}

function scheduleTranslate() {
  if (activeLangCode === "en") return;
  if (pendingTimer !== null) window.clearTimeout(pendingTimer);
  pendingTimer = window.setTimeout(() => {
    pendingTimer = null;
    void translateDocument(activeLangCode);
  }, 140);
}

function ensureObserver() {
  if (observer || !document.body) return;
  observer = new MutationObserver(() => {
    if (!isApplying && activeLangCode !== "en") {
      scheduleTranslate();
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: false,
  });
}

export async function applyUserLanguage(lang: LanguageEntry, persist = true): Promise<void> {
  // Reset any prior -2px adjustments before applying a different language
  restoreAllFontSizes();

  activeLangCode = lang.code;
  document.documentElement.lang = lang.code;
  document.documentElement.dir = lang.rtl ? "rtl" : "ltr";

  if (persist) {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang.code);
    } catch {
      // ignore
    }
  }

  ensureObserver();
  await translateDocument(lang.code);
}

if (typeof window !== "undefined") {
  const saved = getSavedUserLanguage();
  activeLangCode = saved.code;
  document.documentElement.lang = saved.code;
  document.documentElement.dir = saved.rtl ? "rtl" : "ltr";
  if (saved.code !== "en") {
    window.addEventListener("load", () => {
      ensureObserver();
      void translateDocument(saved.code);
    });
    setTimeout(() => {
      ensureObserver();
      void translateDocument(saved.code);
    }, 350);
  }
}
