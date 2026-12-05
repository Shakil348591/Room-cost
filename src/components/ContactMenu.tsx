import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Instagram, Phone, Download } from 'lucide-react';
import { useAppStore } from '@/store/appStore';

export default function ContactMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeView, setActiveView] = useState<'menu' | 'download' | 'members'>('menu');
  const { members, costHistory, availableBalance, totalPaid, totalCost } = useAppStore();
  const [isDownloading, setIsDownloading] = React.useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not get canvas context');

      // Set canvas dimensions (A4 size at 96 DPI)
      const width = 794;
      const height = 1123;
      canvas.width = width;
      canvas.height = height;

      // Fill white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#000000';
      ctx.font = 'bold 32px Arial';
      
      let yPos = 40;
      const lineHeight = 20;
      const margin = 40;
      const contentWidth = width - 2 * margin;

      // Title
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 32px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Cost Sharing Report', width / 2, yPos);
      ctx.textAlign = 'left';
      yPos += 40;

      // Date
      ctx.font = '14px Arial';
      ctx.fillStyle = '#666666';
      ctx.fillText(`Generated on ${new Date().toLocaleDateString()}`, margin, yPos);
      yPos += 30;

      // Available Balance Box
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(margin, yPos, contentWidth, 60);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.strokeRect(margin, yPos, contentWidth, 60);
      
      ctx.fillStyle = '#666666';
      ctx.font = '14px Arial';
      ctx.fillText('Available Balance', margin + 15, yPos + 20);
      
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 28px Arial';
      ctx.fillText(`₹${availableBalance.toLocaleString()}`, margin + 15, yPos + 50);
      yPos += 75;

      // Member Contributions Header
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('Member Contributions', margin, yPos);
      yPos += 30;

      // Member Contributions Table
      ctx.fillStyle = '#f3f4f6';
      ctx.fillRect(margin, yPos, contentWidth, 25);
      ctx.strokeStyle = '#d1d5db';
      ctx.lineWidth = 1;
      ctx.strokeRect(margin, yPos, contentWidth, 25);

      ctx.fillStyle = '#000000';
      ctx.font = 'bold 12px Arial';
      ctx.fillText('Member', margin + 10, yPos + 17);
      ctx.textAlign = 'right';
      ctx.fillText('Paid', width - margin - 100, yPos + 17);
      ctx.fillText('Balance', width - margin - 10, yPos + 17);
      ctx.textAlign = 'left';
      yPos += 25;

      // Member rows
      members.forEach((member, idx) => {
        const perPersonCost = members.length > 0 ? totalCost / members.length : 0;
        const balanceAmount = member.amount - perPersonCost;
        
        ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#f9fafb';
        ctx.fillRect(margin, yPos, contentWidth, 20);
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;
        ctx.strokeRect(margin, yPos, contentWidth, 20);

        ctx.fillStyle = '#000000';
        ctx.font = '12px Arial';
        ctx.fillText(member.name, margin + 10, yPos + 14);
        
        ctx.fillStyle = '#16a34a';
        ctx.textAlign = 'right';
        ctx.fillText(`₹${member.amount}`, width - margin - 100, yPos + 14);
        
        ctx.fillStyle = balanceAmount >= 0 ? '#16a34a' : '#dc2626';
        ctx.fillText(`${balanceAmount >= 0 ? '+' : ''}₹${balanceAmount.toFixed(2)}`, width - margin - 10, yPos + 14);
        ctx.textAlign = 'left';
        
        yPos += 20;
      });

      yPos += 15;

      // Total Paid Box
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(margin, yPos, contentWidth, 50);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(margin, yPos, contentWidth, 50);

      ctx.fillStyle = '#000000';
      ctx.font = 'bold 14px Arial';
      ctx.fillText('Total Paid', margin + 15, yPos + 20);
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'right';
      ctx.fillText(`₹${totalPaid.toLocaleString()}`, width - margin - 15, yPos + 35);
      ctx.textAlign = 'left';
      yPos += 65;

      // Cost History Header
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 18px Arial';
      ctx.fillText('Cost History (Last 10 Days)', margin, yPos);
      yPos += 30;

      // Cost History Table Header
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(margin, yPos, contentWidth, 25);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(margin, yPos, contentWidth, 25);

      ctx.fillStyle = '#000000';
      ctx.font = 'bold 11px Arial';
      ctx.fillText('Date', margin + 10, yPos + 17);
      ctx.fillText('Buyer', margin + 150, yPos + 17);
      ctx.fillText('Reason', margin + 300, yPos + 17);
      ctx.textAlign = 'right';
      ctx.fillText('Amount', width - margin - 10, yPos + 17);
      ctx.textAlign = 'left';
      yPos += 25;

      // Cost History rows
      costHistory.slice(0, 10).forEach((entry, idx) => {
        ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#fafaf9';
        ctx.fillRect(margin, yPos, contentWidth, 18);
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;
        ctx.strokeRect(margin, yPos, contentWidth, 18);

        ctx.fillStyle = '#000000';
        ctx.font = '11px Arial';
        ctx.fillText(String(entry.transactionDate).substring(0, 10), margin + 10, yPos + 13);
        ctx.fillText(entry.buyer, margin + 150, yPos + 13);
        ctx.fillText(entry.reason, margin + 300, yPos + 13);
        ctx.textAlign = 'right';
        ctx.font = 'bold 11px Arial';
        ctx.fillText(`₹${entry.amount}`, width - margin - 10, yPos + 13);
        ctx.textAlign = 'left';
        
        yPos += 18;
      });

      // Footer
      yPos = height - 40;
      ctx.strokeStyle = '#d1d5db';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(margin, yPos);
      ctx.lineTo(width - margin, yPos);
      ctx.stroke();

      ctx.fillStyle = '#666666';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Confirm by Shakil Ahmed', width / 2, yPos + 25);

      // Convert canvas to PNG and download
      canvas.toBlob((blob) => {
        if (!blob) throw new Error('Could not create blob');
        
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        const now = new Date();
        const dateForFile = now.toLocaleDateString('en-IN', { 
          year: 'numeric', 
          month: '2-digit', 
          day: '2-digit' 
        }).replace(/\//g, '-');
        
        link.setAttribute('href', url);
        link.setAttribute('download', `Cost-Report-${dateForFile}.png`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        setIsDownloading(false);
      }, 'image/png');
    } catch (error) {
      alert('Error creating report. Please try again.');
      console.error('Error downloading report:', error);
      setIsDownloading(false);
    }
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
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsOpen(false)}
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
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-lg z-50 flex flex-col"
          >
            {/* Header with Close Button */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">
                {activeView === 'menu' && 'Menu'}
                {activeView === 'download' && 'Download Information'}
                {activeView === 'members' && 'Member Information'}
              </h2>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  if (activeView === 'menu') {
                    setIsOpen(false);
                  } else {
                    setActiveView('menu');
                  }
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Close menu"
              >
                <X className="w-6 h-6 text-gray-800" />
              </motion.button>
            </div>

            {/* Menu View */}
            {activeView === 'menu' && (
              <div className="flex-1 overflow-y-auto p-6 space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveView('download')}
                  className="w-full bg-gradient-to-r from-green-400 to-green-500 hover:from-green-500 hover:to-green-600 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all"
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
              </div>
            )}

            {/* Download View */}
            {activeView === 'download' && (
              <div className="flex-1 overflow-y-auto p-6 flex flex-col">
                <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-gray-700 mb-4">Click the button below to download your cost sharing report as PNG.</p>
                  <motion.button
                    animate={{
                      scale: isDownloading ? [1, 1.05, 0.95, 1.05, 0.95, 1] : 1,
                    }}
                    transition={{
                      duration: isDownloading ? 0.6 : 0.3,
                      repeat: isDownloading ? Infinity : 0,
                    }}
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className={`w-full font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors ${
                      isDownloading
                        ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                        : 'bg-green-500 hover:bg-green-600 text-white'
                    }`}
                  >
                    <Download className="w-5 h-5" />
                    {isDownloading ? 'Downloading...' : 'Download Now'}
                  </motion.button>
                </div>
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
