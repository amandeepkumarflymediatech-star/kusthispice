"use client";

import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { TextPlugin } from "gsap/TextPlugin";
import { Flip } from "gsap/Flip";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Observer } from "gsap/Observer";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Flame,
  Globe2,
  HeartHandshake,
  Leaf,
  MapPin,
  Maximize2,
  Minus,
  MoveHorizontal,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

gsap.registerPlugin(
  ScrollTrigger,
  SplitText,
  ScrambleTextPlugin,
  TextPlugin,
  Flip,
  Draggable,
  InertiaPlugin,
  Observer
);

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface TimelineMilestone {
  chapter: string;
  era: string;
  title: string;
  location: string;
  photo: string;
  photoCaption: string;
  body: string;
}

interface ArchivalPhoto {
  src: string;
  category: "1970s" | "1985" | "1987" | "family";
  year: string;
  title: string;
  caption: string;
  span: string;
  aspect: string;
}

interface HeroMosaicTile {
  id: string;
  src: string;
  alt: string;
  tag: string;
}

const INITIAL_HERO_MOSAIC: HeroMosaicTile[] = [
  {
    id: "defu",
    src: "/images/heritage/ks-maniam-bros-23-defu-lane-1985.jpg",
    alt: "K. S. Maniam Brothers Spice Mill Singapore 1985",
    tag: "1985 · 23 Defu Lane",
  },
  {
    id: "mgr",
    src: "/images/heritage/ks-maniam-meeting-mgr-singapore.jpg",
    alt: "Grandfather K.S. Maniam meeting MGR in Singapore",
    tag: "1970s · K.S. Maniam & MGR",
  },
  {
    id: "coffee",
    src: "/images/heritage/indian-coffee-house-market-street-1970s.jpg",
    alt: "Indian Coffee House Market Street Singapore",
    tag: "Market St CBD",
  },
  {
    id: "portrait",
    src: "/images/heritage/father-krish-ks-maniam-portrait-1994.jpg",
    alt: "Three generations: Krish with father K.S. Elangovan beneath K.S. Maniam portrait",
    tag: "3rd Gen · Father & Son",
  },
];

const HERITAGE_TIMELINE: TimelineMilestone[] = [
  {
    chapter: "Chapter 01",
    era: "1930s–1970s · First Generation",
    title: "Krishnaswamy Subramaniam (K.S. Maniam) · Indian Coffee House & Spice Mill",
    location: "Market Street CBD, Singapore · Mayiladuthurai Roots",
    photo: "/images/heritage/ks-maniam-meeting-mgr-singapore.jpg",
    photoCaption:
      "Grandfather Krishnaswamy Subramaniam (K.S. Maniam) welcoming iconic Tamil Nadu leader M.G. Ramachandran (MGR) during his visit to Singapore.",
    body: "Hailing from Mayiladuthurai in Tamil Nadu, founder Krishnaswamy Subramaniam (widely respected as Mr. K.S. Maniam) started in Singapore in the 1930s and simultaneously owned the iconic Indian Coffee House on Market Street (and Shanmuga Vilas) alongside K.S. Maniam Brothers spice-grinding and rice flour mills. A prominent community pillar in Singapore, he warmly hosted visiting leaders including M.G. Ramachandran (MGR).",
  },
  {
    chapter: "Chapter 02",
    era: "1979 · Second Generation",
    title: "Shri K.S. Elangovan Steps Into Leadership",
    location: "Nelson Road & Market Street, Singapore",
    photo: "/images/heritage/indian-coffee-house-market-street-1970s.jpg",
    photoCaption:
      "Grandfather K.S. Maniam inside Indian Coffee House on Market Street, Singapore (1970s).",
    body: "When grandfather Krishnaswamy Subramaniam passed away in 1979—the very year Krish was born—his son Shri K.S. Elangovan came to Singapore to take over K.S. Maniam Brothers spice factory and carry forward the family hospitality and spice legacy with steady craftsmanship.",
  },
  {
    chapter: "Chapter 03",
    era: "1985 · 23 Defu Lane, Tampines",
    title: "K.S. Maniam Brothers Mill Expansion & Auspicious First Sale",
    location: "Moved from Nelson Road to 23 Defu Lane, Tampines",
    photo: "/images/heritage/ks-maniam-bros-23-defu-lane-1985.jpg",
    photoCaption:
      "1985 opening day at 23 Defu Lane, Tampines adorned with mango-leaf garlands.",
    body: "Moving from Nelson Road into the larger dedicated spice powder factory at 23 Defu Lane, Tampines, K.S. Maniam Brothers opened amidst elders and mango-leaf garlands. By merchant custom—having a respected, well-lived businessman bless an upcoming merchant—the son of P. Govindasamy Pillai (PGP, one of Singapore's greatest Indian businessmen) purchased the inaugural 1 kg of spice from K.S. Elangovan.",
  },
  {
    chapter: "Chapter 04",
    era: "14 Sept 1987 · Cecil / Market Street CBD",
    title: "Durga Restaurant Opens in the Heart of Singapore CBD",
    location: "No. 17 Phillip Street · Market & Cecil St CBD",
    photo: "/images/heritage/durga-restaurant-newspaper-1987.jpg",
    photoCaption:
      "14 September 1987 newspaper feature celebrating Shri K.S. Elangovan opening Durga Restaurant.",
    body: "Building on over 20 years of hospitality mastery, K.S. Elangovan (Director of K.S. Maniam Brothers Spices Pvt Ltd) and partners opened Durga Restaurant at No. 17 Phillip Street in the Market Street–Cecil Street CBD district—serving traditional idli, dosa, biryani, sambar, chutneys, and curries formulated directly with our own mill's freshly ground spice blends.",
  },
  {
    chapter: "Chapter 05",
    era: "Today · Australia & 4th Generation",
    title: "Custodians of Heritage — Zero Compromise on Purity",
    location: "Noble Park, Melbourne · Passing Heritage to the 4th Generation",
    photo: "/images/heritage/father-krish-ks-maniam-portrait-1994.jpg",
    photoCaption:
      "Three generations in one frame: Krish with father Shri K.S. Elangovan beneath founder K.S. Maniam's portrait (1994).",
    body: "After stepping away due to personal convictions and building a life in Australia, Krish returned to the family craft following his father's passing two years ago—with one non-negotiable condition: 100% pure, honest spices free from undeclared fillers, built for families and shared today with his children, the fourth generation.",
  },
];

const ARCHIVAL_PHOTOS: ArchivalPhoto[] = [
  {
    src: "/images/heritage/ks-maniam-bros-23-defu-lane-1985.jpg",
    category: "1985",
    year: "1985 · 23 Defu Lane, Tampines",
    title: "K. S. Maniam Brothers Spice Mill Opening",
    caption:
      "Moving from Nelson Road into our dedicated spice powder factory at 23 Defu Lane, Tampines, adorned with mango-leaf garlands for opening day.",
    span: "md:col-span-2",
    aspect: "aspect-[16/10]",
  },
  {
    src: "/images/heritage/ks-maniam-meeting-mgr-singapore.jpg",
    category: "1970s",
    year: "1970s · Singapore Visit",
    title: "Mr. K.S. Maniam Meeting the Legendary MGR",
    caption:
      "Grandfather Krishnaswamy Subramaniam (K.S. Maniam) welcoming iconic Tamil Nadu leader M.G. Ramachandran (MGR) during his visit to Singapore.",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/indian-coffee-house-market-street-1970s.jpg",
    category: "1970s",
    year: "1970s · Market Street CBD, Singapore",
    title: "Owner of Indian Coffee House & Spice Factory",
    caption:
      "Grandfather Krishnaswamy Subramaniam at the counter of Indian Coffee House on Market Street—running the iconic restaurant alongside K.S. Maniam Bros spice mill.",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/durga-restaurant-newspaper-1987.jpg",
    category: "1987",
    year: "14 Sept 1987 · Cecil / Market Street Press Feature",
    title: "Father Opening Durga Restaurant in Singapore CBD",
    caption:
      "Newspaper coverage of father Shri K.S. Elangovan (Director, K.S. Maniam Brothers Spices Pvt Ltd) opening Durga Restaurant at Phillip St / Cecil–Market St in CBD.",
    span: "md:col-span-2",
    aspect: "aspect-[16/10]",
  },
  {
    src: "/images/heritage/pgp-first-kg-purchase-1985.jpg",
    category: "1985",
    year: "1985 · Auspicious Tradition",
    title: "PGP Family Buys the First Kilogram of Spice",
    caption:
      "Following timeless merchant custom—having a respected, well-lived businessman bless an upcoming merchant—the son of P. Govindasamy Pillai (PGP) purchases the first kilogram of spice from Shri K.S. Elangovan.",
    span: "",
    aspect: "aspect-[4/4.3]",
  },
  {
    src: "/images/heritage/elangovan-spice-grinders-1985.jpg",
    category: "1985",
    year: "1985 · K.S. Maniam Bros Mill",
    title: "Shri K.S. Elangovan at the Grinding Line",
    caption:
      "Inspecting and feeding the line of garlanded traditional spice-grinding machines inside the K.S. Maniam Bros Singapore spice mill.",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/singapore-mill-hopper-1985.jpg",
    category: "1985",
    year: "1985 · Singapore Mill Floor",
    title: "Traditional Hopper & Milling Craft at K.S. Maniam Bros",
    caption:
      "Preparing pure single-origin batches inside the K.S. Maniam Bros mill in Singapore—three generations of family milling mastery passed down to the fourth generation.",
    span: "",
    aspect: "aspect-[4/4.3]",
  },
  {
    src: "/images/heritage/ks-maniam-1970s-group-singapore.jpg",
    category: "1970s",
    year: "1970s · Singapore Heritage",
    title: "Grandfather K.S. Maniam, Family & Pioneers",
    caption:
      "An archival 1970s portrait of grandfather Krishnaswamy Subramaniam with elders, family members, and close colleagues in Singapore.",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/ks-maniam-1970s-family-seated.jpg",
    category: "1970s",
    year: "1970s · Singapore Gathering",
    title: "Multigenerational Family Council",
    caption:
      "Grandfather Krishnaswamy Subramaniam seated alongside family elders—sharing meals, business values, and community bonds.",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/family-opening-ceremony-1985.jpg",
    category: "1985",
    year: "1985 · 23 Defu Lane, Tampines",
    title: "The Family Gathering Inside the New Mill",
    caption:
      "Mothers, sisters, and children gathered on opening day inside 23 Defu Lane, Tampines after relocating from Nelson Road—spice craft as a shared family responsibility.",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/defu-lane-opening-gathering-1985.jpg",
    category: "1985",
    year: "1985 · 23 Defu Lane, Tampines",
    title: "Friends, Elders & Well-Wishers on Opening Day",
    caption:
      "Neighbours, merchants, and friends from Singapore and Tamil Nadu celebrating the 1985 relocation from Nelson Road to 23 Defu Lane, Tampines with traditional sweets.",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/ceremonial-lamp-1990.jpg",
    category: "family",
    year: "1990 · Blessing the Workspace",
    title: "Lighting the Traditional Ceremonial Lamp",
    caption:
      "Shri K.S. Elangovan with young Krish lighting the brass lamp—honoring gratitude, discipline, and honest trade.",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/father-krish-ks-maniam-portrait-1994.jpg",
    category: "family",
    year: "1994 · Generational Bond",
    title: "Father & Son Beneath Grandfather K.S. Maniam’s Portrait",
    caption:
      "Three generations in a single frame: Krish with father K.S. Elangovan beneath the framed portrait of founder Krishnaswamy Subramaniam (K.S. Maniam).",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/banana-leaf-family-meal-1980s.jpg",
    category: "family",
    year: "1980s · Mill & Hospitality",
    title: "Sharing a Traditional Banana-Leaf Meal on the Floor",
    caption:
      "Shri K.S. Elangovan and family colleagues breaking bread together beside sacks of whole spices in Singapore—keeping humble traditions alive inside the mill.",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/childhood-birthday-krish-1980s.jpg",
    category: "family",
    year: "Early 1980s · Childhood in Singapore",
    title: "Young Krish Celebrating with Family",
    caption:
      "An archival childhood portrait of young Krish seated beside his birthday cake in Singapore—memories shared today with his own children, the fourth generation.",
    span: "",
    aspect: "aspect-[4/4.3]",
  },
  {
    src: "/images/heritage/toddler-krish-telephone-1980s.jpg",
    category: "family",
    year: "Early 1980s · Childhood at Home",
    title: "Growing Up Beside the Family Spice Business",
    caption:
      "Toddler Krish at home in Singapore, growing up surrounded by the daily rhythm of calls, orders, and family kitchen life.",
    span: "",
    aspect: "aspect-[4/4.3]",
  },
  {
    src: "/images/heritage/family-home-celebration-1987.jpg",
    category: "1987",
    year: "1987 · Family Milestone",
    title: "Mother, Aunt & Young Brothers Around the 1987 Table",
    caption:
      "Captured around the Singapore dining table in 1987—where wholesome meals, blessings, and family discipline began.",
    span: "",
    aspect: "aspect-[4/3]",
  },
  {
    src: "/images/heritage/family-table-elangovan-1987.jpg",
    category: "1987",
    year: "1987 · Four Generations Remembered",
    title: "Elders, Shri K.S. Elangovan & Sons Celebrating Together",
    caption:
      "Family elders alongside Shri K.S. Elangovan and mother celebrating with their sons in 1987—the very family history Krish shares today with the fourth generation.",
    span: "",
    aspect: "aspect-[4/3]",
  },
];

const ADULTERATION_RISKS = [
  {
    title: "Undeclared Starch & Flour Fillers",
    detail:
      "Some commercial shortcuts blend inexpensive corn flour, rice flour, or wheat starch (sometimes 10% or more) into pure ground spices to inflate yield and margins without consumers noticing visually.",
  },
  {
    title: "Artificial Dyes & Industrial Colourants",
    detail:
      "Low-grade or faded chilli and turmeric batches are sometimes brightened with synthetic dyes to imitate the deep crimson or golden colour of sun-cured whole harvests.",
  },
  {
    title: "Exhausted Husk & Stem Grinding",
    detail:
      "Instead of grinding whole aromatic seeds or de-stemmed pods, residual husks or spent spice matter left after oil extraction can bulk up weight while stripping real flavour.",
  },
  {
    title: "Opaque Supply Chains & Misleading Labels",
    detail:
      "Long, multi-broker import chains make traceability hard to verify—making honest sourcing, lab testing, and single-ingredient clarity essential for home kitchens.",
  },
];

const KUSTHI_PROMISE = [
  "Three generations of spice expertise",
  "Over 80–90 years of family knowledge and craftsmanship",
  "Authentic and traditional spice formulations",
  "Zero undeclared fillers, starches, or adulterants",
  "Honesty, transparency, and ethical integrity",
  "Uncompromising cold-ground essential oil quality",
  "Respect for the health and trust of every family",
];

const PHILOSOPHY_PILLARS = [
  "No artificial colours.",
  "No artificial flavours.",
  "No adulteration or unnecessary fillers.",
  "Authenticity, purity and uncompromising quality.",
  "Respect for traditional Indian heritage.",
  "Encouraging healthier eating and living.",
];

const CRAFT_STEPS = [
  {
    step: "01",
    icon: Leaf,
    title: "Harvest at Peak Oil",
    detail:
      "Partnering directly with trusted spice growers across Tamil Nadu, Andhra Pradesh, Kerala, Rajasthan, and Sri Lanka at harvest maturity.",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "Sun-Dry & Clean",
    detail:
      "Natural sun-drying followed by multi-stage gravity cleaning removes stalks, dust, and inert matter prior to roasting.",
  },
  {
    step: "03",
    icon: Flame,
    title: "Slow Roast & Cold Mill",
    detail:
      "Small batches are roasted gently and milled below 35°C so delicate aromatics, curcuminoids, and piperine never scorch.",
  },
  {
    step: "04",
    icon: ShieldCheck,
    title: "Lab Test & Seal Fresh",
    detail:
      "Every batch passes moisture and microbiological testing before sealing directly into airtight 100g and 200g pantry jars.",
  },
];

const ORIGINS = [
  {
    region: "Tamil Nadu & Andhra Pradesh",
    badge: "Southern Spice Belt",
    spices: [
      "Turmeric Powder",
      "Chilli Powder – Mild & Ultra Hot",
      "Sambar Powder",
      "Chettinad & Madras Curry Powders",
    ],
    href: "/collections/traditional-indian-spice-blends",
    note: "Rooted in our Mayiladuthurai heritage: high-curcumin turmeric fingers and sun-cured Guntur chillies rich in natural colour and balanced heat.",
  },
  {
    region: "Kerala & Western Ghats",
    badge: "Malabar Estates",
    spices: [
      "Black Pepper Powder",
      "Coarse Ground Black Pepper",
      "Dry Ginger Powder",
    ],
    href: "/collections/crushed-coarse-ground-spices",
    note: "Bold estate peppercorns and pungent sun-dried ginger milled to lock in bright, lingering warmth.",
  },
  {
    region: "Gujarat, Rajasthan & Sri Lanka",
    badge: "Aromatic Seed & Bark Belt",
    spices: [
      "Cumin Powder",
      "Coriander Powder",
      "Fennel Powder",
      "Ceylon Cinnamon Powder",
    ],
    href: "/collections/pure-ground-spices",
    note: "Citrusy coriander, earthy roasted cumin, cool green fennel, and true low-coumarin Ceylon cinnamon.",
  },
];

const HERO_MOTTO_PHRASES = [
  "1930s Singapore · K.S. Maniam Brothers Spice Factory",
  "1985 · Moved from Nelson Rd to 23 Defu Lane, Tampines",
  "1987 · Durga Restaurant Culinary R&D · CBD Singapore",
  "Today in Melbourne · Pure Spices, Zero Fillers, 4th Gen",
];

export function AboutStoryClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const spineFillRef = useRef<HTMLDivElement>(null);
  const craftLineRef = useRef<HTMLDivElement>(null);
  const galleryGridRef = useRef<HTMLDivElement>(null);
  const reelWrapRef = useRef<HTMLDivElement>(null);
  const reelTrackRef = useRef<HTMLDivElement>(null);
  const stageFrameRef = useRef<HTMLDivElement>(null);
  const stageCaptionRef = useRef<HTMLParagraphElement>(null);
  const lightboxBodyRef = useRef<HTMLDivElement>(null);
  const mottoRef = useRef<HTMLSpanElement>(null);
  const closingMantraRef = useRef<HTMLParagraphElement>(null);
  const interactiveSplitTextRef = useRef<HTMLDivElement>(null);
  const interactiveSplitObjRef = useRef<SplitText | null>(null);
  const interactiveSplitAnimRef = useRef<gsap.core.Tween | null>(null);
  const accessibleDupRef = useRef<HTMLDivElement>(null);

  const mosaicFlipStateRef = useRef<Flip.FlipState | null>(null);
  const galleryFlipStateRef = useRef<Flip.FlipState | null>(null);

  const [activeSplitMode, setActiveSplitMode] = useState<
    "chars" | "words" | "lines" | null
  >(null);
  const [mosaicTiles, setMosaicTiles] = useState<HeroMosaicTile[]>(
    INITIAL_HERO_MOSAIC
  );
  const [activeEraIndex, setActiveEraIndex] = useState(0);
  const [archiveFilter, setArchiveFilter] = useState<
    "all" | "1970s" | "1985" | "1987" | "family"
  >("all");
  const [archiveReversed, setArchiveReversed] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredPhotos = useMemo(() => {
    const base =
      archiveFilter === "all"
        ? ARCHIVAL_PHOTOS
        : ARCHIVAL_PHOTOS.filter((p) => p.category === archiveFilter);
    return archiveReversed ? [...base].reverse() : base;
  }, [archiveFilter, archiveReversed]);

  // Trigger Flip animation when hero mosaic tile positions swap
  const handleSwapMosaic = () => {
    mosaicFlipStateRef.current = Flip.getState(".hero-mosaic-tile");
    setMosaicTiles((prev) => {
      const next = [...prev];
      const first = next.shift();
      if (first) next.push(first);
      return next;
    });
  };

  useIsomorphicLayoutEffect(() => {
    if (!mosaicFlipStateRef.current) return;
    const state = mosaicFlipStateRef.current;
    mosaicFlipStateRef.current = null;
    Flip.from(state, {
      duration: 0.65,
      ease: "power2.inOut",
      stagger: 0.04,
      scale: true,
    });
  }, [mosaicTiles]);

  // Trigger Flip animation when archival photos swap or filter changes
  const handleFilterChange = (
    nextFilter: "all" | "1970s" | "1985" | "1987" | "family"
  ) => {
    if (galleryGridRef.current) {
      galleryFlipStateRef.current = Flip.getState(
        galleryGridRef.current.querySelectorAll(".archive-card")
      );
    }
    setArchiveFilter(nextFilter);
  };

  const handleToggleReverseArchive = () => {
    if (galleryGridRef.current) {
      galleryFlipStateRef.current = Flip.getState(
        galleryGridRef.current.querySelectorAll(".archive-card")
      );
    }
    setArchiveReversed((prev) => !prev);
  };

  useIsomorphicLayoutEffect(() => {
    if (!galleryFlipStateRef.current) return;
    const state = galleryFlipStateRef.current;
    galleryFlipStateRef.current = null;
    Flip.from(state, {
      duration: 0.65,
      ease: "power2.inOut",
      stagger: 0.025,
      absoluteOnLeave: false,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { opacity: 0, scale: 0.96, y: 16 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.03,
            clearProps: "transform,opacity",
          }
        ),
    });
    ScrollTrigger.refresh();
  }, [archiveFilter, archiveReversed]);

  // TextPlugin update whenever active era photo changes on the sticky stage
  useEffect(() => {
    const el = stageCaptionRef.current;
    if (!el) return;
    const targetCaption =
      HERITAGE_TIMELINE[activeEraIndex]?.photoCaption || "";
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      el.textContent = targetCaption;
      return;
    }
    const tween = gsap.to(el, {
      duration: 0.85,
      text: { value: targetCaption, delimiter: " " },
      ease: "none",
    });
    return () => {
      tween.kill();
    };
  }, [activeEraIndex]);

  // SplitText animations for all Archival Cards (Titles + Captions including MGR!)
  useEffect(() => {
    const grid = galleryGridRef.current;
    if (!grid) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const splits: SplitText[] = [];
    const ctx = gsap.context(() => {
      const titles = gsap.utils.toArray<HTMLElement>(
        grid.querySelectorAll(".archive-split-title")
      );
      titles.forEach((title) => {
        const split = SplitText.create(title, {
          type: "words,lines",
          mask: "words",
          autoSplit: true,
        });
        splits.push(split);
        gsap.from(split.words, {
          yPercent: 105,
          opacity: 0,
          duration: 0.5,
          stagger: 0.03,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: title,
            start: "top 92%",
            once: true,
          },
        });
      });

      const captions = gsap.utils.toArray<HTMLElement>(
        grid.querySelectorAll(".archive-split-caption")
      );
      captions.forEach((cap) => {
        const split = SplitText.create(cap, {
          type: "lines,words",
          mask: "lines",
          autoSplit: true,
        });
        splits.push(split);
        gsap.from(split.lines, {
          yPercent: 100,
          opacity: 0,
          duration: 0.52,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: cap,
            start: "top 94%",
            once: true,
          },
        });
      });
    }, grid);

    return () => {
      splits.forEach((s) => s.revert());
      ctx.revert();
    };
  }, [archiveFilter]);

  // Draggable + InertiaPlugin interactive filmstrip + Observer swipe gestures
  useEffect(() => {
    const wrap = reelWrapRef.current;
    const track = reelTrackRef.current;
    if (!wrap || !track) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const updateBounds = () => {
      const maxScroll = Math.max(0, track.scrollWidth - wrap.clientWidth);
      return { minX: -maxScroll, maxX: 0 };
    };

    const draggables = Draggable.create(track, {
      type: "x",
      bounds: updateBounds(),
      inertia: true,
      edgeResistance: 0.72,
      throwResistance: 1400,
      dragClickables: true,
    });

    const onResize = () => {
      draggables[0]?.applyBounds(updateBounds());
    };
    window.addEventListener("resize", onResize);

    // Observer allows horizontal wheel/touchpad/swipe flicks over the reel
    const reelObserver = Observer.create({
      target: wrap,
      type: "touch,pointer",
      lockAxis: true,
      onLeft: (self) => {
        const currentX = Number(gsap.getProperty(track, "x")) || 0;
        const { minX } = updateBounds();
        const nextX = Math.max(minX, currentX - Math.max(180, Math.abs(self.deltaX)));
        gsap.to(track, { x: nextX, duration: 0.55, ease: "power2.out" });
      },
      onRight: (self) => {
        const currentX = Number(gsap.getProperty(track, "x")) || 0;
        const { maxX } = updateBounds();
        const nextX = Math.min(maxX, currentX + Math.max(180, Math.abs(self.deltaX)));
        gsap.to(track, { x: nextX, duration: 0.55, ease: "power2.out" });
      },
    });

    // Observer on the sticky Heritage Stage allows touch/pointer swiping eras
    let stageObserver: Observer | null = null;
    if (stageFrameRef.current) {
      stageObserver = Observer.create({
        target: stageFrameRef.current,
        type: "touch,pointer",
        lockAxis: true,
        tolerance: 25,
        onLeft: () =>
          setActiveEraIndex((prev) => (prev + 1) % HERITAGE_TIMELINE.length),
        onRight: () =>
          setActiveEraIndex(
            (prev) =>
              (prev - 1 + HERITAGE_TIMELINE.length) % HERITAGE_TIMELINE.length
          ),
      });
    }

    return () => {
      window.removeEventListener("resize", onResize);
      draggables.forEach((d) => d.kill());
      reelObserver.kill();
      if (stageObserver) stageObserver.kill();
    };
  }, []);

  // Keyboard & Observer swipe navigation for archival lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);

    let lbObserver: Observer | null = null;
    if (lightboxBodyRef.current) {
      lbObserver = Observer.create({
        target: lightboxBodyRef.current,
        type: "touch,pointer",
        lockAxis: true,
        tolerance: 25,
        onLeft: () =>
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % filteredPhotos.length
          ),
        onRight: () =>
          setLightboxIndex((prev) =>
            prev === null
              ? null
              : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
          ),
      });
    }

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (lbObserver) lbObserver.kill();
    };
  }, [lightboxIndex, filteredPhotos.length]);

  // Master GSAP + SplitText (Chars/Words/Lines) + ScrambleText + TextPlugin + ScrollTrigger
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let cancelled = false;
    let ctx: gsap.Context | null = null;
    const splits: SplitText[] = [];

    const setupAnimations = () => {
      if (cancelled || !root) return;

      ctx = gsap.context(() => {
        // 1. SplitText Hero Headline (Characters + Words + Lines)
        const heroHeading = root.querySelector(".split-hero-chars");
        if (heroHeading) {
          const heroSplit = SplitText.create(heroHeading, {
            type: "chars,words,lines",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              return gsap.from(self.chars, {
                yPercent: 110,
                opacity: 0,
                duration: 0.65,
                stagger: 0.012,
                ease: "power3.out",
                clearProps: "transform,opacity",
              });
            },
          });
          splits.push(heroSplit);
        }

        // 3. SplitText Hero Lead Paragraph (Lines reveal)
        const heroLead = root.querySelector(".split-hero-lines");
        if (heroLead) {
          const leadSplit = SplitText.create(heroLead, {
            type: "lines,words",
            mask: "lines",
            deepSlice: true,
            autoSplit: true,
            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 105,
                opacity: 0,
                duration: 0.65,
                stagger: 0.09,
                delay: 0.25,
                ease: "power3.out",
                clearProps: "transform,opacity",
              });
            },
          });
          splits.push(leadSplit);
        }

        gsap.fromTo(
          ".hero-rule",
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.7,
            transformOrigin: "left center",
            ease: "power3.out",
          }
        );
        gsap.fromTo(
          ".hero-action",
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            delay: 0.38,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform,opacity",
          }
        );
        gsap.fromTo(
          ".hero-mosaic-tile",
          { y: 26, scale: 0.96, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.6,
            delay: 0.18,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
        gsap.to(".hero-mosaic-wrap", {
          y: -24,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "bottom top",
            scrub: 0.5,
          },
        });

        // 4. ScrambleTextPlugin on Hero Eyebrow, KPI Metrics, and Chapter Eyebrows
        gsap.utils.toArray<HTMLElement>(".scramble-hero").forEach((el) => {
          const targetText = el.dataset.scramble || el.textContent || "";
          gsap.to(el, {
            duration: 1.05,
            scrambleText: {
              text: targetText,
              chars: "upperCase",
              revealDelay: 0.12,
              speed: 0.55,
            },
          });
        });

        gsap.utils.toArray<HTMLElement>(".scramble-scroll").forEach((el) => {
          const targetText = el.dataset.scramble || el.textContent || "";
          ScrollTrigger.create({
            trigger: el,
            start: "top 90%",
            once: true,
            onEnter: () => {
              gsap.to(el, {
                duration: 0.95,
                scrambleText: {
                  text: targetText,
                  chars: "upperCase",
                  revealDelay: 0.08,
                  speed: 0.6,
                },
              });
            },
          });
        });

        // 5. TextPlugin Dynamic Phrase Replacement in Hero Ribbon
        if (mottoRef.current) {
          const mottoTl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
          HERO_MOTTO_PHRASES.forEach((phrase) => {
            mottoTl
              .to(mottoRef.current, {
                duration: 1.15,
                text: { value: phrase, delimiter: "" },
                ease: "none",
              })
              .to({}, { duration: 2.3 });
          });
        }

        if (closingMantraRef.current) {
          const finalText =
            closingMantraRef.current.dataset.text ||
            closingMantraRef.current.textContent ||
            "";
          closingMantraRef.current.textContent = "";
          ScrollTrigger.create({
            trigger: closingMantraRef.current,
            start: "top 88%",
            once: true,
            onEnter: () => {
              gsap.to(closingMantraRef.current, {
                duration: 1.4,
                text: { value: finalText, delimiter: "" },
                ease: "none",
              });
            },
          });
        }

        // 6. SplitText ScrollTrigger Words reveal on Section Titles
        gsap.utils.toArray<HTMLElement>(".split-scroll-words").forEach((heading) => {
          const split = SplitText.create(heading, {
            type: "words,lines",
            mask: "words",
            autoSplit: true,
          });
          splits.push(split);

          gsap.from(split.words, {
            yPercent: 110,
            opacity: 0,
            duration: 0.55,
            stagger: 0.035,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: heading,
              start: "top 90%",
              once: true,
            },
          });
        });

        // 7. SplitText ScrollTrigger Lines reveal on Body, Quotes & Timeline Stories
        gsap.utils.toArray<HTMLElement>(".split-scroll-lines").forEach((para) => {
          const split = SplitText.create(para, {
            type: "lines,words",
            mask: "lines",
            deepSlice: true,
            autoSplit: true,
          });
          splits.push(split);

          gsap.from(split.lines, {
            yPercent: 105,
            opacity: 0,
            duration: 0.58,
            stagger: 0.07,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: para,
              start: "top 90%",
              once: true,
            },
          });
        });

        // 8. Scrollytelling Timeline vertical gold spine + active era sync
        if (spineFillRef.current) {
          gsap.fromTo(
            spineFillRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              transformOrigin: "top center",
              scrollTrigger: {
                trigger: ".timeline-rail",
                start: "top 72%",
                end: "bottom 65%",
                scrub: 0.25,
              },
            }
          );
        }

        gsap.utils.toArray<HTMLElement>(".timeline-step-card").forEach((card, idx) => {
          ScrollTrigger.create({
            trigger: card,
            start: "top 58%",
            end: "bottom 42%",
            onEnter: () => setActiveEraIndex(idx),
            onEnterBack: () => setActiveEraIndex(idx),
          });
        });

        // 9. Staggered reveal for non-text grids and craft line
        gsap.utils.toArray<HTMLElement>(".stagger-group").forEach((group) => {
          const items = group.querySelectorAll(".stagger-item");
          if (items.length === 0) return;
          gsap.fromTo(
            items,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              stagger: 0.055,
              ease: "power2.out",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: group, start: "top 88%", once: true },
            }
          );
        });

        if (craftLineRef.current) {
          gsap.fromTo(
            craftLineRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              transformOrigin: "left center",
              scrollTrigger: {
                trigger: "#chapter-craft",
                start: "top 78%",
                end: "top 40%",
                scrub: 0.3,
              },
            }
          );
        }

        // 10. Accessible text by duplication (aria: "hidden" + sine.out word stagger)
        if (accessibleDupRef.current) {
          const accSplit = SplitText.create(accessibleDupRef.current, {
            type: "words",
            aria: "hidden",
          });
          splits.push(accSplit);

          gsap.from(accSplit.words, {
            opacity: 0,
            duration: 2,
            ease: "sine.out",
            stagger: 0.1,
            clearProps: "opacity",
            scrollTrigger: {
              trigger: accessibleDupRef.current,
              start: "top 90%",
              once: true,
            },
          });
        }

        ScrollTrigger.refresh();
      }, root);
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(setupAnimations).catch(setupAnimations);
    } else {
      setupAnimations();
    }

    return () => {
      cancelled = true;
      splits.forEach((s) => s.revert());
      if (ctx) ctx.revert();
    };
  }, []);

  // Interactive SplitText Showcase (Characters / Words / Lines + resize revert)
  useEffect(() => {
    const el = interactiveSplitTextRef.current;
    if (!el) return;

    let cancelled = false;
    const setupInteractiveSplit = () => {
      if (cancelled || !interactiveSplitTextRef.current) return;
      interactiveSplitAnimRef.current?.revert();
      interactiveSplitObjRef.current?.revert();
      interactiveSplitObjRef.current = SplitText.create(
        interactiveSplitTextRef.current,
        { type: "chars,words,lines" }
      );
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(setupInteractiveSplit).catch(setupInteractiveSplit);
    } else {
      setupInteractiveSplit();
    }

    window.addEventListener("resize", setupInteractiveSplit);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", setupInteractiveSplit);
      interactiveSplitAnimRef.current?.revert();
      interactiveSplitObjRef.current?.revert();
    };
  }, []);

  const triggerInteractiveSplit = (mode: "chars" | "words" | "lines") => {
    const split = interactiveSplitObjRef.current;
    if (!split) return;
    setActiveSplitMode(mode);
    interactiveSplitAnimRef.current?.revert();

    if (mode === "chars") {
      interactiveSplitAnimRef.current = gsap.from(split.chars, {
        x: 150,
        opacity: 0,
        duration: 0.7,
        ease: "power4",
        stagger: 0.04,
      });
    } else if (mode === "words") {
      interactiveSplitAnimRef.current = gsap.from(split.words, {
        y: -100,
        opacity: 0,
        rotation: "random(-80, 80)",
        duration: 0.7,
        ease: "back",
        stagger: 0.15,
      });
    } else {
      interactiveSplitAnimRef.current = gsap.from(split.lines, {
        rotationX: -100,
        transformOrigin: "50% 50% -160px",
        opacity: 0,
        duration: 0.8,
        ease: "power3",
        stagger: 0.25,
      });
    }
  };

  const currentMilestone =
    HERITAGE_TIMELINE[activeEraIndex] ?? HERITAGE_TIMELINE[0];
  const activeLightboxPhoto =
    lightboxIndex !== null ? filteredPhotos[lightboxIndex] ?? null : null;

  return (
    <div ref={rootRef} data-gsap-skip className="bg-white text-[#111111] relative">
      {/* 1. Editorial Manifesto Hero + Flip Mosaic on Pure White */}
      <section className="hero-section relative bg-white overflow-hidden">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#8A5C2E]">
                <span className="hero-rule h-px w-8 bg-[#8A5C2E] inline-block" />
                <span
                  className="scramble-hero"
                  data-scramble="THREE GENERATIONS · SINCE THE 1930S"
                >
                  Three Generations · Since the 1930s
                </span>
              </div>

              <h1 className="split-hero-chars font-serif-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.06] text-[#111111] tracking-tight">
                Three Generations of Expertise. A Legacy of Purity. A Promise of Integrity.
              </h1>

              <p className="split-hero-lines max-w-2xl text-sm sm:text-base leading-relaxed text-[#555555]">
                Whilst Kusthi may be a new name on Australian kitchen shelves, we are not a newly arrived spice start-up. Behind every jar stands 80–90 years of family spice craftsmanship spanning vegetarian restaurant R&amp;D kitchens and spice mills from Mayiladuthurai, Tamil Nadu and 1930s Singapore to families across Australia today.
              </p>

              {/* TextPlugin Kinetic Lineage Replacement Ticker */}
              <div className="pt-1 flex items-center gap-2.5 text-xs font-semibold text-[#111111]">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#8A5C2E] shrink-0" />
                <span ref={mottoRef} className="text-[#8A5C2E] tracking-wide">
                  1930s Singapore · K.S. Maniam Brothers Spice Factory
                </span>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href="#chapter-heritage"
                  className="hero-action inline-flex items-center gap-2 rounded-full bg-[#111111] hover:bg-black px-6 py-3 text-xs font-bold text-white transition-colors"
                >
                  Begin the 90-Year Story <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="#heritage-archive"
                  className="hero-action inline-flex items-center gap-2 rounded-full border border-[#DDDDDD] hover:border-[#111111] bg-white px-6 py-3 text-xs font-semibold text-[#111111] transition-colors"
                >
                  Explore 1985 Singapore Archive
                </a>
                <Link
                  href="/collections/products"
                  className="hero-action inline-flex items-center gap-1.5 px-2 py-2 text-xs font-bold text-[#8A5C2E] hover:text-[#111111] transition-colors"
                >
                  Browse All 15 Spices →
                </Link>
              </div>
            </div>

            {/* Flip-Interactive 2x2 Historical Photo Mosaic */}
            <div className="hero-mosaic-wrap lg:col-span-5 space-y-3">
              <div className="grid grid-cols-2 gap-4">
                {mosaicTiles.map((tile) => (
                  <a
                    key={tile.id}
                    data-flip-id={`mosaic-${tile.id}`}
                    href="#heritage-archive"
                    className="hero-mosaic-tile group relative rounded-2xl bg-white aspect-[4/3.5] flex items-center justify-center overflow-hidden"
                  >
                    <img
                      src={tile.src}
                      alt={tile.alt}
                      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 via-black/20 to-transparent pointer-events-none" />
                    <span className="absolute bottom-2.5 left-2.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      {tile.tag}
                    </span>
                  </a>
                ))}
              </div>
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={handleSwapMosaic}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8A5C2E] hover:text-[#111111] transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  Swap Frame Positions
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Borderless ScrambleText Heritage Metrics */}
      <section className="metrics-band bg-white border-y border-[#F0F0F0]">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-8 sm:py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="metric-cell space-y-1">
            <div
              className="scramble-scroll font-serif-display text-3xl sm:text-4xl font-bold text-[#111111]"
              data-scramble="80–90 Yrs"
            >
              80–90 Yrs
            </div>
            <div className="text-xs font-bold text-[#111111]">
              Family Spice Craftsmanship
            </div>
            <div className="text-[11px] text-[#666666]">
              Three generations since the 1930s
            </div>
          </div>

          <div className="metric-cell space-y-1">
            <div
              className="scramble-scroll font-serif-display text-3xl sm:text-4xl font-bold text-[#111111]"
              data-scramble="1985"
            >
              1985
            </div>
            <div className="text-xs font-bold text-[#111111]">
              23 Defu Lane, Tampines
            </div>
            <div className="text-[11px] text-[#666666]">
              Relocated from Nelson Rd, Singapore
            </div>
          </div>

          <div className="metric-cell space-y-1">
            <div
              className="scramble-scroll font-serif-display text-3xl sm:text-4xl font-bold text-[#111111]"
              data-scramble="0%"
            >
              0%
            </div>
            <div className="text-xs font-bold text-[#111111]">
              Undeclared Fillers or Dyes
            </div>
            <div className="text-[11px] text-[#666666]">
              No corn flour, rice flour, or synthetic colour
            </div>
          </div>

          <div className="metric-cell space-y-1">
            <div
              className="scramble-scroll font-serif-display text-3xl sm:text-4xl font-bold text-[#111111]"
              data-scramble="ISO 22000"
            >
              ISO 22000
            </div>
            <div className="text-xs font-bold text-[#111111]">
              &amp; HACCP Certified
            </div>
            <div className="text-[11px] text-[#666666]">
              FSSAI Lic. 12426998000235 · Melbourne Ready
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 01 · Scrollytelling Heritage Timeline with Observer Swipe Stage */}
      <section
        id="chapter-heritage"
        className="bg-white mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-16 sm:py-22 space-y-12"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F0F0F0] pb-6">
          <div className="space-y-2 max-w-2xl">
            <div
              className="scramble-scroll text-[11px] font-bold uppercase tracking-[0.22em] text-[#8A5C2E]"
              data-scramble="CHAPTER 01 · CUSTODIANS SINCE 1930S"
            >
              Chapter 01 · Custodians Since 1930s
            </div>
            <h2 className="split-scroll-words font-serif-display text-2xl sm:text-4xl font-bold text-[#111111] leading-tight">
              Over 80–90 Years of Spice Milling &amp; Formulation Mastery
            </h2>
          </div>
          <p className="split-scroll-lines text-xs sm:text-sm text-[#666666] max-w-md leading-relaxed">
            Both grandfather K.S. Maniam and father Shri K.S. Elangovan ran vegetarian restaurants that acted as live R&amp;D centres for our mill&apos;s own masala powders.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Left Photo Stage (swipeable with GSAP Observer + TextPlugin caption) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            <div
              ref={stageFrameRef}
              className="relative aspect-[4/3] w-full rounded-2xl bg-white overflow-hidden cursor-ew-resize select-none"
            >
              {HERITAGE_TIMELINE.map((step, idx) => (
                <img
                  key={step.chapter}
                  src={step.photo}
                  alt={step.title}
                  className={`absolute inset-0 h-full w-full object-cover object-top transition-all duration-700 ${
                    idx === activeEraIndex
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-105 pointer-events-none"
                  }`}
                />
              ))}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 pt-12 text-white">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-[#E3B967]">
                  <span>{currentMilestone.chapter} / 05</span>
                  <span>{currentMilestone.location}</span>
                </div>
                <p
                  ref={stageCaptionRef}
                  className="mt-1 text-xs font-medium text-white/95 leading-snug min-h-[2.2rem]"
                >
                  {currentMilestone.photoCaption}
                </p>
              </div>
            </div>

            <div className="pt-1 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                  {currentMilestone.era}
                </span>
                <div className="flex items-center gap-1.5">
                  {HERITAGE_TIMELINE.map((item, idx) => (
                    <button
                      key={item.chapter}
                      type="button"
                      onClick={() => setActiveEraIndex(idx)}
                      aria-label={`Highlight ${item.era}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeEraIndex
                          ? "w-6 bg-[#111111]"
                          : "w-2 bg-[#D4D4D4] hover:bg-[#8A5C2E]"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="split-scroll-lines text-xs text-[#666666] leading-relaxed">
                Hailing from Mayiladuthurai, Tamil Nadu alongside respected kin such as Mr. Bhaskaran of Pattu Masala, three generations built this craft by hand—shared today with the fourth generation.
              </p>
            </div>
          </div>

          {/* Right Open Narrative Rail with Scrubbed Spine + SplitText bodies */}
          <div className="timeline-rail lg:col-span-7 relative pl-7 sm:pl-10 space-y-10">
            <div className="absolute left-[9px] sm:left-[13px] top-2 bottom-2 w-[1.5px] bg-[#ECECEC] overflow-hidden">
              <div
                ref={spineFillRef}
                className="w-full h-full bg-gradient-to-b from-[#8A5C2E] via-[#E3B967] to-[#111111] origin-top scale-y-0"
              />
            </div>

            {HERITAGE_TIMELINE.map((item, idx) => {
              const isFocused = idx === activeEraIndex;
              return (
                <article
                  key={item.era}
                  onMouseEnter={() => setActiveEraIndex(idx)}
                  className={`timeline-step-card relative pb-8 border-b border-[#F2F2F2] last:border-b-0 transition-opacity duration-300 ${
                    isFocused ? "opacity-100" : "opacity-65 hover:opacity-100"
                  }`}
                >
                  <span
                    className={`absolute -left-[29px] sm:-left-[35px] top-1 flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold transition-colors ${
                      isFocused
                        ? "bg-[#111111] text-[#E3B967]"
                        : "bg-[#F2F2F2] text-[#666666]"
                    }`}
                  >
                    {idx + 1}
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A5C2E]">
                      {item.era}
                    </span>
                    <span className="text-[11px] font-medium text-[#888888]">
                      {item.chapter}
                    </span>
                  </div>
                  <h3 className="split-scroll-words font-serif-display text-xl sm:text-2xl font-bold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="split-scroll-lines mt-2.5 text-sm text-[#555555] leading-relaxed">
                    {item.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chapter 02 · Personal Conviction & Oath */}
      <section
        id="chapter-conviction"
        className="bg-white border-t border-[#F0F0F0]"
      >
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-16 sm:py-22 space-y-12">
          <div className="max-w-2xl space-y-2">
            <div
              className="scramble-scroll text-[11px] font-bold uppercase tracking-[0.22em] text-[#8A5C2E]"
              data-scramble="CHAPTER 02 · TURNING POINT"
            >
              Chapter 02 · Turning Point
            </div>
            <h2 className="split-scroll-words font-serif-display text-2xl sm:text-4xl font-bold text-[#111111] leading-tight">
              Faith, Conviction &amp; Returning With Integrity
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-6 space-y-4">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
                Why I Walked Away
              </div>
              <h3 className="split-scroll-words font-serif-display text-2xl sm:text-3xl font-bold text-[#111111] leading-snug">
                Refusing 10% Fillers — Even When Industry Norms Accepted It
              </h3>
              <p className="split-scroll-lines text-sm sm:text-base text-[#555555] leading-relaxed">
                Growing up inside the commercial spice trade, I saw firsthand how industry norms often allowed pure spices to be stretched with inexpensive fillers such as corn flour or rice flour—for example, chilli powder formulated at 90% chilli and 10% filler. Though widely accepted commercially at the time, it conflicted deeply with my Christian faith and my conviction that financial gain should never come at the expense of honesty and doing what is right.
              </p>
              <p className="split-scroll-lines text-sm sm:text-base text-[#555555] leading-relaxed">
                Those differences in business philosophy led me to step away from the family business and build an independent path in Australia—establishing my own driving instruction business and other ventures grounded in personal trust and integrity.
              </p>
            </div>

            <div className="lg:col-span-6 lg:border-l lg:border-[#EEEEEE] lg:pl-12 space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
                <HeartHandshake className="w-4 h-4" />
                Returning to My Roots
              </div>
              <h3 className="split-scroll-words font-serif-display text-2xl sm:text-3xl font-bold text-[#111111] leading-snug">
                “Not Just Another Commodity — A Promise That Enters Your Family’s Home”
              </h3>
              <p className="split-scroll-lines text-sm sm:text-base text-[#555555] leading-relaxed">
                Following my father’s passing two years ago, my mother invited me back to continue our family’s traditional spice legacy. I agreed on one unbreakable condition: every spice we craft must be pure, authentic, and completely free from undeclared fillers and adulterants.
              </p>
              <blockquote className="split-scroll-lines border-l-2 border-[#111111] pl-5 py-1 text-sm sm:text-base italic text-[#111111] leading-relaxed">
                “As a father, I would never knowingly serve adulterated spices to my own children. Therefore, I believe I have an equal moral responsibility to provide our customers with the exact same standard of purity and quality that I expect for my own family.”
              </blockquote>
            </div>
          </div>

          {/* Interactive 3D SplitText Demo: Characters / Words / Lines */}
          <div className="pt-10 border-t border-[#F0F0F0] space-y-5 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
                Interactive Heritage Creed · Click to Animate
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { key: "chars", label: "Characters" },
                    { key: "words", label: "Words" },
                    { key: "lines", label: "Lines" },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => triggerInteractiveSplit(btn.key)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      activeSplitMode === btn.key
                        ? "bg-[#111111] text-white"
                        : "bg-white border border-[#E5E5E5] text-[#111111] hover:border-[#111111]"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="[perspective:500px] py-2">
              <div
                ref={interactiveSplitTextRef}
                className="font-serif-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.2] text-[#111111] max-w-4xl"
              >
                Pure spices milled without shortcuts, protecting family trust across every generation.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 03 · Interactive Draggable+Inertia Reel + Flip Gallery + SplitText Captions */}
      <section
        id="heritage-archive"
        className="bg-white border-t border-[#F0F0F0] mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-16 sm:py-22 space-y-12"
      >
        {/* Draggable + InertiaPlugin + Observer Heritage Strip */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <div
                className="scramble-scroll text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]"
                data-scramble="DRAG OR FLICK ARCHIVAL REEL"
              >
                Drag or Flick Archival Reel
              </div>
              <h2 className="split-scroll-words font-serif-display text-2xl sm:text-3xl font-bold text-[#111111]">
                Singapore Memory Filmstrip
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#666666]">
              <MoveHorizontal className="w-4 h-4 text-[#8A5C2E]" />
              Drag, throw with momentum, or swipe horizontally
            </span>
          </div>

          <div
            ref={reelWrapRef}
            className="relative overflow-hidden cursor-grab active:cursor-grabbing py-2 select-none"
          >
            <div ref={reelTrackRef} className="inline-flex gap-5 pr-12">
              {ARCHIVAL_PHOTOS.slice(0, 8).map((item, idx) => (
                <div
                  key={`reel-${item.src}`}
                  onClick={() => {
                    setArchiveFilter("all");
                    setArchiveReversed(false);
                    setLightboxIndex(idx);
                  }}
                  className="w-[260px] sm:w-[300px] shrink-0 group cursor-pointer"
                >
                  <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-white">
                    <img
                      src={item.src}
                      alt={item.title}
                      draggable={false}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="pt-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A5C2E]">
                      {item.year}
                    </div>
                    <div className="font-serif-display text-sm font-bold text-[#111111] truncate">
                      {item.title}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Full Gallery with Flip Swap + SplitText Animated Titles & Captions */}
        <div className="space-y-8 pt-6 border-t border-[#F0F0F0]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div
                className="scramble-scroll text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]"
                data-scramble={`CHAPTER 03 · ${ARCHIVAL_PHOTOS.length} RESTORED PRINTS`}
              >
                Chapter 03 · {ARCHIVAL_PHOTOS.length} Restored Prints
              </div>
              <h2 className="split-scroll-words font-serif-display text-2xl sm:text-4xl font-bold text-[#111111]">
                Singapore Culinary &amp; Spice Mill Archive (1970s–1994)
              </h2>
              <p className="split-scroll-lines text-xs sm:text-sm text-[#666666]">
                Market St · Cecil St · Nelson Rd · 23 Defu Lane, Tampines · Click any photograph to inspect full screen.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: "all" as const, label: `All (${ARCHIVAL_PHOTOS.length})` },
                { key: "1970s" as const, label: "1970s Pioneers" },
                { key: "1985" as const, label: "1985 Defu Lane Mill" },
                { key: "1987" as const, label: "1987 CBD & Family" },
                { key: "family" as const, label: "Childhood & Generations" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleFilterChange(tab.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    archiveFilter === tab.key
                      ? "bg-[#111111] text-white"
                      : "bg-white border border-[#E5E5E5] text-[#555555] hover:border-[#111111] hover:text-[#111111]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <button
                type="button"
                onClick={handleToggleReverseArchive}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white hover:border-[#111111] px-3.5 py-1.5 text-xs font-semibold text-[#8A5C2E] hover:text-[#111111] transition-colors"
              >
                <ArrowLeftRight className="w-3 h-3" />
                {archiveReversed ? "Chronological" : "Swap Order"}
              </button>
            </div>
          </div>

          <div
            ref={galleryGridRef}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-10"
          >
            {filteredPhotos.map((photo, index) => (
              <figure
                key={photo.src}
                data-flip-id={`card-${photo.src}`}
                onClick={() => setLightboxIndex(index)}
                className={`archive-card group cursor-pointer bg-white flex flex-col ${
                  archiveFilter === "all" && !archiveReversed ? photo.span : ""
                }`}
              >
                <div
                  className={`relative w-full ${
                    archiveFilter === "all" && !archiveReversed
                      ? photo.aspect
                      : "aspect-[4/3]"
                  } rounded-xl bg-white overflow-hidden`}
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <figcaption className="pt-3.5 space-y-1 flex-1">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A5C2E]">
                    {photo.year}
                  </div>
                  <h3 className="archive-split-title font-serif-display text-lg font-bold text-[#111111] group-hover:text-[#8A5C2E] transition-colors">
                    {photo.title}
                  </h3>
                  <p className="archive-split-caption text-xs text-[#555555] leading-relaxed">
                    {photo.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter 04 · Consumer Education & Food Fraud (Clean Pure White) */}
      <section
        id="chapter-integrity"
        className="bg-white border-t border-[#F0F0F0]"
      >
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-16 sm:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div
                className="scramble-scroll inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]"
                data-scramble="CHAPTER 04 · FOOD INTEGRITY"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Chapter 04 · Food Integrity
              </div>
              <h2 className="split-scroll-words font-serif-display text-2xl sm:text-4xl font-bold text-[#111111] leading-tight">
                Understanding Food Fraud &amp; Spice Adulteration in Global Supply Chains
              </h2>
              <p className="split-scroll-lines text-sm text-[#555555] leading-relaxed">
                Independent investigative journalism has highlighted an often-overlooked challenge across global food supply chains: food fraud and undeclared ingredient substitution in imported packaged foods, including dried herbs and spices entering Australia.
              </p>
              <p className="split-scroll-lines text-sm text-[#555555] leading-relaxed">
                Our objective is never to create fear or generalize across any country, manufacturer, or competitor—it is to empower Australian families with documented research so they can read labels thoughtfully and make informed choices.
              </p>

              {/* Credible Research Citations (Accessible text by duplication) */}
              <div className="pt-4 border-t border-[#EEEEEE] space-y-2.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                  <BookOpen className="w-3.5 h-3.5 text-[#8A5C2E]" />
                  Credible Investigative Reference
                </div>

                <div className="[perspective:500px]">
                  <div
                    ref={accessibleDupRef}
                    aria-hidden="true"
                    className="text-xs text-[#555555] leading-relaxed"
                  >
                    Read{" "}
                    <a
                      href="https://www.abc.net.au/news/2026-07-27/food-fraud-investigation-reveals-truth-behind-labels/106960116"
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={-1}
                      className="font-bold text-[#8A5C2E] hover:text-[#111111] underline underline-offset-4"
                    >
                      ABC News&apos; 2026 Food Fraud Investigation
                    </a>{" "}
                    and watch the{" "}
                    <a
                      href="https://iview.abc.net.au/show/four-corners/series/2026/video/NC2603H024S00"
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={-1}
                      className="font-bold text-[#8A5C2E] hover:text-[#111111] underline underline-offset-4"
                    >
                      ABC iview Four Corners documentary
                    </a>{" "}
                    examining label accuracy and imported food supply chains.
                  </div>
                  <p className="sr-only">
                    Read{" "}
                    <a
                      href="https://www.abc.net.au/news/2026-07-27/food-fraud-investigation-reveals-truth-behind-labels/106960116"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      ABC News&apos; 2026 Food Fraud Investigation
                    </a>{" "}
                    and watch the{" "}
                    <a
                      href="https://iview.abc.net.au/show/four-corners/series/2026/video/NC2603H024S00"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      ABC iview Four Corners documentary
                    </a>{" "}
                    examining label accuracy and imported food supply chains.
                  </p>
                </div>

                <div className="flex flex-col gap-2 text-xs font-bold pt-1">
                  <a
                    href="https://www.abc.net.au/news/2026-07-27/food-fraud-investigation-reveals-truth-behind-labels/106960116"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#111111] hover:text-[#8A5C2E] underline underline-offset-4"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    ABC News: Food Fraud Investigation Reveals Truth Behind Labels
                  </a>
                  <a
                    href="https://iview.abc.net.au/show/four-corners/series/2026/video/NC2603H024S00"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#111111] hover:text-[#8A5C2E] underline underline-offset-4"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    ABC iview: Four Corners (2026 Documentary)
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-10">
              <div className="stagger-group grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
                {ADULTERATION_RISKS.map((risk) => (
                  <div
                    key={risk.title}
                    className="stagger-item border-t border-[#EEEEEE] pt-4 space-y-1.5"
                  >
                    <h3 className="split-scroll-words font-serif-display text-lg font-bold text-[#111111]">
                      {risk.title}
                    </h3>
                    <p className="split-scroll-lines text-xs text-[#555555] leading-relaxed">
                      {risk.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Minimal Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[#EEEEEE]">
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#888888]">
                    Mass-Market Shortcuts
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#666666]">
                    {[
                      "High-heat industrial grinding scorches essential oils",
                      "Corn flour, rice flour, or husk fillers to lower cost",
                      "Synthetic dyes added to mask aged harvests",
                      "Long opaque broker chains before retail packing",
                    ].map((txt) => (
                      <li key={txt} className="flex items-start gap-2">
                        <Minus className="w-4 h-4 text-[#C65328] shrink-0 mt-0.5" />
                        <span>{txt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 sm:border-l sm:border-[#EEEEEE] sm:pl-8">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                    The Kusthi Craft Standard
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#111111] font-medium">
                    {[
                      "Cold-ground below 35°C to lock natural oils inside",
                      "100% pure whole seed/root—zero undeclared fillers",
                      "ISO 22000 & HACCP lab-tested without synthetic dyes",
                      "Sealed directly in UV-safe jars for kitchen freshness",
                    ].map((txt) => (
                      <li key={txt} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                        <span>{txt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 05 · Why KUSTHI? Pehlwan Discipline, Karalakattai & Philosophy */}
      <section
        id="why-kusthi"
        className="bg-white border-t border-[#F0F0F0] py-16 sm:py-22"
      >
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <p
                  className="scramble-scroll text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E] inline-flex items-center gap-1.5"
                  data-scramble="CHAPTER 05 · WHY THE NAME KUSTHI"
                >
                  <Flame className="h-3.5 w-3.5 text-[#8A5C2E]" /> Chapter 05 · Why the Name KUSTHI
                </p>
                <h2 className="split-scroll-words font-serif-display text-2xl sm:text-4xl font-bold text-[#111111] tracking-tight leading-[1.12]">
                  KUSTHI – A Symbol of Purity, Strength, Discipline &amp; Heritage
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-[#555555] leading-relaxed">
                <p className="split-scroll-lines">
                  Kusthi represents India&apos;s centuries-old traditional wrestling heritage. Traditional wrestlers, popularly known as Pehlwans, follow a lifestyle built upon discipline, physical strength, perseverance, and clean eating—training through rhythmic baithaks and dands while abstaining from alcohol and intoxicating substances.
                </p>
                <p className="split-scroll-lines">
                  In the akhada, every warrior nourishes his body with wholesome, unadulterated foods such as pure milk, ghee, eggs, almonds, and nuts. Just as a dedicated Kusthi warrior guards the purity and quality of what enters his body, Kusthi Spice preserves the exact same integrity in every spice jar.
                </p>
              </div>

              <div className="pt-4 border-t border-[#EEEEEE] space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A5C2E] inline-flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-[#8A5C2E]" /> Founder&apos;s Personal Connection
                </p>
                <h3 className="split-scroll-words font-serif-display text-xl font-bold text-[#111111]">
                  Karalakattai Training, Wholesome Food &amp; Future Generations
                </h3>
                <p className="split-scroll-lines text-sm text-[#555555] leading-relaxed">
                  Fitness and healthy living have always been central to my life. I personally practise traditional Indian club training (Karalakattai)—part of India&apos;s ancient physical fitness heritage. As a father, my deepest desire is to inspire my children and future generations to eat wholesome food, exercise regularly, cultivate self-discipline, and embrace a healthy lifestyle.
                </p>
                <p
                  ref={closingMantraRef}
                  data-text="KUSTHI is not merely a commercial brand name—it unites 80–90 years of spice expertise with pure food, disciplined living, and uncompromising integrity."
                  className="text-xs font-semibold text-[#8A5C2E] pt-1"
                >
                  KUSTHI is not merely a commercial brand name—it unites 80–90 years of spice expertise with pure food, disciplined living, and uncompromising integrity.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-8">
              <div className="stagger-group grid grid-cols-1 sm:grid-cols-2 gap-6">
                <figure className="stagger-item">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
                    <img
                      src="/images/heritage/traditional-pehlwan-kusthi-heritage.jpg"
                      alt="Traditional Indian Kusthi Pehlwan warrior holding carved wooden gada in an earthen akhada"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A5C2E]">
                      Pehlwani Heritage
                    </p>
                    <p className="split-scroll-lines text-xs text-[#555555] mt-0.5 leading-snug">
                      Strength forged through pure milk, ghee, eggs, nuts, and honest nutrition.
                    </p>
                  </figcaption>
                </figure>

                <figure className="stagger-item">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
                    <img
                      src="/images/heritage/karalakattai-indian-clubs-training.jpg"
                      alt="Hand-turned wooden Karalakattai Indian clubs beside raw turmeric roots and black peppercorns"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A5C2E]">
                      Karalakattai Discipline
                    </p>
                    <p className="split-scroll-lines text-xs text-[#555555] mt-0.5 leading-snug">
                      Traditional Indian club training uniting disciplined movement with honest food.
                    </p>
                  </figcaption>
                </figure>
              </div>

              {/* Borderless 6 Philosophy Pillars */}
              <div className="pt-4 border-t border-[#EEEEEE] space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#111111]">
                    Our Brand Philosophy
                  </p>
                  <span className="text-[11px] font-semibold text-[#8A5C2E]">
                    Pure Food • Disciplined Living
                  </span>
                </div>
                <div className="stagger-group grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {PHILOSOPHY_PILLARS.map((pillar) => (
                    <div
                      key={pillar}
                      className="stagger-item flex items-start gap-2.5 py-1"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-[#111111] leading-snug">
                        {pillar}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Seven Pillars of the Kusthi Promise (Minimal Editorial Row) */}
          <div className="pt-10 border-t border-[#EEEEEE] space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
                  From Our Family to Yours
                </div>
                <h3 className="split-scroll-words font-serif-display text-2xl sm:text-3xl font-bold text-[#111111] mt-0.5">
                  The Seven Pillars of the Kusthi Promise
                </h3>
              </div>
              <span className="text-xs font-bold text-[#111111]">
                KUSTHI — Three Generations of Expertise · Integrity First
              </span>
            </div>

            <div className="stagger-group grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
              {KUSTHI_PROMISE.map((pillar, idx) => (
                <div
                  key={pillar}
                  className="stagger-item flex items-start gap-3 py-2"
                >
                  <span className="w-6 h-6 rounded-full bg-[#111111] text-[#E3B967] text-[11px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-[#111111] leading-snug">
                    {pillar}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 06 · Four-Stage Method, Origins & Export Dossier (Clean White) */}
      <section
        id="chapter-craft"
        className="bg-white border-t border-[#F0F0F0] mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-16 sm:py-22 space-y-16"
      >
        {/* Craft Steps with animated top connector line */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div
                className="scramble-scroll text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]"
                data-scramble="CHAPTER 06 · FOUR-STAGE METHOD"
              >
                Chapter 06 · Four-Stage Method
              </div>
              <h2 className="split-scroll-words font-serif-display text-2xl sm:text-4xl font-bold text-[#111111] mt-0.5">
                From Harvest Field to Sealed Jar
              </h2>
            </div>
            <span className="text-xs font-semibold text-[#666666]">
              Batch-tracked quality at every stage
            </span>
          </div>

          <div className="relative">
            <div className="hidden lg:block h-[2px] w-full bg-[#F0F0F0] mb-6 overflow-hidden">
              <div
                ref={craftLineRef}
                className="h-full w-full bg-gradient-to-r from-[#8A5C2E] via-[#E3B967] to-[#111111] origin-left scale-x-0"
              />
            </div>

            <div className="stagger-group grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {CRAFT_STEPS.map((item) => (
                <div key={item.step} className="stagger-item space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F5] text-[#111111]">
                      <item.icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-bold tracking-widest text-[#8A5C2E]">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="split-scroll-words font-serif-display text-xl font-bold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="split-scroll-lines text-xs sm:text-sm text-[#555555] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Single-Origin Harvest Traceability */}
        <div className="pt-8 border-t border-[#F0F0F0] space-y-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
              Origin Provenance
            </div>
            <h2 className="split-scroll-words font-serif-display text-2xl sm:text-3xl font-bold text-[#111111] mt-0.5">
              Where Our Spices Grow
            </h2>
          </div>

          <div className="stagger-group grid grid-cols-1 md:grid-cols-3 gap-8">
            {ORIGINS.map((src) => (
              <div
                key={src.region}
                className="stagger-item flex flex-col justify-between space-y-4 py-2"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                      <MapPin className="w-3.5 h-3.5 text-[#8A5C2E]" />
                      {src.region}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A5C2E]">
                      {src.badge}
                    </span>
                  </div>
                  <p className="split-scroll-lines text-xs text-[#555555] leading-relaxed">
                    {src.note}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {src.spices.map((sp) => (
                      <span
                        key={sp}
                        className="text-[11px] font-medium text-[#222222] bg-[#F7F7F7] rounded-md px-2 py-1"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={src.href}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111] hover:text-[#8A5C2E] pt-3 border-t border-[#F2F2F2]"
                >
                  Shop Region Harvests <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance, Export & Melbourne Distribution Dossier (Clean White Divided Columns) */}
        <div className="stagger-group grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-[#F0F0F0]">
          <div className="stagger-item space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
              <Award className="w-4 h-4 text-[#8A5C2E]" />
              Quality Certifications
            </div>
            <div className="text-sm font-bold text-[#111111]">
              ISO 22000:2013 &amp; HACCP Certified
            </div>
            <p className="text-xs text-[#555555] leading-relaxed">
              FSSAI Lic. No.: <strong>12426998000235</strong>. Every batch is tested for moisture, oil content, and zero adulteration.
            </p>
          </div>

          <div className="stagger-item space-y-1.5 md:border-l md:border-[#EEEEEE] md:pl-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
              <PackageCheck className="w-4 h-4 text-[#8A5C2E]" />
              Packed &amp; Exported By
            </div>
            <div className="text-sm font-bold text-[#111111]">Venkat Trading Company</div>
            <p className="text-xs text-[#555555] leading-relaxed">
              Plot A 29 Phase - I MEPZ - SEZ, Tambaram, Chennai - 600 045, Tamil Nadu, India.
            </p>
          </div>

          <div className="stagger-item space-y-1.5 md:border-l md:border-[#EEEEEE] md:pl-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
              <Globe2 className="w-4 h-4 text-[#8A5C2E]" />
              Australia Importer &amp; Distributor
            </div>
            <div className="text-sm font-bold text-[#111111]">
              Shan And Venus Industries
            </div>
            <p className="text-xs text-[#555555] leading-relaxed">
              6/367-399 Princess Hwy, Noble Park, 3174 Melbourne, Australia.
            </p>
          </div>
        </div>
      </section>

      {/* Fullscreen Archival Lightbox Modal (Observer Swipe + Keyboard) */}
      {activeLightboxPhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxPhoto.title}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            ref={lightboxBodyRef}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-[#111111] rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E3B967]">
                  {activeLightboxPhoto.year}
                </span>
                <span className="text-xs text-white/50">
                  {lightboxIndex + 1} / {filteredPhotos.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photograph viewer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[65vh] overflow-hidden">
              <img
                src={activeLightboxPhoto.src}
                alt={activeLightboxPhoto.title}
                className="max-h-[65vh] w-auto object-contain"
              />
              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredPhotos.length) %
                          filteredPhotos.length
                      )
                    }
                    aria-label="Previous photograph"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/70 hover:bg-black text-white transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                    }
                    aria-label="Next photograph"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/70 hover:bg-black text-white transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5 sm:p-6 text-white space-y-1.5 border-t border-white/10">
              <h3 className="font-serif-display text-xl sm:text-2xl font-bold">
                {activeLightboxPhoto.title}
              </h3>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                {activeLightboxPhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
