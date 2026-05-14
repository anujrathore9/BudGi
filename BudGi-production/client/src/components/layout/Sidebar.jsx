import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  ArrowLeftRight,
  BarChart3,
  Sparkles,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Target,
  CreditCard,
  CircleHelp,
  X,
  Headset,
  BookOpen,
  MessageCircle,
  Mail,
  FileText
} from "../../lib/icons";
import { useQuery } from "@tanstack/react-query";
import { alertsApi } from "../../lib/api";
import useStore from "../../store/useStore";
import BrandLogo from "../ui/BrandLogo";
import toast from "react-hot-toast";
import "./Sidebar.css";

const NAV_MAIN = [
  { to: "/app/dashboard", icon: LayoutDashboard, label: "Overview", shortcut: "Alt+D" },
  { to: "/app/transactions", icon: ArrowLeftRight, label: "History", shortcut: "Alt+T" },
  { to: "/app/budgets", icon: Wallet, label: "Budgets", shortcut: "Alt+B" },
  { to: "/app/analytics", icon: BarChart3, label: "Insights", shortcut: "Alt+A" },
  { to: "/app/goals", icon: Target, label: "Goals", shortcut: "Alt+G" },
];

const NAV_TOOLS = [
  { to: "/app/ai", icon: Sparkles, label: "Copilot", shortcut: "Alt+C" },
];

export default function Sidebar() {
  const { user, logout, sidebarOpen, toggleSidebar, setSidebarOpen } = useStore();
  const navigate = useNavigate();
  const [showHelp, setShowHelp] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const { data: countEnv } = useQuery({
    queryKey: ["alerts-count"],
    queryFn: alertsApi.unreadCount,
    refetchInterval: 30_000,
    staleTime: 15_000,
  });
  const unreadCount = countEnv?.data?.count ?? 0;

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;

  return (
    <>
      <motion.aside
        className={`sidebar ${sidebarOpen ? "sidebar-open" : "sidebar-collapsed"}`}
        initial={false}
        animate={{ 
          width: isMobile ? 280 : (sidebarOpen ? 270 : 88),
          x: isMobile ? (sidebarOpen ? 0 : -280) : 0
        }}
        transition={{ 
          type: "spring",
          stiffness: 220,
          damping: 28,
          mass: 0.6
        }}
        onMouseEnter={() => !isMobile && setSidebarOpen(true)}
        onMouseLeave={() => !isMobile && setSidebarOpen(false)}
      >
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-mark">
            <BrandLogo size={24} text="" />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                className="sidebar-logo-text"
                initial={{ opacity: 0, x: -10, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -10, filter: "blur(4px)" }}
                transition={{ duration: 0.3 }}
              >
                BudGi
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Main Navigation */}
        <nav className="sidebar-nav">
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span 
                className="sidebar-group-label"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
              >
                Personal Finance
              </motion.span>
            )}
          </AnimatePresence>
          
          {NAV_MAIN.map(({ to, icon: Icon, label, shortcut }, i) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
              }
              onClick={(e) => {
                if (isMobile) setSidebarOpen(false);
                e.stopPropagation();
              }}
              title={sidebarOpen ? undefined : `${label} (${shortcut})`}
            >
              <motion.span 
                className="sidebar-link-icon"
                whileHover={{ scale: 1.15, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <Icon size={21} strokeWidth={2.2} />
              </motion.span>
              <AnimatePresence mode="wait">
                {sidebarOpen && (
                  <motion.span
                    className="sidebar-link-label"
                    initial={{ opacity: 0, x: -10, filter: "blur(4px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, x: -5, filter: "blur(2px)" }}
                    transition={{ 
                      duration: 0.3, 
                      delay: i * 0.03,
                      ease: "easeOut" 
                    }}
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
              {label === "Overview" && unreadCount > 0 && (
                <motion.span
                  className="sidebar-alert-badge"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </motion.span>
              )}
            </NavLink>
          ))}

          {sidebarOpen && <div style={{ height: 16 }} />}
          {NAV_TOOLS.map(({ to, icon: Icon, label, shortcut }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
              }
              onClick={(e) => e.stopPropagation()}
              title={sidebarOpen ? undefined : `${label} (${shortcut})`}
            >
              <motion.span 
                className="sidebar-link-icon"
                whileHover={{ scale: 1.18, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <Icon size={21} strokeWidth={2.2} />
              </motion.span>
              <AnimatePresence mode="wait">
                {sidebarOpen && (
                  <motion.span
                    className="sidebar-link-label"
                    initial={{ opacity: 0, x: -15, filter: "blur(6px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, x: -10, filter: "blur(4px)" }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-spacer" />

        {/* Footer actions */}
        <div className="sidebar-footer">
          <NavLink to="/app/settings" className="sidebar-link" title={sidebarOpen ? undefined : "Settings"}>
            <span className="sidebar-link-icon"><Settings size={18} /></span>
            {sidebarOpen && <span className="sidebar-link-label">Settings</span>}
          </NavLink>
          <button className="sidebar-link" title={sidebarOpen ? undefined : "Help"} onClick={() => setShowHelp(true)}>
            <span className="sidebar-link-icon"><CircleHelp size={18} /></span>
            {sidebarOpen && <span className="sidebar-link-label">Help Center</span>}
          </button>
        </div>

        {/* User Card */}
        <div className="sidebar-user-section">
          {user?.profileImage ? (
            <img src={user.profileImage} alt={user.name} className="sidebar-user-avatar-img" />
          ) : (
            <div className="sidebar-user-avatar">{initials}</div>
          )}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                className="sidebar-user-details"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="sidebar-user-name">{user?.name?.split(" ")[0]}</div>
                <div className="sidebar-user-meta">{user?.plan || "Standard"} Member</div>
              </motion.div>
            )}
          </AnimatePresence>
          {sidebarOpen && (
            <button className="sidebar-logout-minimal" onClick={handleLogout} title="Sign out">
              <LogOut size={14} />
            </button>
          )}
        </div>
      </motion.aside>

      {/* Mobile backdrop */}
      <AnimatePresence>
        {sidebarOpen && isMobile && (
          <motion.div
            className="sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            style={{ zIndex: 190 }}
          />
        )}
      </AnimatePresence>

      {/* Help Center Modal */}
      <AnimatePresence>
        {showHelp && (
          <div className="settings-modal-overlay" onClick={() => setShowHelp(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={e => e.stopPropagation()}
              style={{
                width: '100%', maxWidth: 440, background: 'var(--bg-card)', 
                border: '1px solid var(--border-strong)', borderRadius: 24, padding: 32,
                boxShadow: '0 24px 48px -12px rgba(0,0,0,0.5)', position: 'relative'
              }}
            >
              <button onClick={() => setShowHelp(false)} style={{ position: 'absolute', top: 24, right: 24, background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
                <div style={{ width: 48, height: 48, borderRadius: 16, background: 'var(--accent-dim)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Headset size={24} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 22, color: 'var(--text-primary)' }}>Help & Support</h2>
                  <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>How can we help you today?</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
                {[
                  { icon: BookOpen, title: "Knowledge Base", desc: "Browse articles", action: () => toast.success("Knowledge Base coming soon!") },
                  { icon: MessageCircle, title: "Chat with Us", desc: "Typical reply in 5m", action: () => toast.success("Live chat will be available shortly!") },
                  { icon: Mail, title: "Email Support", desc: "support@budgi.com", action: () => window.location.href = "mailto:support@budgi.com" },
                  { icon: FileText, title: "Terms & Privacy", desc: "Legal documents", action: () => toast("Terms of Service is being updated.", { icon: "📝" }) }
                ].map((item, i) => (
                  <motion.div 
                    key={i} 
                    onClick={item.action}
                    whileHover={{ scale: 1.02, backgroundColor: 'var(--bg-elevated)' }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      display: 'flex', flexDirection: 'column', padding: 16, borderRadius: 16,
                      background: 'var(--bg-overlay)', border: '1px solid var(--border-strong)',
                      cursor: 'pointer'
                    }}
                  >
                    <item.icon size={20} style={{ color: 'var(--accent)', marginBottom: 12 }} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{item.title}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</span>
                  </motion.div>
                ))}
              </div>

              <div style={{ padding: 16, borderRadius: 16, background: 'var(--accent-dim)', border: '1px solid var(--accent)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Need instant help?</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Ask BudGi Copilot</div>
                </div>
                <motion.button 
                  whileHover={{ scale: 1.05 }} 
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { setShowHelp(false); navigate("/app/ai"); }}
                  style={{ padding: '8px 16px', borderRadius: 20, background: 'var(--accent)', color: '#fff', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                  Ask AI
                </motion.button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
