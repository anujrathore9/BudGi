import { useRef, useState, useEffect } from "react";
import { motion, useMotionTemplate, useSpring } from "framer-motion";
import { 
  BarChart3, 
  Bell, 
  Camera, 
  ShieldCheck, 
  BrainCircuit, 
  Zap, 
  PieChart 
} from "../../lib/icons";
import "./BentoFeatures.css";

// ── Spotlight Card Component ──────────────────────────────────────────────────
function SpotlightCard({ children, className = "", delay = 0 }) {
  const cardRef = useRef(null);
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  
  // Spring physics for smooth spotlight
  const springX = useSpring(mouseX, { stiffness: 300, damping: 40 });
  const springY = useSpring(mouseY, { stiffness: 300, damping: 40 });

  function handleMouseMove(e) {
    if (!cardRef.current) return;
    const { left, top } = cardRef.current.getBoundingClientRect();
    setMouseX(e.clientX - left);
    setMouseY(e.clientY - top);
  }

  function handleMouseLeave() {
    setMouseX(0);
    setMouseY(0);
  }

  // Update springs manually since setMouseX triggers spring but we want raw value if needed
  useEffect(() => {
    springX.set(mouseX);
    springY.set(mouseY);
  }, [mouseX, mouseY, springX, springY]);

  const maskImage = useMotionTemplate`radial-gradient(400px circle at ${springX}px ${springY}px, rgba(255,255,255,1), transparent 80%)`;
  const bgImage = useMotionTemplate`radial-gradient(400px circle at ${springX}px ${springY}px, rgba(255,255,255,0.06), transparent 80%)`;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`bento-card ${className}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Base border and bg are in CSS, here we add the interactive glow layers */}
      <motion.div className="bento-glow-border" style={{ maskImage, WebkitMaskImage: maskImage }} />
      <motion.div className="bento-glow-bg" style={{ backgroundImage: bgImage }} />
      <div className="bento-card-content">{children}</div>
    </motion.div>
  );
}

// ── Typographic Motion Component ──────────────────────────────────────────────
function AnimatedNumber({ value, suffix = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const increment = value / (duration / 16);
    
    const animate = () => {
      start += increment;
      if (start < value) {
        setCount(Math.ceil(start));
        requestAnimationFrame(animate);
      } else {
        setCount(value);
      }
    };
    requestAnimationFrame(animate);
  }, [value]);

  return <span className="bento-animated-num">{count.toLocaleString()}{suffix}</span>;
}

// ── Main Bento Grid ─────────────────────────────────────────────────────────
export default function BentoFeatures() {
  return (
    <div className="bento-grid">
      
      {/* Card 1: Large (AI Copilot) */}
      <SpotlightCard className="bento-col-span-2 bento-row-span-2" delay={0.1}>
        <div className="bento-inner-full bento-ai-showcase">
          <div className="bento-text-top">
            <div className="bento-icon-pill">
              <BrainCircuit size={14} /> AI Copilot
            </div>
            <h3>Your personal CFO, available 24/7.</h3>
            <p>Ask plain English questions. Get hyper-personalized insights based on your exact spending history.</p>
          </div>
          <div className="bento-visual-bottom">
            <div className="bento-ai-chat">
              <div className="bento-ai-bubble user">"Where can I save ₹5,000 this month?"</div>
              <div className="bento-ai-bubble ai">
                "You're spending ₹3,200 on unused subscriptions and ₹2,100 on weekend cabs. Cut those, and you're set."
              </div>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* Card 2: Medium (Live Alerts) */}
      <SpotlightCard className="bento-col-span-1 bento-row-span-1" delay={0.2}>
        <div className="bento-inner">
          <div className="bento-icon-pill" style={{ color: "var(--amber)", background: "rgba(245, 166, 35, 0.1)" }}>
            <Bell size={14} /> Alerts
          </div>
          <h3>Stay ahead of the curve.</h3>
          <p>Real-time budget warnings before you overspend.</p>
          <div className="bento-alert-mock">
            <div className="bento-alert-dot" />
            <span>Food budget is at 90%</span>
          </div>
        </div>
      </SpotlightCard>

      {/* Card 3: Medium (OCR) */}
      <SpotlightCard className="bento-col-span-1 bento-row-span-1" delay={0.3}>
        <div className="bento-inner">
          <div className="bento-icon-pill" style={{ color: "var(--green)", background: "rgba(46, 204, 143, 0.1)" }}>
            <Camera size={14} /> Auto-Scan
          </div>
          <h3>Snap. Parse. Done.</h3>
          <p>Extract line items and categorize instantly from receipts.</p>
          <div className="bento-ocr-mock">
            <div className="bento-ocr-line" style={{ width: "80%" }} />
            <div className="bento-ocr-line" style={{ width: "60%" }} />
            <div className="bento-ocr-line" style={{ width: "40%" }} />
          </div>
        </div>
      </SpotlightCard>

      {/* Card 4: Wide (Analytics) */}
      <SpotlightCard className="bento-col-span-2 bento-row-span-1" delay={0.4}>
        <div className="bento-inner bento-flex-row">
          <div className="bento-text-side">
            <div className="bento-icon-pill" style={{ color: "var(--blue)", background: "rgba(66, 133, 244, 0.1)" }}>
              <BarChart3 size={14} /> Analytics
            </div>
            <h3>See the big picture.</h3>
            <p>Interactive, dynamic charts that finally make your money make sense.</p>
          </div>
          <div className="bento-visual-side">
            <div className="bento-mini-bars">
              {[40, 70, 50, 90, 60, 100].map((h, i) => (
                <motion.div 
                  key={i} 
                  className="bento-mini-bar"
                  initial={{ height: 0 }}
                  whileInView={{ height: `${h}%` }}
                  transition={{ duration: 1, delay: 0.5 + (i * 0.1), ease: "easeOut" }}
                />
              ))}
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* Card 5: Medium (Security) */}
      <SpotlightCard className="bento-col-span-1 bento-row-span-1" delay={0.5}>
        <div className="bento-inner">
          <div className="bento-icon-pill" style={{ color: "var(--red)", background: "rgba(234, 67, 53, 0.1)" }}>
            <ShieldCheck size={14} /> Security
          </div>
          <h3>Bank-grade vault.</h3>
          <p>256-bit encryption. Zero data selling.</p>
          <div className="bento-sec-mock">
            <ShieldCheck size={28} className="text-accent" />
            <div className="bento-sec-lock">Encrypted</div>
          </div>
        </div>
      </SpotlightCard>

    </div>
  );
}
