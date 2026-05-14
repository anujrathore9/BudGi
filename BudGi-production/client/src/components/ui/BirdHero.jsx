import React, { useState, useRef, useEffect, useCallback } from "react";
import "./bird.css";

/* ─────────────────────────────────────────────────────────────────────────────
   BirdHero — Industry-grade toucan mascot animation
   Matches the BudGi logo: black toucan, white chest, orange beak, teal wallet.

   States: idle (gentle bob) → anticipate (crouch) → launch (lift) →
           flying (bezier tour across whole page) → landing (settle back home)
   ───────────────────────────────────────────────────────────────────────────── */

// ── Faithful SVG Toucan (matches logo exactly) ────────────────────────────────
function ToucanSVG({ isFlying = false, bankAngle = 0 }) {
  return (
    <svg
      viewBox="0 0 160 145"
      xmlns="http://www.w3.org/2000/svg"
      className="toucan-svg"
      style={{ transform: bankAngle ? `rotate(${bankAngle}deg)` : undefined }}
    >
      <defs>
        <radialGradient id="tBodyGrad" cx="38%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#363636" />
          <stop offset="55%" stopColor="#1c1c1c" />
          <stop offset="100%" stopColor="#0a0a0a" />
        </radialGradient>
        <linearGradient id="tBeakGrad" x1="0%" y1="0%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#FFB84D" />
          <stop offset="45%" stopColor="#FF8800" />
          <stop offset="100%" stopColor="#E05500" />
        </linearGradient>
        <radialGradient id="tChestGrad" cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#FDFDFB" />
          <stop offset="75%" stopColor="#EAEAE2" />
          <stop offset="100%" stopColor="#D5D5CC" />
        </radialGradient>
        <linearGradient id="tWalletGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A898FF" />
          <stop offset="100%" stopColor="#7C6AF5" />
        </linearGradient>
        <linearGradient id="tWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2c2c2c" />
          <stop offset="100%" stopColor="#080808" />
        </linearGradient>
        <radialGradient id="tGlossGrad" cx="40%" cy="30%" r="60%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        <filter id="tShadow" x="-15%" y="-10%" width="130%" height="130%">
          <feDropShadow
            dx="2"
            dy="5"
            stdDeviation="4"
            floodColor="rgba(0,0,0,0.45)"
          />
        </filter>
        <filter id="tGlow">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Speed lines — only when flying */}
      {isFlying && (
        <g className="speed-lines">
          <line
            x1="4"
            y1="68"
            x2="20"
            y2="66"
            stroke="var(--accent-bright)"
            strokeWidth="2"
            strokeLinecap="round"
            className="sl-1"
            opacity="0.55"
          />
          <line
            x1="2"
            y1="80"
            x2="14"
            y2="79"
            stroke="var(--accent-bright)"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="sl-2"
            opacity="0.4"
          />
          <line
            x1="6"
            y1="90"
            x2="16"
            y2="89"
            stroke="var(--accent-bright)"
            strokeWidth="1"
            strokeLinecap="round"
            className="sl-3"
            opacity="0.3"
          />
        </g>
      )}

      <g filter="url(#tShadow)">
        {/* ── Back wing (large, behind body) ── */}
        <path
          className={`toucan-wing back-wing ${isFlying ? "flap-back" : ""}`}
          d="M65 82 C50 72, 32 62, 16 56 C24 60, 40 70, 56 78 C59 79, 63 81, 65 82Z"
          fill="url(#tWingGrad)"
          opacity="0.88"
        />

        {/* ── Main body (tilted forward) ── */}
        <ellipse
          cx="82"
          cy="88"
          rx="30"
          ry="26"
          fill="url(#tBodyGrad)"
          transform="rotate(-12 82 88)"
        />

        {/* Body gloss */}
        <ellipse
          cx="76"
          cy="80"
          rx="18"
          ry="12"
          fill="url(#tGlossGrad)"
          transform="rotate(-12 76 80)"
          opacity="0.6"
        />

        {/* ── Front/lower wing ── */}
        <path
          className={`toucan-wing front-wing ${isFlying ? "flap-front" : ""}`}
          d="M65 82 C55 86, 44 88, 34 88 C42 86, 53 84, 62 82 C63 82, 64 82, 65 82Z"
          fill="#1e1e1e"
          opacity="0.95"
        />

        {/* ── White chest patch ── */}
        <ellipse
          cx="92"
          cy="86"
          rx="18"
          ry="21"
          fill="url(#tChestGrad)"
          transform="rotate(-8 92 86)"
        />

        {/* Salmon chest accent */}
        <path
          d="M83 103 C87 108, 94 109, 99 105 C95 109, 87 111, 83 103Z"
          fill="#E8756C"
          opacity="0.85"
        />

        {/* ── Head ── */}
        <ellipse cx="112" cy="60" rx="22" ry="20" fill="url(#tBodyGrad)" />

        {/* Head gloss */}
        <ellipse
          cx="107"
          cy="53"
          rx="11"
          ry="8"
          fill="url(#tGlossGrad)"
          opacity="0.5"
        />

        {/* Head tuft/crest */}
        <path
          d="M118 43 C122 36, 127 33, 124 40 C128 35, 131 38, 126 44 C130 39, 132 44, 127 48"
          fill="#242424"
          strokeWidth="0"
        />

        {/* ── Beak (large, characteristic toucan shape) ── */}
        {/* Upper beak */}
        <path
          d="M126 59 C137 52, 152 53, 155 61 C153 65, 136 64, 121 68 C119 65, 121 61, 126 59Z"
          fill="url(#tBeakGrad)"
        />
        {/* Upper beak highlight */}
        <path
          d="M128 57 C138 51, 150 53, 153 60"
          stroke="rgba(255,190,80,0.55)"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
        {/* Lower beak */}
        <path
          d="M123 66 C132 69, 146 68, 150 65 C145 72, 130 73, 121 71Z"
          fill="#D55200"
          opacity="0.9"
        />
        {/* Beak join stripe */}
        <path
          d="M123 66 C134 66, 146 66, 150 65"
          stroke="rgba(200,50,0,0.7)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />

        {/* ── Eye ── */}
        <circle cx="116" cy="55" r="6" fill="#FDFDFB" />
        <circle cx="116" cy="55" r="4.2" fill="#2a1a06" />
        <circle cx="116" cy="55" r="2.5" fill="#080808" />
        <circle cx="117.8" cy="53.2" r="1.3" fill="white" opacity="0.92" />
        {/* Happy squint when flying */}
        {isFlying && (
          <path
            d="M110 54 C113 50, 121 50, 123 54"
            stroke="#1a1a1a"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
            className="happy-squint"
          />
        )}

        {/* ── Orange feet ── */}
        <path
          d="M76 112 C74 117, 69 119, 67 117 C71 118, 74 116, 76 112Z"
          fill="#FF9933"
        />
        <path
          d="M85 115 C83 120, 78 122, 76 120 C80 121, 83 119, 85 115Z"
          fill="#FF9933"
        />
        {/* Claws */}
        <circle cx="66" cy="117" r="1.2" fill="#CC7700" />
        <circle cx="75" cy="120" r="1.2" fill="#CC7700" />

        {/* ── Wallet clutched in wing ── */}
        {/* Wallet body */}
        <rect
          x="50"
          y="76"
          width="18"
          height="13"
          rx="2.5"
          fill="url(#tWalletGrad)"
          transform="rotate(-20 50 76)"
        />
        {/* Card peeking */}
        <rect
          x="52"
          y="71"
          width="14"
          height="9"
          rx="2"
          fill="#62EDD0"
          transform="rotate(-22 52 71)"
          opacity="0.95"
        />
        {/* Card chip/stripe */}
        <rect
          x="53"
          y="74"
          width="14"
          height="2.5"
          rx="1"
          fill="#FFD700"
          transform="rotate(-22 53 74)"
          opacity="0.85"
        />
        {/* Wallet clasp */}
        <rect
          x="57"
          y="86"
          width="7"
          height="2.2"
          rx="1"
          fill="#1A9E88"
          transform="rotate(-20 57 86)"
        />
      </g>
    </svg>
  );
}

// ── Trail Particle ─────────────────────────────────────────────────────────
function TrailParticle({ x, y, id, onDone }) {
  const isSparkle = Math.random() > 0.5;
  const isCoin = !isSparkle && Math.random() > 0.4;
  const vx = (Math.random() - 0.5) * 80;
  const vy = -(20 + Math.random() * 50);
  const rot = Math.random() * 360;
  const size = 0.7 + Math.random() * 0.8;

  useEffect(() => {
    const t = setTimeout(() => onDone(id), 800);
    return () => clearTimeout(t);
  }, [id, onDone]);

  return (
    <div
      className={`trail-particle ${isSparkle ? "tp-sparkle" : isCoin ? "tp-coin" : "tp-rupee"}`}
      style={{
        left: x,
        top: y,
        "--vx": `${vx}px`,
        "--vy": `${vy}px`,
        "--rot": `${rot}deg`,
        "--size": size,
      }}
    >
      {isSparkle ? "✦" : isCoin ? "🪙" : "₹"}
    </div>
  );
}

// ── Main BirdHero ──────────────────────────────────────────────────────────
export default function BirdHero() {
  const [state, setState] = useState("idle"); // idle|anticipate|launch|flying|landing
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(1);
  const [particles, setParticles] = useState([]);
  const [showHint, setShowHint] = useState(true);
  const [hovered, setHovered] = useState(false);

  const stateRef = useRef("idle");
  const rafRef = useRef(null);
  const startRef = useRef(null);
  const particleTimer = useRef(null);
  const particleId = useRef(0);
  const wrapRef = useRef(null);
  const birdRef = useRef(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 5000);
    return () => clearTimeout(t);
  }, []);

  // ── Bezier path helpers ───────────────────────────────────────────────────
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // ── Build flight waypoints ────────────────────────────────────────────────
  const buildPath = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Offsets from the bird's resting position (center of hero)
    return [
      { t: 0.0, x: 0, y: 0, r: 0, s: 1.0 },
      { t: 0.04, x: 0, y: -vh * 0.06, r: -10, s: 1.08 }, // lift-off
      { t: 0.14, x: -vw * 0.2, y: -vh * 0.28, r: -22, s: 1.18 }, // sweep upper-left
      { t: 0.26, x: -vw * 0.36, y: -vh * 0.52, r: -15, s: 1.25 }, // arc high left
      { t: 0.38, x: -vw * 0.08, y: -vh * 0.6, r: 5, s: 1.28 }, // cross top
      { t: 0.5, x: vw * 0.32, y: -vh * 0.46, r: 20, s: 1.22 }, // sweep upper-right
      { t: 0.6, x: vw * 0.4, y: -vh * 0.15, r: 28, s: 1.14 }, // dive right mid
      { t: 0.7, x: vw * 0.24, y: vh * 0.1, r: 14, s: 1.08 }, // curve below center
      { t: 0.8, x: vw * 0.06, y: vh * 0.05, r: 5, s: 1.04 }, // return sweep
      { t: 0.9, x: -vw * 0.06, y: -vh * 0.03, r: -5, s: 1.02 }, // approach home
      { t: 0.96, x: -vw * 0.01, y: -vh * 0.01, r: -1, s: 1.01 },
      { t: 1.0, x: 0, y: 0, r: 0, s: 1.0 }, // home
    ];
  }, []);

  const samplePath = useCallback(
    (progress, path) => {
      let i = 0;
      while (i < path.length - 2 && path[i + 1].t <= progress) i++;
      const a = path[i],
        b = path[i + 1];
      const lt = (progress - a.t) / (b.t - a.t);
      const et = ease(Math.max(0, Math.min(1, lt)));
      return {
        x: lerp(a.x, b.x, et),
        y: lerp(a.y, b.y, et),
        r: lerp(a.r, b.r, et),
        s: lerp(a.s, b.s, et),
      };
    },
    [ease, lerp],
  );

  // ── Emit trail particles ──────────────────────────────────────────────────
  const emitParticle = useCallback(() => {
    if (stateRef.current !== "flying") return;
    if (!birdRef.current || !wrapRef.current) return;

    const br = birdRef.current.getBoundingClientRect();
    const wr = wrapRef.current.getBoundingClientRect();

    const id = particleId.current++;
    setParticles((p) => [
      ...p.slice(-15),
      {
        id,
        x: br.left - wr.left + br.width * 0.35,
        y: br.top - wr.top + br.height * 0.52,
      },
    ]);

    particleTimer.current = setTimeout(emitParticle, 70);
  }, []);

  const removeParticle = useCallback((id) => {
    setParticles((p) => p.filter((x) => x.id !== id));
  }, []);

  // ── Click to fly ──────────────────────────────────────────────────────────
  const handleClick = useCallback(() => {
    const s = stateRef.current;
    if (s !== "idle" && s !== "landing") return;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    clearTimeout(particleTimer.current);
    setShowHint(false);

    // 1) Anticipate
    setState("anticipate");

    setTimeout(() => {
      // 2) Launch
      setState("launch");

      setTimeout(() => {
        // 3) Fly
        setState("flying");
        const path = buildPath();
        startRef.current = performance.now();
        const DURATION = 3400;

        setTimeout(emitParticle, 120);

        const animate = (now) => {
          const progress = Math.min((now - startRef.current) / DURATION, 1);
          const frame = samplePath(progress, path);

          setPos({ x: frame.x, y: frame.y });
          setRotation(frame.r);
          setScale(frame.s);

          if (progress < 1) {
            rafRef.current = requestAnimationFrame(animate);
          } else {
            // Return home
            clearTimeout(particleTimer.current);
            setPos({ x: 0, y: 0 });
            setRotation(0);
            setScale(1);
            setState("landing");
            setTimeout(() => setState("idle"), 700);
          }
        };
        rafRef.current = requestAnimationFrame(animate);
      }, 200);
    }, 300);
  }, [buildPath, emitParticle, samplePath]);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      clearTimeout(particleTimer.current);
    },
    [],
  );

  const isFlying = state === "flying" || state === "launch";
  const bankAngle = rotation * 0.18; // subtle body bank = fraction of rotation

  // Shadow: smaller + more transparent the higher the bird
  const altitude = Math.hypot(pos.x, pos.y) / (window.innerHeight * 0.5);
  const shadowSx = Math.max(0.25, 1 - altitude * 0.72);
  const shadowOp = Math.max(0.04, 0.22 - altitude * 0.18);

  return (
    <div ref={wrapRef} className="bird-hero-wrap" aria-hidden="true">
      {/* Trail particles */}
      {particles.map((p) => (
        <TrailParticle
          key={p.id}
          id={p.id}
          x={p.x}
          y={p.y}
          onDone={removeParticle}
        />
      ))}

      {/* The toucan */}
      <div
        ref={birdRef}
        className={`budgi-bird budgi-bird--${state}${hovered ? " budgi-bird--hovered" : ""}`}
        style={{
          transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px)) rotate(${rotation}deg) scale(${scale})`,
          willChange: "transform",
          zIndex: isFlying ? 9999 : 8,
        }}
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleClick()}
        role="button"
        tabIndex={0}
        aria-label="BudGi toucan — click to see it fly!"
      >
        <ToucanSVG isFlying={isFlying} bankAngle={bankAngle} />

        {/* Realistic altitude shadow */}
        <div
          className="bird-shadow"
          style={{
            transform: `translateX(-50%) scaleX(${shadowSx}) scaleY(${shadowSx * 0.35})`,
            opacity: shadowOp,
          }}
        />

        {/* Click hint bubble */}
        {state === "idle" && showHint && (
          <div className="bird-hint-bubble">
            Click me! <span>✈️</span>
          </div>
        )}

        {/* Anticipate charge ring */}
        {state === "anticipate" && <div className="bird-charge-ring" />}

        {/* Landing dust */}
        {state === "landing" && (
          <div className="bird-land-puff">
            <span className="puff-l">💨</span>
            <span className="puff-r">💨</span>
          </div>
        )}
      </div>
    </div>
  );
}
