import { motion } from 'framer-motion';
import './ui.css';

export default function Card({ children, className = '', hover = false, style, onClick }) {
  const cls = ['card', hover ? 'card-hover' : '', className].filter(Boolean).join(' ');
  if (hover || onClick) {
    return (
      <motion.div
        className={cls}
        style={style}
        onClick={onClick}
        whileHover={{ y: -2, borderColor: 'rgba(255,255,255,0.13)' }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.div>
    );
  }
  return <div className={cls} style={style}>{children}</div>;
}
