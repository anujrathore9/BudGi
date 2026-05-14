import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionTemplate } from 'framer-motion';
import { 
  Zap, 
  BrainCircuit, 
  Bell, 
  ShieldCheck, 
  BarChart3, 
  Camera,
  Smartphone,
  Sparkles,
  Target,
  ArrowRight
} from '../../lib/icons';
import './ModernFeatures.css';

// --- FEATURE DATA ---
const FEATURES = [
  {
    id: 'tracking',
    icon: Zap,
    title: "Auto Tracking",
    subtitle: "SMS & UPI INTELLIGENCE",
    desc: "Stop entering expenses manually. BudGi categorizes your SMS & UPI transactions in real-time with zero effort.",
    color: "#7C6AF5",
    visual: 'tracking'
  },
  {
    id: 'ai',
    icon: Sparkles,
    title: "Neural Insights",
    subtitle: "AI FINANCIAL COPILOT",
    desc: "Ask BudGi anything about your money. Get instant, intelligent advice that helps you save and build wealth.",
    color: "#00D1FF",
    visual: 'ai'
  },
  {
    id: 'budgets',
    icon: BarChart3,
    title: "Smart Guardrails",
    subtitle: "ADAPTIVE BUDGETING",
    desc: "Proactive budgets that learn from you. Get alerted before you overspend, not after it's already too late.",
    color: "#2ECC8F",
    visual: 'budgets'
  },
  {
    id: 'security',
    icon: ShieldCheck,
    title: "Ironclad Safety",
    subtitle: "BANK-GRADE SECURITY",
    desc: "Your data is yours. Protected by 256-bit encryption and biometric locks for total financial peace of mind.",
    color: "#FF5252",
    visual: 'security'
  }
];

// --- FEATURE CARD COMPONENT ---
function FeatureCard({ feature, index }) {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;
    mouseX.set(x);
    mouseY.set(y);

    // Tilt effect
    const tiltX = (y - height / 2) / 20;
    const tiltY = (x - width / 2) / -20;
    cardRotateX.set(tiltX);
    cardRotateY.set(tiltY);
  };

  const handleMouseLeave = () => {
    mouseX.set(-1000); 
    mouseY.set(-1000);
    cardRotateX.set(0);
    cardRotateY.set(0);
  };

  const cardRotateX = useSpring(0, { stiffness: 100, damping: 20 });
  const cardRotateY = useSpring(0, { stiffness: 100, damping: 20 });

  const spotlight = useMotionTemplate`radial-gradient(400px circle at ${mouseX}px ${mouseY}px, rgba(255,255,255,0.12), transparent 80%)`;
  const spotlightBorder = useMotionTemplate`radial-gradient(250px circle at ${mouseX}px ${mouseY}px, rgba(255,255,255,0.4), transparent 80%)`;

  return (
    <motion.div
      ref={cardRef}
      className={`mf-card mf-card-${feature.id}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ 
        duration: 0.8, 
        delay: index * 0.1, 
        ease: [0.16, 1, 0.3, 1],
        scale: { type: "spring", stiffness: 100, damping: 20 }
      }}
      style={{
        rotateX: cardRotateX,
        rotateY: cardRotateY,
        transformStyle: "preserve-3d",
      }}
    >
      {/* GLOW & DECOR EFFECTS */}
      <motion.div className="mf-card-spotlight" style={{ background: spotlight }} />
      <motion.div className="mf-card-border-glow" style={{ maskImage: spotlightBorder, WebkitMaskImage: spotlightBorder }} />
      <div className="mf-card-decor" style={{ '--accent': feature.color }} />
      
      <div className="mf-card-content">
        <div className="mf-card-header">
          <motion.div 
            className="mf-icon-box" 
            style={{ '--accent': feature.color }}
            whileHover={{ scale: 1.1, rotate: 5 }}
          >
            <feature.icon size={24} />
          </motion.div>
          <div className="mf-title-group">
            <span className="mf-subtitle">{feature.subtitle}</span>
            <h3 className="mf-title">{feature.title}</h3>
          </div>
        </div>

        <p className="mf-desc">{feature.desc}</p>

        {/* VISUAL COMPONENT BASED ON FEATURE ID */}
        <motion.div 
          className="mf-visual-container"
          animate={{ y: [0, -8, 0] }}
          transition={{ 
            duration: 4, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: index * 0.5 
          }}
        >
          {feature.id === 'tracking' && <TrackingVisual color={feature.color} />}
          {feature.id === 'ai' && <AIVisual color={feature.color} />}
          {feature.id === 'budgets' && <BudgetsVisual color={feature.color} />}
          {feature.id === 'security' && <SecurityVisual color={feature.color} />}
        </motion.div>

        <div className="mf-card-footer">
          <motion.button 
            className="mf-learn-more"
            whileHover={{ gap: '12px' }}
          >
            Learn more <ArrowRight size={14} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

// --- VISUAL COMPONENTS ---

function TrackingVisual({ color }) {
  return (
    <div className="mf-v-tracking">
      <div className="mf-v-phone">
        <div className="mf-v-sms-bubbles">
          {[1, 2, 3].map(i => (
            <motion.div 
              key={i} 
              className="mf-v-sms"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ repeat: Infinity, duration: 3, delay: i * 0.8, repeatDelay: 1 }}
            >
              <div className="mf-v-sms-dot" style={{ background: color }} />
              <div className="mf-v-sms-line" />
            </motion.div>
          ))}
        </div>
        <div className="mf-v-rows">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="mf-v-row">
              <div className="mf-v-row-icon" />
              <div className="mf-v-row-text" />
              <div className="mf-v-row-amt" />
            </div>
          ))}
        </div>
      </div>
      <div className="mf-v-glow" style={{ background: color }} />
    </div>
  );
}

function AIVisual({ color }) {
  return (
    <div className="mf-v-ai">
      <div className="mf-v-orb-container">
        <motion.div 
          className="mf-v-orb"
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 90, 180, 270, 360],
            boxShadow: [`0 0 20px ${color}33`, `0 0 50px ${color}66`, `0 0 20px ${color}33`]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        >
          <Sparkles size={32} style={{ color: color }} />
        </motion.div>
        {[...Array(6)].map((_, i) => (
          <motion.div 
            key={i}
            className="mf-v-ai-particle"
            animate={{ 
              rotate: 360,
              scale: [1, 1.5, 1],
              opacity: [0.3, 0.8, 0.3]
            }}
            transition={{ duration: 10, delay: i * 1.5, repeat: Infinity, ease: "linear" }}
            style={{ 
              transformOrigin: '50% 60px',
              left: '50%',
              top: '50%',
              background: color
            }}
          />
        ))}
      </div>
    </div>
  );
}

function BudgetsVisual({ color }) {
  return (
    <div className="mf-v-budgets">
      <div className="mf-v-rings">
        {[1, 0.7, 0.4].map((s, i) => (
          <div key={i} className="mf-v-ring-wrap" style={{ scale: s }}>
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
              <motion.circle 
                cx="50" cy="50" r="45" 
                fill="none" 
                stroke={color} 
                strokeWidth="8" 
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 0.6 + (i * 0.1) }}
                transition={{ duration: 2, delay: 0.5, ease: "easeOut" }}
              />
            </svg>
          </div>
        ))}
      </div>
      <div className="mf-v-alert-pill">
        <Bell size={12} /> Under control
      </div>
    </div>
  );
}

function SecurityVisual({ color }) {
  return (
    <div className="mf-v-security">
      <motion.div 
        className="mf-v-shield-3d"
        animate={{ rotateY: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      >
        <div className="mf-v-shield">
          <ShieldCheck size={64} style={{ color: color }} />
          <div className="mf-v-lock-shine" />
        </div>
      </motion.div>
      <div className="mf-v-grid-background" />
    </div>
  );
}

// --- MAIN COMPONENT ---
export default function ModernFeatures() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.6, 1, 1, 0.6]);

  return (
    <section className="modern-features" ref={containerRef}>
      <div className="mf-background">
        <div className="mf-bg-gradient" />
        <div className="mf-bg-grid" />
      </div>

      <motion.div className="mf-inner" style={{ y, opacity }}>
        <div className="mf-grid">
          {FEATURES.map((feature, i) => (
            <FeatureCard key={feature.id} feature={feature} index={i} />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
