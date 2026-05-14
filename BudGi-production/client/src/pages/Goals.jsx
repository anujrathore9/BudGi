import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Target, Plus, Trash2, TrendingUp, Calendar, CheckCircle, X, Coins, Home, 
  Car, Plane, Heart, GraduationCap, Smartphone, DollarSign, Building, 
  HeartPulse, Shield, Gift, Flame, Sparkles, BrainCircuit, Timer, Trophy, AlertTriangle, ArrowRight
} from "../lib/icons";
import { goalsApi } from "../lib/api";
import { useAnalytics } from "../hooks/useAI";
import useStore from "../store/useStore";
import toast from "react-hot-toast";
import Confetti from "../components/ui/Confetti";
import ConfirmModal from "../components/ui/ConfirmModal";
import { fmt } from "../lib/utils";
import "./Goals.css";

const ICON_MAP = {
  "Target": Target, "Home": Home, "Car": Car, "Plane": Plane, 
  "Heart": Heart, "GraduationCap": GraduationCap, "Smartphone": Smartphone, 
  "DollarSign": DollarSign, "Building": Building, "HeartPulse": HeartPulse, 
  "Shield": Shield, "Gift": Gift,
  "🎯": Target, "🏠": Home, "🚗": Car, "✈️": Plane, "💍": Heart, "🎓": GraduationCap, "📱": Smartphone, "💰": DollarSign, "🏦": Building, "🩺": HeartPulse, "🛡️": Shield, "🎉": Gift
};

const ICONS = ["Target", "Home", "Car", "Plane", "Heart", "GraduationCap", "Smartphone", "DollarSign", "Building", "HeartPulse", "Shield", "Gift"];
const COLORS = ["#6366f1", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#ec4899", "#f43f5e", "#0ea5e9"];

export default function Goals() {
  const { user } = useStore();
  const currency = user?.currency || "INR";
  const qc = useQueryClient();

  const [deleteId, setDeleteId] = useState(null);
  const { data: analytics } = useAnalytics();
  const { data, isLoading } = useQuery({
    queryKey: ["goals"],
    queryFn: () => goalsApi.list(),
  });
  
  const rawGoals = data?.data?.goals || [];
  const monthlySavings = analytics?.savingsRate?.savings || 0;

  const [showCreate, setShowCreate] = useState(false);
  const [addingTo, setAddingTo] = useState(null); 
  const [addAmt, setAddAmt] = useState("");

  const [form, setForm] = useState({
    title: "", targetAmount: "", deadline: "", category: "savings", icon: "Target", color: "#6366f1",
  });
  const [showConfetti, setShowConfetti] = useState(false);

  const createMut = useMutation({
    mutationFn: (data) => goalsApi.create(data),
    onMutate: async (newGoal) => {
      await qc.cancelQueries({ queryKey: ["goals"] });
      const previous = qc.getQueryData(["goals"]);
      qc.setQueryData(["goals"], (old) => {
        const tempGoal = { 
          ...newGoal, 
          _id: `temp-${Date.now()}`, 
          currentAmount: 0, 
          isCompleted: false 
        };
        if (!old?.data?.goals) return { data: { goals: [tempGoal] } };
        return { ...old, data: { ...old.data, goals: [...old.data.goals, tempGoal] } };
      });
      setShowCreate(false);
      setForm({ title: "", targetAmount: "", deadline: "", category: "savings", icon: "Target", color: "#6366f1" });
      return { previous };
    },
    onError: (err, newGoal, context) => {
      qc.setQueryData(["goals"], context.previous);
      toast.error(err.userMessage || "Failed to create milestone");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["goals"] }),
    onSuccess: () => toast.success("Milestone created successfully!"),
  });

  const addMut = useMutation({
    mutationFn: ({ id, amount }) => goalsApi.addSavings(id, amount),
    onMutate: async ({ id, amount }) => {
      await qc.cancelQueries({ queryKey: ["goals"] });
      const previous = qc.getQueryData(["goals"]);
      qc.setQueryData(["goals"], (old) => {
        if (!old?.data?.goals) return old;
        const newGoals = old.data.goals.map(g => {
          if (g._id === id) {
            const newAmount = g.currentAmount + amount;
            return { ...g, currentAmount: newAmount, isCompleted: newAmount >= g.targetAmount };
          }
          return g;
        });
        return { ...old, data: { ...old.data, goals: newGoals } };
      });
      setAddingTo(null);
      setAddAmt("");
      return { previous };
    },
    onError: (err, variables, context) => {
      qc.setQueryData(["goals"], context.previous);
      toast.error(err.userMessage || "Failed to add progress");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["goals"] }),
    onSuccess: (res) => {
      const goal = res?.data?.goal;
      if (goal?.isCompleted) {
        setShowConfetti(true);
        toast.success("🎉 Goal completed! Outstanding achievement!");
      } else {
        toast.success("Progress logged successfully!");
      }
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id) => goalsApi.remove(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["goals"] });
      const previous = qc.getQueryData(["goals"]);
      qc.setQueryData(["goals"], (old) => {
        if (!old?.data?.goals) return old;
        return { ...old, data: { ...old.data, goals: old.data.goals.filter(g => g._id !== id) } };
      });
      return { previous };
    },
    onError: (err, id, context) => {
      qc.setQueryData(["goals"], context.previous);
      toast.error("Failed to delete milestone");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["goals"] }),
    onSuccess: () => toast.success("Milestone removed"),
  });

  // POWERFUL LOGIC: Enrich goals with smart analytics
  const enrichedGoals = useMemo(() => {
    const today = new Date();
    return rawGoals.map(goal => {
      let monthsLeft = null;
      let requiredMonthly = null;
      let status = "flexible"; 
      
      const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

      if (goal.deadline) {
        const deadlineDate = new Date(goal.deadline);
        monthsLeft = Math.max(0.1, (deadlineDate - today) / (1000 * 60 * 60 * 24 * 30));
        requiredMonthly = remaining / monthsLeft;
        
        if (remaining === 0) status = "achieved";
        else if (requiredMonthly > monthlySavings * 0.8) status = "at_risk";
        else if (requiredMonthly > monthlySavings * 0.4) status = "needs_attention";
        else status = "on_track";
      } else if (remaining === 0) {
        status = "achieved";
      }

      return {
        ...goal,
        remaining,
        monthsLeft,
        requiredMonthly,
        status,
        progressPct: Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) || 0
      };
    });
  }, [rawGoals, monthlySavings]);

  // Sorting: At Risk > Needs Attention > On Track > Flexible
  const activeGoals = enrichedGoals.filter(g => !g.isCompleted).sort((a, b) => {
    const statusWeight = { "at_risk": 4, "needs_attention": 3, "on_track": 2, "flexible": 1 };
    if (statusWeight[a.status] !== statusWeight[b.status]) {
      return statusWeight[b.status] - statusWeight[a.status]; // Higher weight first
    }
    return b.progressPct - a.progressPct;
  });

  const completedGoals = enrichedGoals.filter((g) => g.isCompleted);
  const totalSaved = enrichedGoals.reduce((s, g) => s + g.currentAmount, 0);
  const totalTarget = enrichedGoals.reduce((s, g) => s + g.targetAmount, 0);
  const remainingTotal = totalTarget - totalSaved;
  const overallMonths = monthlySavings > 0 ? Math.ceil(remainingTotal / monthlySavings) : null;

  const totalRequiredMonthly = activeGoals.reduce((s, g) => s + (g.requiredMonthly || 0), 0);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title || !form.targetAmount) return toast.error("Title and amount are required");
    createMut.mutate({
      ...form,
      targetAmount: Number(form.targetAmount),
      deadline: form.deadline || null,
    });
  };

  const handleAddSavings = (e) => {
    e.preventDefault();
    if (!addAmt || Number(addAmt) <= 0) return toast.error("Enter a valid amount");
    addMut.mutate({ id: addingTo.id, amount: Number(addAmt) });
  };

  const modalVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 25 } },
    exit: { opacity: 0, y: 20, scale: 0.95, transition: { duration: 0.2 } }
  };

  return (
    <div className="goals-page">
      <Confetti active={showConfetti} />
      {/* Header */}
      <div className="goals-header">
        <div />
        <motion.button 
          className="goals-create-btn" 
          onClick={() => setShowCreate(true)} 
          whileHover={{ scale: 1.02, translateY: -2 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Plus size={20} strokeWidth={2.5} />
          <span>Create Milestone</span>
          <div className="btn-glow" />
        </motion.button>
      </div>

      {/* Financial Intelligence Overview */}
      {activeGoals.length > 0 && (
        <div className="goals-intelligence-bento">
          <motion.div 
            className="intel-bento-card primary-card" 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="card-ambient-glow" style={{ background: "var(--indigo-glow)" }}></div>
            <div className="intel-card-header">
              <BrainCircuit size={20} className="icon-indigo" />
              <span className="intel-card-title">Copilot Strategy</span>
            </div>
            
            {totalRequiredMonthly > monthlySavings && monthlySavings > 0 ? (
              <div className="copilot-alert warning">
                <AlertTriangle size={18} />
                <span>Your monthly savings ({fmt(monthlySavings, currency)}) is below the required {fmt(totalRequiredMonthly, currency)} to hit all deadlines. Adjust targets or increase income.</span>
              </div>
            ) : totalRequiredMonthly > 0 ? (
              <div className="copilot-alert success">
                <CheckCircle size={18} />
                <span>You are perfectly positioned. Your saving rate easily covers the {fmt(totalRequiredMonthly, currency)} required monthly.</span>
              </div>
            ) : null}

            <div className="intel-metrics-flex" style={{ marginTop: 16 }}>
              <div className="intel-metric">
                <span className="metric-val text-indigo">{overallMonths ? `${overallMonths} mo` : "—"}</span>
                <span className="metric-label">Total Time Required</span>
              </div>
              <div className="metric-divider"></div>
              <div className="intel-metric">
                <span className="metric-val">{fmt(monthlySavings, currency)}</span>
                <span className="metric-label">Current Velocity /mo</span>
              </div>
            </div>
          </motion.div>
          
          <motion.div 
            className="intel-bento-card secondary-card" 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.6, delay: 0.2 }}
          >
             <div className="card-ambient-glow" style={{ background: "var(--emerald-glow)" }}></div>
            <div className="intel-card-header">
              <TrendingUp size={20} className="icon-emerald" />
              <span className="intel-card-title">Portfolio Completion</span>
            </div>
            <div className="velocity-content">
              <div className="velocity-circle">
                <svg viewBox="0 0 36 36" className="circular-chart emerald">
                  <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="circle" strokeDasharray={`${totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div className="velocity-percentage">{totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0}%</div>
              </div>
              <div className="velocity-stats">
                <div className="v-stat"><span className="v-label">Liquidated</span><span className="v-val text-emerald">{fmt(totalSaved, currency)}</span></div>
                <div className="v-stat"><span className="v-label">Total Pool</span><span className="v-val text-muted">{fmt(totalTarget, currency)}</span></div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Grid Status Quick Links */}
      <div className="goals-stats-row">
        {[
          { label: "Active Pursuits", value: activeGoals.length, icon: Flame, color: "var(--saffron)", bg: "var(--saffron-dim)" },
          { label: "Goals Conquered", value: completedGoals.length, icon: Trophy, color: "var(--green)", bg: "var(--green-dim)" },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label} 
            className="stat-pill"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + (i * 0.1) }}
          >
            <div className="stat-pill-icon" style={{ background: stat.bg, color: stat.color }}><stat.icon size={18} /></div>
            <div className="stat-pill-content">
              <span className="stat-pill-val">{stat.value}</span>
              <span className="stat-pill-label">{stat.label}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Goals Display */}
      {isLoading ? (
        <div className="goals-masonry">
          {[1, 2, 3].map((i) => (
            <div key={i} className="goal-card-premium shimmer" style={{ height: 320 }} />
          ))}
        </div>
      ) : rawGoals.length === 0 ? (
        <motion.div className="goals-empty-state" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="empty-state-visual">
            <div className="floating-element f1"><Target size={32} /></div>
            <div className="floating-element f2"><Rocket size={24} /></div>
            <div className="floating-element f3"><Coins size={28} /></div>
            <div className="empty-glow"></div>
          </div>
          <h2>Define Your Horizons</h2>
          <p>Every great achievement begins with a clear target. Set your first financial milestone today.</p>
          <button className="goals-create-btn lg" onClick={() => setShowCreate(true)}>
            <Plus size={20} /> Initialize Goal
          </button>
        </motion.div>
      ) : (
        <>
          {activeGoals.length > 0 && (
            <div className="goals-masonry">
              <AnimatePresence>
                {activeGoals.map((goal, i) => (
                  <GoalCard
                    key={goal._id}
                    goal={goal}
                    currency={currency}
                    index={i}
                    monthlySavings={monthlySavings}
                    onAdd={(suggested) => setAddingTo({ id: goal._id, suggested })}
                    onDelete={() => setDeleteId(goal._id)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}

          {completedGoals.length > 0 && (
            <div className="completed-goals-section">
              <h2 className="section-title">
                <Trophy size={24} className="text-emerald" /> Hall of Fame
              </h2>
              <div className="goals-masonry">
                {completedGoals.map((goal, i) => (
                  <GoalCard
                    key={goal._id}
                    goal={goal}
                    currency={currency}
                    index={i}
                    completed
                    onDelete={() => setDeleteId(goal._id)}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Professional Create Milestone Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div 
            className="premium-modal-backdrop"
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }} 
            animate={{ opacity: 1, backdropFilter: "blur(12px)" }} 
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            onClick={() => setShowCreate(false)}
          >
            <motion.div
              className="premium-modal"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-glow-bg" style={{ background: form.color }}></div>
              <div className="premium-modal-header">
                <div>
                  <h2>Initialize Milestone</h2>
                  <p>Structure your next financial target.</p>
                </div>
                <button className="modal-close-btn" onClick={() => setShowCreate(false)}><X size={20} /></button>
              </div>
              
              <form className="premium-modal-form" onSubmit={handleCreate}>
                <div className="form-group">
                  <label>Milestone Designation</label>
                  <div className="input-with-icon">
                    <Target size={18} className="input-icon" />
                    <input type="text" value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Dream House Downpayment" required autoFocus />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Target Capital ({currency})</label>
                  <div className="input-with-icon">
                    <DollarSign size={18} className="input-icon" />
                    <input type="number" value={form.targetAmount} onChange={(e) => setForm(p => ({ ...p, targetAmount: e.target.value }))} placeholder="1000000" min="1" required />
                  </div>
                </div>

                <div className="form-group">
                  <label>Target Horizon (Optional)</label>
                  <div className="input-with-icon">
                    <Calendar size={18} className="input-icon" />
                    <input type="date" value={form.deadline} onChange={(e) => setForm(p => ({ ...p, deadline: e.target.value }))} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group flex-1">
                    <label>Visual Identifier</label>
                    <div className="icon-grid">
                      {ICONS.map((ic) => {
                        const IconCmp = ICON_MAP[ic];
                        return (
                          <button key={ic} type="button" className={`icon-selector ${form.icon === ic ? "active" : ""}`} onClick={() => setForm(p => ({ ...p, icon: ic }))}>
                            <IconCmp size={20} />
                          </button>
                      )})}
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Brand Accent</label>
                  <div className="color-grid">
                    {COLORS.map((c) => (
                      <button 
                        key={c} type="button" 
                        className={`color-selector ${form.color === c ? "active" : ""}`} 
                        style={{ '--bg': c }} 
                        onClick={() => setForm(p => ({ ...p, color: c }))} 
                      >
                        {form.color === c && <CheckCircle size={14} className="color-check" />}
                      </button>
                    ))}
                  </div>
                </div>

                <motion.button 
                  type="submit" 
                  className="premium-submit-btn" 
                  disabled={createMut.isPending} 
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  style={{ background: form.color, boxShadow: `0 8px 24px ${form.color}50` }}
                >
                  {createMut.isPending ? "Initializing..." : "Launch Milestone"}
                  <Sparkles size={18} />
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Log Progress Modal */}
      <AnimatePresence>
        {addingTo && (
          <motion.div 
            className="premium-modal-backdrop"
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }} 
            animate={{ opacity: 1, backdropFilter: "blur(12px)" }} 
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            onClick={() => setAddingTo(null)}
          >
            <motion.div
              className="premium-modal modal-sm"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="premium-modal-header borderless">
                <div>
                  <h2>Log Progress</h2>
                </div>
                <button className="modal-close-btn" onClick={() => setAddingTo(null)}><X size={20} /></button>
              </div>
              <form className="premium-modal-form" onSubmit={handleAddSavings}>
                <div className="form-group">
                  <label>Capital Allocation Amount</label>
                  <div className="input-with-icon">
                    <Coins size={18} className="input-icon" />
                    <input type="number" value={addAmt} onChange={(e) => setAddAmt(e.target.value)} placeholder="5000" min="1" required autoFocus />
                  </div>
                  {addingTo.suggested > 0 && (
                    <div className="suggested-allocation" onClick={() => setAddAmt(Math.round(addingTo.suggested))}>
                      Copilot Suggests: <strong>{fmt(addingTo.suggested, currency)}</strong> to stay on track <ArrowRight size={14}/>
                    </div>
                  )}
                </div>
                <motion.button 
                  type="submit" 
                  className="premium-submit-btn" 
                  disabled={addMut.isPending} 
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {addMut.isPending ? "Processing..." : "Commit Funds"}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmModal 
        open={!!deleteId} 
        onClose={() => setDeleteId(null)} 
        onConfirm={() => { if(deleteId) deleteMut.mutate(deleteId); }}
        title="Retire Milestone"
        message="Are you sure you want to permanently remove this milestone? This action cannot be undone."
      />
    </div>
  );
}

// Stub for Rocket icon used in empty state if not imported properly
const Rocket = ({size, ...props}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>;

function GoalCard({ goal, currency, index, monthlySavings, completed, onAdd, onDelete }) {
  const progress = goal.progressPct;
  const etaText = goal.monthsLeft ? `${Math.ceil(goal.monthsLeft)} mo` : "Flexible";

  const insight = useMemo(() => {
    if (completed) return "Milestone Achieved. Capital deployed successfully.";
    if (goal.status === "at_risk") return "Attention: You are falling behind target schedule.";
    if (goal.status === "needs_attention") return "Adjust savings to ensure target timeline.";
    if (progress >= 90) return "Final approach. Execution imminent.";
    if (progress >= 50) return "Threshold crossed. Momentum sustained.";
    return "Target acquired. Trajectory initiated.";
  }, [progress, completed, goal.status]);

  const statusMap = {
    "at_risk": { label: "At Risk", class: "danger" },
    "needs_attention": { label: "Needs Focus", class: "warning" },
    "on_track": { label: "On Track", class: "success" },
    "flexible": { label: "Flexible", class: "neutral" },
  };

  const IconComponent = ICON_MAP[goal.icon] || Target;

  return (
    <motion.div
      className={`goal-card-premium ${completed ? "completed" : ""}`}
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 300, damping: 25 }}
      style={{ '--card-color': goal.color }}
    >
      <div className="card-bg-glow"></div>
      
      <div className="gc-header">
        <div className="gc-icon-wrap">
          <div className="gc-icon-inner"><IconComponent size={24} /></div>
        </div>
        <div className="gc-actions">
          {!completed && goal.status && (
            <div className={`status-badge smart ${statusMap[goal.status].class}`}>
              {statusMap[goal.status].label}
            </div>
          )}
          {completed && <div className="status-badge"><CheckCircle size={14}/> Achieved</div>}
          <button className="gc-delete" onClick={onDelete} title="Retire Milestone">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="gc-body">
        <h3 className="gc-title">{goal.title}</h3>
        <p className={`gc-insight ${goal.status === 'at_risk' ? 'text-danger' : ''}`}>{insight}</p>

        <div className="gc-finances">
          <div className="gc-finance-block">
            <span className="gc-label">Current Holdings</span>
            <span className="gc-val current">{fmt(goal.currentAmount, currency)}</span>
          </div>
          <div className="gc-finance-block text-right">
            <span className="gc-label">Target Capital</span>
            <span className="gc-val target">{fmt(goal.targetAmount, currency)}</span>
          </div>
        </div>

        <div className="gc-progress-container">
          <div className="gc-progress-track">
            <motion.div
              className="gc-progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
            >
              <div className="progress-shine"></div>
            </motion.div>
          </div>
          <div className="gc-progress-stats">
            <span className="gc-percent">{progress}% Complete</span>
            {!completed && (
              <span className="gc-eta">
                {goal.requiredMonthly > 0 ? (
                   <span title="Required monthly savings">Need {fmt(goal.requiredMonthly, currency)}/mo</span>
                ) : (
                  <><Timer size={14}/> ETA: {etaText}</>
                )}
              </span>
            )}
          </div>
        </div>
      </div>

      {!completed && onAdd && (
        <div className="gc-footer">
          <button className="gc-action-btn" onClick={() => onAdd(goal.requiredMonthly)}>
            <Plus size={18} /> Allocate Capital
          </button>
        </div>
      )}
    </motion.div>
  );
}
