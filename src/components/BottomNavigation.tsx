import React from 'react';
import { motion } from 'framer-motion';
import { Home, Plus, MoreHorizontal } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export default function BottomNavigation() {
  const location = useLocation();
  if (location.pathname !== '/') return null;

  const openAddCost = () => window.dispatchEvent(new Event('room-cost:open-add'));
  const openMore = () => document.querySelector<HTMLButtonElement>('header button[aria-label="Open contact menu"]')?.click();

  return (
    <nav className="premium-bottom-nav" aria-label="Main navigation">
      <motion.button type="button" className="premium-nav-item premium-nav-home is-active" whileTap={{ scale: 0.88 }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Home">
        <Home aria-hidden="true" /><span>Home</span>
      </motion.button>
      <motion.button type="button" className="premium-add-cost" whileTap={{ scale: 0.92, y: 2 }}
        onClick={openAddCost} aria-label="Add Cost">
        <span className="premium-add-orbit" />
        <span className="premium-add-icon"><Plus aria-hidden="true" /></span>
        <span className="premium-add-label">Add Cost</span>
      </motion.button>
      <motion.button type="button" className="premium-nav-item" whileTap={{ scale: 0.88 }}
        onClick={openMore} aria-label="More options">
        <MoreHorizontal aria-hidden="true" /><span>More</span>
      </motion.button>
    </nav>
  );
}
