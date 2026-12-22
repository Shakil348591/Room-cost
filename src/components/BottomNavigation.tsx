import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Plus, MoreHorizontal } from 'lucide-react';
import { useLocation } from 'react-router-dom';

type NavItem = 'home' | 'add' | 'more';

export default function BottomNavigation() {
  const location = useLocation();
  const [active, setActive] = useState<NavItem>('home');
  if (location.pathname !== '/') return null;

  const closeMore = () => window.dispatchEvent(new Event('room-cost:close-more'));
  const openAddCost = () => {
    closeMore();
    setActive('add');
    window.dispatchEvent(new Event('room-cost:open-add'));
  };
  const openMore = () => {
    window.dispatchEvent(new Event('room-cost:close-add'));
    setActive('more');
    document.querySelector<HTMLButtonElement>('header button[aria-label="Open contact menu"]')?.click();
  };
  const itemClass = (item: NavItem) => `premium-nav-item${active === item ? ' is-active' : ''}`;

  return (
    <nav className="premium-bottom-nav" aria-label="Main navigation">
      <motion.button type="button" className={itemClass('home')} whileTap={{ scale: 0.96 }}
        onClick={() => { closeMore(); window.dispatchEvent(new Event('room-cost:close-add')); setActive('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        aria-label="Home" aria-pressed={active === 'home'}>
        {active === 'home' && <motion.span className="premium-nav-active-bg" layoutId="premium-nav-active" transition={{ type: 'spring', stiffness: 360, damping: 30 }} />}
        <Home aria-hidden="true" /><span>Home</span>
      </motion.button>
      <motion.button type="button" className={itemClass('add')} whileTap={{ scale: 0.96 }}
        onClick={openAddCost} aria-label="Add Cost" aria-pressed={active === 'add'}>
        {active === 'add' && <motion.span className="premium-nav-active-bg" layoutId="premium-nav-active" transition={{ type: 'spring', stiffness: 360, damping: 30 }} />}
        <Plus aria-hidden="true" /><span>Add Cost</span>
      </motion.button>
      <motion.button type="button" className={itemClass('more')} whileTap={{ scale: 0.96 }}
        onClick={openMore} aria-label="More options" aria-pressed={active === 'more'}>
        {active === 'more' && <motion.span className="premium-nav-active-bg" layoutId="premium-nav-active" transition={{ type: 'spring', stiffness: 360, damping: 30 }} />}
        <MoreHorizontal aria-hidden="true" /><span>More</span>
      </motion.button>
    </nav>
  );
}
