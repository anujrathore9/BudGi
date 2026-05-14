import React, { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import logoImage from '../../logo/budgi-logo-new.png';
import './Preloader.css';

export default function Preloader({ onPhaseChange }) {
  const [phase, setPhase] = useState('loading'); 
  const [progress, setProgress] = useState(0);
  const containerRef = useRef(null);

  // Magnetic 3D tilt tracking mouse movement
  const mouseX = useMotionValue(typeof window !== "undefined" ? window.innerWidth / 2 : 0);
  const mouseY = useMotionValue(typeof window !== "undefined" ? window.innerHeight / 2 : 0);
  
  const springConfig = { damping: 20, stiffness: 120 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  // Map mouse coordinates to 3D rotation angles for the logo
  const rotateX = useTransform(springY, [0, typeof window !== "undefined" ? window.innerHeight : 1000], [15, -15]);
  const rotateY = useTransform(springX, [0, typeof window !== "undefined" ? window.innerWidth : 1000], [-15, 15]);
  const glowX = useTransform(springX, x => x - 300);
  const glowY = useTransform(springY, y => y - 300);

  useEffect(() => {
    if (onPhaseChange) onPhaseChange(phase);
  }, [phase, onPhaseChange]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    let current = 0;
    
    // Smooth, progressive load simulation
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 8) + 2;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
        setTimeout(() => {
          setPhase('revealing');
          setTimeout(() => {
            setPhase('done');
            document.body.style.overflow = '';
          }, 1650); // Matches the 1.6s flight animation + slight buffer
        }, 500);
      }
      setProgress(current);
    }, 60);

    return () => {
      clearInterval(interval);
      document.body.style.overflow = '';
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div className="pure-glass-preloader" ref={containerRef} style={{ pointerEvents: phase === 'revealing' ? 'none' : 'auto' }}>
      
      {/* Curtain Panels */}
      <motion.div 
        className="rylo-curtain rylo-curtain-top"
        initial={{ y: 0 }}
        animate={{ y: phase === 'revealing' ? '-100%' : '0%' }}
        transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
      />
      <motion.div 
        className="rylo-curtain rylo-curtain-bottom"
        initial={{ y: 0 }}
        animate={{ y: phase === 'revealing' ? '100%' : '0%' }}
        transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
      />

      {/* Main Content: Logo + Text */}
      <motion.div 
        className="rylo-content-wrapper"
        variants={{
          loading: { 
            x: "-50%", 
            y: "-50%", 
            scale: 1, 
            opacity: 1, 
            filter: "blur(0px)" 
          },
          revealing: { 
            x: typeof window !== 'undefined' ? -(window.innerWidth / 2 - Math.max(32, (window.innerWidth - 1200) / 2 + 32)) : 0,
            y: typeof window !== 'undefined' ? -(window.innerHeight / 2 - 34) : 0,
            scale: 0.157, /* Precise scale to match 22px navbar text from 140px preloader text */
            opacity: [1, 1, 1, 0],
            filter: ["blur(0px)", "blur(0px)", "blur(0px)", "blur(2px)"],
          }
        }}
        initial="loading"
        animate={phase}
        transition={{ 
          x: { type: "spring", stiffness: 50, damping: 15, mass: 1 },
          y: { type: "spring", stiffness: 50, damping: 15, mass: 1 },
          scale: { type: "spring", stiffness: 50, damping: 15, mass: 1 },
          opacity: { times: [0, 0.9, 0.98, 1], duration: 1.6 },
          filter: { duration: 1.6 }
        }}
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transformOrigin: 'left center',
          width: 'max-content',
          zIndex: 100000,
          display: 'flex',
          alignItems: 'center',
          gap: '10px' /* Matches navbar gap */
        }}
      >
        {/* Logo Image - No more circular container to match navbar shape */}
        <motion.div 
          className="rylo-logo-wrapper"
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          <img src={logoImage} alt="Logo" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
        </motion.div>

        {/* Bold Brand Text */}
        <motion.h1 
          className="rylo-brand-text"
          initial={{ x: 20, opacity: 0, letterSpacing: "-0.08em" }}
          animate={{ x: 0, opacity: 1, letterSpacing: "-0.05em" }}
          transition={{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          BudGi
        </motion.h1>

        {/* Minimal Progress Bar (Discrete) */}
        <motion.div 
          className="rylo-progress-container"
          animate={{ opacity: phase === 'revealing' ? 0 : 1 }}
        >
          <motion.div 
            className="rylo-progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1, ease: "linear" }}
          />
        </motion.div>
      </motion.div>

      {/* Extraordinary Comet Trail */}
      <motion.div 
        className="rylo-comet-trail"
        variants={{
          loading: { x: "0%", y: "0%", opacity: 0, scale: 0 },
          revealing: { 
            x: typeof window !== 'undefined' ? -(window.innerWidth / 2 - Math.max(32, (window.innerWidth - 1200) / 2 + 32)) : 0,
            y: typeof window !== 'undefined' ? -(window.innerHeight / 2 - 34) : 0,
            opacity: [0, 1, 0],
            scale: [0, 1.5, 0.5],
          }
        }}
        initial="loading"
        animate={phase}
        transition={{ 
          x: { type: "spring", stiffness: 45, damping: 14, mass: 1.2, delay: 0.05 },
          y: { type: "spring", stiffness: 45, damping: 14, mass: 1.2, delay: 0.05 },
          opacity: { duration: 1.2 },
          scale: { duration: 1.2 }
        }}
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          width: '100px',
          height: '100px',
          background: 'radial-gradient(circle, var(--accent-bright) 0%, transparent 70%)',
          filter: 'blur(20px)',
          zIndex: 99999,
          pointerEvents: 'none'
        }}
      />
    </div>
  );
}
