import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { BarChart3, Bell, Camera, ShieldCheck, Zap, AlertTriangle, Calendar, ShoppingCart } from '../../lib/icons';
import './ScrollyFeatures.css';

const FEATURES = [
  {
    icon: BarChart3,
    title: "Absolute clarity.",
    desc: "The financial engine running silently in the background, designed to build your wealth without the complexity of spreadsheets.",
  },
  {
    icon: Bell,
    title: "Proactive Alerts",
    desc: "Budget protection, before you overspend. BudGi warns you if you're about to break your dining or shopping limits.",
  },
  {
    icon: Camera,
    title: "AI Receipt OCR",
    desc: "Snap a photo of your restaurant bill or shopping receipt. BudGi extracts line items, totals, and categorizes it in seconds.",
  },
  {
    icon: ShieldCheck,
    title: "Bank-Grade Security",
    desc: "Your data is encrypted and stays yours. We use 256-bit encryption, 2FA, and Biometric authentication to protect your vault.",
  },
];

export default function ScrollyFeatures() {
  const trackRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"]
  });

  // BUTTERY SMOOTH SPRING PHYSICS
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // TEXT OPACITIES & TRANSLATIONS (Replaced jittery blur with premium Y-slide)
  const s1Opacity = useTransform(smoothProgress, [0, 0.15, 0.25], [1, 1, 0]);
  const s1Y = useTransform(smoothProgress, [0, 0.15, 0.25], [0, 0, -40]);

  const s2Opacity = useTransform(smoothProgress, [0.15, 0.25, 0.4, 0.5], [0, 1, 1, 0]);
  const s2Y = useTransform(smoothProgress, [0.15, 0.25, 0.4, 0.5], [40, 0, 0, -40]);

  const s3Opacity = useTransform(smoothProgress, [0.4, 0.5, 0.65, 0.75], [0, 1, 1, 0]);
  const s3Y = useTransform(smoothProgress, [0.4, 0.5, 0.65, 0.75], [40, 0, 0, -40]);

  const s4Opacity = useTransform(smoothProgress, [0.65, 0.75, 1], [0, 1, 1]);
  const s4Y = useTransform(smoothProgress, [0.65, 0.75, 1], [40, 0, 0]);

  // CARD 3D TRANSFORMS (Mathematically Synchronized to smooth progress)
  const c1Scale = useTransform(smoothProgress, [0, 0.15, 0.25], [1, 1, 0.85]);
  const c1Y = useTransform(smoothProgress, [0, 0.15, 0.25], [0, 0, -100]);
  const c1RotateX = useTransform(smoothProgress, [0, 0.15, 0.25], [0, 0, 20]);
  const c1Z = useTransform(smoothProgress, [0, 0.15, 0.25], [0, 0, -250]);
  
  const c2Scale = useTransform(smoothProgress, [0.15, 0.25, 0.4, 0.5], [0.85, 1, 1, 0.85]);
  const c2Y = useTransform(smoothProgress, [0.15, 0.25, 0.4, 0.5], [100, 0, 0, -100]);
  const c2RotateX = useTransform(smoothProgress, [0.15, 0.25, 0.4, 0.5], [-20, 0, 0, 20]);
  const c2Z = useTransform(smoothProgress, [0.15, 0.25, 0.4, 0.5], [-250, 0, 0, -250]);

  const c3Scale = useTransform(smoothProgress, [0.4, 0.5, 0.65, 0.75], [0.85, 1, 1, 0.85]);
  const c3Y = useTransform(smoothProgress, [0.4, 0.5, 0.65, 0.75], [100, 0, 0, -100]);
  const c3RotateX = useTransform(smoothProgress, [0.4, 0.5, 0.65, 0.75], [-20, 0, 0, 20]);
  const c3Z = useTransform(smoothProgress, [0.4, 0.5, 0.65, 0.75], [-250, 0, 0, -250]);

  const c4Scale = useTransform(smoothProgress, [0.65, 0.75, 1], [0.85, 1, 1]);
  const c4Y = useTransform(smoothProgress, [0.65, 0.75, 1], [100, 0, 0]);
  const c4RotateX = useTransform(smoothProgress, [0.65, 0.75, 1], [-20, 0, 0]);
  const c4Z = useTransform(smoothProgress, [0.65, 0.75, 1], [-250, 0, 0]);

  return (
    <section className="scrolly-feat-track" ref={trackRef} id="features">
      <div className="scrolly-feat-canvas">
        <div className="scrolly-feat-bg-mesh" />
        
        <div className="scrolly-feat-inner">
          
          {/* LEFT SIDE: 3D FLOATING BENTO CARDS */}
          <div className="sf-left">
            
            {/* CARD 1: Charts */}
            <motion.div className="sf-card-container" style={{ opacity: s1Opacity, scale: c1Scale, y: c1Y, rotateX: c1RotateX, z: c1Z, zIndex: 1 }}>
              <div className="sf-glass-card">
                <div className="sf-card-glow" />
                <h3 className="sf-card-title">Wealth Overview</h3>
                <p className="sf-card-sub">Your net worth growth over 6 months</p>
                <div className="sf-f1-chart">
                  <div className="sf-f1-grid-lines" />
                  {[40, 60, 45, 80, 55, 100].map((h, i) => (
                    <div key={i} className="sf-f1-bar">
                      <motion.div 
                        className="sf-f1-bar-fill" 
                        initial={{ height: 0 }}
                        whileInView={{ height: `${h}%` }}
                        transition={{ duration: 1.2, delay: i * 0.1, type: "spring", stiffness: 50 }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* CARD 2: Alerts */}
            <motion.div className="sf-card-container" style={{ opacity: s2Opacity, scale: c2Scale, y: c2Y, rotateX: c2RotateX, z: c2Z, zIndex: 2 }}>
              <div className="sf-glass-card">
                <div className="sf-card-glow" />
                <h3 className="sf-card-title">Real-time Alerts</h3>
                <div className="sf-f2-alerts">
                  <motion.div className="sf-f2-alert" style={{ borderColor: 'rgba(245, 97, 106, 0.3)' }} animate={{ y: [0, -4, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
                    <div className="sf-f2-icon" style={{ background: 'rgba(245, 97, 106, 0.1)', color: 'var(--red)' }}><AlertTriangle size={20}/></div>
                    <div className="sf-f2-text"><h4>Unusual charge: ₹4,200</h4><p>Just now</p></div>
                  </motion.div>
                  <motion.div className="sf-f2-alert" style={{ borderColor: 'rgba(124, 106, 245, 0.3)' }} animate={{ y: [0, 4, 0] }} transition={{ duration: 4, delay: 1, repeat: Infinity, ease: "easeInOut" }}>
                    <div className="sf-f2-icon" style={{ background: 'rgba(124, 106, 245, 0.1)', color: 'var(--accent)' }}><Calendar size={20}/></div>
                    <div className="sf-f2-text"><h4>Rent due in 2 days</h4><p>2 mins ago</p></div>
                  </motion.div>
                  <motion.div className="sf-f2-alert" style={{ borderColor: 'rgba(46, 204, 143, 0.3)' }} animate={{ y: [0, -3, 0] }} transition={{ duration: 4, delay: 2, repeat: Infinity, ease: "easeInOut" }}>
                    <div className="sf-f2-icon" style={{ background: 'rgba(46, 204, 143, 0.1)', color: 'var(--green)' }}><ShoppingCart size={20}/></div>
                    <div className="sf-f2-text"><h4>Shopping Budget at 90%</h4><p>1 hour ago</p></div>
                  </motion.div>
                </div>
              </div>
            </motion.div>

            {/* CARD 3: OCR */}
            <motion.div className="sf-card-container" style={{ opacity: s3Opacity, scale: c3Scale, y: c3Y, rotateX: c3RotateX, z: c3Z, zIndex: 3 }}>
              <div className="sf-glass-card">
                <div className="sf-card-glow" />
                <h3 className="sf-card-title">Smart Scanning</h3>
                <div className="sf-f3-ocr">
                  <div className="sf-f3-receipt">
                    <div className="sf-f3-line" style={{ width: '60%' }} />
                    <div className="sf-f3-line" style={{ width: '80%' }} />
                    <div className="sf-f3-line" style={{ width: '40%' }} />
                    <div style={{ margin: '12px 0', borderBottom: '1px dashed #ccc' }} />
                    <div className="sf-f3-line" style={{ width: '90%' }} />
                    <h4 style={{ color: '#000', marginTop: 'auto', textAlign: 'right' }}>Total: ₹1,250</h4>
                    <div className="sf-f3-scanner" />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* CARD 4: Security */}
            <motion.div className="sf-card-container" style={{ opacity: s4Opacity, scale: c4Scale, y: c4Y, rotateX: c4RotateX, z: c4Z, zIndex: 4 }}>
              <div className="sf-glass-card">
                <div className="sf-card-glow" />
                <h3 className="sf-card-title">Ironclad Security</h3>
                <div className="sf-f4-sec">
                  <motion.div className="sf-f4-shield" animate={{ scale: [1, 1.05, 1], boxShadow: ["0 0 20px var(--accent-glow)", "0 0 60px var(--accent-glow)", "0 0 20px var(--accent-glow)"] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
                    <ShieldCheck size={42} className="text-accent-bright" />
                  </motion.div>
                  <div className="sf-f4-badges">
                    <span className="sf-f4-badge">AES-256</span>
                    <span className="sf-f4-badge">2FA Enabled</span>
                    <span className="sf-f4-badge">Biometric</span>
                    <span className="sf-f4-badge">ISO 27001</span>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>

          {/* RIGHT SIDE: TEXT CONTENT */}
          <div className="sf-right">
            {FEATURES.map((feat, i) => {
              const opacities = [s1Opacity, s2Opacity, s3Opacity, s4Opacity];
              const yTransforms = [s1Y, s2Y, s3Y, s4Y];
              
              return (
                <motion.div 
                  key={i} 
                  className="sf-step"
                  style={{ opacity: opacities[i], y: yTransforms[i], zIndex: 4 - i }}
                >
                  <div className="sf-icon-wrap glass">
                    <feat.icon size={24} className="text-accent" />
                  </div>
                  <h2 className="sf-title">{feat.title}</h2>
                  <p className="sf-desc">{feat.desc}</p>
                </motion.div>
              );
            })}
          </div>

          {/* VERTICAL SCROLL INDICATOR */}
          <div className="sf-progress-track">
            <motion.div 
              className="sf-progress-bar" 
              style={{ scaleY: smoothProgress, transformOrigin: 'top' }}
            />
            <div className="sf-progress-dots">
              {[0, 1, 2, 3].map(i => (
                <motion.div key={i} className="sf-progress-dot" style={{ 
                  background: useTransform(smoothProgress, p => p > (i/3) ? 'var(--accent)' : 'var(--border-strong)'),
                  boxShadow: useTransform(smoothProgress, p => p > (i/3) ? '0 0 10px var(--accent-glow)' : 'none')
                }} />
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
