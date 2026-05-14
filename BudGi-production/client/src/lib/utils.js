// ── Currency formatting ───────────────────────────────────────
export function fmt(n, currency = "INR", compact = false) {
  if (n === null || n === undefined || isNaN(n)) return "";
  const sym = currency === "INR" ? "₹" : (currency === "USD" ? "$" : currency);
  
  if (compact) {
    if (Math.abs(n) >= 10000000) return `${sym}${(n / 10000000).toFixed(2)}Cr`;
    if (Math.abs(n) >= 100000) return `${sym}${(n / 100000).toFixed(2)}L`;
    if (Math.abs(n) >= 1000) return `${sym}${(n / 1000).toFixed(1)}K`;
    return `${sym}${Math.round(n)}`;
  }
  
  return `${sym}${Number(n).toLocaleString(currency === "INR" ? "en-IN" : "en-US", { 
    minimumFractionDigits: 0, 
    maximumFractionDigits: 0 
  })}`;
}

export function formatCompact(amount) {
  if (amount == null || isNaN(amount)) return "₹0";
  if (Math.abs(amount) >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (Math.abs(amount) >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${Math.round(amount)}`;
}

// ── Date formatting ───────────────────────────────────────────
export function formatDate(date, style = "medium") {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d)) return "";
  const opts = {
    short:  { day: "numeric", month: "short" },
    medium: { day: "numeric", month: "short", year: "numeric" },
    long:   { weekday: "short", day: "numeric", month: "long", year: "numeric" },
    month:  { month: "short", year: "numeric" },
  };
  return d.toLocaleDateString("en-IN", opts[style] || opts.medium);
}

export function relativeTime(date) {
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(d, "short");
}

export function currentMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  return { start, end };
}

// ── Category helpers ──────────────────────────────────────────
const CATEGORY_META = {
  "Food & Dining": { icon: "🍽", color: "#7c6af5", badge: "badge-food" },
  "Food":          { icon: "🍽", color: "#7c6af5", badge: "badge-food" },
  "Shopping":      { icon: "🛍", color: "#f5396a", badge: "badge-shopping" },
  "Transport":     { icon: "🚗", color: "#00c896", badge: "badge-transport" },
  "Bills":         { icon: "📄", color: "#ff6b35", badge: "badge-bills" },
  "Health":        { icon: "💊", color: "#c6f135", badge: "badge-health" },
  "Income":        { icon: "💵", color: "#00c896", badge: "badge-income" },
  "Entertainment": { icon: "🎬", color: "#7c6af5", badge: "badge-food" },
  "Travel":        { icon: "✈️", color: "#00c896", badge: "badge-transport" },
  "Education":     { icon: "📚", color: "#c6f135", badge: "badge-health" },
};

export function getCategoryMeta(category) {
  return (
    CATEGORY_META[category] ||
    CATEGORY_META[
      Object.keys(CATEGORY_META).find((k) =>
        k.toLowerCase().includes((category || "").toLowerCase())
      )
    ] || { icon: "📌", color: "#717680", badge: "badge-other" }
  );
}

export const CATEGORIES = [
  "Food & Dining",
  "Shopping",
  "Transport",
  "Bills",
  "Health",
  "Entertainment",
  "Travel",
  "Education",
  "Other",
];

// ── Percentage ────────────────────────────────────────────────
export function pct(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// ── Spending personality detection ────────────────────────────
export function detectSpendingPersonality(transactions) {
  if (!transactions || transactions.length < 5) return "Emerging saver";

  const expenses = transactions.filter((t) => t.type === "expense");
  const totalSpend = expenses.reduce((s, t) => s + t.amount, 0);
  const avgTx = totalSpend / expenses.length;

  const byDow = Array(7).fill(0);
  expenses.forEach((t) => {
    const d = new Date(t.date).getDay();
    byDow[d] += t.amount;
  });
  const weekendSpend = byDow[0] + byDow[6];
  const weekdaySpend = byDow.slice(1, 6).reduce((a, b) => a + b, 0);
  const weekendRatio = weekdaySpend > 0 ? weekendSpend / (weekdaySpend / 5) : 1;

  const shoppingPct = pct(
    expenses.filter((t) => t.category === "Shopping").reduce((s, t) => s + t.amount, 0),
    totalSpend
  );

  if (shoppingPct > 30) return "Impulse buyer";
  if (weekendRatio > 2.5) return "Weekend spender";
  if (avgTx > 5000) return "Big ticket buyer";
  return "Mindful spender";
}

// ── Chart colors ──────────────────────────────────────────────
export const CHART_COLORS = [
  "#7c6af5", "#f5396a", "#00c896", "#ff6b35",
  "#c6f135", "#717680", "#3b82f6", "#a855f7",
];

// ── Local storage helpers ─────────────────────────────────────
export const storage = {
  get: (key) => {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
  },
  set: (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch {}
  },
  remove: (key) => localStorage.removeItem(key),
};

// ── Debounce ──────────────────────────────────────────────────
export function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// ── Class names helper ────────────────────────────────────────
export function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}
