import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { BrainCircuit, Camera, PieChart, ShieldCheck, Sparkles, TrendingUp, Bell, ArrowUpRight, ArrowDownRight, CreditCard, ShoppingCart, Zap, AlertTriangle } from '../../lib/icons';
import BrandLogo from './BrandLogo';
import './ScrollyHowItWorks.css';

const STEPS = [
  {
    n: "01",
    title: "Zero-Effort Tracking",
    desc: "BudGi lives in the background, instantly parsing UPI and SMS alerts as they hit your phone. No manual logs, no forgotten entries. Just raw, live financial data.",
  },
  {
    n: "02",
    title: "AI Neural Engine",
    desc: "Our engine doesn't just read receipts; it understands them. It extracts line items, detects hidden taxes, and auto-categorizes everything with 99% accuracy.",
  },
  {
    n: "03",
    title: "Proactive Guardrails",
    desc: "Stop overspending before it happens. BudGi analyzes your trajectory and sends predictive alerts, calculating your 'Safe to Spend' limit in real-time.",
  },
  {
    n: "04",
    title: "Financial Intelligence",
    desc: "Meet your 24/7 financial copilot. Ask 'How much did I spend on Swiggy last week?' and get instant visual insights and expert advice on how to save more.",
  },
];

export default function ScrollyHowItWorks() {
  const trackRef = useRef(null);

  // Track scroll progress exclusively within this 400vh container
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"]
  });

  // --- TEXT ANIMATIONS ---
  const s1Opacity = useTransform(scrollYProgress, [0, 0.18, 0.23], [1, 1, 0]);
  const s1Y = useTransform(scrollYProgress, [0, 0.23], [0, -40]);
  const s1Blur = useTransform(scrollYProgress, [0.18, 0.23], ["blur(0px)", "blur(10px)"]);

  const s2Opacity = useTransform(scrollYProgress, [0.20, 0.25, 0.43, 0.48], [0, 1, 1, 0]);
  const s2Y = useTransform(scrollYProgress, [0.20, 0.25, 0.43, 0.48], [40, 0, 0, -40]);
  const s2Blur = useTransform(scrollYProgress, [0.20, 0.25, 0.43, 0.48], ["blur(10px)", "blur(0px)", "blur(0px)", "blur(10px)"]);

  const s3Opacity = useTransform(scrollYProgress, [0.45, 0.50, 0.68, 0.73], [0, 1, 1, 0]);
  const s3Y = useTransform(scrollYProgress, [0.45, 0.50, 0.68, 0.73], [40, 0, 0, -40]);
  const s3Blur = useTransform(scrollYProgress, [0.45, 0.50, 0.68, 0.73], ["blur(10px)", "blur(0px)", "blur(0px)", "blur(10px)"]);

  const s4Opacity = useTransform(scrollYProgress, [0.70, 0.75, 0.90, 0.95], [0, 1, 1, 0]);
  const s4Y = useTransform(scrollYProgress, [0.70, 0.75, 0.95], [40, 0, -20]);
  const s4Blur = useTransform(scrollYProgress, [0.70, 0.75, 0.90, 0.95], ["blur(10px)", "blur(0px)", "blur(0px)", "blur(10px)"]);

  // --- DESKTOP 3D ANIMATIONS ---
  // The desktop window dramatically swoops, tilts, and shifts depth
  const desktopRotateX = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75, 1], [8, 2, 6, 0, 4]);
  const desktopRotateY = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75, 1], [-15, -5, 10, -2, -12]);
  const desktopRotateZ = useTransform(scrollYProgress, [0, 0.5, 1], [-1, 1, -1]);
  const desktopScale = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75, 1], [0.95, 1.05, 0.98, 1.08, 1]);
  const desktopY = useTransform(scrollYProgress, [0, 0.5, 1], [20, -20, 10]);
  
  // Progress Line
  const progressHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section className="scrolly-track" ref={trackRef} id="how">
      {/* Background ambient lighting */}
      <div className="scrolly-ambient-glow" />

      <div className="scrolly-sticky-canvas">
        <div className="scrolly-inner">
          
          {/* --- LEFT SIDE: TEXT CONTENT --- */}
          <div className="scrolly-left">
            <div className="scrolly-header">
              <div className="section-pill">How it works</div>
              <h2 className="section-heading scrolly-main-heading">
                Live Monitoring.<br />Total Control.
              </h2>
            </div>

            <div className="scrolly-steps-container">
              {/* Progress Line */}
              <div className="scrolly-progress-track">
                <motion.div className="scrolly-progress-fill" style={{ height: progressHeight }} />
              </div>

              {/* Step 1 */}
              <motion.div className="scrolly-step-block" style={{ opacity: s1Opacity, y: s1Y, filter: s1Blur, zIndex: 4 }}>
                <span className="step-num">{STEPS[0].n}</span>
                <h3 className="step-title">{STEPS[0].title}</h3>
                <p className="step-desc">{STEPS[0].desc}</p>
              </motion.div>

              {/* Step 2 */}
              <motion.div className="scrolly-step-block" style={{ opacity: s2Opacity, y: s2Y, filter: s2Blur, zIndex: 3 }}>
                <span className="step-num">{STEPS[1].n}</span>
                <h3 className="step-title">{STEPS[1].title}</h3>
                <p className="step-desc">{STEPS[1].desc}</p>
              </motion.div>

              {/* Step 3 */}
              <motion.div className="scrolly-step-block" style={{ opacity: s3Opacity, y: s3Y, filter: s3Blur, zIndex: 2 }}>
                <span className="step-num">{STEPS[2].n}</span>
                <h3 className="step-title">{STEPS[2].title}</h3>
                <p className="step-desc">{STEPS[2].desc}</p>
              </motion.div>

              {/* Step 4 */}
              <motion.div className="scrolly-step-block" style={{ opacity: s4Opacity, y: s4Y, filter: s4Blur, zIndex: 1 }}>
                <span className="step-num">{STEPS[3].n}</span>
                <h3 className="step-title">{STEPS[3].title}</h3>
                <p className="step-desc">{STEPS[3].desc}</p>
              </motion.div>
            </div>
          </div>

          {/* --- RIGHT SIDE: REALISTIC MACBOOK PRO MOCKUP --- */}
          <div className="scrolly-right">
            <motion.div 
              className="scrolly-desktop-wrapper"
              style={{ 
                rotateX: desktopRotateX, 
                rotateY: desktopRotateY, 
                rotateZ: desktopRotateZ, 
                scale: desktopScale,
                y: desktopY 
              }}
            >
              {/* MacBook Lid */}
              <div className="macbook-lid">
                {/* Screen Bezel */}
                <div className="macbook-bezel">
                  {/* Camera Notch */}
                  <div className="macbook-camera">
                    <div className="camera-lens" />
                  </div>

                  {/* The actual Screen Display */}
                  <div className="scrolly-desktop-screen">
                      
                      {/* --- UI SCREEN 1: Live Monitoring --- */}
                      <motion.div className="scrolly-screen-layer" style={{ opacity: s1Opacity }}>
                        <div className="screen1-bg-mesh" />
                        <div className="screen-header">
                          <div className="sh-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <BrandLogo size={20} />
                            <span>Command Center</span>
                          </div>
                          <div className="sh-icon ai-glow"><Sparkles size={14} /></div>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                          <div className="s1-card" style={{ margin: 0, height: 160, padding: 16 }}>
                            <div className="s1-card-chip" style={{ width: 30, height: 20 }} />
                            <div style={{ fontSize: 12, opacity: 0.6 }}>Primary Wallet</div>
                            <div className="s1-card-num" style={{ fontSize: 14 }}>₹ 1,42,880</div>
                          </div>
                          <div className="s1-card" style={{ margin: 0, height: 160, padding: 16, background: 'linear-gradient(135deg, var(--accent), var(--blue))' }}>
                            <TrendingUp size={24} style={{ color: '#fff' }} />
                            <div style={{ fontSize: 12, opacity: 0.8, color: '#fff' }}>Savings Rate</div>
                            <div className="s1-card-num" style={{ fontSize: 24, color: '#fff' }}>+24.5%</div>
                          </div>
                        </div>

                        <div className="auth-card" style={{ margin: '16px 0 0', maxWidth: 'none' }}>
                          <div className="auth-icon-wrapper" style={{ background: 'var(--green-dim)' }}>
                            <TrendingUp size={20} style={{ color: 'var(--green)' }} />
                          </div>
                          <div className="auth-text">
                            <div style={{ fontSize: 13 }}>Live balance updated via SMS</div>
                            <div style={{ fontSize: 11, opacity: 0.5 }}>HDFC Bank · Just now</div>
                          </div>
                        </div>
                      </motion.div>

                  {/* --- UI SCREEN 2: Neural Recognition --- */}
                  <motion.div className="scrolly-screen-layer" style={{ opacity: s2Opacity, background: 'var(--bg-base)' }}>
                    <div className="screen-header">
                      <div className="sh-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Camera size={16} className="text-accent" />
                        <span>Neural Recognition</span>
                      </div>
                      <div className="sh-icon ai-glow"><Sparkles size={14} /></div>
                    </div>
                    
                    <div className="s2-scanner-area" style={{ height: 160, marginBottom: 16 }}>
                      <div className="s2-receipt-mock" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
                        <div className="s2-rm-line w-60" style={{ background: 'var(--border-strong)' }} />
                        <div className="s2-rm-line w-80" style={{ background: 'var(--border-strong)' }} />
                        <div className="s2-rm-line w-40" style={{ background: 'var(--border-strong)' }} />
                        <div className="s2-rm-divider" style={{ background: 'var(--border)' }} />
                        <div className="s2-rm-total" style={{ color: 'var(--text-primary)' }}>₹ 1,840.00</div>
                      </div>
                      <div className="s2-scan-laser" />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div className="s2-item" style={{ background: 'var(--accent-dim)', border: '1px solid var(--border-accent)' }}>
                        <div className="s2-icon" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}><ShoppingCart size={14} /></div>
                        <div className="s2-text">Merchant Detected<br/><span>Amazon India</span></div>
                        <div className="s2-amount">-₹1,250</div>
                      </div>
                      <div className="s2-item" style={{ background: 'var(--green-dim)', border: '1px solid var(--green-glow)' }}>
                        <div className="s2-icon" style={{ background: 'var(--green-dim)', color: 'var(--green)' }}><Zap size={14} /></div>
                        <div className="s2-text">Category Applied<br/><span>Gadgets & Tech</span></div>
                        <div className="s2-amount">Auto-tag</div>
                      </div>
                    </div>
                  </motion.div>

                  {/* --- UI SCREEN 3: Guardrails --- */}
                  <motion.div className="scrolly-screen-layer" style={{ opacity: s3Opacity, background: 'var(--bg-base)' }}>
                    <div className="screen-header">
                      <div className="sh-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <ShieldCheck size={16} className="text-green" />
                        <span>Smart Guardrails</span>
                      </div>
                      <div className="sh-icon ai-glow"><Bell size={14} /></div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                      <div className="s3-donut-chart" style={{ width: 120, height: 120 }}>
                        <div className="s3-donut-inner">
                          <span className="s3-donut-label" style={{ fontSize: 10 }}>Safe to Spend</span>
                          <span className="s3-donut-val" style={{ fontSize: 18 }}>₹18.4k</span>
                        </div>
                        <svg viewBox="0 0 100 100" className="s3-donut-svg">
                          <circle cx="50" cy="50" r="40" stroke="var(--bg-elevated)" strokeWidth="12" fill="none" />
                          <circle cx="50" cy="50" r="40" stroke="var(--green)" strokeWidth="12" fill="none" strokeDasharray="180" strokeDashoffset="40" strokeLinecap="round" transform="rotate(-90 50 50)" />
                        </svg>
                      </div>
                      <div style={{ flex: 1, marginLeft: 24 }}>
                        <div className="s3-alert-card" style={{ background: 'var(--amber-dim)', border: '1px solid var(--amber-dim)', padding: 10 }}>
                          <AlertTriangle size={14} className="text-amber" />
                          <div className="s3-ac-text" style={{ fontSize: 12 }}>Dining velocity high. 12% over typical Friday.</div>
                        </div>
                      </div>
                    </div>

                    <div className="s3-alerts" style={{ gap: 12 }}>
                      <div className="s3-budget-row">
                        <div className="s3-br-info"><span style={{ fontSize: 12 }}>Shopping Limit</span><span style={{ fontSize: 12 }}>₹14.2k / 15k</span></div>
                        <div className="sbb-bar" style={{ height: 6 }}><div className="sbb-fill" style={{ width: '92%', background: 'var(--amber)' }}/></div>
                      </div>
                      <div className="s3-budget-row">
                        <div className="s3-br-info"><span style={{ fontSize: 12 }}>Work Travel</span><span style={{ fontSize: 12 }}>₹2.4k / 10k</span></div>
                        <div className="sbb-bar" style={{ height: 6 }}><div className="sbb-fill" style={{ width: '24%', background: 'var(--green)' }}/></div>
                      </div>
                    </div>
                  </motion.div>

                  {/* --- UI SCREEN 4: Intelligence --- */}
                  <motion.div className="scrolly-screen-layer" style={{ opacity: s4Opacity, background: 'var(--bg-base)' }}>
                    <div className="screen-header">
                      <div className="sh-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <BrainCircuit size={16} className="text-accent" />
                        <span>BudGi Intelligence</span>
                      </div>
                      <div className="sh-icon ai-glow"><Sparkles size={14} /></div>
                    </div>
                    
                    <div className="s4-chat-area" style={{ gap: 12 }}>
                      <div className="chat-bubble user" style={{ fontSize: 12, padding: '8px 12px' }}>
                        How's my rent looking?
                      </div>
                      
                      <div className="chat-bubble ai" style={{ fontSize: 12, padding: '8px 12px' }}>
                        <div className="ai-reply-header" style={{ marginBottom: 4 }}>
                          <Sparkles size={10} style={{ color: 'var(--accent)' }} /> Copilot Analysis
                        </div>
                        Rent due in 3 days (₹28,500). I've reserved this from your balance. You're still on track for your 20% savings goal.
                      </div>

                      <div className="chat-bubble ai typing" style={{ width: 45, height: 24, padding: 0 }}>
                        <span className="dot" style={{ width: 4, height: 4 }}/> <span className="dot" style={{ width: 4, height: 4 }}/> <span className="dot" style={{ width: 4, height: 4 }}/>
                      </div>
                    </div>
                    
                    <div className="s4-input-bar" style={{ padding: '8px 12px', fontSize: 12 }}>
                      Ask anything about your money...
                      <div className="s4-send-btn" style={{ width: 20, height: 20 }}><ArrowUpRight size={10}/></div>
                    </div>
                  </motion.div>

                  </div>
                </div>
              </div>

            {/* MacBook Chassis/Base */}
            <div className="macbook-chassis">
              <div className="macbook-trackpad-cut" />
            </div>
            
            {/* Premium Screen Reflection */}
            <div className="scrolly-desktop-reflection" />
          </motion.div>
        </div>

        </div>
      </div>
    </section>
  );
}
