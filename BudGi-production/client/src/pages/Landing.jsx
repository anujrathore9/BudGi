import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
  useMotionValue,
  useMotionTemplate,
  useSpring,
} from "framer-motion";
import { useRef, useState, useEffect } from "react";
import {
  Sparkles,
  Star,
  Sun,
  Moon,
  ArrowRight,
  ArrowUpRight,
  TrendingUp,
  Bell,
  Check,
  BrainCircuit,
  Zap,
  Target,
  BarChart3,
  Heart,
  Globe,
  Mail,
  Rocket,
  ShieldCheck,
  Download,
  Lock,
  Shield,
  ChevronDown,
  TrendingDown,
  ShoppingCart,
  Utensils,
  Car,
  DollarSign,
  Home,
  PieChart,
  Bot,
  Settings,
  Users,
  Camera,
  Calendar,
  Menu,
  Smartphone,
  Layout,
  X
} from "../lib/icons";
import ModernFeatures from "../components/ui/ModernFeatures";
import BrandLogo from "../components/ui/BrandLogo";
import Preloader from "../components/ui/Preloader";
import ScrollyHowItWorks from "../components/ui/ScrollyHowItWorks";
import useStore from "../store/useStore";
import "./Landing.css";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

function MagneticBtn({
  className = "",
  children,
  to,
  href,
  onClick,
  style,
  target,
}) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 120, damping: 20 });
  const springY = useSpring(y, { stiffness: 120, damping: 20 });
  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.3);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
    ref.current.style.setProperty(
      "--mx",
      `${((e.clientX - r.left) / r.width) * 100}%`,
    );
    ref.current.style.setProperty(
      "--my",
      `${((e.clientY - r.top) / r.height) * 100}%`,
    );
  };
  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };
  const Tag = to ? Link : href ? "a" : "button";
  return (
    <motion.div style={{ x: springX, y: springY }} className="magnetic-wrap">
      <Tag
        ref={ref}
        to={to}
        href={href}
        onClick={onClick}
        target={target}
        rel={target === "_blank" ? "noopener noreferrer" : undefined}
        className={`btn ${className}`}
        style={style}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {children}
      </Tag>
    </motion.div>
  );
}

const TESTIMONIALS = [
  {
    name: "Priya Sharma",
    role: "Product Designer · Bengaluru",
    text: "I used to wonder where my money went every month. Now BudGi tells me by the 10th — before I even have to ask.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop",
    saved: "₹11,400/mo",
    tag: "Top saver",
  },
  {
    name: "Arjun Mehta",
    role: "SDE II · Pune",
    text: "BudGi predicted I'd overshoot my food budget — four days in advance. It was exactly right. That's unreal.",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=64&h=64&fit=crop",
    saved: "₹8,200/mo",
    tag: "Power user",
  },
  {
    name: "Kavya Nair",
    role: "Freelancer · Chennai",
    text: "Finally a finance app that gives real answers, not generic advice. Ask anything, get insights from your actual data.",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop",
    saved: "₹6,800/mo",
    tag: "AI fan",
  },
  {
    name: "Rohit Verma",
    role: "Startup Founder · Delhi",
    text: "Tracking personal + business expenses used to be chaos. BudGi's multi-account feature saved my sanity.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop",
    saved: "₹15,600/mo",
    tag: "Elite user",
  },
  {
    name: "Sneha Iyer",
    role: "CA · Mumbai",
    text: "As a CA, I'm picky about finance tools. BudGi's reporting is genuinely impressive for a consumer app.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop",
    saved: "₹9,300/mo",
    tag: "Verified",
  },
  {
    name: "Vikram Joshi",
    role: "Marketing Lead · Hyderabad",
    text: "The UPI auto-categorisation is magic. No manual tagging, just clean spending data from day one.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop",
    saved: "₹7,100/mo",
    tag: "Early adopter",
  },
];
const PLANS = [
  {
    name: "Free",
    price: "₹0",
    period: "/forever",
    desc: "Get started with no commitment.",
    features: [
      "100 transactions/mo",
      "Basic budgets",
      "Spending overview",
      "CSV export",
    ],
    cta: "Start for free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "₹299",
    period: "/month",
    desc: "For serious money management.",
    features: [
      "Unlimited transactions",
      "Actionable AI (Create Budgets/Goals)",
      "In-Chat Data Visualization",
      "Smart alerts & Predictions",
      "Priority support",
    ],
    cta: "Try Pro — free",
    highlight: true,
  },
  {
    name: "Elite",
    price: "₹799",
    period: "/month",
    desc: "For families and power users.",
    features: [
      "Everything in Pro",
      "Multi-account",
      "Custom categories",
      "Advanced reports",
      "Dedicated advisor",
    ],
    cta: "Go Elite",
    highlight: false,
  },
];
const APP_FEATURES = [
  { icon: BrainCircuit, text: "AI insights on the go" },
  { icon: Bell, text: "Instant budget alerts" },
  { icon: Camera, text: "AI Receipt Scanning" },
  { icon: BarChart3, text: "Live spending charts" },
  { icon: ShieldCheck, text: "Biometric secure login" },
  { icon: Zap, text: "One-tap add transaction" },
];

const AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=64&h=64&fit=crop",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop"
];

export default function Landing() {
  const [preloaderPhase, setPreloaderPhase] = useState('loading'); // 'loading', 'revealing', 'done'
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const MOBILE_NAV_ITEMS = [
    { id: 'features', label: 'Features', sub: 'Explore our AI capabilities', icon: Sparkles },
    { id: 'mobile-app', label: 'Android App', sub: 'BudGi in your pocket', icon: Smartphone },
    { id: 'how', label: 'How it works', sub: 'The magic behind BudGi', icon: Layout },
    { id: 'pricing', label: 'Pricing', sub: 'Choose your plan', icon: PieChart },
  ];
  
  // Lock body scroll when menu is open
  const navVariants = {
    hidden: { opacity: 0, x: 20 },
    show: (i) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: 0.1 + i * 0.08,
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1]
      }
    }),
    exit: (i) => ({
      opacity: 0,
      x: -10,
      transition: {
        delay: i * 0.05,
        duration: 0.3
      }
    })
  };

  const menuTransition = {
    type: "spring",
    stiffness: 260,
    damping: 20
  };

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  // Simplified scroll transforms for better performance and zero jitter
  const heroOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0.4]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.98]);
  
  // Keep parallax subtler to avoid jitter
  // Advanced scroll-linked 3D transition for premium " Hero -> Features" flow
  const heroRotateX = useTransform(scrollYProgress, [0, 0.8], [0, -12]);
  const heroZ = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const heroPerspective = useTransform(scrollYProgress, [0, 1], [2000, 1200]);

  const { theme, toggleTheme } = useStore();
  const isDark = theme === "dark";

  return (
    <>
      <Preloader onPhaseChange={setPreloaderPhase} />
      <div 
        className="landing" 
        style={{ 
          opacity: 1, 
          transform: preloaderPhase === 'loading' ? 'scale(0.92) translateY(20px)' : 'scale(1) translateY(0)',
          filter: preloaderPhase === 'loading' ? 'blur(24px) brightness(0.4)' : 'blur(0px) brightness(1)',
          transition: 'transform 1.4s cubic-bezier(0.83, 0, 0.17, 1), filter 1.4s cubic-bezier(0.83, 0, 0.17, 1)',
          transformOrigin: 'top center',
          pointerEvents: preloaderPhase === 'done' ? 'auto' : 'none'
        }}
      >
        {/* NAVBAR */}
        <nav className="landing-nav">
        <div className="landing-nav-inner">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: preloaderPhase === 'done' ? 1 : 0,
              scale: preloaderPhase === 'done' ? [1.2, 0.95, 1] : 0.8,
            }}
            transition={{ 
              opacity: { duration: 0.4 },
              scale: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
            }}
          >
            <BrandLogo className="landing-logo" />
          </motion.div>
          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#mobile-app">App</a>
            <a href="#how">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#dev-note">Dev Note</a>
          </div>
          <div className="landing-nav-actions">
            <motion.button
              className="nav-theme-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              whileTap={{ scale: 0.85 }}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isDark ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -90, opacity: 0, scale: 0.4 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 90, opacity: 0, scale: 0.4 }}
                    transition={{ duration: 0.22 }}
                  >
                    <Sun size={15} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 90, opacity: 0, scale: 0.4 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -90, opacity: 0, scale: 0.4 }}
                    transition={{ duration: 0.22 }}
                  >
                    <Moon size={15} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
            <Link to="/login" className="nav-link-btn hide-on-mobile">
              Sign in
            </Link>
            <MagneticBtn to="/register" className="btn-primary nav-cta-btn hide-on-mobile">
              Get started <ArrowRight size={14} />
            </MagneticBtn>
            <motion.button 
              className={`mobile-menu-btn ${isMenuOpen ? 'active' : ''}`}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              whileTap={{ scale: 0.9 }}
              aria-label="Toggle menu"
            >
              <div className="hamburger-box">
                <div className="hamburger-inner" />
              </div>
            </motion.button>
          </div>
        </div>
      </nav>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              className="mobile-nav-overlay"
              initial={{ opacity: 0, clipPath: 'circle(0% at 90% 5%)' }}
              animate={{ opacity: 1, clipPath: 'circle(150% at 90% 5%)' }}
              exit={{ opacity: 0, clipPath: 'circle(0% at 90% 5%)' }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mobile-nav-mesh" />
              
              <div className="mobile-nav-links">
                {MOBILE_NAV_ITEMS.map((item, i) => (
                  <motion.a 
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setIsMenuOpen(false)}
                    custom={i}
                    variants={navVariants}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    className="mobile-nav-item"
                  >
                    <div className="mn-item-icon">
                      <item.icon size={20} />
                    </div>
                    <div className="mn-item-content">
                      <span className="mn-item-label">{item.label}</span>
                      <span className="mn-item-sub">{item.sub}</span>
                    </div>
                    <ArrowRight size={16} className="mn-item-arrow" />
                  </motion.a>
                ))}
              </div>

              <motion.div 
                className="mobile-nav-footer"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <div className="mobile-nav-divider" />
                <div className="mobile-nav-badge">
                  <Sparkles size={14} className="text-accent" />
                  <span>v3.0.0 Stable Build</span>
                </div>
                <div className="mobile-nav-actions">
                  <MagneticBtn to="/register" className="btn-hero-primary mobile-nav-cta">
                    Get Started Free <ArrowUpRight size={18} />
                  </MagneticBtn>
                  
                  <div className="mobile-nav-bottom-row">
                    <button className="mobile-theme-toggle" onClick={toggleTheme}>
                      {isDark ? <Sun size={18} /> : <Moon size={18} />}
                      <span>{isDark ? 'Light' : 'Dark'} Mode</span>
                    </button>
                    <div className="mobile-social-row">
                      <a href="#" className="mobile-social-link"><Globe size={20} /></a>
                      <a href="#" className="mobile-social-link"><Mail size={20} /></a>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      
      <section className="hero" ref={heroRef}>
        <div className="hero-bg">
          <div className="hero-gradient-orb hero-orb-1" />
          <div className="hero-gradient-orb hero-orb-2" />
          <div className="hero-gradient-orb hero-orb-3" />
          <div className="hero-grid-overlay" />
          <div className="hero-noise" />
        </div>

        <motion.div
          className="hero-inner"
          style={{ 
            opacity: heroOpacity, 
            scale: heroScale,
            rotateX: heroRotateX,
            z: heroZ,
            perspective: heroPerspective,
            willChange: "transform, opacity" 
          }}
        >
          {/* LEFT: copy */}
          <div className="hero-left">
            <motion.div
              className="hero-pill"
              initial={{ opacity: 0, scale: 0.8, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
            >
              <span className="hero-pill-dot" />
              <Sparkles size={12} />
              <span>Powered by AI · Built for India</span>
              <span className="hero-pill-badge">v3.0</span>
            </motion.div>

            <motion.h1
              className="hero-heading"
              initial={{ opacity: 0, y: 48 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.85,
                delay: 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <span className="hero-line-1">Understand exactly where</span>
              <br />
              <span className="gradient-text">your money goes</span>
            </motion.h1>

            <motion.p
              className="hero-sub"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              BudGi reads your SMS, tracks your UPI, and categorizes your spending automatically. No manual entry required.{" "}
              <strong> Web + Android. Always on.</strong>
            </motion.p>

            <motion.div
              className="hero-cta-row"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
            >
              <MagneticBtn to="/register" className="btn-hero-primary">
                Start for free <ArrowUpRight size={17} />
              </MagneticBtn>
              <MagneticBtn href="#mobile-app" className="btn-hero-ghost">
                <AndroidSVG size={18} /> Android app
              </MagneticBtn>
            </motion.div>

            <motion.div
              className="hero-social-proof"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.65 }}
            >
              <div className="hero-avatars">
                {AVATARS.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt="User"
                    className="hero-avatar-img"
                    style={{ marginLeft: i > 0 ? -12 : 0, zIndex: 5 - i }}
                  />
                ))}
              </div>
              <div className="hero-stars">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={12} fill="var(--amber)" stroke="none" />
                ))}
              </div>
              <span className="hero-proof-text">
                2,400+ users already in control
              </span>
            </motion.div>

            <motion.div
              className="hero-partners"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.8 }}
            >
              <span className="hero-partners-label">Works with your apps</span>
              <div className="hero-partner-logos">
                {["Swiggy", "Zomato", "UPI", "Paytm", "Uber"].map((b) => (
                  <span key={b} className="hero-partner-chip">
                    {b}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>

          {/* RIGHT: visual */}
          <motion.div
            className="hero-right"
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: 0.9,
              delay: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="hero-visual-wrap">
              <div className="hero-visual-glow" />
              <motion.div
                className="hero-dashboard-card"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                style={{ }}
              >
                <HeroDashboard />
              </motion.div>

              {/* Phone mockup — realistic with app screen */}
              <motion.div
                className="hero-phone-mockup"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.9, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{ }}
              >
                <div className="hero-phone-frame">
                  {/* Dynamic Island notch */}
                  <div className="hero-phone-notch" />

                  {/* Status bar */}
                  <div className="hp-statusbar">
                    <span className="hp-time">9:41</span>
                    <div className="hp-statusbar-right">
                      <div className="hp-signal">
                        {[3, 5, 7, 10].map((h) => (
                          <span key={h} className="hp-signal-bar" style={{ height: h }} />
                        ))}
                      </div>
                      <span className="hp-wifi">WiFi</span>
                      <div className="hp-battery">
                        <div className="hp-battery-fill" />
                      </div>
                    </div>
                  </div>

                  {/* App screen */}
                  <div className="hero-phone-screen">
                    {/* App header */}
                    <div className="hp-app-header">
                      <div className="hp-app-logo" />
                      <span className="hp-app-name">BudGi</span>
                    </div>

                    {/* Balance */}
                    <div className="hp-balance">
                      <span className="hp-balance-label">Total Balance</span>
                      <span className="hp-balance-amount">₹47,820</span>
                      <span className="hp-balance-change">↑ 12.4% this month</span>
                    </div>

                    {/* Mini chart */}
                    <div className="hp-mini-chart">
                      {[40, 65, 45, 80, 55, 70, 90].map((h, i) => (
                        <motion.div
                          key={i}
                          className="hp-chart-bar"
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={{ duration: 0.6, delay: 1.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>

                    {/* Recent transaction */}
                    <div className="hp-txn">
                      <div className="hp-txn-emoji"><ShoppingCart size={14} className="text-accent" /></div>
                      <div className="hp-txn-info">
                        <span className="hp-txn-name">Swiggy</span>
                        <span className="hp-txn-cat">Food & Dining</span>
                      </div>
                      <span className="hp-txn-amt">-₹340</span>
                    </div>

                    {/* Notifications overlay */}
                    <div className="phone-notif upi">UPI • ₹340 received</div>
                    <div className="phone-notif budgi">
                      BudGi • ₹400 left in food budget
                    </div>
                  </div>

                  {/* Scan line effect */}
                  <div className="hp-scanline" />

                  {/* Phone glow ring */}
                  <div className="hp-glow-ring" />
                </div>
              </motion.div>

              <motion.div
                className="hero-float-chip hero-chip-1"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.0 }}
                style={{ }}
              >
                <div className="hfc-icon hfc-green">
                  <TrendingUp size={14} />
                </div>
                <div>
                  <div className="hfc-label">Savings this month</div>
                  <div className="hfc-value">+₹12,400</div>
                </div>
              </motion.div>

              <motion.div
                className="hero-float-chip hero-chip-2"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.05 }}
                style={{ }}
              >
                <div className="hfc-icon hfc-accent">
                  <Sparkles size={14} />
                </div>
                <div>
                  <div className="hfc-label">AI insight</div>
                  <div className="hfc-value">Cut ₹3K/mo</div>
                </div>
              </motion.div>

              <motion.div
                className="hero-float-chip hero-chip-3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 1.15 }}
                style={{ }}
              >
                <div className="hfc-icon hfc-amber">
                  <Bell size={14} />
                </div>
                <div>
                  <div className="hfc-label">Budget alert</div>
                  <div className="hfc-value">Food 85%</div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* TRUST MARQUEE */}
      <section className="trust-strip">
        <div className="trust-marquee-track">
          <div className="trust-marquee-inner">
            {[
              "Bank-Level Security",
              "256-bit Encryption",
              "ISO 27001 Certified",
              "Privacy First",
              "No Data Sharing",
              "100% Secure",
              "Auto-Sync",
              "Bank-Level Security",
              "256-bit Encryption",
              "ISO 27001 Certified",
              "Privacy First",
              "No Data Sharing",
              "100% Secure",
              "Auto-Sync",
            ].map((t, i) => (
              <div key={i} className="trust-logo-item">
                <span className="trust-logo-dot" />
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MODERN FEATURES SECTION */}
      <section className="section" id="features" style={{ overflow: 'visible', padding: '40px 0 0' }}>
        <div className="section-inner">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="section-pill">
              <Sparkles size={11} /> Features
            </div>
            <h2 className="section-heading">
              Everything your wallet
              <br />
              <span className="gradient-text">has been waiting for</span>
            </h2>
            <p className="section-sub">
              A high-performance financial engine that works silently to build your wealth, 
              powered by advanced AI and bank-grade security.
            </p>
          </motion.div>
        </div>
        
        <ModernFeatures />
      </section>

      {/* ANDROID APP */}
      <section className="section section-alt" id="mobile-app">
        <div className="section-inner">
          <div className="app-section-grid">
            <motion.div
              className="app-phone-wrap"
              initial={{ opacity: 0, x: -60, rotateY: 15 }}
              whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            >
              <PhoneMockup />
              <div className="app-orbit-badge app-orbit-1">
                <Star size={12} fill="var(--amber)" stroke="none" /> 4.9 Rating
              </div>
              <div className="app-orbit-badge app-orbit-2">
                <Download size={11} /> 10K+ Downloads
              </div>
              <div className="app-orbit-badge app-orbit-3">
                <ShieldCheck size={11} /> Secure
              </div>
            </motion.div>
            <motion.div
              className="app-section-copy"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
            >
              <div className="section-pill">
                <AndroidSVG size={12} /> Android App
              </div>
              <h2
                className="section-heading"
                style={{ textAlign: "left", marginTop: 16 }}
              >
                BudGi is now
                <br />
                <span className="gradient-text">in your pocket</span>
              </h2>
              <p className="section-sub" style={{ textAlign: "left" }}>
                The same powerful AI. The same real-time alerts. Now in a native
                Android app built for India's UPI generation. Wherever you are,
                whenever you need it.
              </p>
              <div className="app-features-grid">
                {APP_FEATURES.map(({ icon: Icon, text }) => (
                  <div key={text} className="app-feature-chip glass-lite">
                    <Icon
                      size={14}
                      style={{ color: "var(--accent-bright)", flexShrink: 0 }}
                    />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
              <div className="app-download-row">
                <MagneticBtn
                  href="#"
                  className="btn-primary app-download-btn"
                  target="_blank"
                >
                  <PlayStoreSVG />
                  <div className="app-btn-text">
                    <span className="app-btn-sub">Get it on</span>
                    <span className="app-btn-main">Google Play</span>
                  </div>
                </MagneticBtn>
                <div className="app-coming-info">
                  <div className="app-rating">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={13}
                        fill="var(--amber)"
                        stroke="none"
                      />
                    ))}
                    <span>4.9 / 5</span>
                  </div>
                  <div className="app-downloads">10,000+ downloads · Free</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SCROLLYTELLING HOW IT WORKS */}
      <ScrollyHowItWorks />

      {/* AI COPILOT */}
      <section className="section section-alt">
        <div className="section-inner">
          <div className="ai-highlight">
            <div className="ai-highlight-left">
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
              >
                <div className="section-pill">
                  BudGi Copilot
                </div>
                <h2
                  className="section-heading"
                  style={{ textAlign: "left", marginTop: 16 }}
                >
                  Your 24/7
                  <br />
                  <span className="gradient-text">personal CFO</span>
                </h2>
                <p className="section-sub" style={{ textAlign: "left" }}>
                  Ask anything in plain English. Get answers from your real data
                  — not generic advice, but insights drawn from your actual
                  spending.
                </p>
                <div className="ai-feature-list">
                  {[
                    "Monthly pattern analysis across Swiggy, Zomato & UPI",
                    "Budget overspend prediction — days in advance",
                    "Savings opportunities surfaced automatically",
                    "Month-over-month comparison",
                    "Personal financial coaching",
                  ].map((item) => (
                    <div key={item} className="ai-feature-item">
                      <Check size={14} /> {item}
                    </div>
                  ))}
                </div>
                <MagneticBtn
                  to="/register"
                  className="btn-primary"
                  style={{ marginTop: 28, display: "inline-flex" }}
                >
                  Try BudGi Copilot <ArrowRight size={15} />
                </MagneticBtn>
              </motion.div>
            </div>
            <motion.div
              className="ai-highlight-right"
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <AIChatMockup />
            </motion.div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS — Premium marquee redesign */}
      <section className="section section-alt" id="testimonials">
        <div className="section-inner">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <div className="section-pill">
              <Star size={11} fill="var(--amber)" stroke="none" /> Wall of love
            </div>
            <h2 className="section-heading">
              Loved by <span className="gradient-text">thousands</span> across India.
            </h2>
            <p className="section-sub">
              Real people, real savings. Here's what our community has to say.
            </p>
          </motion.div>

          {/* Human-Centric Bento Grid */}
          <div className="testi-bento-grid">
            <motion.div
              className="testi-bento-card testi-bento-large glass-hardware"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="testi-featured-glow" />
              <div className="testi-quote-mark">&ldquo;</div>
              <p className="testi-bento-text">
                BudGi completely changed how I think about money. The AI doesn&rsquo;t just track — it
                <strong> actually understands</strong> my spending habits and gives advice that works.
                I&rsquo;ve saved ₹15,600 this month alone.
              </p>
              <div className="testi-bento-author">
                <img src={TESTIMONIALS[3].avatar} alt="Rohit Verma" className="testi-bento-avatar-img" />
                <div>
                  <div className="testi-bento-name">Rohit Verma</div>
                  <div className="testi-bento-role">Startup Founder · Delhi</div>
                </div>
                <div className="testi-bento-saved">
                  <TrendingUp size={14} />
                  ₹15,600/mo saved
                </div>
              </div>
            </motion.div>

            <div className="testi-bento-col">
              {[TESTIMONIALS[0], TESTIMONIALS[1]].map((t, i) => (
                <motion.div
                  key={i}
                  className="testi-bento-card glass-hardware"
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.15 }}
                >
                  <div className="testi-stars-sm">
                    {[...Array(5)].map((_, s) => <Star key={s} size={11} fill="var(--amber)" stroke="none" />)}
                  </div>
                  <p className="testi-bento-text-sm">&ldquo;{t.text}&rdquo;</p>
                  <div className="testi-bento-author-sm">
                    <img src={t.avatar} alt={t.name} className="testi-bento-avatar-sm" />
                    <div>
                      <div className="testi-bento-name-sm">{t.name}</div>
                      <div className="testi-bento-role-sm">{t.role}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>


        </div>
      </section>

      {/* PRICING */}
      <section className="section section-alt" id="pricing">
        <div className="section-inner">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <div className="section-pill">Pricing</div>
            <h2 className="section-heading">Simple pricing. No surprises.</h2>
            <p className="section-sub">
              Start free. Upgrade when you're ready.
            </p>
          </motion.div>
          <div className="pricing-grid">
            {PLANS.map((plan, i) => (
              <motion.div
                key={plan.name}
                className={`pricing-card ${plan.highlight ? "pricing-card-highlight" : "glass-lite"}`}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: i * 0.1 }}
              >
                {plan.highlight && (
                  <div className="pricing-popular">⚡ Most popular</div>
                )}
                <div className="pricing-name">{plan.name}</div>
                <div className="pricing-price">
                  {plan.price}
                  <span className="pricing-period">{plan.period}</span>
                </div>
                <p className="pricing-desc">{plan.desc}</p>
                <ul className="pricing-features">
                  {plan.features.map((f) => (
                    <li key={f}>
                      <Check size={14} className="check-icon" /> {f}
                    </li>
                  ))}
                </ul>
                <MagneticBtn
                  to={`/register?plan=${plan.name.toLowerCase()}`}
                  className={plan.highlight ? "btn-primary" : "btn-ghost"}
                  style={{
                    marginTop: "auto",
                    width: "100%",
                    justifyContent: "center",
                  }}
                >
                  {plan.cta}
                </MagneticBtn>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* DEV NOTE */}
      <section className="section section-alt" id="dev-note">
        <div className="section-inner">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <div className="section-pill">
              <Heart size={11} fill="var(--red)" stroke="none" /> From the team
            </div>
            <h2 className="section-heading">
              Built with conviction.
              <br />
              <span className="gradient-text">Shipped with care.</span>
            </h2>
            <p className="section-sub">
              We're a small team obsessed with helping India's working
              professionals take control of every rupee.
            </p>
          </motion.div>

          <div className="devnote-grid">
            {/* Left — Origin story card */}
            <motion.div
              className="devnote-story-card"
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="devnote-story-topline" />
              <div className="devnote-story-inner">
                <div className="devnote-quote-mark" aria-hidden="true">
                  &ldquo;
                </div>
                <p className="devnote-quote-text">
                  BudGi started from a personal frustration: salary would arrive,
                  and by month-end, clarity was nowhere to be found. We kept
                  asking ourselves &mdash;{" "}
                  <strong>
                    can this feel simple enough for family and useful enough for
                    working professionals?
                  </strong>
                </p>
                <p className="devnote-story-body">
                  Most finance tools are either too corporate or too generic for
                  Indian spending patterns. BudGi understands real categories
                  like rent transfers, UPI splits, food delivery spikes, and
                  recurring subscriptions &mdash; without feeling like a spreadsheet.
                </p>
                <div className="devnote-sign">
                  <div className="devnote-sign-avatars">
                    {[
                      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop",
                      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop",
                      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop"
                    ].map((url, i) => (
                      <img
                        key={i}
                        src={url}
                        alt="Founder"
                        className="devnote-sign-avatar-img"
                        style={{ marginLeft: i > 0 ? -12 : 0, zIndex: 3 - i }}
                      />
                    ))}
                  </div>
                  <div>
                    <div className="devnote-sign-name">Team BudGi</div>
                    <div className="devnote-sign-role">
                      Founders &middot; Bengaluru, India
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right — Mission pillars */}
            <div className="devnote-pillars">
              {[
                {
                  icon: Target,
                  title: "Our promise",
                  desc: "If BudGi helps you make smarter money decisions every single week, we're doing the right thing.",
                },
                {
                  icon: Zap,
                  title: "Ship fast",
                  desc: "We read every piece of feedback and ship improvements fast. Your voice shapes the product.",
                },
                {
                  icon: ShieldCheck,
                  title: "Privacy first",
                  desc: "Zero third-party data sharing. Your financial data never leaves our encrypted servers.",
                },
              ].map(({ icon: Icon, title, desc }, i) => (
                <motion.div
                  key={title}
                  className="devnote-pillar-card"
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <div className="devnote-pillar-icon">
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3 className="devnote-pillar-title">{title}</h3>
                    <p className="devnote-pillar-desc">{desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Tech stack + links bar */}
          <motion.div
            className="devnote-bottom-bar"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="devnote-stack-row">
              <span className="devnote-stack-label">Built with</span>
              {[
                "React 18",
                "FastAPI",
                "MongoDB",
                "Groq AI",
                "Framer Motion",
                "Node.js",
              ].map((t) => (
                <span key={t} className="devnote-stack-chip">
                  {t}
                </span>
              ))}
            </div>
            <div className="devnote-links-row">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="devnote-link-pill"
              >
                <Globe size={14} /> Website
              </a>
              <a href="mailto:hello@budgi.app" className="devnote-link-pill">
                <Mail size={14} /> hello@budgi.app
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="devnote-link-pill"
              >
                <Rocket size={14} /> Updates
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SAVINGS COUNTER */}
      <section className="section">
        <div className="section-inner">
          <SavingsCounter />
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="section-inner">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="section-pill">
              <ShieldCheck size={11} /> Common questions
            </div>
            <h2 className="section-heading">Everything you need to know</h2>
            <p className="section-sub">
              Still on the fence? Here are the answers.
            </p>
          </motion.div>
          <FAQSection />
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="section cta-section">
        <div className="section-inner">
          <motion.div
            className="hardware-cta-banner"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="hardware-cta-glow" />
            <div className="hardware-cta-inner">
              <div className="hardware-cta-content">
                <div className="hardware-cta-pill">
                  <Sparkles size={11} /> Join 2,400+ smart savers
                </div>
                <h2 className="hardware-cta-heading">
                  Your money deserves<br />
                  <span className="gradient-text">better than guesswork.</span>
                </h2>
                <p className="hardware-cta-sub">
                  Start free. No credit card required. Get AI-powered insights, real-time alerts, and complete financial clarity in under 2 minutes.
                </p>
                <div className="hardware-cta-trust">
                  <div className="hc-trust-item"><Shield size={14} /> Bank-grade security</div>
                  <div className="hc-trust-item"><Check size={14} /> Setup in 2 mins</div>
                </div>
              </div>
              <div className="hardware-cta-actions">
                <div className="hardware-cta-card">
                   <div className="hc-card-chip" />
                   <div className="hc-card-bottom-branding">BudGi</div>
                </div>
                <div className="hardware-btn-group">
                  <MagneticBtn to="/register" className="btn-hero-primary hc-main-btn">
                    Start for free <ArrowUpRight size={17} />
                  </MagneticBtn>
                  <MagneticBtn href="#mobile-app" className="btn-hero-ghost hc-ghost-btn">
                    <AndroidSVG size={16} /> Get Android app
                  </MagneticBtn>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-top">
          <div className="footer-inner-top">
            <div className="footer-brand">
              <BrandLogo size={26} className="landing-logo" />
              <p className="footer-tagline">
                Your money, your control.
                <br />
                Built for India 🇮🇳
              </p>
              <div className="footer-social">
                <a
                  href="https://budgi.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="Website"
                >
                  <Globe size={16} />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="Updates"
                >
                  <Rocket size={16} />
                </a>
                <a
                  href="#pricing"
                  className="footer-social-btn"
                  aria-label="Pricing"
                >
                  <TrendingUp size={16} />
                </a>
                <a
                  href="mailto:hello@budgi.app"
                  className="footer-social-btn"
                  aria-label="Email"
                >
                  <Mail size={16} />
                </a>
              </div>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Product</div>
              <a href="#features">Features</a>
              <a href="#pricing">Pricing</a>
              <a href="#mobile-app">Android App</a>
              <Link to="/login">Sign in</Link>
              <Link to="/register">Get started</Link>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Resources</div>
              <a href="#" onClick={e => e.preventDefault()}>Documentation</a>
              <a href="#" onClick={e => e.preventDefault()}>API Reference</a>
              <a href="#" onClick={e => e.preventDefault()}>Changelog</a>
              <a href="#dev-note">Dev Note</a>
              <a href="#" onClick={e => e.preventDefault()}>Status</a>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Legal</div>
              <a href="#" onClick={e => e.preventDefault()}>Privacy Policy</a>
              <a href="#" onClick={e => e.preventDefault()}>Terms of Service</a>
              <a href="#" onClick={e => e.preventDefault()}>Cookie Policy</a>
              <a href="#" onClick={e => e.preventDefault()}>Security</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="footer-bottom-inner">
            <span className="footer-copy">
              © 2025 BudGi. All rights reserved.
            </span>
            <div className="footer-made">
              Made with <Heart size={12} fill="var(--red)" stroke="none" /> in
              India
            </div>
            <div className="footer-bottom-right">
              <span className="footer-version">v3.0.0</span>
              <button
                className="footer-theme-btn"
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {isDark ? <Sun size={14} /> : <Moon size={14} />}{" "}
                {isDark ? "Light mode" : "Dark mode"}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
    </>
  );
}

function HeroDashboard() {
  return (
    <div className="hero-mockup-frame">
      <div className="hero-mockup-topbar">
        <div className="mockup-dot red" />
        <div className="mockup-dot yellow" />
        <div className="mockup-dot green" />
        <div className="mockup-url">budgi.app/dashboard</div>
      </div>
      <div className="hero-mockup-body">
        <div className="mockup-stats">
          {[
            { label: "Balance", value: "₹84,200", color: "var(--accent)" },
            { label: "Spent", value: "₹23,450", color: "var(--red)" },
            { label: "Saved", value: "₹12,800", color: "var(--accent-bright)" },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              className="mockup-stat"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.8 + i * 0.1 }}
            >
              <div className="mockup-stat-label">{s.label}</div>
              <div className="mockup-stat-value" style={{ color: s.color }}>
                {s.value}
              </div>
            </motion.div>
          ))}
        </div>
        <div className="mockup-chart">
          {[40, 65, 45, 80, 55, 70, 50, 90, 60, 75, 85, 68].map((h, i) => (
            <motion.div
              key={i}
              className="mockup-bar"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{
                duration: 0.5,
                delay: 0.9 + i * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className="mockup-txns">
          {[
            {
              label: "Swiggy",
              cat: "Food",
              amount: "-₹340",
              color: "var(--red)",
            },
            {
              label: "Salary",
              cat: "Income",
              amount: "+₹55,000",
              color: "var(--accent)",
            },
            {
              label: "Uber",
              cat: "Travel",
              amount: "-₹210",
              color: "var(--amber)",
            },
            {
              label: "Owner",
              cat: "Housing",
              amount: "-₹18,000",
              color: "var(--blue)",
            },
          ].map((tx) => (
            <div key={tx.label} className="mockup-txn">
              <div
                className="mockup-txn-dot"
                style={{ background: tx.color }}
              />
              <div className="mockup-txn-info">
                <span className="mockup-txn-label">{tx.label}</span>
                <span className="mockup-txn-cat">{tx.cat}</span>
              </div>
              <span className="mockup-txn-amount" style={{ color: tx.color }}>
                {tx.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// BentoFeatures has been replaced by ScrollyFeatures

function AIChatMockup() {
  return (
    <div className="ai-mockup glass">
      <div className="ai-mockup-header">
        <div
          className="ai-mockup-avatar"
          style={{ overflow: "hidden", padding: 0, background: "transparent" }}
        >
          <img
            src="/src/logo/budgi-logo-new.png"
            alt="BudGi"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              borderRadius: "50%",
            }}
          />
          <span className="ai-mockup-status-dot" />
        </div>
        <div>
          <div className="ai-mockup-name">BudGi Copilot</div>
          <div className="ai-mockup-online">Online · Knows your data</div>
        </div>
      </div>
      <div className="ai-mockup-body">
        {[
          {
            role: "user",
            text: "How much did I spend on Swiggy this month?",
            time: "10:42",
          },
          {
            role: "ai",
            text: "₹4,280 — that's 85% of your food budget. Try cooking at home this week.",
            time: "10:42",
          },
          { role: "user", text: "Where else can I save?", time: "10:43" },
          {
            role: "ai",
            text: "You're paying ₹780 extra on subscriptions. Cancel 3 unused ones — that's ₹1,200/month back. Want the list?",
            time: "10:43",
          },
        ].map((msg, i) => (
          <motion.div
            key={i}
            className={`ai-mock-bubble-row ${msg.role === "user" ? "ai-mock-user-row" : ""}`}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.38, delay: 0.4 + i * 0.18 }}
          >
            {msg.role === "ai" && (
              <div
                className="ai-mock-ai-avatar"
                style={{
                  overflow: "hidden",
                  padding: 0,
                  background: "transparent",
                }}
              >
                <img
                  src="/src/logo/budgi-logo-new.png"
                  alt="BudGi"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "50%",
                  }}
                />
              </div>
            )}
            <div
              className={`ai-mock-bubble ${msg.role === "user" ? "ai-mock-bubble-user" : "ai-mock-bubble-ai"}`}
            >
              {msg.text}
              <span className="ai-mock-time">{msg.time}</span>
            </div>
          </motion.div>
        ))}
        <div className="ai-mock-bubble-row">
          <div
            className="ai-mock-ai-avatar"
            style={{
              overflow: "hidden",
              padding: 0,
              background: "transparent",
            }}
          >
            <img
              src="/src/logo/budgi-logo-new.png"
              alt="BudGi"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: "50%",
              }}
            />
          </div>
          <div className="ai-mock-bubble ai-mock-bubble-ai ai-mock-typing">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
      <div className="ai-mockup-input">
        <span className="ai-mockup-input-placeholder">
          Ask anything about your finances...
        </span>
        <div className="ai-mockup-send">
          <ArrowRight size={12} />
        </div>
      </div>
    </div>
  );
}

function PhoneMockup() {
  return (
    <div className="phone-mockup">
      <div className="phone-frame">
        <div className="phone-notch" />
        <div className="phone-screen">
          <div className="phone-app-header">
            <BrandLogo size={18} text="" className="phone-brand-mark" />
            <span className="phone-app-title">BudGi</span>
            <div className="phone-header-dots">
              <Bell size={14} />
            </div>
          </div>
          <div className="phone-balance-section">
            <div className="phone-balance-label">Total Balance</div>
            <div className="phone-balance-amount">₹84,200</div>
            <div className="phone-balance-change">↑ ₹3,200 this month</div>
          </div>
          <div className="phone-quick-stats">
            <div className="phone-stat-chip phone-stat-red">
              <span>Spent</span>
              <strong>₹23.4K</strong>
            </div>
            <div className="phone-stat-chip phone-stat-green">
              <span>Saved</span>
              <strong>₹12.8K</strong>
            </div>
          </div>
          <div className="phone-chart">
            {[40, 65, 45, 80, 55, 70, 50, 90].map((h, i) => (
              <motion.div
                key={i}
                className="phone-bar"
                style={{ height: `${h}%` }}
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.5 + i * 0.06 }}
              />
            ))}
          </div>
          <div className="phone-txns">
            {[
              { icon: Utensils, label: "Swiggy", amt: "-₹340", c: "var(--red)" },
              { icon: Car, label: "Uber", amt: "-₹210", c: "var(--amber)" },
              { icon: DollarSign, label: "Salary", amt: "+₹55K", c: "var(--green)" },
            ].map((t) => (
              <div key={t.label} className="phone-txn">
                <div className="phone-txn-emoji"><t.icon size={12} strokeWidth={2} style={{ color: t.c }} /></div>
                <span className="phone-txn-label">{t.label}</span>
                <span className="phone-txn-amt" style={{ color: t.c }}>
                  {t.amt}
                </span>
              </div>
            ))}
          </div>
          <div className="phone-bottom-nav">
            {[
              { icon: Home, l: "Home" },
              { icon: PieChart, l: "Budget" },
              { icon: Bot, l: "AI" },
              { icon: Settings, l: "Settings" },
            ].map((n, i) => (
              <div
                key={n.l}
                className={`phone-nav-item ${i === 0 ? "phone-nav-active" : ""}`}
              >
                <n.icon size={16} strokeWidth={2.5} style={{ marginBottom: 4 }} />
                <span>{n.l}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="phone-home-indicator" />
      </div>
      <div className="phone-glow" />
    </div>
  );
}

function AndroidSVG({ size = 16, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24c-2.86-1.21-6.08-1.21-8.94 0L5.65 5.67c-.19-.29-.58-.38-.87-.22-.28.15-.4.54-.22.85L6.4 9.48C3.3 11.25 1.28 14.44 1 18.25h22c-.28-3.81-2.3-7-5.4-8.77zM7 15.25c-.69 0-1.25-.56-1.25-1.25s.56-1.25 1.25-1.25 1.25.56 1.25 1.25-.56 1.25-1.25 1.25zm10 0c-.69 0-1.25-.56-1.25-1.25s.56-1.25 1.25-1.25 1.25.56 1.25 1.25-.56 1.25-1.25 1.25z"/>
    </svg>
  );
}

function PlayStoreSVG() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M3.18 23.76c.28.15.6.19.91.11L14.6 12 3.09.13A1.1 1.1 0 0 0 3 .59v22.82c0 .12.06.23.18.35z"
        fill="#EA4335"
      />
      <path
        d="M18.71 15.5l-3.1-3.5 3.1-3.5 3.5 2.02a1.1 1.1 0 0 1 0 2.96L18.71 15.5z"
        fill="#FBBC04"
      />
      <path
        d="M14.6 12 3.09 23.87c.33.09.68.05.97-.11l13.17-7.59L14.6 12z"
        fill="#34A853"
      />
      <path
        d="M14.6 12 17.23 9.37 4.06.11A1.1 1.1 0 0 0 3.09.13L14.6 12z"
        fill="#4285F4"
      />
    </svg>
  );
}

function CircuitSVG() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 600 200"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
    >
      <path
        d="M0 100 H60 V40 H120 V100 H200 V60 H280 V140 H360 V100 H440 V60 H520 V100 H600"
        stroke="var(--accent)"
        strokeWidth="1"
        strokeOpacity="0.12"
        strokeDasharray="4 3"
      />
      <path
        d="M0 60 H80 V120 H160 V60 H240 V100 H320 V40 H400 V100 H480 V140 H560 V80 H600"
        stroke="var(--blue)"
        strokeWidth="1"
        strokeOpacity="0.09"
        strokeDasharray="6 4"
      />
      {[60, 120, 200, 280, 360, 440, 520].map((x, i) => (
        <circle
          key={i}
          cx={x}
          cy={i % 2 === 0 ? 40 : 100}
          r="3"
          fill="var(--accent)"
          fillOpacity="0.25"
        />
      ))}
      {[80, 160, 240, 320, 400, 480, 560].map((x, i) => (
        <circle
          key={i}
          cx={x}
          cy={i % 2 === 0 ? 120 : 60}
          r="3"
          fill="var(--blue)"
          fillOpacity="0.2"
        />
      ))}
    </svg>
  );
}

/* ═══════════════════════════════════════
   SAVINGS COUNTER — animated social proof
   ═══════════════════════════════════════ */
function SavingsCounter() {
  const [count, setCount] = useState(0);
  const targetRef = useRef(null);
  const hasRun = useRef(false);

  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;
    let rafId;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasRun.current) {
          hasRun.current = true;
          const target = 24_300_000;
          const duration = 2200;
          const start = performance.now();
          const raf = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * target));
            if (progress < 1) {
              rafId = requestAnimationFrame(raf);
            }
          };
          rafId = requestAnimationFrame(raf);
        }
      },
      { threshold: 0.5 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const fmt = (n) => {
    if (n >= 10_000_000) return `₹${(n / 10_000_000).toFixed(1)} Cr`;
    if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)} L`;
    return `₹${n.toLocaleString("en-IN")}`;
  };

  const STATS = [
    { value: "2,400+", label: "Active users" },
    { value: fmt(count), label: "Saved collectively", live: true },
    { value: "91%", label: "ML forecast accuracy" },
    { value: "4.8 ★", label: "Average user rating" },
  ];

  return (
    <motion.div
      ref={targetRef}
      className="savings-counter-row"
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      {STATS.map((s, i) => (
        <motion.div
          key={s.label}
          className="savings-stat"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
        >
          <div
            className={`savings-stat-value ${s.live ? "savings-stat-live" : ""}`}
          >
            {s.value}
          </div>
          <div className="savings-stat-label">{s.label}</div>
          {s.live && <span className="savings-live-dot" />}
        </motion.div>
      ))}
    </motion.div>
  );
}

/* ═══════════════════════════════════════
   FAQ — accordion
   ═══════════════════════════════════════ */
const FAQ_ITEMS = [
  {
    q: "Is my financial data safe?",
    a: "Yes. BudGi uses JWT authentication, encrypted storage, and rate limiting on all endpoints. We never sell or share your data with third parties — ever. Your data is yours.",
  },
  {
    q: "Do I need to connect my bank account?",
    a: "No. BudGi works entirely with manual entries and CSV imports. No bank connection, no open banking API, no credentials shared. You stay in full control.",
  },
  {
    q: "What is BudGi Copilot exactly?",
    a: 'BudGi Copilot is an AI assistant powered by Groq\'s LLaMA 3.3 model. It reads your actual transaction data and budget limits to answer questions like "How much did I spend on Swiggy this month?" or "Where can I save more?" It gives personalised answers, not generic advice.',
  },
  {
    q: "Can I export my data?",
    a: "Yes — the Free plan includes CSV export of all your transactions. Pro and Elite plans include additional report formats and full data portability.",
  },
  {
    q: "What happens if I exceed the free plan limits?",
    a: "You'll be prompted to upgrade when you hit the 100 transaction limit. None of your existing data is deleted — you just can't add new entries until you upgrade or remove old transactions.",
  },
  {
    q: "How accurate are the ML predictions?",
    a: "Our spending forecast model achieves 91% accuracy on average after 2 months of data. The more transactions you add, the sharper the predictions get.",
  },
];

function FAQSection() {
  const [open, setOpen] = useState(null);
  return (
    <div className="faq-list">
      {FAQ_ITEMS.map((item, i) => (
        <motion.div
          key={i}
          className={`faq-item ${open === i ? "faq-item-open" : ""}`}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: i * 0.06 }}
        >
          <button
            className="faq-question"
            onClick={() => setOpen(open === i ? null : i)}
          >
            <span>{item.q}</span>
            <motion.div
              className="faq-chevron"
              animate={{ rotate: open === i ? 180 : 0 }}
              transition={{ duration: 0.25 }}
            >
              <ChevronDown size={16} />
            </motion.div>
          </button>
          <AnimatePresence>
            {open === i && (
              <motion.div
                className="faq-answer"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <p>{item.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}
