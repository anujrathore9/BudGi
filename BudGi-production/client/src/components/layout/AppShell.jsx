import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import useStore from '../../store/useStore';
import './AppShell.css';

const SHORTCUTS = [
  { key: 'd', path: '/app/dashboard',    label: 'Dashboard' },
  { key: 't', path: '/app/transactions', label: 'Transactions' },
  { key: 'b', path: '/app/budgets',      label: 'Budgets' },
  { key: 'a', path: '/app/analytics',    label: 'Analytics' },
  { key: 'g', path: '/app/goals',        label: 'Goals' },
  { key: 'c', path: '/app/ai',           label: 'BudGi Copilot' },
  { key: 's', path: '/app/settings',     label: 'Settings' },
];

export default function AppShell() {
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const location    = useLocation();
  const navigate    = useNavigate();
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      // Only fire when no input/textarea is focused and modifier key is held (e.g. Alt)
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      // Use Alt + key to avoid clashing with browser shortcuts
      if (!e.altKey) return;
      const sc = SHORTCUTS.find((s) => s.key === e.key.toLowerCase());
      if (!sc) return;
      e.preventDefault();
      navigate(sc.path);
      setToast(`→ ${sc.label}`);
      setTimeout(() => setToast(null), 1600);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  return (
    <div className={`shell ${sidebarOpen ? 'shell-open' : 'shell-collapsed'}`}>
      <Sidebar />
      <div className="shell-main">
        <TopBar />
        <main className="shell-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              style={{ 
                height: '100%', 
                width: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                position: 'relative'
              }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Keyboard shortcut toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="kbd-toast"
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.22 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
