import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Instagram, Phone, Download, MessageCircle, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/appStore';

interface ContactMenuProps {
  onDownloadClick?: () => void;
}

export default function ContactMenu({ onDownloadClick }: ContactMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeView, setActiveView] = useState<'menu' | 'members'>('menu');
  const navigate = useNavigate();
  const { members } = useAppStore();
  useEffect(() => {
    if (!isOpen) return;
    const scrollY = window.scrollY;
    const body = document.body;
    const html = document.documentElement;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      htmlOverflow: html.style.overflow,
    };
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    html.style.overflow = 'hidden';
    return () => {
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.left = previous.left;
      body.style.right = previous.right;
      body.style.width = previous.width;
      body.style.overflow = previous.overflow;
      html.style.overflow = previous.htmlOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  useEffect(() => {
    const closeFromBottomNav = () => handleCloseMenu();
    window.addEventListener('room-cost:close-more', closeFromBottomNav);
    return () => window.removeEventListener('room-cost:close-more', closeFromBottomNav);
  }, []);

  const handleCloseMenu = () => {
    setIsOpen(false);
    setActiveView('menu');
  };

  return (
    <>
      {/* Hamburger Menu Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="p-2 hover:bg-blue-200 rounded-lg transition-colors"
        aria-label="Open contact menu"
      >
        <Menu className="w-6 h-6 text-gray-800" />
      </motion.button>
      {/* Full-Screen Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm z-40"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="premium-more-panel fixed top-0 right-0 bottom-0 w-full max-w-md bg-white/80 shadow-lg z-50 flex flex-col"
          >
            {/* Header: closes automatically from bottom navigation */}
            <div className="flex items-center justify-start p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">
                {activeView === 'menu' && 'Menu'}
                {activeView === 'members' && 'Member Information'}
              </h2>
            </div>

            {/* Menu View */}
            {activeView === 'menu' && (
              <div className="flex-1 overflow-y-auto p-6 space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (onDownloadClick) {
                      onDownloadClick();
                      handleCloseMenu();
                    }
                  }}
                  className="w-full font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all from-green-400 to-green-500 hover:from-green-500 hover:to-green-600 text-white bg-destructive"
                >
                  <Download className="w-5 h-5" />
                  Download Information
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveView('members')}
                  className="w-full bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all"
                >
                  <Phone className="w-5 h-5" />
                  Member Information
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    handleCloseMenu();
                    navigate('/admin');
                  }}
                  className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm"
                >
                  <ShieldCheck className="w-5 h-5" />
                  Admin Panel
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    const totalPaid = members.reduce((sum, m) => sum + (m.amount || 0), 0);
                    const totalCost = useAppStore.getState().getTotalCost();
                    const availableBalance = totalPaid - totalCost;
                    
                    let message = '𝗔𝘃𝗮𝗶𝗹𝗮𝗯𝗹𝗲 𝗮𝗺𝘁 = ₹' + availableBalance.toLocaleString() + '\n';
                    message += '----------------------------------------------------\n';
                    message += '𝗧𝗼𝘁𝗮𝗹 𝗰𝗼𝘀𝘁 = ₹' + totalCost.toLocaleString() + '\n';
                    message += '----------------------------------------------------\n';
                    message += '𝗧𝗼𝘁𝗮𝗹 𝗽𝗮𝗶𝗱 = ₹' + totalPaid.toLocaleString() + '\n';
                    message += '----------------------------------------------------\n';
                    
                    members.forEach((member) => {
                      const perPersonCost = members.length > 0 ? totalCost / members.length : 0;
                      const balanceAmount = member.amount - perPersonCost;
                      const balanceSign = balanceAmount >= 0 ? '+' : '';
                      message += `${member.name} paid = ₹${member.amount} (₹${balanceSign}${balanceAmount.toFixed(2)})\n`;
                    });
                    
                    message += '----------------------------------------------------';
                    const encodedMessage = encodeURIComponent(message);
                    window.open(`https://wa.me/?text=${encodedMessage}`, '_blank');
                    handleCloseMenu();
                  }}
                  className="w-full bg-gradient-to-r from-green-400 to-green-500 hover:from-green-500 hover:to-green-600 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all"
                >
                  <MessageCircle className="w-5 h-5" />
                  Send details in WhatsApp
                </motion.button>
              </div>
            )}

            {/* Members View */}
            {activeView === 'members' && (
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {members.length > 0 ? (
                  members.map((member, index) => (
                    <motion.div
                      key={member._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100"
                    >
                      {/* Member Name */}
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`${member.color} w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                          {member.avatar}
                        </div>
                        <h3 className="font-semibold text-gray-800">{member.name}</h3>
                      </div>

                      {/* Contact Details */}
                      <div className="space-y-2 ml-13">
                        {/* Instagram */}
                        {member.instagram && (
                          <div className="flex items-center gap-3">
                            <Instagram className="w-4 h-4 text-pink-500 flex-shrink-0" />
                            <a
                              href={`https://instagram.com/${member.instagram.replace('@', '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-pink-600 hover:text-pink-700 hover:underline break-all"
                            >
                              @{member.instagram.replace('@', '')}
                            </a>
                          </div>
                        )}

                        {/* Phone */}
                        {member.phone && (
                          <div className="flex items-center gap-3">
                            <Phone className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <a
                              href={`tel:${member.phone}`}
                              className="text-sm text-green-600 hover:text-green-700 hover:underline"
                            >
                              {member.phone}
                            </a>
                          </div>
                        )}

                        {/* No Contact Info */}
                        {!member.instagram && !member.phone && (
                          <p className="text-sm text-gray-500 italic">No contact information available</p>
                        )}
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-gray-500 text-center">No members available</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
