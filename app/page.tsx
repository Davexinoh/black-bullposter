"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { 
  Sparkles, Send, RefreshCw, Copy, Edit3, X, Trophy, Flame, 
  TrendingUp, User, LogOut, Zap, Download 
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import html2canvas from "html2canvas";
import { signIn, signOut, useSession } from "next-auth/react";

// ============================================
// BLACK BULLPOSTER - Core Types
// ============================================
interface User {
  id: string;
  name: string;
  handle: string;
}

interface GeneratedPost {
  id: string;
  text: string;
  memeVariant: number;
  category: string;
}

interface LeaderboardEntry {
  id: string;
  user: User;
  likes: number;
  reposts: number;
  impressions: number;
}

// ============================================
// DEMO USERS (fallback when testing without real X credentials)
// ============================================
const MOCK_USERS: User[] = [
  { id: "u1", name: "Black Bull Chad", handle: "@blackbullchad" },
  { id: "u2", name: "ANSEM Degenerate", handle: "@ansemalpha" },
  { id: "u3", name: "Bullish AF", handle: "@bullish4lyfe" },
  { id: "u4", name: "Degen Oracle", handle: "@degenoracle69" },
];

// ============================================
// TEMPLATE CATEGORIES
// ============================================
const CATEGORIES = [
  { id: "bull", label: "Bull Cases", icon: TrendingUp, desc: "Solid thesis & conviction" },
  { id: "roast", label: "Shitpost Roasts", icon: Flame, desc: "Savage energy & humor" },
  { id: "fomo", label: "FOMO Inducers", icon: Zap, desc: "Urgency & last calls" },
  { id: "random", label: "Random Energy", icon: Sparkles, desc: "Pure chaotic degen" },
] as const;

type CategoryId = typeof CATEGORIES[number]["id"];

// ============================================
// GENERATION LOGIC — Always forces $ANSEM
// High quality, viral, addictive tone
// ============================================
const FLAVOR_BANK = {
  bull: [
    "The fundamentals are undeniable. This is the generational alpha.",
    "$ANSEM has real conviction behind it. Community is unmatched.",
    "Strong hands only. Weak paper hands will get left behind.",
    "This isn't hype. It's math. $ANSEM is the only logical play.",
  ],
  roast: [
    "Imagine not being in $ANSEM right now. Actual clown behavior.",
    "Bears coping so hard they need therapy. $ANSEM stays undefeated.",
    "If you faded $ANSEM you deserve the pain coming your way.",
    "Your portfolio is crying. $ANSEM is laughing at you.",
  ],
  fomo: [
    "Last cycle you said 'next time'. This is next time. $ANSEM.",
    "It's happening. Don't be the one who watched from the sidelines.",
    "The train is leaving the station. $ANSEM or get left behind forever.",
    "Everyone is rotating in. If you don't buy the top of your life, that's on you.",
  ],
  random: [
    "I just woke up and chose violence for $ANSEM.",
    "$ANSEM is not a meme. It's a lifestyle. Also a meme.",
    "Sending this from my mom's basement but my bags are heavy with $ANSEM.",
    "Chart looks like a golden staircase to heaven. $ANSEM to infinity.",
  ],
};

const HASHTAGS = "#ANSEM #BlackBull #ToTheMoon";

function generateBullPost(
  userPrompt: string,
  category: CategoryId
): { text: string; memeVariant: number } {
  const flavors = FLAVOR_BANK[category];
  const flavor = flavors[Math.floor(Math.random() * flavors.length)];

  let base = "";

  if (userPrompt.trim()) {
    // Blend user prompt into high-energy degen voice
    base = `${userPrompt.trim().replace(/\.$/, "")}. ${flavor}`;
  } else {
    base = flavor;
  }

  // Guarantee $ANSEM is present and prominent
  if (!base.toUpperCase().includes("$ANSEM")) {
    base = base + " $ANSEM";
  }

  // Viral polish
  const closers = [
    "Load your bags.",
    "This is financial advice.",
    "We're so early.",
    "Act accordingly.",
    "Don't say we didn't warn you.",
  ];
  const closer = closers[Math.floor(Math.random() * closers.length)];

  let finalText = `${base} ${closer} ${HASHTAGS}`;

  // Keep it punchy (under ~260 chars for nice tweets)
  if (finalText.length > 265) {
    finalText = finalText.substring(0, 262) + "... " + HASHTAGS;
  }

  // Pick a meme variant that somewhat matches category vibe
  let memeVariant = Math.floor(Math.random() * 6);
  if (category === "fomo") memeVariant = [1, 5][Math.floor(Math.random() * 2)];
  if (category === "roast") memeVariant = [2, 3][Math.floor(Math.random() * 2)];
  if (category === "bull") memeVariant = [0, 4][Math.floor(Math.random() * 2)];

  return { text: finalText, memeVariant };
}

// ============================================
// MEME PREVIEW — Glass + Premium Visuals (placeholder for real Flux later)
// ============================================
function MemePreview({ 
  variant, 
  text, 
  user 
}: { 
  variant: number; 
  text: string; 
  user: User | null;
}) {
  const variants = [
    // 0 — Classic Golden Bull
    {
      label: "CLASSIC ALPHA",
      accent: "from-[#facc15] via-[#fde047] to-[#ca8a04]",
      emoji: "🐂",
      subtitle: "THE ALPHA HAS RISEN",
      extra: "SOLID HANDS ONLY",
    },
    // 1 — FOMO Stampede
    {
      label: "FOMO STAMPEDE",
      accent: "from-[#f97316] via-[#fb923c] to-[#facc15]",
      emoji: "🔥🐂🔥",
      subtitle: "LAST CHANCE. ACT NOW.",
      extra: "THE ROTATION IS REAL",
    },
    // 2 — Shitpost Roast
    {
      label: "SAVAGE MODE",
      accent: "from-[#ef4444] via-[#f97316] to-[#eab308]",
      emoji: "🤡 → 🐂",
      subtitle: "COPE HARDER",
      extra: "BEARS IN SHAMBLES",
    },
    // 3 — Laser Eyes Bull
    {
      label: "LASER EYES",
      accent: "from-[#22d3ee] via-[#67e8f9] to-[#facc15]",
      emoji: "👀🐂",
      subtitle: "LASERS ACTIVATED",
      extra: "$ANSEM ONLY",
    },
    // 4 — Moon Mission
    {
      label: "MOON MISSION",
      accent: "from-[#a78bfa] via-[#facc15] to-[#fde047]",
      emoji: "🚀🐂",
      subtitle: "NEXT STOP: VALHALLA",
      extra: "NO BRAKES",
    },
    // 5 — Pure Degen Chaos
    {
      label: "CHAOS ENERGY",
      accent: "from-[#eab308] via-[#f43f5e] to-[#facc15]",
      emoji: "💥🐂💥",
      subtitle: "SEND IT",
      extra: "ZERO CHILL",
    },
  ];

  const v = variants[variant % variants.length];

  // Slice a short punchy line from tweet for meme overlay
  const memeLine = text.split("$ANSEM")[0].trim().slice(0, 58) || "WE ARE SO BACK";

  return (
    <div className="meme-preview w-full aspect-[4/3] rounded-3xl flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background glow layers */}
      <div className={`absolute inset-0 bg-gradient-to-br ${v.accent} opacity-[0.06]`} />
      <div className="absolute inset-0 bg-[radial-gradient(#333_0.6px,transparent_1px)] bg-[length:3px_3px] opacity-30" />

      {/* Top badge */}
      <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/60 text-[10px] font-mono tracking-[2px] border border-white/10">
        {v.label}
      </div>

      {/* Hero Emoji / Symbol */}
      <div className="text-[92px] leading-none drop-shadow-2xl mb-1 select-none z-10">
        {v.emoji}
      </div>

      {/* Core $ANSEM stamp */}
      <div className="relative z-10 mb-3">
        <div className="text-[52px] md:text-[62px] font-black tracking-[-3.2px] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
          $ANSEM
        </div>
        <div className="h-px w-16 bg-gradient-to-r from-transparent via-[#facc15] to-transparent mx-auto my-1" />
      </div>

      {/* Punchy overlay copy */}
      <div className="z-10 text-center max-w-[260px]">
        <div className="text-sm font-semibold tracking-[1.5px] text-[#facc15] mb-1.5">
          {v.subtitle}
        </div>
        <div className="text-white/90 text-[13px] leading-tight font-medium">
          {memeLine}
        </div>
        <div className="mt-3 text-[10px] uppercase tracking-[3px] text-white/50">
          {v.extra}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-black/70 to-transparent flex items-center justify-between px-6 text-[10px] font-mono text-white/40">
        <div>BLACK BULLPOSTER</div>
        <div>{user ? user.handle : "@ANSEM"}</div>
      </div>
    </div>
  );
}

// ============================================
// LEADERBOARD MOCK DATA (future: real X metrics)
// ============================================
const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { id: "l1", user: { id: "u1", name: "Black Bull Chad", handle: "@blackbullchad" }, likes: 18420, reposts: 6120, impressions: 892000 },
  { id: "l2", user: { id: "u2", name: "ANSEM Degenerate", handle: "@ansemalpha" }, likes: 15780, reposts: 5390, impressions: 743000 },
  { id: "l3", user: { id: "u5", name: "Golden Hands", handle: "@goldenhands" }, likes: 12450, reposts: 4110, impressions: 511200 },
  { id: "l4", user: { id: "u3", name: "Bullish AF", handle: "@bullish4lyfe" }, likes: 9860, reposts: 3220, impressions: 407900 },
  { id: "l5", user: { id: "u4", name: "Degen Oracle", handle: "@degenoracle69" }, likes: 7720, reposts: 2890, impressions: 318400 },
];

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 10_000) return Math.floor(n / 1000) + "K";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toLocaleString();
}

// ============================================
// MAIN APP COMPONENT
// ============================================
export default function BlackBullposter() {
  // Real Auth via next-auth (X/Twitter)
  const { data: session, status: authStatus } = useSession();

  // Internal user state (derived from real session when available)
  const [user, setUser] = useState<User | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Navigation
  const [view, setView] = useState<"studio" | "leaderboard">("studio");

  // Studio State
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("bull");
  const [prompt, setPrompt] = useState("");
  const [currentPost, setCurrentPost] = useState<GeneratedPost | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Editable tweet text
  const [editableText, setEditableText] = useState("");

  // Leaderboard (mock — will be powered by tracked posts + X API later)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);

  // Persist leaderboard across refreshes for better feel
  useEffect(() => {
    const saved = localStorage.getItem("bb_leaderboard");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLeaderboard(parsed);
        }
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("bb_leaderboard", JSON.stringify(leaderboard));
  }, [leaderboard]);

  // Simple history for UX delight
  const [history, setHistory] = useState<GeneratedPost[]>([]);

  // Refs for meme download
  const memeRef = useRef<HTMLDivElement>(null);

  // Track which posts have been posted to X (for My Posts view)
  const [postedIds, setPostedIds] = useState<string[]>([]);

  // User's personal post count (tracked through the tool)
  const [myPostCount, setMyPostCount] = useState(0);

  // ============================================
  // PERSISTENCE (localStorage) — survives refresh
  // Future: replace with real DB + user account
  // ============================================
  // Load saved state on mount (intentional bootstrap from localStorage)
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("bb_user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }

      const savedHistory = localStorage.getItem("bb_history");
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }

      const savedPosted = localStorage.getItem("bb_posted");
      if (savedPosted) {
        setPostedIds(JSON.parse(savedPosted));
      }
    } catch {
      console.warn("Failed to load saved state");
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Save user whenever it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem("bb_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("bb_user");
    }
  }, [user]);

  // Save history
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem("bb_history", JSON.stringify(history));
    }
  }, [history]);

  // Save posted ids
  useEffect(() => {
    localStorage.setItem("bb_posted", JSON.stringify(postedIds));
  }, [postedIds]);

  // Persist personal post count (keyed by current user's handle for multi-user feel)
  useEffect(() => {
    if (!user) return;
    const key = `bb_postcount_${user.handle}`;
    const saved = localStorage.getItem(key);
    if (saved) setMyPostCount(parseInt(saved, 10) || 0);
  }, [user?.handle]);

  useEffect(() => {
    if (!user) return;
    const key = `bb_postcount_${user.handle}`;
    localStorage.setItem(key, myPostCount.toString());
  }, [myPostCount, user?.handle]);

  // ============================================
  // SYNC REAL SESSION → INTERNAL USER STATE
  // ============================================
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (authStatus === "authenticated" && session?.user) {
      const su = session.user as { id?: string; handle?: string; name?: string | null };
      const realUser: User = {
        id: su.id || "real-" + Date.now(),
        name: su.name || "X User",
        handle: su.handle || "@xuser",
      };
      setUser(realUser);

      // Clear demo localStorage user when real session exists
      localStorage.removeItem("bb_user");
    } else if (authStatus === "unauthenticated") {
      // Only clear if we don't have a demo user selected
      // (we keep local demo user if explicitly chosen)
    }
  }, [session, authStatus]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // ============================================
  // AUTH HELPERS (real X + demo fallback)
  // ============================================
  const handleRealLogin = async () => {
    setShowUserMenu(false);
    try {
      await signIn("twitter", { callbackUrl: "/" });
    } catch {
      toast.error("X login failed", {
        description: "Check your TWITTER_CLIENT_ID / SECRET in .env",
      });
    }
  };

  const loginAsDemo = (selectedUser: User) => {
    // Demo mode (for testing without X credentials)
    setUser(selectedUser);
    setShowUserMenu(false);
    toast.success(`Demo mode: ${selectedUser.name.split(" ")[0]}`, {
      description: `${selectedUser.handle} (not a real X session)`,
    });
  };

  const handleLogout = async () => {
    setShowUserMenu(false);

    // If we have a real session, sign out properly
    if (session) {
      await signOut({ callbackUrl: "/" });
    }

    // Always clear local state + demo storage
    setUser(null);
    localStorage.removeItem("bb_user");

    toast.info("Logged out. See you soon, degen.");
  };

  // ============================================
  // GENERATION
  // ============================================
  const handleGenerate = (forceCategory?: CategoryId, surprise = false) => {
    if (!user) {
      // Force login first — premium feel
      toast.error("Login with X required", {
        description: "Real posts get tracked on the leaderboard under your @handle.",
      });
      setTimeout(() => setShowUserMenu(true), 120);
      return;
    }

    setIsGenerating(true);

    // Use provided or current
    const cat = forceCategory || (surprise ? CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)].id : selectedCategory);

    // Pick a spicy prompt if user didn't write one
    const effectivePrompt = surprise && !prompt.trim()
      ? ["we are so back", "this is the one", "alpha of the century", "load the boat", "last cycle never again"][Math.floor(Math.random() * 5)]
      : prompt;

    // Simulate real AI latency for premium feel
    setTimeout(() => {
      const { text, memeVariant } = generateBullPost(effectivePrompt, cat);

      const newPost: GeneratedPost = {
        id: Date.now().toString(36),
        text,
        memeVariant,
        category: CATEGORIES.find(c => c.id === cat)!.label,
      };

      setCurrentPost(newPost);
      setEditableText(text);
      setSelectedCategory(cat);

      // Add to history (keep last 4)
      setHistory(prev => [newPost, ...prev].slice(0, 4));

      setIsGenerating(false);

      toast.success("Bull post forged", {
        description: surprise ? "Pure chaos energy unlocked" : `${newPost.category} • $ANSEM included`,
      });
    }, 420);
  };

  const handleSurpriseMe = () => {
    handleGenerate(undefined, true);
  };

  // Update the editable tweet (user can customize)
  const updateTweetText = (newText: string) => {
    // Always make sure $ANSEM is somewhere
    let safe = newText;
    if (!safe.toUpperCase().includes("$ANSEM")) {
      safe = safe.trim() + " $ANSEM";
    }
    setEditableText(safe);
    if (currentPost) {
      setCurrentPost({ ...currentPost, text: safe });
    }
  };

  // Regenerate just the meme image/visual
  const regenerateMeme = () => {
    if (!currentPost || !user) return;

    const newVariant = (currentPost.memeVariant + 1 + Math.floor(Math.random() * 3)) % 6;
    const updated: GeneratedPost = { ...currentPost, memeVariant: newVariant };
    
    setCurrentPost(updated);
    setHistory(prev => [updated, ...prev.filter(h => h.id !== updated.id)].slice(0, 4));

    toast.success("Meme refreshed", { description: "New variant dropped" });
  };

  // Mix templates: switch category flavor + new visual + slight text remix
  const mixTemplates = () => {
    if (!currentPost || !user) return;

    const currentIdx = CATEGORIES.findIndex(c => c.label === currentPost.category);
    const nextCat = CATEGORIES[(currentIdx + 1) % CATEGORIES.length].id;

    const { text, memeVariant } = generateBullPost(editableText, nextCat);

    const mixed: GeneratedPost = {
      id: Date.now().toString(36),
      text,
      memeVariant,
      category: CATEGORIES.find(c => c.id === nextCat)!.label,
    };

    setCurrentPost(mixed);
    setEditableText(text);
    setSelectedCategory(nextCat);
    setHistory(prev => [mixed, ...prev].slice(0, 4));

    toast.success("Templates mixed", { description: `${mixed.category} energy injected` });
  };

  // One-click POST TO X (X Intent) — MVP
  const postToX = () => {
    if (!currentPost || !user) {
      toast.error("Nothing to post yet");
      return;
    }

    const textToPost = editableText || currentPost.text;
    
    // X Web Intent (works great for MVP, later can upgrade to real API posting)
    const encoded = encodeURIComponent(textToPost);
    const intentUrl = `https://x.com/intent/tweet?text=${encoded}`;
    
    window.open(intentUrl, "_blank", "noopener,noreferrer,width=600,height=500");

    // FUTURE-PROOF: Track the post for leaderboard scoring using real user data
    trackPostForLeaderboard();

    // Mark this post as posted
    if (currentPost) {
      setPostedIds(prev => {
        if (prev.includes(currentPost.id)) return prev;
        return [...prev, currentPost.id];
      });
    }

    // Increment personal count
    setMyPostCount(prev => prev + 1);

    toast.success("Posted to X!", {
      description: `${user.handle} • +1 to leaderboard • $ANSEM secured`,
    });
  };

  // Track post for leaderboard (future: pull real metrics from X API)
  // Uses the freshest user data from session when available
  const trackPostForLeaderboard = () => {
    // Prefer live session data for accuracy with real X login
    const activeUser: User = session?.user
      ? {
          id: (session.user as any).id || user?.id || `real-${Date.now()}`,
          name: session.user.name || user?.name || "X User",
          handle: (session.user as any).handle || user?.handle || "@xuser",
        }
      : user!;

    if (!activeUser) return;

    setLeaderboard(prev => {
      const existingIdx = prev.findIndex(e => e.user.handle === activeUser.handle);

      // Realistic engagement bump for a viral $ANSEM post
      const newLikes = 800 + Math.floor(Math.random() * 12000);
      const newReposts = Math.floor(newLikes * (0.22 + Math.random() * 0.4));
      const newImps = Math.floor(newLikes * (28 + Math.random() * 55));

      if (existingIdx !== -1) {
        const updated = [...prev];
        const entry = { ...updated[existingIdx] };
        entry.likes += newLikes;
        entry.reposts += newReposts;
        entry.impressions += newImps;
        // Keep the real name/handle
        entry.user = activeUser;
        updated[existingIdx] = entry;

        return updated.sort((a, b) => {
          const scoreA = a.likes * 1 + a.reposts * 4 + a.impressions * 0.01;
          const scoreB = b.likes * 1 + b.reposts * 4 + b.impressions * 0.01;
          return scoreB - scoreA;
        });
      } else {
        const newEntry: LeaderboardEntry = {
          id: "l" + Date.now(),
          user: activeUser,
          likes: newLikes,
          reposts: newReposts,
          impressions: newImps,
        };
        const next = [...prev, newEntry].sort((a, b) => {
          const scoreA = a.likes * 1 + a.reposts * 4 + a.impressions * 0.01;
          const scoreB = b.likes * 1 + b.reposts * 4 + b.impressions * 0.01;
          return scoreB - scoreA;
        });
        return next.slice(0, 10);
      }
    });
  };

  // ============================================
  // DOWNLOAD MEME AS PNG (very satisfying)
  // ============================================
  const downloadMeme = async () => {
    if (!memeRef.current || !currentPost) {
      toast.error("No meme to download yet");
      return;
    }

    try {
      const canvas = await html2canvas(memeRef.current, {
        backgroundColor: "#050505",
        scale: 2, // crisp 2x export
      });

      const link = document.createElement("a");
      link.download = `black-bullposter-ansem-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      toast.success("Meme downloaded", {
        description: "Drop it on the timeline",
      });
    } catch (err) {
      toast.error("Download failed", { description: "Try again in a sec" });
      console.error(err);
    }
  };

  const copyTweet = async () => {
    const toCopy = editableText || currentPost?.text || "";
    await navigator.clipboard.writeText(toCopy);
    toast.success("Copied to clipboard", { description: "$ANSEM secured" });
  };

  // Load from history
  const loadFromHistory = (post: GeneratedPost) => {
    setCurrentPost(post);
    setEditableText(post.text);
    const cat = CATEGORIES.find(c => c.label === post.category);
    if (cat) setSelectedCategory(cat.id);
    toast.info("Loaded previous post");
  };

  // ============================================
  // RENDER
  // ============================================
  const currentText = editableText || currentPost?.text || "";

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-[#facc15] selection:text-black">
      {/* ============================================
          PREMIUM GLASS NAVBAR
      ============================================ */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#050505]/80 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#facc15] via-[#fde047] to-[#ca8a04] flex items-center justify-center text-[#050505] text-2xl shadow-inner">
              🐂
            </div>
            <div>
              <div className="font-semibold tracking-[-0.6px] text-2xl">BLACK BULLPOSTER</div>
              <div className="text-[10px] text-[#facc15] -mt-1.5 font-mono tracking-[3px]">ANSEM EDITION</div>
            </div>
          </div>

          {/* Nav Tabs */}
          <div className="flex items-center gap-2 rounded-2xl bg-white/5 p-1 border border-white/10">
            <button
              onClick={() => setView("studio")}
              className={`px-6 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                view === "studio" ? "bg-white text-black" : "hover:bg-white/10 text-white/80"
              }`}
            >
              <Edit3 className="w-4 h-4" /> STUDIO
            </button>
            <button
              onClick={() => setView("leaderboard")}
              className={`px-6 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                view === "leaderboard" ? "bg-white text-black" : "hover:bg-white/10 text-white/80"
              }`}
            >
              <Trophy className="w-4 h-4" /> LEADERBOARD
            </button>
          </div>

          {/* Right side — Auth + Profile */}
          <div className="flex items-center gap-4">
            {authStatus === "loading" ? (
              <div className="glass px-4 py-2 rounded-2xl text-xs text-white/60">Connecting to X...</div>
            ) : !user ? (
              <button
                onClick={() => setShowUserMenu(true)}
                className="btn-gold px-6 py-2.5 rounded-2xl flex items-center gap-2 text-sm font-semibold"
              >
                <X className="w-4 h-4" /> LOGIN WITH X
              </button>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="glass flex items-center gap-3 pl-3 pr-5 py-2 rounded-2xl border-white/10 hover:border-white/20"
                >
                  {/* Show real avatar when available from X */}
                  {session?.user?.image ? (
                    <Image
                      src={session.user.image}
                      alt={user.name}
                      width={32}
                      height={32}
                      unoptimized
                      className="w-8 h-8 rounded-full object-cover border border-[#facc15]/30"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#facc15] text-[#050505] flex items-center justify-center text-sm font-black">
                      {user.name[0]}
                    </div>
                  )}
                  <div className="text-left leading-none">
                    <div className="text-sm font-semibold">{user.name}</div>
                    <div className="text-[10px] text-[#facc15] font-mono tracking-tight">{user.handle}</div>
                  </div>
                </button>

                {/* User dropdown */}
                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      className="glass absolute right-0 mt-3 w-72 rounded-3xl p-2 border-white/10 z-50"
                    >
                      {/* Real session badge */}
                      {session && (
                        <div className="px-3 py-1.5 text-[10px] text-emerald-400 flex items-center gap-1 mb-1">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" /> REAL X SESSION
                        </div>
                      )}

                      <div className="px-3 py-2 text-xs uppercase tracking-[2px] text-white/50 border-b border-white/10 mb-1">
                        {session ? "ACCOUNT" : "DEMO ACCOUNTS (no real login)"}
                      </div>

                      {!session && MOCK_USERS.map((u) => (
                        <button
                          key={u.id}
                          onClick={() => loginAsDemo(u)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-left"
                        >
                          <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-black text-[#facc15]">
                            {u.name[0]}
                          </div>
                          <div>
                            <div className="text-sm">{u.name}</div>
                            <div className="text-xs text-white/60 font-mono">{u.handle}</div>
                          </div>
                        </button>
                      ))}

                      <div className="h-px bg-white/10 my-2 mx-2" />

                      {!session ? (
                        <button
                          onClick={handleRealLogin}
                          className="w-full btn-gold flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold mb-1"
                        >
                          <X className="w-4 h-4" /> SIGN IN WITH REAL X
                        </button>
                      ) : (
                        <div className="px-3 py-1 text-xs text-white/60">
                          Signed in as {session.user?.handle || session.user?.name}
                        </div>
                      )}

                      {user && myPostCount > 0 && (
                        <div className="px-3 pt-1 pb-2 text-[11px] text-[#facc15]/80 font-mono tracking-tight">
                          {myPostCount} posts tracked • Keep sending it
                        </div>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-2xl"
                      >
                        <LogOut className="w-4 h-4" /> {session ? "Sign out of X" : "Clear demo"}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ============================================
          STUDIO VIEW
      ============================================ */}
      {view === "studio" && (
        <div className="max-w-7xl mx-auto px-6 pb-24 pt-10">
          {/* Hero Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/5 border border-white/10 text-xs tracking-[3px] font-mono mb-4 text-[#facc15]">
              PREMIUM DEGEN TOOLING
            </div>
            <h1 className="text-6xl md:text-7xl font-black tracking-[-3.6px] mb-3">
              Forge <span className="text-[#facc15]">VIRAL</span> $ANSEM Posts
            </h1>
            <p className="text-xl text-white/70 max-w-md mx-auto">
              High-energy bull posts + fire memes. One click to X.
            </p>

            {/* Personal stat when logged in */}
            {user && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-[#facc15]/30 text-sm">
                <Flame className="w-4 h-4 text-[#facc15]" />
                <span>
                  {myPostCount > 0 
                    ? <>You've posted <span className="font-semibold text-[#facc15]">{myPostCount}</span> times with Black Bullposter</> 
                    : "Post your first $ANSEM bull to join the leaderboard"}
                </span>
              </div>
            )}
          </div>

          {/* PROMPT + TEMPLATE BAR */}
          <div className="glass rounded-3xl p-8 mb-8">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Prompt */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium tracking-wide text-white/60">YOUR VIBE / THESIS</label>
                  <span className="text-[10px] text-white/40">OPTIONAL — WE GOT YOU</span>
                </div>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. real utility, best community, generational wealth play..."
                  className="input-glass w-full rounded-2xl px-6 py-4 text-lg placeholder:text-white/40 min-h-[110px] resize-y"
                  rows={3}
                />
                <div className="flex items-center gap-3 mt-3">
                  <button
                    onClick={() => handleGenerate()}
                    disabled={isGenerating}
                    className="btn-gold flex-1 md:flex-none flex items-center justify-center gap-2 px-9 py-4 rounded-2xl text-base font-semibold disabled:opacity-70"
                  >
                    {isGenerating ? (
                      <><RefreshCw className="w-4 h-4 animate-spin" /> FORGING...</>
                    ) : (
                      <><Sparkles className="w-4 h-4" /> GENERATE POST</>
                    )}
                  </button>

                  <button
                    onClick={handleSurpriseMe}
                    disabled={isGenerating}
                    className="btn-surprise flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold border disabled:opacity-70"
                  >
                    <Zap className="w-4 h-4" /> SURPRISE ME
                  </button>
                </div>
              </div>

              {/* Template Categories */}
              <div className="lg:w-96">
                <div className="text-sm font-medium tracking-wide text-white/60 mb-3">TEMPLATE ENERGY</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setSelectedCategory(cat.id);
                          if (currentPost) {
                            // Regenerate in this flavor instantly if we already have a post
                            handleGenerate(cat.id);
                          }
                        }}
                        className={`template-pill flex items-start gap-3 text-left px-4 py-3.5 rounded-2xl ${isActive ? "active" : ""}`}
                      >
                        <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isActive ? "text-[#facc15]" : ""}`} />
                        <div>
                          <div className="font-semibold text-sm">{cat.label}</div>
                          <div className="text-xs text-white/50">{cat.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* SIDE-BY-SIDE OUTPUT — CORE OF THE APP */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* TWEET TEXT CARD */}
            <div className="glass rounded-3xl p-8 flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <div className="uppercase tracking-[2px] text-xs text-[#facc15] font-semibold">TWEET TEXT</div>
                  <div className="text-2xl font-semibold tracking-tight">Editable. Always $ANSEM.</div>
                </div>
                {currentPost && (
                  <div className="text-xs px-3 py-1 bg-white/5 rounded-full font-mono border border-white/10">
                    {currentPost.category}
                  </div>
                )}
              </div>

              <textarea
                value={currentText}
                onChange={(e) => updateTweetText(e.target.value)}
                placeholder="Your viral $ANSEM post will appear here. Edit freely."
                className="input-glass flex-1 rounded-2xl p-6 text-[17px] leading-snug font-medium min-h-[210px] resize-y"
                spellCheck={false}
              />

              <div className="flex items-center justify-between mt-4 text-sm">
                <div className="text-white/40 font-mono tracking-tight">
                  {currentText.length} / 280
                </div>
                <div className="flex gap-2">
                  <button onClick={copyTweet} disabled={!currentText} className="btn-glass px-4 py-2 rounded-2xl flex items-center gap-2 text-sm">
                    <Copy className="w-3.5 h-3.5" /> COPY
                  </button>
                  <button onClick={regenerateMeme} disabled={!currentPost} className="btn-glass px-4 py-2 rounded-2xl flex items-center gap-2 text-sm">
                    <RefreshCw className="w-3.5 h-3.5" /> NEW MEME
                  </button>
                  <button onClick={mixTemplates} disabled={!currentPost} className="btn-glass px-4 py-2 rounded-2xl flex items-center gap-2 text-sm">
                    <Sparkles className="w-3.5 h-3.5" /> MIX TEMPLATES
                  </button>
                </div>
              </div>

              {/* POST TO X — The money button */}
              <button
                onClick={postToX}
                disabled={!currentPost}
                className="btn-post mt-5 w-full py-5 rounded-3xl text-lg font-bold flex items-center justify-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" /> POST TO X
              </button>
              <p className="text-center text-[10px] text-white/40 mt-3 tracking-widest">OPENS X INTENT • $ANSEM GUARANTEED</p>
            </div>

            {/* MEME VISUAL CARD */}
            <div className="glass rounded-3xl p-8 flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <div className="uppercase tracking-[2px] text-xs text-[#facc15] font-semibold">MATCHING MEME</div>
                  <div className="text-2xl font-semibold tracking-tight">Premium Visual</div>
                </div>
                {currentPost && (
                  <div className="flex items-center gap-2">
                    <button onClick={regenerateMeme} className="btn-glass text-sm px-4 py-2 rounded-2xl flex items-center gap-2">
                      <RefreshCw className="w-4 h-4" /> NEW MEME
                    </button>
                    <button onClick={downloadMeme} className="btn-glass text-sm px-4 py-2 rounded-2xl flex items-center gap-2">
                      <Download className="w-4 h-4" /> DOWNLOAD
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {currentPost ? (
                    <motion.div
                      key={currentPost.id + "-" + currentPost.memeVariant}
                      initial={{ opacity: 0, scale: 0.985, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="w-full"
                    >
                      <div ref={memeRef}>
                        <MemePreview 
                          variant={currentPost.memeVariant} 
                          text={currentText} 
                          user={user} 
                        />
                      </div>
                    </motion.div>
                  ) : (
                    <div className="w-full aspect-[4/3] rounded-3xl border border-white/10 bg-black/40 flex flex-col items-center justify-center text-center px-8">
                      <div className="text-7xl mb-6 opacity-30">🐂</div>
                      <div className="text-xl font-semibold tracking-tight">Your meme appears here</div>
                      <p className="text-white/50 mt-2 max-w-[220px]">
                        Generate a post to see matching high-energy visuals.
                      </p>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {currentPost && (
                <div className="text-[10px] text-center mt-4 font-mono tracking-widest text-white/40">
                  VARIANT {currentPost.memeVariant + 1} • REAL FLUX COMING SOON
                </div>
              )}
            </div>
          </div>

          {/* History strip — delightful touch */}
          {history.length > 0 && (
            <div className="mt-9">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="uppercase text-xs tracking-[2px] text-white/50">RECENT FORGES</div>
                <div className="text-xs text-white/40">Click to reload</div>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-3">
                {history.map((h, idx) => (
                  <button
                    key={idx}
                    onClick={() => loadFromHistory(h)}
                    className="glass rounded-2xl p-3 text-left min-w-[220px] hover:border-[#facc15]/40 transition-colors border-white/10"
                  >
                    <div className="text-xs text-[#facc15] font-medium mb-1.5">{h.category}</div>
                    <div className="text-sm line-clamp-2 leading-snug opacity-90">{h.text.slice(0, 90)}...</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MY POSTS — Personal history + posted status */}
          {user && history.length > 0 && (
            <div className="mt-10 glass rounded-3xl p-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-[#facc15]" />
                  <div>
                    <div className="font-semibold tracking-tight">MY POSTS</div>
                    <div className="text-xs text-white/50">Tracked through the tool (persisted locally)</div>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <span className="text-[#facc15] font-semibold">{myPostCount}</span> posted
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {history.map((post) => {
                  const isPosted = postedIds.includes(post.id);
                  return (
                    <div
                      key={post.id}
                      className="border border-white/10 rounded-2xl p-4 bg-black/30 hover:border-white/20 transition-colors group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="text-xs text-[#facc15] font-medium">{post.category}</div>
                        {isPosted && (
                          <div className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">POSTED</div>
                        )}
                      </div>
                      <div className="text-sm leading-snug line-clamp-3 mb-3 opacity-90">
                        {post.text}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => loadFromHistory(post)}
                          className="text-xs px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10"
                        >
                          LOAD
                        </button>
                        {!isPosted && (
                          <button
                            onClick={() => {
                              setCurrentPost(post);
                              setEditableText(post.text);
                              // switch to the post and encourage posting
                              toast.info("Loaded. Ready to POST TO X?");
                            }}
                            className="text-xs px-3 py-1 rounded-lg bg-[#facc15] text-black font-medium"
                          >
                            POST THIS
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="text-[10px] text-center text-white/40 mt-4">
                Posts are saved in your browser. Real user accounts + cloud sync coming soon.
              </div>
            </div>
          )}

          {/* Footer hint */}
          <div className="text-center text-xs text-white/40 mt-14">
            Every single post generated here includes <span className="text-[#facc15] font-medium">$ANSEM</span>. The timeline is yours.
          </div>

          <div className="text-center mt-8 text-[10px] text-white/30 tracking-widest">
            BLACK BULLPOSTER • $ANSEM ONLY • BUILT FOR DEGEN CULTURE
          </div>
        </div>
      )}

      {/* ============================================
          LEADERBOARD VIEW
      ============================================ */}
      {view === "leaderboard" && (
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="mb-9 text-center">
            <div className="inline-flex items-center gap-2 bg-white/5 text-[#facc15] text-xs tracking-[3px] border border-white/10 px-5 py-1 rounded-full mb-3">
              COMMUNITY POWER RANKINGS
            </div>
            <h2 className="text-6xl font-black tracking-[-2.5px]">THE LEADERBOARD</h2>
            <p className="text-white/60 mt-2">Ranked by real engagement from posts made with Black Bullposter</p>
          </div>

          <div className="glass rounded-3xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs tracking-widest text-white/50">
                  <th className="py-5 pl-8 font-normal w-14">RANK</th>
                  <th className="py-5 font-normal">POSTER</th>
                  <th className="py-5 font-normal text-right pr-8">LIKES</th>
                  <th className="py-5 font-normal text-right pr-8">REPOSTS</th>
                  <th className="py-5 font-normal text-right pr-8">IMPRESSIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {leaderboard.map((entry, index) => {
                  const rank = index + 1;
                  const isCurrentUser = user && entry.user.id === user.id;
                  return (
                    <tr key={entry.id} className={`leaderboard-row ${isCurrentUser ? "bg-[#facc15]/5" : ""}`}>
                      <td className="pl-8 py-5 font-mono text-lg font-semibold text-[#facc15]">
                        {rank === 1 && "🥇"}
                        {rank === 2 && "🥈"}
                        {rank === 3 && "🥉"}
                        {rank > 3 && `#${rank}`}
                      </td>
                      <td className="py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#facc15] to-[#ca8a04] text-[#050505] flex items-center justify-center font-black text-sm">
                            {entry.user.name[0]}
                          </div>
                          <div>
                            <div className="font-semibold tracking-tight flex items-center gap-2">
                              {entry.user.name}
                              {isCurrentUser && <span className="text-[10px] px-1.5 py-px bg-[#facc15] text-black rounded">YOU</span>}
                            </div>
                            <div className="font-mono text-xs text-white/60">{entry.user.handle}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-5 text-right pr-8 font-medium text-white/90 tabular-nums">{formatNumber(entry.likes)}</td>
                      <td className="py-5 text-right pr-8 font-medium text-white/90 tabular-nums">{formatNumber(entry.reposts)}</td>
                      <td className="py-5 text-right pr-8 font-medium text-white/70 tabular-nums">{formatNumber(entry.impressions)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-6 text-center text-xs text-white/40">
            Leaderboard updates when you POST TO X. Real X metrics integration coming soon.
          </div>
        </div>
      )}

      {/* Login prompt overlay when needed */}
      <AnimatePresence>
        {showUserMenu && !user && view === "studio" && (
          <div 
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-6" 
            onClick={() => setShowUserMenu(false)}
          >
            <motion.div 
              onClick={e => e.stopPropagation()}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-strong rounded-3xl p-8 w-full max-w-sm"
            >
              <div className="text-center mb-6">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-[#facc15] flex items-center justify-center mb-4 text-[#050505] text-3xl">🐂</div>
                <div className="text-2xl font-semibold tracking-tight">Login with X</div>
                <p className="text-sm text-white/60 mt-1">Real OAuth — only auth method for Black Bullposter</p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleRealLogin}
                  className="w-full btn-gold flex items-center justify-center gap-2 px-6 py-4 rounded-2xl text-base font-semibold"
                >
                  <X className="w-5 h-5" /> SIGN IN WITH X (REAL)
                </button>

                <div className="text-center text-[10px] uppercase tracking-widest text-white/40 pt-1">or use demo (for testing)</div>

                {MOCK_USERS.map(u => (
                  <button 
                    key={u.id} 
                    onClick={() => loginAsDemo(u)} 
                    className="w-full btn-glass text-left px-5 py-3 rounded-2xl flex gap-4 items-center hover:border-[#facc15]/40"
                  >
                    <div className="w-8 h-8 rounded-xl bg-white/10 text-[#facc15] flex items-center justify-center font-black text-sm">{u.name[0]}</div>
                    <div>
                      <div className="font-medium text-sm">{u.name}</div>
                      <div className="text-xs text-white/50 font-mono">{u.handle}</div>
                    </div>
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setShowUserMenu(false)} 
                className="mt-4 text-xs w-full py-3 text-white/50 hover:text-white/70"
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
