'use client';

import '@fontsource/bebas-neue';
import '@fontsource/pacifico';
import '@fontsource/archivo-black';
import '@fontsource/oswald';
import '@fontsource/oswald/700.css';
import '@fontsource/playfair-display';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/400-italic.css';
import '@fontsource/permanent-marker';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Konva from 'konva';
import { Group, Image as KImage, Layer, Rect, Stage, Text as KText, Transformer } from 'react-konva';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  ArrowDown,
  ArrowUp,
  Bold,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  EyeOff,
  Grid2x2,
  ImagePlus,
  Italic,
  Layers,
  Minus,
  Plus,
  Redo2,
  Save,
  ShoppingBag,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { CATEGORIES, COLORS, PRODUCTS, SIZE_SETS, productBySlug, type Product } from '@/data/products';
import { DEMO_LOGOS, demoLogoDataUrl } from '@/data/content';
import { PRICING_DISCLAIMER, QUOTE_THRESHOLD, TECHNIQUES, euro, tierFor, type TechniqueId } from '@/config/pricing';
import { mockupSVG, svgToDataUrl, TYPE_DEFS, zoneById, zonesFor, type PrintZone, type View } from '@/lib/mockups';
import { setupFees, unitBreakdown, type DesignElement } from '@/lib/pricing-engine';
import { defaultTechnique, elId, logoElement, previewFor } from '@/lib/cart-helpers';
import { ACCEPT_ATTR, printQuality, readLogoFile, UploadError } from '@/lib/upload';
import { useStore } from '@/lib/store';
import { fitInZone, INK_COLORS, isVectorSrc, STUDIO_FONTS, techniqueLook, transferElements, zoneAt } from '@/lib/studio-helpers';
import { Mockup } from '@/components/ui/Mockup';

/* ───────────────────────── Historique (annuler / rétablir) ───────────────────────── */

interface Doc {
  slug: string;
  color: string;
  elements: DesignElement[];
}
interface Hist {
  past: Doc[];
  present: Doc;
  future: Doc[];
  key?: string;
  t: number;
}
type Action = { type: 'commit'; fn: (d: Doc) => Doc; key?: string } | { type: 'undo' } | { type: 'redo' } | { type: 'reset'; doc: Doc };

function histReducer(s: Hist, a: Action): Hist {
  switch (a.type) {
    case 'commit': {
      const next = a.fn(s.present);
      if (next === s.present) return s;
      const now = Date.now();
      if (a.key && a.key === s.key && now - s.t < 900) return { ...s, present: next, t: now };
      return { past: [...s.past, s.present].slice(-60), present: next, future: [], key: a.key, t: now };
    }
    case 'undo':
      if (!s.past.length) return s;
      return { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future], t: 0 };
    case 'redo':
      if (!s.future.length) return s;
      return { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1), t: 0 };
    case 'reset':
      return { past: [], present: a.doc, future: [], t: 0 };
  }
}

/* ───────────────────────── Utilitaires ───────────────────────── */

const imgCache = new Map<string, HTMLImageElement>();
function useHtmlImage(src?: string) {
  const [img, setImg] = useState<HTMLImageElement | undefined>(() => (src ? imgCache.get(src) : undefined));
  useEffect(() => {
    if (!src) return setImg(undefined);
    const cached = imgCache.get(src);
    if (cached?.complete) return setImg(cached);
    const i = new window.Image();
    i.decoding = 'async';
    i.onload = () => {
      imgCache.set(src, i);
      setImg(i);
    };
    i.src = src;
  }, [src]);
  return img;
}

const quoteFamily = (f?: string) => (f ? `"${f.replace(/"/g, '')}"` : 'sans-serif');
const fontStyleOf = (el: DesignElement) => `${el.italic ? 'italic ' : ''}${el.bold ? 'bold' : 'normal'}`.trim();

function measureText(el: DesignElement) {
  const t = new Konva.Text({ text: el.text || ' ', fontSize: el.fontSize ?? 40, fontFamily: quoteFamily(el.font), fontStyle: fontStyleOf(el), align: 'center', lineHeight: 1.05 });
  const r = { w: Math.max(4, t.width()), h: Math.max(4, t.height()) };
  t.destroy();
  return r;
}
const withMeasure = (el: DesignElement): DesignElement => (el.kind === 'text' ? { ...el, ...measureText(el) } : el);

const DRAFT_KEY = 'fbp-studio-draft';
const RANGE = ['t-shirt-classique', 'polo-classique', 'hoodie-classique', 'casquette-6-panneaux', 'mug-ceramique', 'tote-bag-coton', 'sweat-col-rond', 'tablier-cuisine', 'softshell', 'gourde-inox'];

function contrastInk(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.6 ? '#151515' : '#FFFFFF';
}

/* ───────────────────────── Élément du canevas ───────────────────────── */

function ElementNode({
  el,
  draggable,
  fontsTick,
  register,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd,
  onDblClick,
}: {
  el: DesignElement;
  draggable: boolean;
  fontsTick: number;
  register: (id: string, n: Konva.Node | null) => void;
  onSelect: () => void;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: (n: Konva.Node) => void;
  onTransformEnd: (n: Konva.Node) => void;
  onDblClick?: () => void;
}) {
  const img = useHtmlImage(el.kind === 'image' ? el.src : undefined);
  const ref = useRef<Konva.Image | Konva.Text>(null);
  const look = techniqueLook(el.technique);

  useEffect(() => {
    const n = ref.current;
    if (!n) return;
    register(el.id, n);
    return () => register(el.id, null);
  }, [el.id, register]);

  useEffect(() => {
    const n = ref.current;
    if (!n || (el.kind === 'image' && !img)) return;
    if (look.filters.length) {
      n.cache({ pixelRatio: 2, offset: 6 });
      n.filters(look.filters as never);
    } else {
      n.clearCache();
      n.filters([]);
    }
    n.getLayer()?.batchDraw();
  }, [img, el.w, el.h, el.technique, el.text, el.fontSize, el.font, el.fill, el.bold, el.italic, fontsTick, el.kind, look.filters]);

  const common = {
    x: el.x,
    y: el.y,
    rotation: el.rotation,
    offsetX: el.w / 2,
    offsetY: el.h / 2,
    opacity: look.opacity,
    draggable,
    visible: !el.hidden,
    shadowEnabled: !!look.shadow,
    shadowColor: look.shadow?.color,
    shadowBlur: look.shadow?.blur,
    shadowOffsetX: look.shadow?.offset,
    shadowOffsetY: look.shadow?.offset,
    shadowOpacity: look.shadow?.opacity,
    onMouseDown: onSelect,
    onTap: onSelect,
    onDblClick,
    onDblTap: onDblClick,
    onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => onDragMove(e.target.x(), e.target.y()),
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => onDragEnd(e.target),
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => onTransformEnd(e.target),
    onMouseEnter: (e: Konva.KonvaEventObject<MouseEvent>) => {
      const c = e.target.getStage()?.container();
      if (c && draggable) c.style.cursor = 'move';
    },
    onMouseLeave: (e: Konva.KonvaEventObject<MouseEvent>) => {
      const c = e.target.getStage()?.container();
      if (c) c.style.cursor = 'default';
    },
  };

  if (el.kind === 'image') {
    return <KImage ref={ref as React.RefObject<Konva.Image>} image={img} width={el.w} height={el.h} {...common} />;
  }
  return (
    <KText
      ref={ref as React.RefObject<Konva.Text>}
      text={el.text || ' '}
      fontSize={el.fontSize}
      fontFamily={quoteFamily(el.font)}
      fontStyle={fontStyleOf(el)}
      fill={el.fill}
      align="center"
      lineHeight={1.05}
      {...common}
    />
  );
}

/* ───────────────────────── Studio ───────────────────────── */

export default function Studio() {
  const params = useSearchParams();
  const designs = useStore((s) => s.designs);
  const activeLogo = useStore((s) => s.activeLogo);
  const setActiveLogo = useStore((s) => s.setActiveLogo);
  const saveDesign = useStore((s) => s.saveDesign);
  const addToCart = useStore((s) => s.addToCart);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const notify = useStore((s) => s.notify);

  /* État initial : création enregistrée, brouillon, ou logo actif appliqué */
  const init = useMemo<{ doc: Doc; designId?: string; name?: string }>(() => {
    const st = useStore.getState();
    const designParam = params.get('design');
    const saved = designParam ? st.designs.find((d) => d.id === designParam) : undefined;
    if (saved && productBySlug(saved.slug)) return { doc: { slug: saved.slug, color: saved.colorId, elements: saved.elements }, designId: saved.id, name: saved.name };
    const pParam = params.get('p');
    let p = (pParam && productBySlug(pParam)) || undefined;
    let draft: Doc | null = null;
    try {
      draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    } catch {
      draft = null;
    }
    const apply = params.get('apply') === '1' && st.activeLogo;
    if (!apply && draft && productBySlug(draft.slug) && (!p || p.slug === draft.slug) && draft.elements?.length) {
      const dp = productBySlug(draft.slug)!;
      const c = params.get('c');
      return { doc: { ...draft, color: c && dp.colors.includes(c) ? c : dp.colors.includes(draft.color) ? draft.color : dp.colors[0] } };
    }
    p = p ?? productBySlug('t-shirt-classique')!;
    const c = params.get('c');
    const color = c && p.colors.includes(c) ? c : p.colors[0];
    let elements: DesignElement[] = [];
    if (apply && st.activeLogo) {
      const z = zoneById(p.type, params.get('z') ?? '') ?? zoneById(p.type, TYPE_DEFS[p.type].defaultZone)!;
      const t = params.get('t') as TechniqueId | null;
      const tech = t && p.techniques.includes(t) ? t : defaultTechnique(p);
      elements = [logoElement(z, { ...st.activeLogo, natW: 1600, natH: Math.round(1600 / st.activeLogo.ratio) }, tech)];
    }
    return { doc: { slug: p.slug, color, elements } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [hist, dispatch] = useReducer(histReducer, { past: [], present: init.doc, future: [], t: 0 });
  const doc = hist.present;
  const p = productBySlug(doc.slug)!;
  const def = TYPE_DEFS[p.type];
  const hex = COLORS[doc.color]?.hex ?? '#FFFFFF';
  const commit = useCallback((fn: (d: Doc) => Doc, key?: string) => dispatch({ type: 'commit', fn, key }), []);

  const [designId, setDesignId] = useState(init.designId);
  const [name, setName] = useState(init.name ?? `Ma création ${p.name.toLowerCase()}`);
  const firstEl = init.doc.elements[0];
  const [view, setView] = useState<View>(firstEl?.view ?? 'front');
  const [sel, setSel] = useState<string | null>(firstEl?.id ?? null);
  const [targetZone, setTargetZone] = useState<string>(firstEl?.zone ?? def.defaultZone);
  const [hoverZone, setHoverZone] = useState<string | null>(null);
  const [guides, setGuides] = useState(true);
  const [fontsTick, setFontsTick] = useState(0);
  const [uploadErr, setUploadErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [recent, setRecent] = useState<{ src: string; ratio: number; name: string; natW: number; natH: number }[]>([]);
  const [productPicker, setProductPicker] = useState(false);
  const [rangeOpen, setRangeOpen] = useState(params.get('multi') === '1');
  const [mobileTab, setMobileTab] = useState<'ajouter' | 'reglages' | 'commande'>('ajouter');
  const [dropping, setDropping] = useState(false);

  const sizeList = SIZE_SETS[p.sizes];
  const startKey = sizeList.includes('M') ? 'M' : sizeList[0];
  const [sizes, setSizes] = useState<Record<string, number>>({ [startKey]: Math.max(1, p.minQty ?? 1) });
  useEffect(() => {
    setSizes((cur) => {
      const keep = Object.fromEntries(Object.entries(cur).filter(([k, v]) => sizeList.includes(k) && v > 0));
      return Object.keys(keep).length ? keep : { [startKey]: Math.max(1, p.minQty ?? 1) };
    });
  }, [p.slug, sizeList, startKey, p.minQty]);
  const qty = Object.values(sizes).reduce((a, b) => a + (b || 0), 0);

  const fileInput = useRef<HTMLInputElement>(null);
  const textInput = useRef<HTMLTextAreaElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const guidesRef = useRef<Konva.Group>(null);
  const nodes = useRef(new Map<string, Konva.Node>());
  const register = useCallback((id: string, n: Konva.Node | null) => {
    if (n) nodes.current.set(id, n);
    else nodes.current.delete(id);
  }, []);

  /* Polices : on attend leur chargement avant de mesurer les textes */
  useEffect(() => {
    const loads = STUDIO_FONTS.flatMap((f) => [document.fonts.load(`400 40px "${f.family}"`), document.fonts.load(`700 40px "${f.family}"`)]);
    Promise.allSettled(loads).then(() => {
      setFontsTick((t) => t + 1);
      commit((d) => (d.elements.some((e) => e.kind === 'text') ? { ...d, elements: d.elements.map(withMeasure) } : d));
    });
  }, [commit]);

  /* Brouillon automatique + URL partageable */
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(doc));
    } catch {
      /* quota dépassé : le brouillon n'est pas conservé */
    }
    const url = new URL(window.location.href);
    url.searchParams.set('p', doc.slug);
    url.searchParams.set('c', doc.color);
    ['apply', 'z', 't'].forEach((k) => url.searchParams.delete(k));
    window.history.replaceState(null, '', url.toString());
  }, [doc]);

  /* Taille du canevas */
  const wrapRef = useRef<HTMLDivElement>(null);
  const [stageW, setStageW] = useState(520);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const maxH = Math.max(380, window.innerHeight * 0.72);
      setStageW(Math.floor(Math.min(el.clientWidth, (maxH * 6) / 7)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = stageW / 600;

  /* Images de la maquette (base + ombres) */
  const baseSrc = useMemo(() => svgToDataUrl(mockupSVG({ type: p.type, view, color: hex, layer: 'base', hiVis: p.hiVis, width: 1200, height: 1400 })), [p.type, view, hex, p.hiVis]);
  const shadeSrc = useMemo(() => svgToDataUrl(mockupSVG({ type: p.type, view, color: hex, layer: 'shade', hiVis: p.hiVis, width: 1200, height: 1400 })), [p.type, view, hex, p.hiVis]);
  const baseImg = useHtmlImage(baseSrc);
  const shadeImg = useHtmlImage(shadeSrc);
  // garde l'image précédente pendant le chargement de la nouvelle (pas de clignotement)
  const lastBase = useRef<HTMLImageElement | undefined>(undefined);
  const lastShade = useRef<HTMLImageElement | undefined>(undefined);
  if (baseImg) lastBase.current = baseImg;
  if (shadeImg) lastShade.current = shadeImg;

  const selected = doc.elements.find((e) => e.id === sel) ?? null;
  const viewEls = doc.elements.filter((e) => e.view === view);
  const zonesHere = zonesFor(p.type, view);
  const activeZoneId = hoverZone ?? selected?.zone ?? targetZone;

  /* Transformer attaché à l'élément sélectionné */
  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const n = sel ? nodes.current.get(sel) : undefined;
    tr.nodes(n && selected && selected.view === view && !selected.hidden ? [n] : []);
    tr.getLayer()?.batchDraw();
  }, [sel, selected, view, doc.elements, fontsTick]);

  /* ───── Actions ───── */

  const updateEl = useCallback(
    (id: string, patch: Partial<DesignElement>, key?: string) =>
      commit((d) => ({
        ...d,
        elements: d.elements.map((e) => {
          if (e.id !== id) return e;
          let n = withMeasure({ ...e, ...patch });
          const z = zoneById(p.type, n.zone);
          if (z && ('fontSize' in patch || 'text' in patch || 'font' in patch || 'bold' in patch || 'w' in patch)) n = fitInZone(n, z);
          return n;
        }),
      }), key),
    [commit, p.type],
  );

  const zoneForNew = () => zoneById(p.type, targetZone) ?? zonesHere[0] ?? zoneById(p.type, def.defaultZone)!;

  const addImage = (logo: { src: string; ratio: number; name: string; natW: number; natH: number }) => {
    const z = zoneForNew();
    const already = doc.elements.filter((e) => e.zone === z.id).length;
    let el = logoElement(z, logo, defaultTechnique(p), already ? 0.5 : 0.72);
    // Plusieurs logos dans la même zone : on décale pour qu'ils ne se superposent pas.
    if (already) el = fitInZone({ ...el, x: el.x + already * 18, y: el.y + already * 18 }, z);
    commit((d) => ({ ...d, elements: [...d.elements, el] }));
    setView(z.view);
    setSel(el.id);
    setMobileTab('reglages');
  };

  const onFiles = async (files?: FileList | File[] | null) => {
    if (!files || !files.length) return;
    setUploadErr('');
    setBusy(true);
    for (const f of Array.from(files).slice(0, 5)) {
      try {
        const img = await readLogoFile(f);
        const logo = { src: img.src, ratio: img.natW / img.natH, name: f.name.replace(/\.[^.]+$/, ''), natW: img.natW, natH: img.natH };
        setRecent((r) => [logo, ...r.filter((x) => x.src !== logo.src)].slice(0, 6));
        setActiveLogo({ src: logo.src, ratio: logo.ratio, name: logo.name });
        addImage(logo);
        notify(img.isVector ? 'Logo vectoriel importé' : 'Logo importé');
      } catch (e) {
        setUploadErr(e instanceof UploadError ? e.message : `Import de « ${f.name} » impossible.`);
      }
    }
    setBusy(false);
  };

  const addText = () => {
    const z = zoneForNew();
    let el: DesignElement = withMeasure({
      id: elId(),
      kind: 'text',
      view: z.view,
      zone: z.id,
      x: z.x + z.w / 2,
      y: z.y + z.h / 2,
      w: 10,
      h: 10,
      rotation: 0,
      technique: defaultTechnique(p),
      text: 'Votre texte',
      font: 'Bebas Neue',
      fontSize: Math.max(14, Math.min(z.h * 0.3, 64)),
      fill: contrastInk(hex),
      bold: false,
      italic: false,
      name: 'Texte',
    });
    el = fitInZone(el, z);
    commit((d) => ({ ...d, elements: [...d.elements, el] }));
    setView(z.view);
    setSel(el.id);
    setMobileTab('reglages');
    setTimeout(() => textInput.current?.select(), 60);
  };

  const removeEl = (id: string) => {
    commit((d) => ({ ...d, elements: d.elements.filter((e) => e.id !== id) }));
    setSel(null);
  };
  const duplicateEl = (id: string) => {
    const src = doc.elements.find((e) => e.id === id);
    if (!src) return;
    const z = zoneById(p.type, src.zone)!;
    const copy = fitInZone({ ...src, id: elId(), x: src.x + 14, y: src.y + 14 }, z);
    commit((d) => ({ ...d, elements: [...d.elements, copy] }));
    setSel(copy.id);
  };
  const moveLayer = (id: string, dir: 1 | -1) =>
    commit((d) => {
      const i = d.elements.findIndex((e) => e.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= d.elements.length) return d;
      const arr = [...d.elements];
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...d, elements: arr };
    });

  const switchProduct = (np: Product) => {
    commit((d) => ({
      slug: np.slug,
      color: np.colors.includes(d.color) ? d.color : np.colors[0],
      elements: transferElements(d.elements, p.type, np),
    }));
    setSel(null);
    setTargetZone(TYPE_DEFS[np.type].defaultZone);
    if (!TYPE_DEFS[np.type].views.includes(view)) setView('front');
    setProductPicker(false);
    notify(`Création transférée sur : ${np.name}`);
  };

  const setColor = (c: string) => commit((d) => ({ ...d, color: c }));

  const chooseZone = (z: PrintZone) => {
    setTargetZone(z.id);
    setView(z.view);
    if (selected) {
      const moved = fitInZone({ ...selected, x: z.x + z.w / 2, y: z.y + z.h / 2, view: z.view }, z);
      commit((d) => ({ ...d, elements: d.elements.map((e) => (e.id === selected.id ? moved : e)) }));
    }
  };

  /* Interaction canevas */
  const onDragMove = (x: number, y: number) => setHoverZone(zoneAt(p.type, view, x, y).id);
  const onDragEnd = (el: DesignElement) => (n: Konva.Node) => {
    setHoverZone(null);
    const z = zoneAt(p.type, view, n.x(), n.y());
    const next = fitInZone({ ...el, x: n.x(), y: n.y() }, z);
    n.position({ x: next.x, y: next.y });
    setTargetZone(z.id);
    commit((d) => ({ ...d, elements: d.elements.map((e) => (e.id === el.id ? next : e)) }));
  };
  const onTransformEnd = (el: DesignElement) => (n: Konva.Node) => {
    const k = Math.abs(n.scaleX());
    n.scaleX(1);
    n.scaleY(1);
    let next: DesignElement = { ...el, x: n.x(), y: n.y(), rotation: Math.round(n.rotation()) };
    if (el.kind === 'text') next = withMeasure({ ...next, fontSize: Math.max(8, (el.fontSize ?? 40) * k) });
    else next = { ...next, w: Math.max(8, el.w * k), h: Math.max(8, el.h * k) };
    const z = zoneById(p.type, el.zone)!;
    next = fitInZone(next, z);
    n.position({ x: next.x, y: next.y });
    commit((d) => ({ ...d, elements: d.elements.map((e) => (e.id === el.id ? next : e)) }));
  };

  /* Raccourcis clavier */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z' && !typing) {
        e.preventDefault();
        dispatch({ type: e.shiftKey ? 'redo' : 'undo' });
        return;
      }
      if (mod && e.key.toLowerCase() === 'y' && !typing) {
        e.preventDefault();
        dispatch({ type: 'redo' });
        return;
      }
      if (typing || !selected) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        removeEl(selected.id);
      } else if (e.key === 'Escape') setSel(null);
      else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateEl(selected.id);
      } else if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        const z = zoneById(p.type, selected.zone)!;
        const next = fitInZone({ ...selected, x: selected.x + dx, y: selected.y + dy }, z);
        commit((d) => ({ ...d, elements: d.elements.map((x) => (x.id === selected.id ? next : x)) }), `nudge-${selected.id}`);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  /* ───── Export, sauvegarde, panier ───── */

  const snapshot = (pixelRatio: number, mime = 'image/png', quality?: number) => {
    const stage = stageRef.current;
    if (!stage) return '';
    const tr = trRef.current;
    const prevNodes = tr?.nodes() ?? [];
    tr?.nodes([]);
    guidesRef.current?.visible(false);
    stage.batchDraw();
    const url = stage.toDataURL({ pixelRatio, mimeType: mime, quality });
    guidesRef.current?.visible(true);
    tr?.nodes(prevNodes);
    stage.batchDraw();
    return url;
  };

  const download = () => {
    const url = snapshot(2 / scale);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fbp-${p.slug}-${COLORS[doc.color].id}-${view === 'front' ? 'recto' : 'verso'}.png`;
    a.click();
    notify('Aperçu téléchargé');
  };

  const previews = () => {
    const current = snapshot(0.62 / scale, 'image/webp', 0.82);
    const other: View = view === 'front' ? 'back' : 'front';
    const out: { front?: string; back?: string } = { [view]: current };
    if (def.views.includes(other) && doc.elements.some((e) => e.view === other && !e.hidden)) out[other] = previewFor(p, hex, doc.elements, other);
    return out;
  };

  const save = () => {
    const id = saveDesign({ id: designId, name: name.trim() || `Création ${p.name}`, slug: p.slug, colorId: doc.color, elements: doc.elements, preview: snapshot(0.4 / scale, 'image/webp', 0.8) });
    setDesignId(id);
    notify('Création enregistrée dans votre compte');
  };

  const { unit, markings, credit } = unitBreakdown(p, doc.elements);
  const tier = tierFor(qty);
  const setup = setupFees(doc.elements, qty);
  const unitNet = unit * (1 - tier.current.discount);
  const total = unitNet * qty + setup;
  const belowMin = qty < (p.minQty ?? 1);

  const addCurrentToCart = () => {
    if (belowMin) return;
    const clean = Object.fromEntries(Object.entries(sizes).filter(([, v]) => v > 0));
    addToCart({
      slug: p.slug,
      name: p.name,
      colorId: doc.color,
      sizes: clean,
      qty,
      unit,
      setupFee: setup,
      elements: doc.elements,
      previews: previews(),
      summary: markings.length ? markings.map((m) => `${m.label} · ${TECHNIQUES[m.technique].short}`) : ['Sans marquage'],
    });
    notify(`${p.name} ajouté au panier`);
    setCartOpen(true);
  };

  /* ───── Rendu ───── */

  const selZone = selected ? zoneById(p.type, selected.zone) : null;
  const cmW = selected && selZone ? (selected.w / selZone.w) * selZone.cm : 0;
  const quality = selected?.kind === 'image' && selZone ? printQuality(selected.natW ?? 1200, cmW, isVectorSrc(selected.src)) : null;

  const AddPanel = (
    <div className="space-y-7">
      <div>
        <button
          onClick={() => fileInput.current?.click()}
          className={`flex w-full flex-col items-center justify-center gap-2 rounded-[20px] border-2 border-dashed px-4 py-7 text-center transition ${dropping ? 'border-cyan bg-cyan/5' : 'border-line bg-paper hover:border-carbon/40'}`}
        >
          <span className="grid h-11 w-11 place-items-center rounded-full bg-carbon text-white">{busy ? <Sparkles size={18} className="animate-pulse" /> : <Upload size={18} />}</span>
          <span className="text-[15px] font-semibold">Importer un logo</span>
          <span className="text-[12.5px] text-mute">PNG, JPG, WEBP ou SVG, 15 Mo max. Glissez-déposez aussi sur le produit.</span>
        </button>
        <input ref={fileInput} type="file" multiple accept={ACCEPT_ATTR} className="sr-only" aria-label="Importer un ou plusieurs logos" onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
        {uploadErr && (
          <p role="alert" className="mt-2 text-[13px] font-medium text-magenta">
            {uploadErr}
          </p>
        )}
      </div>

      {(recent.length > 0 || activeLogo) && (
        <div>
          <p className="text-[13px] font-semibold">Vos logos</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(recent.length ? recent : activeLogo ? [{ ...activeLogo, natW: 1600, natH: Math.round(1600 / activeLogo.ratio) }] : []).map((l) => (
              <button key={l.src.slice(-40)} onClick={() => addImage(l)} title={`Ajouter ${l.name}`} aria-label={`Ajouter ${l.name}`} className="grid h-14 w-14 place-items-center rounded-[14px] bg-paper p-2 ring-1 ring-line transition hover:ring-carbon">
                <img src={l.src} alt="" className="max-h-full max-w-full" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-[13px] font-semibold">Logos de démonstration</p>
        <p className="text-[12px] text-mute">Entreprises fictives, pour tester le studio.</p>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {DEMO_LOGOS.map((l) => (
            <button
              key={l.id}
              onClick={() => addImage({ src: demoLogoDataUrl(l), ratio: l.ratio, name: l.name, natW: 1600, natH: Math.round(1600 / l.ratio) })}
              title={`${l.name} (${l.sector})`}
              aria-label={`Ajouter le logo fictif ${l.name}`}
              className="grid aspect-square place-items-center rounded-[14px] bg-paper p-1.5 ring-1 ring-line transition hover:ring-carbon"
            >
              <img src={demoLogoDataUrl(l)} alt="" className="max-h-full max-w-full" />
            </button>
          ))}
        </div>
      </div>

      <button onClick={addText} className="btn btn-light w-full">
        <Type size={17} /> Ajouter un texte
      </button>

      <div>
        <p className="text-[13px] font-semibold">Emplacement</p>
        <p className="text-[12px] text-mute">{selected ? 'Déplace l’élément sélectionné.' : 'Où placer le prochain élément.'}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {def.zones.map((z) => (
            <button key={z.id} onClick={() => chooseZone(z)} aria-pressed={activeZoneId === z.id} className="chip !h-8 !px-3 !text-[12.5px]">
              {z.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const SettingsPanel = (
    <div className="space-y-6">
      {selected ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[15px] font-semibold">{selected.kind === 'text' ? 'Texte' : selected.name || 'Logo'}</p>
            <div className="flex gap-1">
              <button onClick={() => duplicateEl(selected.id)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper" aria-label="Dupliquer" title="Dupliquer (Ctrl+D)">
                <Copy size={16} />
              </button>
              <button onClick={() => removeEl(selected.id)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper" aria-label="Supprimer" title="Supprimer (Suppr)">
                <Trash2 size={16} />
              </button>
              <button onClick={() => setSel(null)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper" aria-label="Désélectionner">
                <X size={16} />
              </button>
            </div>
          </div>

          {selected.kind === 'text' && (
            <div className="space-y-3">
              <label className="sr-only" htmlFor="txt">
                Contenu du texte
              </label>
              <textarea id="txt" ref={textInput} rows={2} value={selected.text} maxLength={80} onChange={(e) => updateEl(selected.id, { text: e.target.value }, `text-${selected.id}`)} className="field !h-auto resize-none py-3" />
              <div className="flex gap-2">
                <label className="sr-only" htmlFor="font">
                  Police
                </label>
                <select id="font" value={selected.font} onChange={(e) => updateEl(selected.id, { font: e.target.value })} className="field flex-1" style={{ fontFamily: quoteFamily(selected.font) }}>
                  {STUDIO_FONTS.map((f) => (
                    <option key={f.family} value={f.family} style={{ fontFamily: quoteFamily(f.family) }}>
                      {f.label}
                    </option>
                  ))}
                </select>
                <button onClick={() => updateEl(selected.id, { bold: !selected.bold })} aria-pressed={!!selected.bold} aria-label="Gras" className="chip !h-12 !w-12 !justify-center !px-0">
                  <Bold size={16} />
                </button>
                <button onClick={() => updateEl(selected.id, { italic: !selected.italic })} aria-pressed={!!selected.italic} aria-label="Italique" className="chip !h-12 !w-12 !justify-center !px-0">
                  <Italic size={16} />
                </button>
              </div>
              <div role="group" aria-label="Couleur du texte" className="flex flex-wrap items-center gap-2">
                {INK_COLORS.map((c) => (
                  <button key={c} onClick={() => updateEl(selected.id, { fill: c })} aria-pressed={selected.fill?.toUpperCase() === c} aria-label={`Couleur ${c}`} className={`h-7 w-7 rounded-full ring-1 ring-black/15 ring-offset-2 ${selected.fill?.toUpperCase() === c ? '!ring-2 !ring-carbon' : ''}`} style={{ background: c }} />
                ))}
                <label className="relative grid h-7 w-7 cursor-pointer place-items-center overflow-hidden rounded-full ring-1 ring-black/15" title="Couleur personnalisée">
                  <Plus size={13} />
                  <input type="color" value={selected.fill} onChange={(e) => updateEl(selected.id, { fill: e.target.value }, `fill-${selected.id}`)} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Couleur personnalisée" />
                </label>
              </div>
            </div>
          )}

          <div>
            <p className="text-[13px] font-semibold">Technique</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {p.techniques.map((t) => (
                <button key={t} onClick={() => updateEl(selected.id, { technique: t })} aria-pressed={selected.technique === t} className="chip !h-9 !px-3 !text-[13px]">
                  {TECHNIQUES[t].short}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[12.5px] leading-snug text-mute">{TECHNIQUES[selected.technique].description}</p>
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="size" className="text-[13px] font-semibold">
                Largeur imprimée
              </label>
              <span className="text-[13px] tabular-nums">{cmW.toFixed(1)} cm</span>
            </div>
            <input
              id="size"
              type="range"
              min={8}
              max={100}
              value={selZone ? Math.round((selected.w / selZone.w) * 100) : 50}
              onChange={(e) => {
                if (!selZone) return;
                const target = (Number(e.target.value) / 100) * selZone.w;
                const k = target / selected.w;
                updateEl(selected.id, selected.kind === 'text' ? { fontSize: (selected.fontSize ?? 40) * k } : { w: selected.w * k, h: selected.h * k }, `size-${selected.id}`);
              }}
              className="mt-2 w-full accent-carbon"
            />
            <p className="text-[12px] text-mute">
              {selZone?.label} : {selZone?.cm} cm de large au maximum.
            </p>
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="rot" className="text-[13px] font-semibold">
                Rotation
              </label>
              <span className="text-[13px] tabular-nums">{selected.rotation}°</span>
            </div>
            <input id="rot" type="range" min={-180} max={180} value={selected.rotation} onChange={(e) => updateEl(selected.id, { rotation: Number(e.target.value) }, `rot-${selected.id}`)} className="mt-2 w-full accent-carbon" />
          </div>

          <div className="flex gap-2">
            <button onClick={() => selZone && updateEl(selected.id, { x: selZone.x + selZone.w / 2 })} className="btn btn-light btn-sm flex-1" title="Centrer horizontalement dans la zone">
              <AlignCenterVertical size={15} /> Centrer
            </button>
            <button onClick={() => selZone && updateEl(selected.id, { y: selZone.y + selZone.h / 2 })} className="btn btn-light btn-sm flex-1" title="Centrer verticalement dans la zone">
              <AlignCenterHorizontal size={15} /> Milieu
            </button>
            <button onClick={() => updateEl(selected.id, { rotation: 0 })} className="btn btn-light btn-sm" title="Remettre droit">
              0°
            </button>
          </div>

          {quality && (
            <p className={`rounded-[14px] px-3.5 py-2.5 text-[13px] ${quality.level === 'faible' ? 'bg-magenta/10 text-magenta' : quality.level === 'moyenne' ? 'bg-jaune/25' : 'bg-cyan/10'}`}>
              {quality.level !== 'faible' && <Check size={14} className="mr-1 inline" />}
              {quality.label}
            </p>
          )}
        </div>
      ) : (
        <p className="rounded-[18px] bg-paper p-4 text-[13.5px] text-mute">Sélectionnez un élément sur le produit pour régler sa taille, sa rotation, sa technique ou sa couleur.</p>
      )}

      <div>
        <p className="flex items-center gap-1.5 text-[13px] font-semibold">
          <Layers size={14} /> Calques
        </p>
        {doc.elements.length === 0 ? (
          <p className="mt-2 text-[13px] text-mute">Aucun élément pour l’instant.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {[...doc.elements].reverse().map((e) => {
              const z = zoneById(p.type, e.zone);
              return (
                <li key={e.id} className={`flex items-center gap-2 rounded-[14px] p-1.5 pr-1 ring-1 transition ${sel === e.id ? 'bg-paper ring-carbon' : 'ring-line'}`}>
                  <button
                    onClick={() => {
                      setSel(e.id);
                      setView(e.view);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-white ring-1 ring-line">
                      {e.kind === 'image' ? <img src={e.src} alt="" className="max-h-7 max-w-7" /> : <Type size={15} />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium">{e.kind === 'text' ? e.text : e.name}</span>
                      <span className="block truncate text-[11.5px] text-mute">
                        {z?.label} · {TECHNIQUES[e.technique].short}
                      </span>
                    </span>
                  </button>
                  <button onClick={() => updateEl(e.id, { hidden: !e.hidden })} aria-label={e.hidden ? 'Afficher' : 'Masquer'} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white">
                    {e.hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button onClick={() => moveLayer(e.id, 1)} aria-label="Monter le calque" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white">
                    <ArrowUp size={14} />
                  </button>
                  <button onClick={() => moveLayer(e.id, -1)} aria-label="Descendre le calque" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white">
                    <ArrowDown size={14} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );

  const OrderPanel = (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-[13px] font-semibold">{p.sizes === 'unique' || p.sizes === 'lot' ? 'Quantité' : 'Tailles et quantités'}</legend>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {sizeList.map((s) => (
            <label key={s} className={`rounded-[12px] border px-2 py-1.5 ${sizes[s] ? 'border-carbon' : 'border-line'}`}>
              <span className="block text-[11.5px] font-semibold text-mute">{s}</span>
              <input
                inputMode="numeric"
                aria-label={`Quantité ${s}`}
                value={sizes[s] || 0}
                onChange={(e) => setSizes((c) => ({ ...c, [s]: Math.min(9999, parseInt(e.target.value.replace(/\D/g, ''), 10) || 0) }))}
                className="w-full bg-transparent text-[15px] font-semibold tabular-nums outline-none"
              />
            </label>
          ))}
        </div>
        {p.minQty && <p className="mt-1.5 text-[12px] text-mute">Minimum : {p.minQty}.</p>}
      </fieldset>

      <dl className="space-y-1.5 text-[13.5px]">
        <div className="flex justify-between">
          <dt className="text-mute">{p.name}</dt>
          <dd>{euro(p.price)}</dd>
        </div>
        {markings.map((m) => (
          <div key={m.zone} className="flex justify-between">
            <dt className="text-mute">
              {TECHNIQUES[m.technique].short}, {m.label.toLowerCase()}
            </dt>
            <dd>+{euro(m.cost)}</dd>
          </div>
        ))}
        {credit > 0 && (
          <div className="flex justify-between">
            <dt className="text-mute">Premier marquage inclus</dt>
            <dd>−{euro(credit)}</dd>
          </div>
        )}
        {tier.current.discount > 0 && (
          <div className="flex justify-between">
            <dt className="text-mute">Remise quantité</dt>
            <dd className="text-[#0a7d4f]">−{Math.round(tier.current.discount * 100)} %</dd>
          </div>
        )}
        <div className="flex justify-between font-semibold">
          <dt>Prix unitaire</dt>
          <dd>{euro(unitNet)}</dd>
        </div>
        {setup > 0 && (
          <div className="flex justify-between">
            <dt className="text-mute">Mise en carte broderie</dt>
            <dd>+{euro(setup)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-line pt-2.5 text-[18px] font-semibold">
          <dt>Total TTC</dt>
          <dd className="tabular-nums">{euro(total)}</dd>
        </div>
      </dl>
      {tier.next && !tier.needsQuote && (
        <p className="text-[12.5px] text-mute">
          <Sparkles size={13} className="mr-1 inline text-magenta" />
          Plus que {tier.next.min - qty} pièce{tier.next.min - qty > 1 ? 's' : ''} pour −{Math.round(tier.next.discount * 100)} %.
        </p>
      )}

      {tier.needsQuote ? (
        <Link href={`/devis/?produit=${p.slug}&couleur=${doc.color}`} className="btn btn-dark w-full">
          Demander un devis ({qty} pièces)
        </Link>
      ) : (
        <button onClick={addCurrentToCart} disabled={belowMin} className="btn btn-dark w-full disabled:opacity-40">
          <ShoppingBag size={17} /> Ajouter au panier
        </button>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={save} className="btn btn-light btn-sm">
          <Save size={15} /> {designId ? 'Mettre à jour' : 'Enregistrer'}
        </button>
        <button onClick={download} className="btn btn-light btn-sm">
          <Download size={15} /> Télécharger
        </button>
      </div>
      <button onClick={() => setRangeOpen(true)} disabled={!doc.elements.length} className="btn btn-ghost w-full !justify-start !px-0 text-[14px] font-semibold disabled:opacity-40">
        <Grid2x2 size={16} /> Appliquer à d’autres produits
      </button>
      <p className="text-[11.5px] leading-snug text-mute">{PRICING_DISCLAIMER} Un BAT est envoyé avant toute production.</p>
    </div>
  );

  return (
    <div className="container-fb pb-12 pt-4">
      {/* Barre supérieure */}
      <div className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
        <div className="mr-auto flex min-w-0 items-center gap-3">
          <span className="hidden rounded-full bg-carbon px-3 py-1 text-[12px] font-semibold text-white sm:inline">FBP Design Studio</span>
          <button onClick={() => setProductPicker(true)} className="flex min-w-0 items-center gap-1.5 rounded-full px-2 py-1 text-[15px] font-semibold hover:bg-paper" aria-haspopup="dialog">
            <span className="truncate">{p.name}</span> <ChevronDown size={16} />
          </button>
        </div>
        <label className="sr-only" htmlFor="dname">
          Nom de la création
        </label>
        <input id="dname" value={name} onChange={(e) => setName(e.target.value)} className="hidden h-10 w-56 rounded-full bg-paper px-4 text-[13.5px] outline-none focus:ring-2 focus:ring-carbon md:block" />
        <div className="flex items-center gap-1">
          <button onClick={() => dispatch({ type: 'undo' })} disabled={!hist.past.length} className="grid h-10 w-10 place-items-center rounded-full hover:bg-paper disabled:opacity-30" aria-label="Annuler" title="Annuler (Ctrl+Z)">
            <Undo2 size={18} />
          </button>
          <button onClick={() => dispatch({ type: 'redo' })} disabled={!hist.future.length} className="grid h-10 w-10 place-items-center rounded-full hover:bg-paper disabled:opacity-30" aria-label="Rétablir" title="Rétablir (Ctrl+Maj+Z)">
            <Redo2 size={18} />
          </button>
          <button onClick={() => setGuides((g) => !g)} aria-pressed={guides} className="grid h-10 w-10 place-items-center rounded-full hover:bg-paper aria-pressed:bg-paper" aria-label="Afficher les zones d’impression" title="Zones d’impression">
            <Grid2x2 size={17} />
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)_320px] xl:grid-cols-[300px_minmax(0,1fr)_340px]">
        {/* Colonne gauche (desktop) */}
        <aside className="hidden lg:block" aria-label="Ajouter des éléments">
          {AddPanel}
        </aside>

        {/* Canevas */}
        <section aria-label="Aperçu de la personnalisation" className="min-w-0">
          <div
            ref={wrapRef}
            className={`relative flex justify-center overflow-hidden rounded-[28px] bg-stone transition ${dropping ? 'ring-2 ring-cyan' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDropping(true);
            }}
            onDragLeave={() => setDropping(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDropping(false);
              onFiles(e.dataTransfer.files);
            }}
          >
            <Stage
              ref={stageRef}
              width={stageW}
              height={(stageW * 7) / 6}
              scaleX={scale}
              scaleY={scale}
              onMouseDown={(e) => {
                if (e.target === e.target.getStage()) setSel(null);
              }}
              onTouchStart={(e) => {
                if (e.target === e.target.getStage()) setSel(null);
              }}
              role="img"
              aria-label={`${p.name} ${COLORS[doc.color].name}, ${def.viewLabels[view]}`}
            >
              <Layer>
                <KImage image={baseImg ?? lastBase.current} width={600} height={700} listening={false} />
                {viewEls.map((el) => (
                  <ElementNode
                    key={el.id}
                    el={el}
                    draggable
                    fontsTick={fontsTick}
                    register={register}
                    onSelect={() => {
                      setSel(el.id);
                      setTargetZone(el.zone);
                    }}
                    onDragMove={onDragMove}
                    onDragEnd={onDragEnd(el)}
                    onTransformEnd={onTransformEnd(el)}
                    onDblClick={el.kind === 'text' ? () => {
                      setMobileTab('reglages');
                      setTimeout(() => textInput.current?.focus(), 30);
                    } : undefined}
                  />
                ))}
                <KImage image={shadeImg ?? lastShade.current} width={600} height={700} listening={false} globalCompositeOperation="multiply" />
                <Group ref={guidesRef} listening={false} visible={guides}>
                  {zonesHere.map((z) => {
                    const on = z.id === activeZoneId;
                    return (
                      <Group key={z.id}>
                        <Rect x={z.x} y={z.y} width={z.w} height={z.h} stroke={on ? '#00A8DF' : luminanceStroke(hex)} strokeWidth={on ? 1.6 / scale : 1 / scale} dash={[5 / scale, 4 / scale]} cornerRadius={4} opacity={on ? 1 : 0.55} />
                        {on && <KText x={z.x} y={z.y - 16 / scale} text={`${z.label} · ${z.cm} cm max`} fontSize={11 / scale} fontFamily='"Manrope Variable"' fontStyle="bold" fill="#00A8DF" />}
                      </Group>
                    );
                  })}
                </Group>
                <Transformer
                  ref={trRef}
                  rotateEnabled
                  keepRatio
                  enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
                  anchorSize={11}
                  anchorCornerRadius={6}
                  anchorStroke="#151515"
                  anchorFill="#FFFFFF"
                  borderStroke="#151515"
                  borderDash={[4, 3]}
                  rotateAnchorOffset={26}
                  rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
                  rotationSnapTolerance={4}
                  boundBoxFunc={(oldBox, newBox) => (Math.abs(newBox.width) < 10 || Math.abs(newBox.height) < 10 ? oldBox : newBox)}
                />
              </Layer>
            </Stage>

            {/* Recto / verso */}
            {def.views.length > 1 && (
              <div role="tablist" aria-label="Face du produit" className="absolute left-3 top-3 flex rounded-full bg-white/90 p-1 shadow-sm backdrop-blur">
                {def.views.map((v) => (
                  <button
                    key={v}
                    role="tab"
                    aria-selected={view === v}
                    onClick={() => {
                      setView(v);
                      setSel(null);
                      if (zoneById(p.type, targetZone)?.view !== v) setTargetZone(zonesFor(p.type, v)[0]?.id ?? def.defaultZone);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${view === v ? 'bg-carbon text-white' : 'text-carbon/70'}`}
                  >
                    {def.viewLabels[v]}
                    {doc.elements.some((e) => e.view === v) && <span className={`ml-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle ${view === v ? 'bg-jaune' : 'bg-magenta'}`} />}
                  </button>
                ))}
              </div>
            )}

            {doc.elements.length === 0 && (
              <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center px-4">
                <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-full bg-white/95 p-1.5 shadow-sm">
                  <button onClick={() => fileInput.current?.click()} className="btn btn-dark btn-sm">
                    <ImagePlus size={15} /> Importer un logo
                  </button>
                  <button onClick={addText} className="btn btn-light btn-sm">
                    <Type size={15} /> Texte
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Couleurs textile */}
          <div className="mt-4">
            <p className="text-[13px]">
              <span className="font-semibold">Couleur</span> <span className="text-mute">{COLORS[doc.color].name}</span>
            </p>
            <div role="group" aria-label="Couleur du produit" className="hide-scrollbar mt-2 flex gap-2 overflow-x-auto py-1 pl-1">
              {p.colors.map((c) => (
                <button key={c} onClick={() => setColor(c)} aria-pressed={doc.color === c} aria-label={COLORS[c].name} title={COLORS[c].name} className={`h-8 w-8 shrink-0 rounded-full ring-1 ring-black/15 ring-offset-2 transition hover:scale-105 ${doc.color === c ? '!ring-2 !ring-carbon' : ''}`} style={{ background: COLORS[c].hex }} />
              ))}
            </div>
          </div>
          <p className="mt-3 hidden text-[12px] text-mute lg:block">Raccourcis : Ctrl+Z annuler · Ctrl+Maj+Z rétablir · Ctrl+D dupliquer · flèches pour déplacer · Suppr pour effacer.</p>
        </section>

        {/* Colonne droite (desktop) */}
        <aside className="hidden space-y-8 lg:block" aria-label="Réglages et commande">
          {SettingsPanel}
          <div className="border-t border-line pt-6">{OrderPanel}</div>
        </aside>

        {/* Mobile : onglets */}
        <div className="lg:hidden">
          <div role="tablist" aria-label="Panneaux du studio" className="grid grid-cols-3 rounded-full bg-paper p-1">
            {(
              [
                ['ajouter', 'Ajouter'],
                ['reglages', 'Réglages'],
                ['commande', 'Commander'],
              ] as const
            ).map(([k, l]) => (
              <button key={k} role="tab" aria-selected={mobileTab === k} onClick={() => setMobileTab(k)} className={`rounded-full py-2.5 text-[14px] font-semibold ${mobileTab === k ? 'bg-white shadow-sm' : 'text-mute'}`}>
                {l}
              </button>
            ))}
          </div>
          <div className="mt-5">{mobileTab === 'ajouter' ? AddPanel : mobileTab === 'reglages' ? SettingsPanel : OrderPanel}</div>
          <div className="sticky bottom-3 z-10 mt-6 flex items-center justify-between gap-3 rounded-full bg-carbon py-2 pl-5 pr-2 text-white shadow-lg">
            <span className="text-[14px]">
              <span className="font-semibold tabular-nums">{euro(total)}</span> <span className="text-white/60">· {qty} pc</span>
            </span>
            <button onClick={() => (mobileTab === 'commande' ? addCurrentToCart() : setMobileTab('commande'))} className="btn btn-sm bg-white text-carbon">
              {mobileTab === 'commande' ? 'Ajouter au panier' : 'Commander'}
            </button>
          </div>
        </div>
      </div>

      {/* Choix du produit */}
      <AnimatePresence>
        {productPicker && (
          <motion.div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setProductPicker(false)}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Changer de produit"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[86vh] w-full max-w-4xl overflow-y-auto rounded-t-[28px] bg-white p-6 sm:rounded-[28px]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[20px] font-semibold">Changer de produit</p>
                  <p className="text-[13.5px] text-mute">Votre création suit, à la même place.</p>
                </div>
                <button onClick={() => setProductPicker(false)} aria-label="Fermer" className="grid h-10 w-10 place-items-center rounded-full bg-paper">
                  <X size={18} />
                </button>
              </div>
              {CATEGORIES.map((c) => (
                <div key={c.id} className="mt-6">
                  <p className="text-[13px] font-semibold text-mute">{c.name}</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {PRODUCTS.filter((x) => x.category === c.id).map((x) => (
                      <button key={x.slug} onClick={() => switchProduct(x)} aria-current={x.slug === p.slug} className={`rounded-[16px] bg-stone p-2 text-left transition hover:bg-[#e6e3dc] ${x.slug === p.slug ? 'ring-2 ring-carbon' : ''}`}>
                        <Mockup type={x.type} color={COLORS[x.colors.includes(doc.color) ? doc.color : x.colors[0]].hex} hiVis={x.hiVis} className="mx-auto aspect-[6/7] w-[80%]" />
                        <span className="mt-1 block truncate text-[12.5px] font-medium">{x.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{rangeOpen && <ApplyToRange source={p} color={doc.color} elements={doc.elements} defaultQty={Math.max(qty, 10)} onClose={() => setRangeOpen(false)} onOpen={(np) => { setRangeOpen(false); switchProduct(np); }} />}</AnimatePresence>
    </div>
  );
}

function luminanceStroke(hex: string) {
  return contrastInk(hex) === '#FFFFFF' ? '#FFFFFF' : '#151515';
}

/* ───────────────────────── Appliquer sur la gamme ───────────────────────── */

function ApplyToRange({ source, color, elements, defaultQty, onClose, onOpen }: { source: Product; color: string; elements: DesignElement[]; defaultQty: number; onClose: () => void; onOpen: (p: Product) => void }) {
  const addToCart = useStore((s) => s.addToCart);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const notify = useStore((s) => s.notify);
  const candidates = RANGE.map((s) => productBySlug(s)!).filter((x) => x && x.slug !== source.slug);
  const [picked, setPicked] = useState<string[]>(candidates.slice(0, 4).map((x) => x.slug));
  const [qtys, setQtys] = useState<Record<string, number>>(() => Object.fromEntries(candidates.map((x) => [x.slug, x.category === 'mugs-gourdes' ? 20 : defaultQty])));
  const items = useMemo(
    () =>
      candidates.map((x) => {
        const col = x.colors.includes(color) ? color : x.colors[0];
        const els = elements.length ? transferElements(elements, source.type, x) : [];
        const v: View = els[0]?.view ?? 'front';
        return { p: x, col, els, v, preview: previewFor(x, COLORS[col].hex, els, v) };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [color, elements, source.slug],
  );
  const addAll = () => {
    let n = 0;
    for (const it of items) {
      if (!picked.includes(it.p.slug)) continue;
      const q = Math.max(it.p.minQty ?? 1, qtys[it.p.slug] || 1);
      const sizes = SIZE_SETS[it.p.sizes];
      const key = sizes.includes('M') ? 'M' : sizes[0];
      const { unit, markings } = unitBreakdown(it.p, it.els);
      addToCart({
        slug: it.p.slug,
        name: it.p.name,
        colorId: it.col,
        sizes: { [key]: q },
        qty: q,
        unit,
        setupFee: setupFees(it.els, q),
        elements: it.els,
        previews: { [it.v]: it.preview },
        summary: markings.map((m) => `${m.label} · ${TECHNIQUES[m.technique].short}`),
      });
      n++;
    }
    notify(`${n} produit${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''} avec votre création`);
    onClose();
    setCartOpen(true);
  };
  const total = items.filter((i) => picked.includes(i.p.slug)).reduce((s, i) => s + unitBreakdown(i.p, i.els).unit * (qtys[i.p.slug] || 0), 0);
  const totalQty = items.filter((i) => picked.includes(i.p.slug)).reduce((s, i) => s + (qtys[i.p.slug] || 0), 0);
  return (
    <motion.div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="range-title"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-t-[28px] bg-white p-6 sm:rounded-[28px] sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="range-title" className="h2">
              Votre création, sur toute la gamme
            </h2>
            <p className="mt-1 text-mute">Même logo, même emplacement, adapté à chaque support. Cochez, ajustez les quantités, ajoutez tout d’un coup.</p>
          </div>
          <button onClick={onClose} aria-label="Fermer" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper">
            <X size={18} />
          </button>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {items.map((it) => {
            const on = picked.includes(it.p.slug);
            return (
              <li key={it.p.slug} className={`rounded-[20px] p-2 ring-1 transition ${on ? 'bg-paper ring-carbon' : 'ring-line'}`}>
                <button onClick={() => setPicked((cur) => (on ? cur.filter((s) => s !== it.p.slug) : [...cur, it.p.slug]))} aria-pressed={on} className="relative block w-full rounded-[14px] bg-stone">
                  <img src={it.preview} alt={`${it.p.name} avec votre création`} className="mx-auto aspect-[6/7] w-[85%]" />
                  <span className={`absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full ${on ? 'bg-carbon text-white' : 'bg-white ring-1 ring-line'}`}>{on && <Check size={14} />}</span>
                </button>
                <p className="mt-2 truncate px-1 text-[13px] font-semibold">{it.p.name}</p>
                <p className="px-1 text-[12px] text-mute">{euro(unitBreakdown(it.p, it.els).unit)} / pièce</p>
                <div className="mt-2 flex items-center gap-1 px-1">
                  <button aria-label="Moins" onClick={() => setQtys((q) => ({ ...q, [it.p.slug]: Math.max(1, (q[it.p.slug] || 1) - 5) }))} className="grid h-7 w-7 place-items-center rounded-full bg-white ring-1 ring-line">
                    <Minus size={12} />
                  </button>
                  <input aria-label={`Quantité ${it.p.name}`} inputMode="numeric" value={qtys[it.p.slug] || 0} onChange={(e) => setQtys((q) => ({ ...q, [it.p.slug]: parseInt(e.target.value.replace(/\D/g, ''), 10) || 0 }))} className="w-full min-w-0 bg-transparent text-center text-[14px] font-semibold outline-none" />
                  <button aria-label="Plus" onClick={() => setQtys((q) => ({ ...q, [it.p.slug]: (q[it.p.slug] || 0) + 5 }))} className="grid h-7 w-7 place-items-center rounded-full bg-white ring-1 ring-line">
                    <Plus size={12} />
                  </button>
                </div>
                <button onClick={() => onOpen(it.p)} className="mt-2 w-full rounded-full py-1.5 text-[12.5px] font-semibold hover:bg-white">
                  Ajuster dans le studio
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <p className="text-[14px] text-mute">
            {picked.length} produit{picked.length > 1 ? 's' : ''} · {totalQty} pièces · <span className="font-semibold text-carbon">{euro(total)}</span> avant remise quantité
          </p>
          <button onClick={addAll} disabled={!picked.length} className="btn btn-dark disabled:opacity-40">
            <ShoppingBag size={17} /> Tout ajouter au panier
          </button>
        </div>
        {totalQty >= QUOTE_THRESHOLD && <p className="mt-3 text-[13px]">Au-delà de {QUOTE_THRESHOLD} pièces au total, votre panier pourra être transformé en devis.</p>}
      </motion.div>
    </motion.div>
  );
}
