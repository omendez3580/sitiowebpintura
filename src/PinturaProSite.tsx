import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Brush,
  Phone,
  MapPin,
  Mail,
  Instagram,
  Facebook,
  Globe,
  Settings,
  X,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Save,
  LogIn,
  LogOut,
  AlertTriangle,
   Home,
  Droplets,
  Wrench,
  Clock,
} from "lucide-react";

declare global {
  interface Window {
    __SITE_STATE__?: any;
    __SITE_API__?: string;
  }
}

type Lang = "es" | "en";

type Slide = {
  id: string;
  src: string;
  alt?: string;
};

type ContentBlock = {
  businessName: string;
  logoUrl: string;
  faviconUrl: string;

  heroTagline: { es: string; en: string };
  heroTitle: { es: string; en: string };
  heroSubtitle: { es: string; en: string };
  ctaPrimary: { es: string; en: string };
  ctaSecondary: { es: string; en: string };

  aboutTitle: { es: string; en: string };
  aboutBody: { es: string; en: string };

  servicesTitle: { es: string; en: string };
  services: Array<{
    id: string;
    title: { es: string; en: string };
    desc: { es: string; en: string };
  }>;

  galleryTitle: { es: string; en: string };

  testimonialsTitle: { es: string; en: string };
  testimonials: Array<{
    id: string;
    name: string;
    quote: { es: string; en: string };
  }>;

  contactTitle: { es: string; en: string };
  contactSubtitle: { es: string; en: string };

  phone: string;
  email: string;
  address: string;

  instagram: string;
  facebook: string;
  whatsappLink: string;

  cookieBanner: { es: string; en: string };
  legalPrivacy: { es: string; en: string };
  legalCookies: { es: string; en: string };
  legalTerms: { es: string; en: string };
};

type SiteState = {
  lang: Lang;
  accent: string;
  slides: Slide[];
  gallery: Slide[];
  content: ContentBlock;
};

// LocalStorage keys
const LS_KEY = "pintura_pro_site_cache_v1";
const LS_ACCENT_KEY = "pintura_pro_accent_v1";
const LS_LANG_KEY = "pintura_pro_lang_v1";
const LS_COOKIE_CONSENT = "pp_cookie_consent_v1";
const LS_LAST_USER = "pp_admin_user_v1";

// Helpers
function uid(prefix = "id") {
  const g: any = globalThis as any;
  if (g?.crypto?.randomUUID) return `${prefix}_${g.crypto.randomUUID()}`;
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function deepClone<T>(obj: T): T {
  try {
    // @ts-ignore
    if (typeof structuredClone === "function") return structuredClone(obj);
  } catch {}
  return JSON.parse(JSON.stringify(obj));
}

const DEFAULT_STATE: SiteState = {
  lang: "es",
  accent: "#22c55e",
  slides: [
    {
      id: "s1",
      src: "https://images.unsplash.com/photo-1523413651479-597eb2da0ad6?auto=format&fit=crop&w=2000&q=80",
      alt: "Pintura interior moderna",
    },
    {
      id: "s2",
      src: "https://images.unsplash.com/photo-1523419409543-a5e549c1faa1?auto=format&fit=crop&w=2000&q=80",
      alt: "Pintura exterior",
    },
    {
      id: "s3",
      src: "https://images.unsplash.com/photo-1562259949-1f1a3f1c552c?auto=format&fit=crop&w=2000&q=80",
      alt: "Detalle de acabado",
    },
  ],
  gallery: [
    {
      id: "g1",
      src: "https://images.unsplash.com/photo-1581578017093-cd30fce4eeb1?auto=format&fit=crop&w=1200&q=80",
      alt: "Rodillo y pintura",
    },
    {
      id: "g2",
      src: "https://images.unsplash.com/photo-1582582494700-9b7b4c0f3b33?auto=format&fit=crop&w=1200&q=80",
      alt: "Muro recién pintado",
    },
    {
      id: "g3",
      src: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80",
      alt: "Sala con pintura blanca",
    },
    {
      id: "g4",
      src: "https://images.unsplash.com/photo-1528756514091-dee5ecaa3278?auto=format&fit=crop&w=1200&q=80",
      alt: "Pintor trabajando",
    },
    {
      id: "g5",
      src: "https://images.unsplash.com/photo-1582560475048-3b607b7e5de0?auto=format&fit=crop&w=1200&q=80",
      alt: "Acabados",
    },
    {
      id: "g6",
      src: "https://images.unsplash.com/photo-1598546731730-6f2b35eaa4cb?auto=format&fit=crop&w=1200&q=80",
      alt: "Pintura exterior casa",
    },
  ],
  content: {
    logoUrl: "",
    faviconUrl: "",
    businessName: "Pintura Pro",

    heroTagline: {
      es: "Calidad, limpieza y acabados que se notan",
      en: "Clean work. Sharp finishes. Real quality.",
    },
    heroTitle: {
      es: "Pintura residencial y comercial",
      en: "Residential & commercial painting",
    },
    heroSubtitle: {
      es: "Interiores, exteriores, impermeabilización y retoques. Cotización rápida por WhatsApp.",
      en: "Interiors, exteriors, waterproofing, touch-ups. Fast quotes via WhatsApp.",
    },
    ctaPrimary: { es: "Cotizar ahora", en: "Get a quote" },
    ctaSecondary: { es: "Ver trabajos", en: "See work" },

    aboutTitle: { es: "Tu espacio, como nuevo", en: "Make your space feel new" },
    aboutBody: {
      es: "Trabajamos con preparación de superficies, materiales de buena calidad y protección de muebles. Entregamos a tiempo y dejamos limpio.",
      en: "We prep surfaces properly, use quality materials, protect your furniture, deliver on time, and leave everything clean.",
    },

    servicesTitle: { es: "Servicios", en: "Services" },
    services: [
      {
        id: "sv1",
        title: { es: "Pintura interior", en: "Interior painting" },
        desc: { es: "Muros, techos, puertas y acabados finos.", en: "Walls, ceilings, doors and fine finishes." },
      },
      {
        id: "sv2",
        title: { es: "Pintura exterior", en: "Exterior painting" },
        desc: { es: "Protección contra sol y humedad con sellado correcto.", en: "Sun & moisture protection with proper sealing." },
      },
      {
        id: "sv3",
        title: { es: "Impermeabilización", en: "Waterproofing" },
        desc: { es: "Soluciones para azotea y filtraciones.", en: "Roof & leak solutions." },
      },
      {
        id: "sv4",
        title: { es: "Resanes y retoques", en: "Patching & touch-ups" },
        desc: { es: "Resane, lijado y corrección de detalles.", en: "Patching, sanding and detail corrections." },
      },
    ],

    galleryTitle: { es: "Galería", en: "Gallery" },

    testimonialsTitle: { es: "Opiniones", en: "Reviews" },
    testimonials: [
      { id: "t1", name: "María R.", quote: { es: "Muy limpios y rápidos. El acabado quedó perfecto.", en: "Super clean and fast. The finish was perfect." } },
      { id: "t2", name: "Carlos M.", quote: { es: "Me dieron opciones de color y cumplieron la fecha.", en: "They gave color options and met the deadline." } },
      { id: "t3", name: "Laura S.", quote: { es: "Excelente trato y dejaron todo ordenado.", en: "Great service and they left everything tidy." } },
    ],

    contactTitle: { es: "Contáctanos", en: "Contact" },
    contactSubtitle: { es: "Envíanos fotos por WhatsApp y te cotizamos rápido.", en: "Send photos via WhatsApp and we’ll quote fast." },

    phone: "+52 631 000 0000",
    email: "hola@pinturapro.mx",
    address: "Nogales, Sonora",

    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    whatsappLink: "https://wa.me/526310000000?text=Hola%20quiero%20cotizar%20un%20trabajo%20de%20pintura",

    cookieBanner: {
      es: "Usamos cookies/almacenamiento local esenciales para que el sitio funcione (sesión admin y preferencias).",
      en: "We use essential cookies/local storage so the site works (admin session and preferences).",
    },
    legalPrivacy: {
      es: "AVISO DE PRIVACIDAD\n\nAquí va tu aviso de privacidad (puedes editarlo en el panel).",
      en: "PRIVACY NOTICE\n\nPut your privacy notice here (editable in the admin panel).",
    },
    legalCookies: {
      es: "POLÍTICA DE COOKIES\n\nAquí va tu política de cookies (editable).",
      en: "COOKIE POLICY\n\nPut your cookie policy here (editable).",
    },
    legalTerms: {
      es: "TÉRMINOS Y CONDICIONES\n\nAquí van tus términos (editable).",
      en: "TERMS & CONDITIONS\n\nPut your terms here (editable).",
    },
  },
};

function mergeSiteState(data: Partial<SiteState> | null | undefined): SiteState {
  const d: any = data ?? {};
  return {
    ...DEFAULT_STATE,
    ...d,
    slides: Array.isArray(d.slides) && d.slides.length ? d.slides : DEFAULT_STATE.slides,
    gallery: Array.isArray(d.gallery) && d.gallery.length ? d.gallery : DEFAULT_STATE.gallery,
    content: { ...DEFAULT_STATE.content, ...(d.content ?? {}) },
  };
}

// API base candidates
function getApiBases(): string[] {
  const injected = (typeof window !== "undefined" && window.__SITE_API__ && String(window.__SITE_API__).trim()) || "";
  if (injected) {
    const idx = injected.lastIndexOf("/");
    if (idx > 0) {
      const base = injected.slice(0, idx);
      return [base];
    }
  }
  return ["/api", "api"];
}

function buildUrl(base: string, file: string) {
  const b = base.endsWith("/") ? base.slice(0, -1) : base;
  const f = file.startsWith("/") ? file.slice(1) : file;
  return `${b}/${f}`;
}

async function readResponseTextSafe(r: Response): Promise<string> {
  try {
    return await r.text();
  } catch {
    return "";
  }
}

async function readJsonSafe(txt: string): Promise<any | null> {
  try {
    return JSON.parse(txt);
  } catch {
    return null;
  }
}

async function fetchFirstOk(urls: string[], init: RequestInit): Promise<{ url: string; res: Response } | null> {
  let last: { url: string; res: Response } | null = null;
  for (const url of urls) {
    try {
      const res = await fetch(url, init);
      last = { url, res };
      if (res.ok) return { url, res };
      if (res.status === 401 || res.status === 403) continue;
      continue;
    } catch {
      continue;
    }
  }
  return last;
}

function withCacheBuster(u: string) {
  const sep = u.includes("?") ? "&" : "?";
  return `${u}${sep}t=${Date.now()}`;
}

async function apiJsonFirstOk(bases: string[], file: string, init: RequestInit) {
  const urls = bases.map((b) => withCacheBuster(buildUrl(b, file)));
  const hit = await fetchFirstOk(urls, init);
  if (!hit) return { ok: false as const, status: 0, data: null, text: "", urlTried: urls[0] };
  const txt = await readResponseTextSafe(hit.res);
  const data = await readJsonSafe(txt);
  return { ok: hit.res.ok, status: hit.res.status, data, text: txt, urlTried: hit.url };
}

function sanitizeSlides(items: Slide[]): Slide[] {
  return (items || [])
    .map((x) => ({
      ...x,
      src: String((x as any)?.src || "").trim(),
      alt: String((x as any)?.alt || "").slice(0, 120),
    }))
    .filter((x) => x.src && !x.src.startsWith("blob:") && !x.src.startsWith("data:"));
}

function normalizeDraftForSave(d: SiteState): SiteState {
  return {
    ...d,
    slides: sanitizeSlides(d.slides),
    gallery: sanitizeSlides(d.gallery),
  };
}

/**
 * showAdminControls:
 * - false: público
 * - true: admin (muestra panel)
 */
export default function PinturaProSite(props: { showAdminControls?: boolean } = {}) {
  const showAdminControls = Boolean(props.showAdminControls);
  const apiBases = useMemo(() => getApiBases(), []);

  // --------- BOOT (evita “flash” de header viejo) ----------
  const initialRef = useRef<{ state: SiteState; ready: boolean } | null>(null);

  if (!initialRef.current) {
    let ready = false;
    let st: SiteState = DEFAULT_STATE;

    if (typeof window !== "undefined" && window.__SITE_STATE__) {
      st = mergeSiteState(window.__SITE_STATE__);
      ready = true;
    } else {
      try {
        const raw = localStorage.getItem(LS_KEY);
        if (raw) {
          const parsed = mergeSiteState(JSON.parse(raw));
          const accent = localStorage.getItem(LS_ACCENT_KEY);
          const lang = localStorage.getItem(LS_LANG_KEY) as Lang | null;

          st = {
            ...parsed,
            accent: accent || parsed.accent,
            lang: lang === "es" || lang === "en" ? lang : parsed.lang,
          };
          ready = true;
        }
      } catch {}
    }

    initialRef.current = { state: st, ready };
  }

  const hadInitial = initialRef.current.ready;

  const [state, setState] = useState<SiteState>(initialRef.current.state);
  const [siteReady, setSiteReady] = useState<boolean>(initialRef.current.ready);

  // ✅ FALTABAN ESTOS (te daban los errores)
  const [panelOpen, setPanelOpen] = useState(false);
const [booting, setBooting] = useState<boolean>(() => !initialRef.current?.ready);

  // Admin hash (solo si showAdminControls)
  useEffect(() => {
    if (!showAdminControls) return;
    const onHash = () => {
      if (window.location.hash === "#/admin") setPanelOpen(true);
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [showAdminControls]);

  // Cargar site.php (si falla, igual desbloqueamos UI)
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      // Solo mostramos overlay si NO traíamos estado inicial (navegador “nuevo”)
      if (!hadInitial) setBooting(true);

      const hit = await apiJsonFirstOk(apiBases, "site.php", {
        method: "GET",
        cache: "no-store",
        credentials: "include",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      });

      if (cancelled) return;

      if (hit.ok) {
        const raw = hit.data;
        const candidate = raw?.data && typeof raw.data === "object" ? raw.data : raw;

        if (candidate && candidate.content && candidate.content.businessName) {
          const normalized = mergeSiteState(candidate);
          setState(normalized);

          try {
            localStorage.setItem(LS_KEY, JSON.stringify(normalized));
          } catch {}
        }
      }

      // ✅ IMPORTANTE: aunque falle, ya dejamos usar la UI (no se congela)
      setSiteReady(true);
      setBooting(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [apiBases, hadInitial]);

  // Favicon
  useEffect(() => {
    const href = state.content.faviconUrl || "/favicon.ico";
    let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = href;
  }, [state.content.faviconUrl]);

  // Accent CSS var
  useLayoutEffect(() => {
    document.documentElement.style.setProperty("--accent", state.accent);
  }, [state.accent]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_ACCENT_KEY, state.accent);
    } catch {}
  }, [state.accent]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_LANG_KEY, state.lang);
    } catch {}
  }, [state.lang]);

  // Lightbox
  const [galleryOpenId, setGalleryOpenId] = useState<string | null>(null);

  const galleryOpenIndex = useMemo(() => {
    if (!galleryOpenId) return null;
    const i = state.gallery.findIndex((x) => x.id === galleryOpenId);
    return i >= 0 ? i : null;
  }, [galleryOpenId, state.gallery]);

  const lang = state.lang;

  const t = useMemo(() => {
    return {
      pick: (obj: { es: string; en: string }) => obj[lang],
      ui: {
        panel: "Panel",
        close: lang === "es" ? "Cerrar" : "Close",
        save: lang === "es" ? "Guardar" : "Save",
        reset: lang === "es" ? "Restaurar" : "Reset",
        language: lang === "es" ? "Idioma" : "Language",
        spanish: "Español",
        english: "English",
        accent: lang === "es" ? "Color" : "Accent",
        addPhoto: lang === "es" ? "Agregar foto" : "Add photo",
        delete: lang === "es" ? "Eliminar" : "Delete",
        heroSlides: lang === "es" ? "Fotos del slider" : "Slider photos",
        galleryPhotos: lang === "es" ? "Fotos de galería" : "Gallery photos",
        editText: lang === "es" ? "Textos" : "Copy",
        business: lang === "es" ? "Negocio" : "Business",
        contact: lang === "es" ? "Contacto" : "Contact",
        links: lang === "es" ? "Enlaces" : "Links",
        logo: lang === "es" ? "Logo" : "Logo",
        changeLogo: lang === "es" ? "Cambiar logo" : "Change logo",
        logoUrlLabel: "Logo URL",
        favicon: lang === "es" ? "Favicon" : "Favicon",
        changeFavicon: lang === "es" ? "Cambiar favicon" : "Change favicon",
        faviconUrlLabel: lang === "es" ? "URL del favicon" : "Favicon URL",
      },
    };
  }, [lang]);

  const heroRef = useRef<HTMLDivElement | null>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);

  function scrollTo(ref: React.RefObject<HTMLDivElement | null>) {
    if (!ref.current) return;
    ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <Header
        ready={siteReady}
        businessName={state.content.businessName}
        logoUrl={state.content.logoUrl}
        lang={lang}
        showAdminControls={showAdminControls}
        onToggleLang={() => setState((s) => ({ ...s, lang: s.lang === "es" ? "en" : "es" }))}
        onOpenPanel={() => setPanelOpen(true)}
        onScrollGallery={() => scrollTo(galleryRef)}
        onScrollHero={() => scrollTo(heroRef)}
      />

      {/* ✅ Overlay arriba de todo (NO lo metas dentro de grids) */}

           <main className={booting ? "opacity-0 pointer-events-none" : "opacity-100 transition-opacity duration-300"}>
        <section ref={heroRef} className="relative">
          <SpotlightSlider
            slides={state.slides}
            tagline={t.pick(state.content.heroTagline)}
            title={t.pick(state.content.heroTitle)}
            subtitle={t.pick(state.content.heroSubtitle)}
            ctaPrimary={t.pick(state.content.ctaPrimary)}
            ctaSecondary={t.pick(state.content.ctaSecondary)}
            onPrimary={() => window.open(state.content.whatsappLink, "_blank")}
            onSecondary={() => scrollTo(galleryRef)}
          />
        </section>

        <section className="relative mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t.pick(state.content.aboutTitle)}</h2>
              <p className="mt-4 text-zinc-300 leading-relaxed">{t.pick(state.content.aboutBody)}</p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Pill icon={<Brush size={16} />} label={lang === "es" ? "Preparación" : "Prep"} />
                <Pill icon={<Brush size={16} />} label={lang === "es" ? "Acabado fino" : "Fine finish"} />
                <Pill icon={<Brush size={16} />} label={lang === "es" ? "Limpieza" : "Clean work"} />
                <Pill icon={<Brush size={16} />} label={lang === "es" ? "Garantía" : "Warranty"} />
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl" style={{ background: "var(--accent)" }}>
                  <Clock size={18} className="text-zinc-950" />
                </div>

                <div>
                  <div className="text-sm text-zinc-300">{lang === "es" ? "Respuesta rápida" : "Fast response"}</div>
                  <div className="text-lg font-medium">{lang === "es" ? "Cotización en minutos" : "Quote in minutes"}</div>
                </div>
              </div>

              <div className="mt-6 space-y-3 text-sm text-zinc-300">
                <LineItem title={lang === "es" ? "1) Envíanos fotos" : "1) Send photos"} desc={lang === "es" ? "WhatsApp, Instagram o correo." : "WhatsApp, Instagram or email."} />
                <LineItem title={lang === "es" ? "2) Te proponemos opciones" : "2) We propose options"} desc={lang === "es" ? "Material, color y tiempos." : "Material, color and schedule."} />
                <LineItem title={lang === "es" ? "3) Ejecutamos y entregamos" : "3) We deliver"} desc={lang === "es" ? "Orden, limpieza y detalle." : "Order, cleanliness and detail."} />
              </div>

              <button
                onClick={() => window.open(state.content.whatsappLink, "_blank")}
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 font-medium text-zinc-950 shadow-lg transition hover:opacity-95"
                style={{ background: "var(--accent)" }}
              >
                {lang === "es" ? "Enviar WhatsApp" : "Message on WhatsApp"}
              </button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-12">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.pick(state.content.servicesTitle)}</h2>
            <div className="text-sm text-zinc-400">{lang === "es" ? "Trabajo limpio y garantizado" : "Clean, guaranteed work"}</div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {state.content.services.map((sv) => {
              const title = t.pick(sv.title);
              return (
                <ServiceCard
                  key={sv.id}
                  title={title}
                  desc={t.pick(sv.desc)}
                  icon={<ServiceIcon id={sv.id} title={title} />}
                />
              );
            })}
          </div>
        </section>

        <section ref={galleryRef} className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.pick(state.content.galleryTitle)}</h2>

            {showAdminControls && (
              <button
                onClick={() => setPanelOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/50 px-4 py-2 text-sm hover:bg-zinc-900"
              >
                <Settings size={16} />
                {lang === "es" ? "Editar" : "Edit"}
              </button>
            )}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {state.gallery.map((img, i) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setGalleryOpenId(img.id)}
                className="group relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/30 text-left"
                aria-label={`Open photo ${i + 1}`}
              >
                <div className="relative aspect-[4/3] w-full bg-black/40">
                  <img
                    src={img.src}
                    alt={img.alt ?? ""}
                    className="absolute inset-0 h-full w-full object-contain object-center transition duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                    style={{
                      background: "radial-gradient(600px circle at 50% 20%, rgba(255,255,255,0.12), transparent 55%)",
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.pick(state.content.testimonialsTitle)}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {state.content.testimonials.map((tm) => (
              <TestimonialCard key={tm.id} name={tm.name} quote={t.pick(tm.quote)} />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 pt-10">
          <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-b from-zinc-900/70 to-zinc-900/20">
            <div className="grid gap-8 p-8 md:grid-cols-2 md:items-center md:p-12">
              <div>
                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t.pick(state.content.contactTitle)}</h2>
                <p className="mt-3 text-zinc-300">{t.pick(state.content.contactSubtitle)}</p>

                <div className="mt-7 space-y-3 text-sm text-zinc-300">
                  <ContactRow icon={<Phone size={16} />} text={state.content.phone} />
                  <ContactRow icon={<Mail size={16} />} text={state.content.email} />
                  <ContactRow icon={<MapPin size={16} />} text={state.content.address} />
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={state.content.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm hover:bg-zinc-900"
                  >
                    <Instagram size={16} /> Instagram
                  </a>
                  <a
                    href={state.content.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm hover:bg-zinc-900"
                  >
                    <Facebook size={16} /> Facebook
                  </a>
                </div>
              </div>

              <div className="rounded-3xl border border-zinc-800 bg-zinc-950/40 p-6">
                <div className="text-sm text-zinc-300">{lang === "es" ? "Atendemos" : "We serve"}</div>
                <div className="mt-1 text-xl font-medium">{lang === "es" ? "Casas, locales, oficinas" : "Homes, stores, offices"}</div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <MiniFeature label={lang === "es" ? "Horario" : "Hours"} value={lang === "es" ? "Lun–Sáb" : "Mon–Sat"} />
                  <MiniFeature label={lang === "es" ? "Respuesta" : "Response"} value={lang === "es" ? "Rápida" : "Fast"} />
                  <MiniFeature label={lang === "es" ? "Material" : "Materials"} value={lang === "es" ? "Premium" : "Premium"} />
                  <MiniFeature label={lang === "es" ? "Garantía" : "Warranty"} value={lang === "es" ? "Sí" : "Yes"} />
                </div>

                <button
                  onClick={() => window.open(state.content.whatsappLink, "_blank")}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 font-medium text-zinc-950 shadow-lg transition hover:opacity-95"
                  style={{ background: "var(--accent)" }}
                >
                  {lang === "es" ? "Cotizar por WhatsApp" : "Quote on WhatsApp"}
                </button>

                {showAdminControls && (
                  <button
                    onClick={() => setPanelOpen(true)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-5 py-3 text-sm hover:bg-zinc-900"
                  >
                    <Settings size={16} />
                    {lang === "es" ? "Abrir panel" : "Open panel"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer businessName={state.content.businessName} lang={lang} content={state.content} />

      <GalleryLightbox
        items={state.gallery}
        index={galleryOpenIndex}
        onClose={() => setGalleryOpenId(null)}
        onPrev={() =>
          setGalleryOpenId((prevId) => {
            if (!prevId) return prevId;
            const i = state.gallery.findIndex((x) => x.id === prevId);
            if (i < 0) return null;
            const n = state.gallery.length || 1;
            const next = (i - 1 + n) % n;
            return state.gallery[next]?.id ?? null;
          })
        }
        onNext={() =>
          setGalleryOpenId((prevId) => {
            if (!prevId) return prevId;
            const i = state.gallery.findIndex((x) => x.id === prevId);
            if (i < 0) return null;
            const n = state.gallery.length || 1;
            const next = (i + 1) % n;
            return state.gallery[next]?.id ?? null;
          })
        }
      />

      {showAdminControls && (
        <AdminPanel
          open={panelOpen}
          onClose={() => setPanelOpen(false)}
          state={state}
          setState={setState}
          ui={t.ui}
          apiBases={apiBases}
        />
      )}
    </div>
  );
}


/* ----------------------------- Header ----------------------------- */

function Header(props: {
  ready: boolean;
  businessName: string;
  logoUrl: string;
  lang: Lang;
  showAdminControls: boolean;
  onToggleLang: () => void;
  onOpenPanel: () => void;
  onScrollGallery: () => void;
  onScrollHero: () => void;
}) {
 const { businessName, lang, ready } = props;

if (!props.ready) {
  return (
    <div className="sticky top-0 z-40 border-b border-zinc-900 bg-zinc-950/75 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3" style={{ height: 60 }} />
    </div>
  );
}

  return (
    <div className="sticky top-0 z-40 border-b border-zinc-900 bg-zinc-950/75 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <button onClick={props.onScrollHero} className="flex items-center gap-2 rounded-2xl px-2 py-1 hover:bg-zinc-900/60">
          <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-2xl" style={{ background: "var(--accent)" }}>
            {ready ? (
              props.logoUrl ? (
                <img src={props.logoUrl} alt={props.businessName} className="h-full w-full object-cover" />
              ) : (
                <Brush size={18} className="text-zinc-950" />
              )
            ) : (
              <div className="h-full w-full animate-pulse bg-white/20" />
            )}
          </div>

          <div className="min-w-0">
            {ready ? (
              <>
                <div className="text-sm font-semibold leading-4 truncate">{businessName}</div>
                <div className="text-xs text-zinc-400">{lang === "es" ? "Pintura y acabados" : "Painting & finishes"}</div>
              </>
            ) : (
              <>
                <div className="h-3 w-32 rounded bg-white/10 animate-pulse" />
                <div className="mt-2 h-2 w-24 rounded bg-white/10 animate-pulse" />
              </>
            )}
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={props.onScrollGallery}
            disabled={!ready}
            className="hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm hover:bg-zinc-900 disabled:opacity-50 sm:inline-flex"
          >
            {lang === "es" ? "Galería" : "Gallery"}
          </button>

          <button
            onClick={props.onToggleLang}
            disabled={!ready}
            className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm hover:bg-zinc-900 disabled:opacity-50"
          >
            <Globe size={16} />
            {lang === "es" ? "ES" : "EN"}
          </button>

          {props.showAdminControls && (
            <button
              onClick={props.onOpenPanel}
              disabled={!ready}
              className="inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium text-zinc-950 shadow-lg transition hover:opacity-95 disabled:opacity-50"
              style={{ background: "var(--accent)" }}
            >
              <Settings size={16} />
              {lang === "es" ? "Panel" : "Panel"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- Spotlight slider ----------------------------- */

function SpotlightSlider(props: {
  slides: Slide[];
  tagline: string;
  title: string;
  subtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
  onPrimary: () => void;
  onSecondary: () => void;
}) {
  const { slides } = props;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setIndex((i) => (slides.length ? (i + 1) % slides.length : 0));
    }, 5500);
    return () => window.clearInterval(id);
  }, [paused, slides.length]);

  const safeIndex = slides.length ? clamp(index, 0, slides.length - 1) : 0;
  const current = slides[safeIndex];

  const variants = {
    initial: { opacity: 0, scale: 1.06, filter: "blur(10px)" },
    animate: { opacity: 1, scale: 1.0, filter: "blur(0px)" },
    exit: { opacity: 0, scale: 0.99, filter: "blur(12px)" },
  } as const;

  const spotlight = {
    initial: { opacity: 0, backgroundPosition: "20% 0%" },
    animate: { opacity: 1, backgroundPosition: "80% 0%", transition: { duration: 5.6, ease: "easeInOut" } },
    exit: { opacity: 0 },
  } as const;

  return (
    <div className="relative overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative h-[72vh] min-h-[560px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.id ?? "empty"}
            className="absolute inset-0"
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
         {current?.src ? (
  <img
    src={current.src}
    alt={current.alt ?? ""}
    className="h-full w-full object-contain object-center"
    loading="eager"
  />
) : (
  <div className="h-full w-full bg-zinc-900" />
)}
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/35 to-zinc-950" />

        <AnimatePresence mode="wait">
          <motion.div
            key={(current?.id ?? "empty") + "_spot"}
            className="absolute inset-0"
            variants={spotlight}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{
              backgroundImage:
                "radial-gradient(700px circle at 20% 20%, rgba(255,255,255,0.14), transparent 60%), radial-gradient(900px circle at 40% 55%, rgba(255,255,255,0.10), transparent 55%)",
              backgroundRepeat: "no-repeat",
              backgroundSize: "120% 120%",
            }}
          />
        </AnimatePresence>

        <div className="pointer-events-none absolute -bottom-28 left-1/2 h-64 w-[900px] -translate-x-1/2 rounded-full blur-3xl opacity-35" style={{ background: "var(--accent)" }} />

        <div className="absolute inset-0">
          <div className="mx-auto flex h-full max-w-6xl flex-col justify-end px-4 pb-12 sm:pb-16">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-zinc-200 backdrop-blur">
                <span className="h-2 w-2 rounded-full" style={{ background: "var(--accent)" }} />
                {props.tagline}
              </div>

              <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">{props.title}</h1>
              <p className="mt-4 text-zinc-200/90 leading-relaxed sm:text-lg">{props.subtitle}</p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={props.onPrimary}
                  className="inline-flex items-center justify-center rounded-2xl px-5 py-3 font-medium text-zinc-950 shadow-lg transition hover:opacity-95"
                  style={{ background: "var(--accent)" }}
                >
                  {props.ctaPrimary}
                </button>
                <button
                  onClick={props.onSecondary}
                  className="inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-5 py-3 font-medium text-zinc-50 backdrop-blur transition hover:bg-white/10"
                >
                  {props.ctaSecondary}
                </button>
              </div>

              <div className="mt-8 flex items-center gap-3">
                <button
                  onClick={() => setIndex((i) => (slides.length ? (i - 1 + slides.length) % slides.length : 0))}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-zinc-50 backdrop-blur hover:bg-white/10"
                >
                  <ChevronLeft size={16} />
                </button>

                <div className="flex gap-2">
                  {slides.map((s, i) => (
                    <button
                      key={s.id}
                      onClick={() => setIndex(i)}
                      className="h-2.5 w-8 rounded-full transition"
                      style={{ background: i === safeIndex ? "var(--accent)" : "rgba(255,255,255,0.22)" }}
                      aria-label={`slide ${i + 1}`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => setIndex((i) => (slides.length ? (i + 1) % slides.length : 0))}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-zinc-50 backdrop-blur hover:bg-white/10"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              <div className="mt-6 text-[11px] text-zinc-400/70">{slides.length ? `${safeIndex + 1}/${slides.length}` : ""}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="h-px w-full bg-gradient-to-r from-transparent via-zinc-800 to-transparent" />
    </div>
  );
}

/* ----------------------------- UI bits ----------------------------- */

function Pill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm text-zinc-200">
      <span className="text-zinc-300">{icon}</span>
      {label}
    </div>
  );
}

function LineItem({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
      <div className="font-medium text-zinc-100">{title}</div>
      <div className="mt-1 text-zinc-300">{desc}</div>
    </div>
  );
}

function ServiceCard({ title, desc, icon }: { title: string; desc: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/30 p-5 shadow-xl">
      <div className="flex items-start gap-3">
        {/* Icono a la izquierda */}
        <div className="relative h-10 w-10 overflow-hidden rounded-2xl">
          <div className="absolute inset-0 opacity-25" style={{ background: "var(--accent)" }} />
          <div className="relative grid h-full w-full place-items-center">
            {icon}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-lg font-semibold leading-tight">{title}</div>
          <p className="mt-2 text-sm text-zinc-300 leading-relaxed">{desc}</p>
        </div>
      </div>
    </div>
  );
}

function ServiceIcon({ id, title }: { id: string; title: string }) {
  const common = { size: 18, className: "text-zinc-950" } as const;

  // 1) Por ID (tus 4 servicios default)
  switch (id) {
    case "sv1":
      return <Brush {...common} />;     // Pintura interior
    case "sv2":
      return <Home {...common} />;      // Pintura exterior
    case "sv3":
      return <Droplets {...common} />;  // Impermeabilización
    case "sv4":
      return <Wrench {...common} />;    // Resanes y retoques
  }

  // 2) Fallback: si agregas servicios nuevos en el panel, intenta por texto
  const t = (title || "").toLowerCase();

  if (t.includes("interior") || t.includes("inside")) return <Brush {...common} />;
  if (t.includes("exterior") || t.includes("outside") || t.includes("façade") || t.includes("facade")) return <Home {...common} />;
  if (t.includes("imperme") || t.includes("waterproof") || t.includes("leak") || t.includes("roof")) return <Droplets {...common} />;
  if (t.includes("resan") || t.includes("retoque") || t.includes("patch") || t.includes("touch")) return <Wrench {...common} />;

  return <Brush {...common} />;
}


function TestimonialCard({ name, quote }: { name: string; quote: string }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/30 p-6 shadow-xl">
      <div className="text-sm text-zinc-400">{name}</div>
      <div className="mt-3 text-zinc-200 leading-relaxed">“{quote}”</div>
    </div>
  );
}

function ContactRow({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-zinc-400">{icon}</span>
      <span>{text}</span>
    </div>
  );
}

function MiniFeature({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
      <div className="text-xs text-zinc-400">{label}</div>
      <div className="mt-1 font-medium">{value}</div>
    </div>
  );
}

/* ----------------------------- Footer + Legal ----------------------------- */

type LegalDoc = "privacy" | "cookies" | "terms";

function Footer({ businessName, lang, content }: { businessName: string; lang: Lang; content: ContentBlock }) {
  const year = new Date().getFullYear();
  const [doc, setDoc] = useState<LegalDoc | null>(null);
 const [consent, setConsent] = useState<"accepted" | "rejected" | null>(() => {
  try {
    const v = localStorage.getItem(LS_COOKIE_CONSENT);
    if (v === "accepted" || v === "rejected") return v;
  } catch {}
  return "accepted"; // <- si NO quieres que se muestre nunca, déjalo en accepted
});


  function saveConsent(v: "accepted" | "rejected") {
    setConsent(v);
    try {
      localStorage.setItem(LS_COOKIE_CONSENT, v);
    } catch {}
  }

  const labels = {
    madeWith: lang === "es" ? "• ES/EN • " : " • ES/EN •",
    privacy: lang === "es" ? "Aviso de privacidad" : "Privacy notice",
    cookies: lang === "es" ? "Política de cookies" : "Cookie policy",
    terms: lang === "es" ? "Términos" : "Terms",
    config: lang === "es" ? "Configurar" : "Settings",
    reject: lang === "es" ? "Rechazar" : "Reject",
    accept: lang === "es" ? "Aceptar" : "Accept",
    close: lang === "es" ? "Cerrar" : "Close",
    cookieTitle: "Cookies",
  };

  const textByDoc: Record<LegalDoc, string> = {
    privacy: content.legalPrivacy?.[lang] ?? "",
    cookies: content.legalCookies?.[lang] ?? "",
    terms: content.legalTerms?.[lang] ?? "",
  };

  const titleByDoc: Record<LegalDoc, string> = {
    privacy: labels.privacy,
    cookies: labels.cookies,
    terms: labels.terms,
  };

  const bannerText = content.cookieBanner?.[lang] ?? "";

  return (
    <>
      <footer className="border-t border-zinc-900 bg-zinc-950/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-zinc-400">
            © {year} {businessName}
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <div className="text-sm text-zinc-500">{labels.madeWith}</div>

            <div className="flex flex-wrap gap-3 text-xs">
              <button onClick={() => setDoc("privacy")} className="text-zinc-400 hover:text-zinc-200 underline underline-offset-4">
                {labels.privacy}
              </button>
              <button onClick={() => setDoc("cookies")} className="text-zinc-400 hover:text-zinc-200 underline underline-offset-4">
                {labels.cookies}
              </button>
              <button onClick={() => setDoc("terms")} className="text-zinc-400 hover:text-zinc-200 underline underline-offset-4">
                {labels.terms}
              </button>

              <a href="#/admin" className="select-none text-[10px] text-zinc-500/20 hover:text-zinc-400/70 transition" title="Admin" aria-label="Admin">
                •
              </a>
            </div>
          </div>
        </div>
      </footer>

      {consent === null && (
        <div className="fixed bottom-4 left-1/2 z-[60] w-[min(720px,calc(100%-24px))] -translate-x-1/2">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950/90 p-4 shadow-2xl backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-zinc-100">{labels.cookieTitle}</div>
                <div className="mt-1 text-xs text-zinc-300">{bannerText}</div>
              </div>

              <button
                onClick={() => saveConsent("rejected")}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-xs text-zinc-200 hover:bg-zinc-900"
              >
                {labels.close}
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => setDoc("cookies")} className="rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-xs text-zinc-200 hover:bg-zinc-900">
                {labels.config}
              </button>

              <button onClick={() => saveConsent("rejected")} className="rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-xs text-zinc-200 hover:bg-zinc-900">
                {labels.reject}
              </button>

              <button onClick={() => saveConsent("accepted")} className="rounded-2xl px-4 py-2 text-xs font-medium text-zinc-950 hover:opacity-95" style={{ background: "var(--accent)" }}>
                {labels.accept}
              </button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {doc && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70" onClick={() => setDoc(null)} aria-hidden />

            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-3xl max-h-[92vh] overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-zinc-900 px-5 py-4">
                <div className="text-sm font-semibold text-zinc-100">{titleByDoc[doc]}</div>
                <button
                  onClick={() => setDoc(null)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-xs text-zinc-200 hover:bg-zinc-900"
                >
                  <X size={14} /> {labels.close}
                </button>
              </div>

              <div className="max-h-[70vh] overflow-auto px-5 py-5">
                <div className="whitespace-pre-wrap text-sm text-zinc-200">{textByDoc[doc]}</div>
                <div className="mt-6 text-[11px] text-zinc-500">Última actualización: {new Date().toLocaleDateString(lang === "es" ? "es-MX" : "en-US")}</div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ----------------------------- Admin Panel ----------------------------- */

function AdminPanel(props: {
  open: boolean;
  onClose: () => void;
  state: SiteState;
  setState: React.Dispatch<React.SetStateAction<SiteState>>;
  ui: {
    panel: string;
    close: string;
    save: string;
    reset: string;
    language: string;
    spanish: string;
    english: string;
    accent: string;
    addPhoto: string;
    delete: string;
    heroSlides: string;
    galleryPhotos: string;
    editText: string;
    business: string;
    contact: string;
    links: string;
    logo: string;
    changeLogo: string;
    logoUrlLabel: string;
    favicon: string;
    changeFavicon: string;
    faviconUrlLabel: string;
  };
  apiBases: string[];
}) {
  const { open, onClose, state, setState, ui, apiBases } = props;

  const [draft, setDraft] = useState<SiteState>(state);

  const [authChecked, setAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      return localStorage.getItem(LS_LAST_USER) || "admin";
    } catch {
      return "admin";
    }
  });
  const [pass, setPass] = useState("");
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(state);
      void refreshAuth();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, state]);

  async function refreshAuth() {
    try {
      setAuthMsg(null);
      const hit = await apiJsonFirstOk(apiBases, "auth.php", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      });

      const ok = Boolean(hit.data?.is_admin);
      setIsAdmin(ok);
      setAuthChecked(true);
    } catch {
      setAuthChecked(true);
      setIsAdmin(false);
    }
  }

  async function login() {
    setBusy(true);
    try {
      setAuthMsg(null);
      try {
        localStorage.setItem(LS_LAST_USER, user.trim());
      } catch {}

      const hit = await apiJsonFirstOk(apiBases, "login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify({ user: user.trim(), password: pass }),
      });

      if (!hit.ok || hit.data?.ok === false) {
        setAuthMsg(hit.data?.error || `Login error (${hit.status})`);
        setIsAdmin(false);
        return;
      }

      setPass("");
      setIsAdmin(true);
      setAuthMsg("✅ Sesión iniciada");
    } catch {
      setAuthMsg("Error de red al iniciar sesión");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      await apiJsonFirstOk(apiBases, "logout.php", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      });
    } catch {}
    setIsAdmin(false);
    setAuthMsg("Sesión cerrada");
    setBusy(false);
  }

  function requireAdminOrAlert(): boolean {
    if (!isAdmin) {
      alert("Tu sesión de admin no está activa. Inicia sesión en el panel.");
      return false;
    }
    return true;
  }

  function updateContent(path: string, value: any) {
    setDraft((d) => {
      const clone: any = deepClone(d);
      const parts = path.split(".");
      let cur = clone;
      for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
      cur[parts[parts.length - 1]] = value;
      return clone as SiteState;
    });
  }

  function updateService(idx: number, key: "title" | "desc", lang: Lang, value: string) {
    setDraft((d) => {
      const clone = deepClone(d);
      clone.content.services[idx][key][lang] = value;
      return clone;
    });
  }

  function updateTestimonial(idx: number, lang: Lang, value: string) {
    setDraft((d) => {
      const clone = deepClone(d);
      clone.content.testimonials[idx].quote[lang] = value;
      return clone;
    });
  }

  function isLocalUpload(src: string) {
    return src.includes("/uploads/");
  }

  async function compressToJpegBlob(
    file: File,
    opts: { maxW: number; maxH: number; quality: number; maxBytes: number }
  ): Promise<Blob> {
    const { maxW, maxH, maxBytes } = opts;
    let q = opts.quality;

    const url = URL.createObjectURL(file);

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error("Image load error"));
        im.src = url;
      });

      const w0 = img.naturalWidth || img.width || 1;
      const h0 = img.naturalHeight || img.height || 1;

      const scale = Math.min(1, maxW / w0, maxH / h0);
      const w = Math.max(1, Math.round(w0 * scale));
      const h = Math.max(1, Math.round(h0 * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("No canvas ctx");

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      const toJpeg = (quality: number) =>
        new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
            "image/jpeg",
            quality
          );
        });

      let blob = await toJpeg(q);

      while (blob.size > maxBytes && q > 0.45) {
        q = Math.max(0.45, q - 0.08);
        blob = await toJpeg(q);
      }

      return blob;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function uploadBlob(blob: Blob, filename: string): Promise<string> {
    if (!requireAdminOrAlert()) throw new Error("not-admin");

    const fd = new FormData();
    fd.append("file", blob, filename);

    const urls = apiBases.map((b) => withCacheBuster(buildUrl(b, "upload.php")));
    const hit = await fetchFirstOk(urls, {
      method: "POST",
      credentials: "include",
      body: fd,
      cache: "no-store",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });

    if (!hit) throw new Error("No response");
    const txt = await readResponseTextSafe(hit.res);
    const j = await readJsonSafe(txt);

    if (!hit.res.ok || j?.ok === false) {
      const msg = j?.error || `Upload error (${hit.res.status})`;
      if (hit.res.status === 401) {
        setIsAdmin(false);
        setAuthMsg("Sesión expirada. Vuelve a iniciar sesión.");
      }
      throw new Error(msg);
    }

    return String(j.url);
  }

  async function uploadImageFor(kind: "slides" | "gallery" | "logo" | "favicon", file: File): Promise<string> {
    if (kind === "slides") {
      const blob = await compressToJpegBlob(file, { maxW: 1600, maxH: 1600, quality: 0.72, maxBytes: 260 * 1024 });
      return uploadBlob(blob, `slide_${Date.now()}.jpg`);
    }
    if (kind === "gallery") {
      const blob = await compressToJpegBlob(file, { maxW: 1200, maxH: 1200, quality: 0.68, maxBytes: 180 * 1024 });
      return uploadBlob(blob, `gallery_${Date.now()}.jpg`);
    }
    if (kind === "logo") {
      const blob = await compressToJpegBlob(file, { maxW: 700, maxH: 700, quality: 0.8, maxBytes: 180 * 1024 });
      return uploadBlob(blob, `logo_${Date.now()}.jpg`);
    }
    const blob = await compressToJpegBlob(file, { maxW: 256, maxH: 256, quality: 0.82, maxBytes: 70 * 1024 });
    return uploadBlob(blob, `favicon_${Date.now()}.jpg`);
  }

  async function setFaviconFromFile(files: FileList | null) {
    if (!files || files.length === 0) return;
    try {
      const url = await uploadImageFor("favicon", files[0]);
      setDraft((d) => ({ ...d, content: { ...d.content, faviconUrl: url } }));
    } catch (e: any) {
      alert(`No se pudo subir favicon: ${e?.message || "error"}`);
    }
  }

  async function setLogoFromFile(files: FileList | null) {
    if (!files || files.length === 0) return;
    try {
      const url = await uploadImageFor("logo", files[0]);
      setDraft((d) => ({ ...d, content: { ...d.content, logoUrl: url } }));
    } catch (e: any) {
      alert(`No se pudo subir logo: ${e?.message || "error"}`);
    }
  }

  async function addImages(kind: "slides" | "gallery", files: FileList | null) {
    if (!files || files.length === 0) return;
    if (!requireAdminOrAlert()) return;

    const toAdd: Slide[] = [];

    for (const f of Array.from(files)) {
      try {
        const url = await uploadImageFor(kind, f);
        toAdd.push({ id: uid(kind === "slides" ? "s" : "g"), src: url, alt: f.name });
      } catch (e: any) {
        alert(`No se pudo subir ${f.name}: ${e?.message || "error"}`);
      }
    }

    if (toAdd.length) {
      setDraft((d) => ({ ...d, [kind]: [...(d as any)[kind], ...toAdd] } as SiteState));
    }
  }

  async function removeImage(kind: "slides" | "gallery", id: string) {
    if (!requireAdminOrAlert()) return;

    const item = (draft as any)[kind].find((x: Slide) => x.id === id) as Slide | undefined;
    if (!item) return;

    const ok = window.confirm("¿Eliminar esta imagen? (se borrará del servidor si fue subida)");
    if (!ok) return;

    if (item.src && isLocalUpload(item.src)) {
      try {
        const hit = await apiJsonFirstOk(apiBases, "delete.php", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
          credentials: "include",
          body: JSON.stringify({ src: item.src }),
          cache: "no-store",
        });

        if (!hit.ok || hit.data?.ok === false) {
          if (hit.status === 401) {
            setIsAdmin(false);
            setAuthMsg("Sesión expirada. Vuelve a iniciar sesión.");
          }
          alert(`No se pudo borrar archivo: ${hit.data?.error || hit.status}`);
          return;
        }
      } catch {
        alert("No se pudo borrar archivo (red).");
        return;
      }
    }

    setDraft((d) => ({
      ...d,
      [kind]: (d as any)[kind].filter((x: Slide) => x.id !== id),
    } as SiteState));
  }

  async function save() {
    if (!requireAdminOrAlert()) return;

    try {
      const normalized = normalizeDraftForSave(draft);

      const removedSlides = draft.slides.length - normalized.slides.length;
      const removedGallery = draft.gallery.length - normalized.gallery.length;

      if (removedSlides > 0 || removedGallery > 0) {
        alert(
          `Detecté imágenes en modo preview (blob/data) y NO las guardé.\n` +
            `Slides removidas: ${removedSlides}\nGalería removidas: ${removedGallery}\n\n` +
            `Vuelve a agregarlas para que se suban a /uploads antes de guardar.`
        );
        setDraft(normalized);
        return;
      }

      const hit = await apiJsonFirstOk(apiBases, "site.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify(normalized),
      });

      if (!hit.ok) {
        const msg = hit.data?.error || hit.text || `HTTP ${hit.status}`;
        alert(`No se pudo guardar.\nStatus: ${hit.status}\n\n${String(msg).slice(0, 800)}`);
        if (hit.status === 401) {
          setIsAdmin(false);
          setAuthMsg("Sesión expirada. Vuelve a iniciar sesión.");
        }
        return;
      }

      setState(normalized);
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(normalized));
      } catch {}
      onClose();
    } catch (e) {
      alert("Error de red al guardar.");
      console.error(e);
    }
  }

  

  function reset() {
    const ok = window.confirm("¿Restaurar valores por defecto? (se perderán cambios)");
    if (!ok) return;
    setDraft(DEFAULT_STATE);
    setState(DEFAULT_STATE);
    onClose();
  }

  if (!open) return null;

  const hintAuth = authChecked ? (isAdmin ? "Conectado" : "No conectado") : "Revisando...";
  const hintColor = isAdmin ? "text-green-300" : "text-red-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/65" onClick={onClose} aria-hidden />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.25 }}
        className="relative w-full max-w-6xl h-[min(920px,calc(100vh-2rem))] overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between border-b border-zinc-900 bg-zinc-950/80 px-5 py-4">
          <div className="flex items-center gap-2">
            <Settings size={18} />
            <div className="font-semibold">{ui.panel}</div>
            <div className="text-xs text-zinc-500">Guarda JSON + sube fotos a /uploads</div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={reset} disabled={busy} className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-sm hover:bg-zinc-900 disabled:opacity-50">
              {ui.reset}
            </button>

            <button
              onClick={save}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium text-zinc-950 shadow-lg hover:opacity-95 disabled:opacity-50"
              style={{ background: "var(--accent)" }}
            >
              <Save size={16} /> {ui.save}
            </button>

            <button onClick={onClose} disabled={busy} className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-sm hover:bg-zinc-900 disabled:opacity-50">
              <X size={16} /> {ui.close}
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 grid gap-0 lg:grid-cols-[380px_1fr]">
          <div className="min-h-0 overflow-auto border-b border-zinc-900 p-5 lg:border-b-0 lg:border-r">
            <div className="space-y-4">
              <Section title="Admin (usuario/contraseña)">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-zinc-400">
                    Estado: <span className={hintColor}>{hintAuth}</span>
                  </div>

                  <button
                    onClick={() => void refreshAuth()}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-xs hover:bg-zinc-900 disabled:opacity-50"
                  >
                    <AlertTriangle size={14} />
                    Revalidar
                  </button>
                </div>

                {authMsg && <div className="mt-2 text-xs text-zinc-300">{authMsg}</div>}

                {!isAdmin ? (
                  <div className="mt-3 grid gap-2">
                    <input
                      value={user}
                      onChange={(e) => setUser(e.target.value)}
                      placeholder="Usuario"
                      className="w-full rounded-2xl border border-zinc-800 bg-zinc-950/40 px-4 py-2 text-sm outline-none"
                    />
                    <input
                      type="password"
                      value={pass}
                      onChange={(e) => setPass(e.target.value)}
                      placeholder="Password admin"
                      className="w-full rounded-2xl border border-zinc-800 bg-zinc-950/40 px-4 py-2 text-sm outline-none"
                    />
                    <button
                      onClick={() => void login()}
                      disabled={busy}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium text-zinc-950 hover:opacity-95 disabled:opacity-50"
                      style={{ background: "var(--accent)" }}
                    >
                      <LogIn size={16} />
                      Iniciar sesión
                    </button>

                    <div className="text-[11px] text-zinc-500 leading-relaxed">
                      Si te sale “session expired”, revisa que tu backend PHP envíe cookie Path=/ y que el servidor no cachee /api/*.
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => void logout()}
                    disabled={busy}
                    className="mt-3 inline-flex items-center justify-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm hover:bg-zinc-900 w-full disabled:opacity-50"
                  >
                    <LogOut size={16} />
                    Cerrar sesión
                  </button>
                )}
              </Section>

              <Section title={ui.language}>
                <div className="flex gap-2">
                  <Toggle active={draft.lang === "es"} onClick={() => setDraft((d) => ({ ...d, lang: "es" }))} label={ui.spanish} />
                  <Toggle active={draft.lang === "en"} onClick={() => setDraft((d) => ({ ...d, lang: "en" }))} label={ui.english} />
                </div>
              </Section>

              <Section title={ui.accent}>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={draft.accent}
                    onChange={(e) => setDraft((d) => ({ ...d, accent: e.target.value }))}
                    className="h-10 w-14 rounded-xl border border-zinc-800 bg-transparent"
                  />
                  <input
                    value={draft.accent}
                    onChange={(e) => setDraft((d) => ({ ...d, accent: e.target.value }))}
                    className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm"
                  />
                </div>
              </Section>

              <Section title={ui.logo}>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/40">
                    {draft.content.logoUrl ? (
                      <img src={draft.content.logoUrl} alt="logo" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-zinc-500">
                        <Brush size={18} />
                      </div>
                    )}
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm hover:bg-zinc-900">
                    <Plus size={16} />
                    {ui.changeLogo}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => void setLogoFromFile(e.target.files)} />
                  </label>

                  <button
                    onClick={() => updateContent("content.logoUrl", "")}
                    className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-sm hover:bg-zinc-900"
                    title={ui.delete}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="mt-3">
                  <Field label={ui.logoUrlLabel} value={draft.content.logoUrl} onChange={(v: string) => updateContent("content.logoUrl", v)} />
                  <div className="mt-2 text-xs text-zinc-500">Puedes pegar un link o subir (se sube a /uploads).</div>
                </div>
              </Section>

              <Section title={ui.favicon}>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/40">
                    {draft.content.faviconUrl ? (
                      <img src={draft.content.faviconUrl} alt="favicon" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-zinc-500 text-xs">ico</div>
                    )}
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm hover:bg-zinc-900">
                    <Plus size={16} />
                    {ui.changeFavicon}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => void setFaviconFromFile(e.target.files)} />
                  </label>

                  <button
                    onClick={() => updateContent("content.faviconUrl", "")}
                    className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-sm hover:bg-zinc-900"
                    title={ui.delete}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="mt-3">
                  <Field label={ui.faviconUrlLabel} value={draft.content.faviconUrl} onChange={(v: string) => updateContent("content.faviconUrl", v)} />
                  <div className="mt-2 text-xs text-zinc-500">Recomendado 256×256.</div>
                </div>
              </Section>

              <Section title={ui.business}>
                <Field label="Nombre" value={draft.content.businessName} onChange={(v: string) => updateContent("content.businessName", v)} />
              </Section>

              <Section title={ui.contact}>
                <Field label="Tel" value={draft.content.phone} onChange={(v: string) => updateContent("content.phone", v)} />
                <Field label="Email" value={draft.content.email} onChange={(v: string) => updateContent("content.email", v)} />
                <Field label="Dirección" value={draft.content.address} onChange={(v: string) => updateContent("content.address", v)} />
              </Section>

              <Section title={ui.links}>
                <Field label="WhatsApp link" value={draft.content.whatsappLink} onChange={(v: string) => updateContent("content.whatsappLink", v)} />
                <Field label="Instagram" value={draft.content.instagram} onChange={(v: string) => updateContent("content.instagram", v)} />
                <Field label="Facebook" value={draft.content.facebook} onChange={(v: string) => updateContent("content.facebook", v)} />
              </Section>
            </div>
          </div>

          <div className="min-h-0 overflow-auto p-5">
            <div className="grid gap-6">
              <Section title={ui.heroSlides}>
                <PhotoManager label={ui.addPhoto} items={draft.slides} onAdd={(files) => void addImages("slides", files)} onRemove={(id) => void removeImage("slides", id)} deleteLabel={ui.delete} />
              </Section>

              <Section title={ui.galleryPhotos}>
                <PhotoManager label={ui.addPhoto} items={draft.gallery} onAdd={(files) => void addImages("gallery", files)} onRemove={(id) => void removeImage("gallery", id)} deleteLabel={ui.delete} />
              </Section>

              <Section title={ui.editText}>
                <div className="grid gap-3">
                  <DualText
                    label="Hero tagline"
                    es={draft.content.heroTagline.es}
                    en={draft.content.heroTagline.en}
                    onEs={(v) => updateContent("content.heroTagline.es", v)}
                    onEn={(v) => updateContent("content.heroTagline.en", v)}
                  />
                  <DualText
                    label="Hero title"
                    es={draft.content.heroTitle.es}
                    en={draft.content.heroTitle.en}
                    onEs={(v) => updateContent("content.heroTitle.es", v)}
                    onEn={(v) => updateContent("content.heroTitle.en", v)}
                  />
                  <DualText
                    label="Hero subtitle"
                    es={draft.content.heroSubtitle.es}
                    en={draft.content.heroSubtitle.en}
                    onEs={(v) => updateContent("content.heroSubtitle.es", v)}
                    onEn={(v) => updateContent("content.heroSubtitle.en", v)}
                    textarea
                    rows={3}
                  />
                  <DualText
                    label="CTA principal"
                    es={draft.content.ctaPrimary.es}
                    en={draft.content.ctaPrimary.en}
                    onEs={(v) => updateContent("content.ctaPrimary.es", v)}
                    onEn={(v) => updateContent("content.ctaPrimary.en", v)}
                  />
                  <DualText
                    label="CTA secundario"
                    es={draft.content.ctaSecondary.es}
                    en={draft.content.ctaSecondary.en}
                    onEs={(v) => updateContent("content.ctaSecondary.es", v)}
                    onEn={(v) => updateContent("content.ctaSecondary.en", v)}
                  />
                </div>

                <div className="mt-5 grid gap-3">
                  <DualText
                    label="About title"
                    es={draft.content.aboutTitle.es}
                    en={draft.content.aboutTitle.en}
                    onEs={(v) => updateContent("content.aboutTitle.es", v)}
                    onEn={(v) => updateContent("content.aboutTitle.en", v)}
                  />
                  <DualText
                    label="About body"
                    es={draft.content.aboutBody.es}
                    en={draft.content.aboutBody.en}
                    onEs={(v) => updateContent("content.aboutBody.es", v)}
                    onEn={(v) => updateContent("content.aboutBody.en", v)}
                    textarea
                    rows={4}
                  />
                </div>

                <div className="mt-5 grid gap-3">
                  <DualText
                    label="Título Servicios"
                    es={draft.content.servicesTitle.es}
                    en={draft.content.servicesTitle.en}
                    onEs={(v) => updateContent("content.servicesTitle.es", v)}
                    onEn={(v) => updateContent("content.servicesTitle.en", v)}
                  />

                  <div className="grid gap-3">
                    {draft.content.services.map((sv, idx) => (
                      <div key={sv.id} className="rounded-2xl border border-zinc-800 bg-zinc-950/30 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-semibold text-zinc-200">Servicio {idx + 1}</div>
                          <button
                            onClick={() => {
                              const ok = window.confirm("¿Eliminar este servicio?");
                              if (!ok) return;
                              setDraft((d) => {
                                const c = deepClone(d);
                                c.content.services = c.content.services.filter((x) => x.id !== sv.id);
                                return c;
                              });
                            }}
                            className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-xs hover:bg-zinc-900"
                            title={ui.delete}
                          >
                            <Trash2 size={14} /> {ui.delete}
                          </button>
                        </div>

                        <div className="mt-2 grid gap-2">
                          <DualText
                            label="Título"
                            es={sv.title.es}
                            en={sv.title.en}
                            onEs={(v) => updateService(idx, "title", "es", v)}
                            onEn={(v) => updateService(idx, "title", "en", v)}
                          />
                          <DualText
                            label="Descripción"
                            es={sv.desc.es}
                            en={sv.desc.en}
                            onEs={(v) => updateService(idx, "desc", "es", v)}
                            onEn={(v) => updateService(idx, "desc", "en", v)}
                            textarea
                            rows={2}
                          />
                        </div>
                      </div>
                    ))}

                    <button
                      onClick={() => {
                        setDraft((d) => {
                          const c = deepClone(d);
                          c.content.services.push({
                            id: uid("sv"),
                            title: { es: "Nuevo servicio", en: "New service" },
                            desc: { es: "Descripción", en: "Description" },
                          });
                          return c;
                        });
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm hover:bg-zinc-900"
                    >
                      <Plus size={16} /> Agregar servicio
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid gap-3">
                  <DualText
                    label="Título Galería"
                    es={draft.content.galleryTitle.es}
                    en={draft.content.galleryTitle.en}
                    onEs={(v) => updateContent("content.galleryTitle.es", v)}
                    onEn={(v) => updateContent("content.galleryTitle.en", v)}
                  />
                </div>

                <div className="mt-5 grid gap-3">
                  <DualText
                    label="Título Opiniones"
                    es={draft.content.testimonialsTitle.es}
                    en={draft.content.testimonialsTitle.en}
                    onEs={(v) => updateContent("content.testimonialsTitle.es", v)}
                    onEn={(v) => updateContent("content.testimonialsTitle.en", v)}
                  />

                  <div className="grid gap-3">
                    {draft.content.testimonials.map((tm, idx) => (
                      <div key={tm.id} className="rounded-2xl border border-zinc-800 bg-zinc-950/30 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-semibold text-zinc-200">Testimonio {idx + 1}</div>
                          <button
                            onClick={() => {
                              const ok = window.confirm("¿Eliminar este testimonio?");
                              if (!ok) return;
                              setDraft((d) => {
                                const c = deepClone(d);
                                c.content.testimonials = c.content.testimonials.filter((x) => x.id !== tm.id);
                                return c;
                              });
                            }}
                            className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-xs hover:bg-zinc-900"
                            title={ui.delete}
                          >
                            <Trash2 size={14} /> {ui.delete}
                          </button>
                        </div>

                        <div className="mt-2 grid gap-2">
                          <Field
                            label="Nombre"
                            value={tm.name}
                            onChange={(v) => {
                              setDraft((d) => {
                                const c = deepClone(d);
                                c.content.testimonials[idx].name = v;
                                return c;
                              });
                            }}
                          />
                          <DualText
                            label="Quote"
                            es={tm.quote.es}
                            en={tm.quote.en}
                            onEs={(v) => updateTestimonial(idx, "es", v)}
                            onEn={(v) => updateTestimonial(idx, "en", v)}
                            textarea
                            rows={2}
                          />
                        </div>
                      </div>
                    ))}

                    <button
                      onClick={() => {
                        setDraft((d) => {
                          const c = deepClone(d);
                          c.content.testimonials.push({
                            id: uid("t"),
                            name: "Nuevo",
                            quote: { es: "Comentario", en: "Comment" },
                          });
                          return c;
                        });
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm hover:bg-zinc-900"
                    >
                      <Plus size={16} /> Agregar testimonio
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid gap-3">
                  <DualText
                    label="Título Contacto"
                    es={draft.content.contactTitle.es}
                    en={draft.content.contactTitle.en}
                    onEs={(v) => updateContent("content.contactTitle.es", v)}
                    onEn={(v) => updateContent("content.contactTitle.en", v)}
                  />
                  <DualText
                    label="Subtítulo Contacto"
                    es={draft.content.contactSubtitle.es}
                    en={draft.content.contactSubtitle.en}
                    onEs={(v) => updateContent("content.contactSubtitle.es", v)}
                    onEn={(v) => updateContent("content.contactSubtitle.en", v)}
                    textarea
                    rows={2}
                  />
                </div>

                <div className="mt-5 grid gap-3">
                  <DualText
                    label="Banner cookies"
                    es={draft.content.cookieBanner.es}
                    en={draft.content.cookieBanner.en}
                    onEs={(v) => updateContent("content.cookieBanner.es", v)}
                    onEn={(v) => updateContent("content.cookieBanner.en", v)}
                    textarea
                    rows={2}
                  />
                  <DualText
                    label="Aviso de privacidad"
                    es={draft.content.legalPrivacy.es}
                    en={draft.content.legalPrivacy.en}
                    onEs={(v) => updateContent("content.legalPrivacy.es", v)}
                    onEn={(v) => updateContent("content.legalPrivacy.en", v)}
                    textarea
                    rows={6}
                  />
                  <DualText
                    label="Política de cookies"
                    es={draft.content.legalCookies.es}
                    en={draft.content.legalCookies.en}
                    onEs={(v) => updateContent("content.legalCookies.es", v)}
                    onEn={(v) => updateContent("content.legalCookies.en", v)}
                    textarea
                    rows={6}
                  />
                  <DualText
                    label="Términos"
                    es={draft.content.legalTerms.es}
                    en={draft.content.legalTerms.en}
                    onEs={(v) => updateContent("content.legalTerms.es", v)}
                    onEn={(v) => updateContent("content.legalTerms.en", v)}
                    textarea
                    rows={6}
                  />
                </div>
              </Section>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ----------------------------- Admin UI components ----------------------------- */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/20 p-4">
      <div className="text-sm font-semibold text-zinc-100">{title}</div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Toggle({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center justify-center rounded-2xl border px-4 py-2 text-sm transition"
      style={{
        borderColor: active ? "var(--accent)" : "rgba(255,255,255,0.12)",
        background: active ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.04)",
      }}
    >
      {label}
    </button>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <div className="mb-1 text-xs text-zinc-400">{label}</div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-zinc-800 bg-zinc-950/40 px-4 py-2 text-sm outline-none focus:border-zinc-700"
      />
    </label>
  );
}

function DualText(props: {
  label: string;
  es: string;
  en: string;
  onEs: (v: string) => void;
  onEn: (v: string) => void;
  textarea?: boolean;
  rows?: number;
}) {
  const rows = props.textarea ? props.rows ?? 3 : undefined;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/30 p-3">
      <div className="text-xs font-semibold text-zinc-200">{props.label}</div>
      <div className="mt-2 grid gap-2">
        <label className="block">
          <div className="text-[11px] text-zinc-400">ES</div>
          {props.textarea ? (
            <textarea
              value={props.es}
              onChange={(e) => props.onEs(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm outline-none focus:border-zinc-700"
              rows={rows}
            />
          ) : (
            <input
              value={props.es}
              onChange={(e) => props.onEs(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm outline-none focus:border-zinc-700"
            />
          )}
        </label>

        <label className="block">
          <div className="text-[11px] text-zinc-400">EN</div>
          {props.textarea ? (
            <textarea
              value={props.en}
              onChange={(e) => props.onEn(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm outline-none focus:border-zinc-700"
              rows={rows}
            />
          ) : (
            <input
              value={props.en}
              onChange={(e) => props.onEn(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm outline-none focus:border-zinc-700"
            />
          )}
        </label>
      </div>
    </div>
  );
}

function PhotoManager(props: {
  label: string;
  items: Slide[];
  onAdd: (files: FileList | null) => void;
  onRemove: (id: string) => void;
  deleteLabel: string;
}) {
  return (
    <div className="grid gap-3">
      <label className="inline-flex cursor-pointer items-center gap-2 self-start rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-2 text-sm hover:bg-zinc-900">
        <Plus size={16} />
        {props.label}
        <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => props.onAdd(e.target.files)} />
      </label>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {props.items.map((img) => (
          <div key={img.id} className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950/30">
            <img src={img.src} alt={img.alt ?? ""} className="h-40 w-full object-cover" />
            <div className="flex items-center justify-between gap-2 p-3">
              <div className="truncate text-xs text-zinc-400">{img.alt ?? "foto"}</div>
              <button
                onClick={() => props.onRemove(img.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-xs hover:bg-zinc-900"
              >
                <Trash2 size={14} />
                {props.deleteLabel}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function GalleryLightbox(props: {
  items: Slide[];
  index: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const { items, index, onClose, onPrev, onNext } = props;

  const open = index !== null && index >= 0 && index < items.length;
  const item = open ? items[index as number] : null;

  // Teclado: Esc / flechas
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, onPrev, onNext]);

useEffect(() => {
  if (!open) return;
  const prev = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  return () => {
    document.body.style.overflow = prev;
  };
}, [open]);

  if (!open || !item) return null;

  return (
    <AnimatePresence>
      <motion.div
       className="fixed inset-0 z-[999] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Fondo */}
        <div className="absolute inset-0 bg-black/80" onClick={onClose} aria-hidden />

        {/* Contenedor */}
        <motion.div
          className="relative w-full max-w-6xl overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.98 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top bar */}
          <div className="flex items-center justify-between gap-3 border-b border-zinc-900 px-4 py-3">
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-zinc-100">{item.alt || "Foto"}</div>
              <div className="text-xs text-zinc-500">
                {typeof index === "number" ? `${index + 1} / ${items.length}` : ""}
              </div>
            </div>

            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-xs text-zinc-200 hover:bg-zinc-900"
            >
              <X size={14} /> Cerrar
            </button>
          </div>

          {/* Imagen grande */}
          <div className="relative bg-black">
            <img
              src={item.src}
              alt={item.alt ?? ""}
              className="mx-auto max-h-[78vh] w-full object-contain"
              draggable={false}
            />

            {/* Flechas */}
            {items.length > 1 && (
              <>
                <button
                  onClick={onPrev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white backdrop-blur hover:bg-white/15"
                  aria-label="Previous"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={onNext}
                  className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white backdrop-blur hover:bg-white/15"
                  aria-label="Next"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
function BootOverlay({ businessName }: { businessName: string }) {
  return (
    <div className="fixed inset-0 z-[999] bg-zinc-950">
      <div className="mx-auto flex h-full max-w-6xl flex-col items-center justify-center px-4">
        <div className="h-14 w-14 animate-pulse rounded-3xl" style={{ background: "var(--accent)" }} />
        <div className="mt-4 text-lg font-semibold text-zinc-100">{businessName || "Cargando..."}</div>
        <div className="mt-2 text-sm text-zinc-400">Preparando contenido…</div>

        {/* barra/skeleton sutil */}
        <div className="mt-8 w-full max-w-md overflow-hidden rounded-full border border-zinc-800 bg-zinc-900/30">
          <div className="h-2 w-1/2 animate-pulse" style={{ background: "var(--accent)" }} />
        </div>
      </div>
    </div>
  );
}
