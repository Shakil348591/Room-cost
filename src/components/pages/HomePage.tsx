import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { X } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import QRCodeSection from '@/components/QRCodeSection';
import DownloadReportModal from '@/components/DownloadReportModal';
import MemberPaymentHistoryModal from '@/components/MemberPaymentHistoryModal';
import CostAddedSuccessAnimation from '@/components/CostAddedSuccessAnimation';
import { useAppStore } from '@/store/appStore';
import { Image } from '@/components/ui/image';

// Play the Home page entrance animation only once per website session.
let hasHomePagePlayedEntrance = false;

export default function HomePage() {
  const playEntranceAnimation = !hasHomePagePlayedEntrance;
  hasHomePagePlayedEntrance = true;
  const { members, costHistory, addCostEntry, getTotalContribution, getTotalCost, updateMemberAmount, addMemberTransaction, loadMembers, loadCostHistory, loadMemberTransactions, loadCookingRotation, getTodaysCookingMemberId, startAutoRefresh, stopAutoRefresh } = useAppStore();

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const openAddCost = () => setIsModalOpen(true);
    const closeAddCost = () => setIsModalOpen(false);
    window.addEventListener('room-cost:open-add', openAddCost);
    window.addEventListener('room-cost:close-add', closeAddCost);
    return () => {
      window.removeEventListener('room-cost:open-add', openAddCost);
      window.removeEventListener('room-cost:close-add', closeAddCost);
    };
  }, []);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [formData, setFormData] = useState({ memberId: '', amount: '', reason: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showCostSuccessAnimation, setShowCostSuccessAnimation] = useState(false);
  
  // Scroll animation refs
  const containerRef = useRef(null);
  const { scrollY } = useScroll({ target: containerRef });

  // Load data on component mount and start auto-refresh
  useEffect(() => {
    loadMembers();
    loadCostHistory();
    loadMemberTransactions();
    loadCookingRotation();
    startAutoRefresh();

    // Cleanup: stop auto-refresh when component unmounts
    return () => {
      stopAutoRefresh();
    };
  }, [loadMembers, loadCostHistory, loadMemberTransactions, loadCookingRotation, startAutoRefresh, stopAutoRefresh]);

  const totalContribution = getTotalContribution();
  const totalPaid = getTotalContribution();
  const totalCost = getTotalCost();
  const availableBalance = totalContribution - totalCost;

  const handleAddCost = async () => {
    if (formData.memberId && formData.amount && formData.reason) {
      setIsSubmitting(true);
      const amount = parseInt(formData.amount);
      
      // Immediately close modal and show success animation (optimistic update)
      setFormData({ memberId: '', amount: '', reason: '' });
      setIsModalOpen(false);
      setShowCostSuccessAnimation(true);
      
      // Perform database operations in background without blocking UI
      try {
        // Check if "From bazar money" is selected
        if (formData.memberId === 'bazar-money') {
          // Only add cost entry, don't update any member's balance
          await addCostEntry({
            buyer: 'From bazar money',
            amount: amount,
            reason: formData.reason,
          });
        } else {
          // Regular member payment - add to BOTH cost history AND member transactions
          const member = members.find(m => m._id === formData.memberId);
          
          // Add cost entry to CMS
          await addCostEntry({
            buyer: member.name,
            amount: amount,
            reason: formData.reason,
          });
          
          // Update member amount in CMS
          await updateMemberAmount(formData.memberId, amount, false);
          
          // Add to member transactions (for tracking member's payment history)
          await addMemberTransaction(
            formData.memberId,
            amount,
            'Cost Payment',
            `Paid for ${formData.reason}`
          );
        }
      } catch (error) {
        console.error('Error adding cost:', error);
        // Reload data to sync with server in case of error
        await Promise.all([
          loadCostHistory(),
          loadMembers(),
          loadMemberTransactions()
        ]);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen w-full bg-[#F6F8FB] text-slate-800 font-paragraph flex flex-col">
      <Header />
      <main className="flex-1 w-full px-4 py-6 sm:px-6 sm:py-8 pb-24">
        <div className="w-full max-w-md mx-auto space-y-6">
          {/* Total Contribution Card */}
          <motion.div
            initial={playEntranceAnimation ? { opacity: 0, y: 20 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            whileHover={{ y: -4, boxShadow: '0 12px 24px rgba(0, 0, 0, 0.15)' }}
            className="rounded-2xl p-6 flex items-center justify-between transition-all border border-white/10 shadow-lg shadow-slate-900/15"
            style={{ background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)" }}
          >
            <div>
              <h3 className="text-sm mb-2 text-primary-foreground">Available Balance</h3>
              <p className="text-4xl font-bold tabular-nums text-secondary-foreground">₹{availableBalance.toLocaleString()}</p>
            </div>
            
            {/* Calculation Preview */}
            <div className="text-right text-xs font-medium tabular-nums text-white/90 space-y-2">
              <div className="flex flex-col gap-1">
                <div>Total paid = ₹{totalPaid.toLocaleString()}</div>
                <div>Total cost = ₹{totalCost.toLocaleString()}</div>
                <div className="border-t border-white/30 my-2"></div>
                <div className="font-semibold">Available amt = ₹{availableBalance.toLocaleString()}</div>
              </div>
            </div>
          </motion.div>

          {/* Payer Amount Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="space-y-4"
          >
            <h2 className="text-sm font-medium text-gray-700">Payer Amount</h2>

            {/* Member Cards List */}
            <div className="space-y-3 mb-4">
              {members.map((member, index) => {
                const perPersonCost = members.length > 0 ? totalCost / members.length : 0;
                const balanceAmount = member.amount - perPersonCost;
                const todaysCookingMemberId = getTodaysCookingMemberId();
                const isCookingToday = member._id === todaysCookingMemberId;
                
                return (
                  <motion.div
                    key={member._id}
                    initial={playEntranceAnimation ? { opacity: 0, x: -20 } : false}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                    whileHover={{ x: 4, boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)' }}
                    onClick={() => setSelectedMember(member)}
                    className="rounded-2xl p-4 shadow-sm flex flex-col transition-all cursor-pointer bg-white border border-slate-200"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`${member.color} w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm overflow-hidden flex-shrink-0`}>
                          {member.profileImage ? (
                            <Image src={member.profileImage} alt={member.name} className="w-full h-full object-cover" />
                          ) : (
                            member.avatar
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate">{member.name}</p>
                          <p className="text-xs text-gray-500">Paid</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-2">
                        <p className="text-lg font-bold text-green-600">₹{member.amount}</p>
                        <p className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${balanceAmount >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{balanceAmount >= 0 ? "+₹" : "-₹"}{Math.abs(balanceAmount).toFixed(2)}</p>
                      </div>
                    </div>
                    {isCookingToday && (
                      <motion.div
                        animate={{ opacity: [1, 0.4, 1] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                        className="bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold px-3 py-1 rounded-full self-start mt-2 inline-block"
                      >
                        🍳 Cooking Day
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
            {/* Total Paid Card */}
            <motion.div
              initial={playEntranceAnimation ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 flex justify-between items-center border border-blue-100 shadow-sm"
            >
              <span className="text-sm font-semibold text-gray-700">Total Paid</span>
              <span className="text-2xl font-bold text-gray-900">₹{totalPaid.toLocaleString()}</span>
            </motion.div>
          </motion.div>

          {/* Cost History Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-800">Cost • Total Cost History</h3>
              <span className="text-sm font-bold tabular-nums text-rose-700">= ₹{totalCost.toLocaleString()}</span>
            </div>

            <div className="space-y-3">
              {costHistory.map((item, index) => (
                <motion.div
                  key={item._id}
                  initial={playEntranceAnimation ? { opacity: 0, x: -10 } : false}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  whileHover={{ backgroundColor: '#F8FAFC', x: 2 }}
                  onClick={() => setSelectedEntry(item)}
                  className="flex items-center justify-between text-sm p-2 rounded cursor-pointer transition-all border-[#000000ff] border border-none"
                >
                  <span className="text-gray-700">
                    {item.transactionDate} • {item.buyer}
                  </span>
                  <span className="text-slate-900 font-bold tabular-nums">₹{item.amount.toLocaleString()}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
      {/* Floating Add Cost Button with Bag Animation */}
      <div className="legacy-floating-add-cost fixed bottom-20 right-8 z-40">
        <motion.div
          animate={{
            boxShadow: isModalOpen ? 'none' : [
              '0 0 0 0 rgba(34, 197, 94, 0.4)',
              '0 0 0 12px rgba(34, 197, 94, 0)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: isModalOpen ? 0 : Infinity,
            ease: 'easeInOut',
          }}
          className="relative rounded-full"
        >
          <motion.button
            animate={{
              scale: isModalOpen ? 1.1 : [1, 1.02, 1],
            }}
            transition={{
              duration: isModalOpen ? 0.5 : 2.5,
              repeat: isModalOpen ? 0 : Infinity,
              ease: isModalOpen ? 'easeOut' : 'easeInOut',
            }}
            onClick={() => setIsModalOpen(true)}
            className="bg-green-500 hover:bg-green-600 text-white rounded-full px-6 py-3 shadow-lg flex items-center justify-center gap-2 font-semibold transition-colors relative text-base h-12 whitespace-nowrap"
          >
            {/* Text that fades out and shrinks */}
            <motion.span
              animate={{
                opacity: isModalOpen ? 0 : 1,
                width: isModalOpen ? 0 : 'auto',
                marginRight: isModalOpen ? 0 : 8,
              }}
              transition={{
                duration: 0.4,
                ease: 'easeInOut',
              }}
              className="overflow-hidden whitespace-nowrap"
            >
              Add Cost
            </motion.span>

            {/* Emoji that grows */}
            <motion.span
              animate={{
                scale: isModalOpen ? 1.4 : 1,
                opacity: 1,
              }}
              transition={{
                duration: 0.4,
                ease: 'easeInOut',
              }}
              className="text-xl flex-shrink-0"
            >
              🛍️
            </motion.span>

            {/* Inner glow ring */}
            <motion.div
              animate={{
                opacity: isModalOpen ? 0 : [0.3, 0.5, 0.3],
              }}
              transition={{
                duration: 2,
                repeat: isModalOpen ? 0 : Infinity,
                ease: 'easeInOut',
              }}
              className="absolute inset-0 rounded-full border-2 border-green-300 pointer-events-none"
            />
          </motion.button>
        </motion.div>
      </div>
      {/* Add Cost Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="add-cost-sheet w-full bg-white rounded-t-2xl p-6 max-w-md mx-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-800">Add New Cost</h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Member Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Who paid?</label>
                  <select
                    value={formData.memberId}
                    onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Select a member</option>
                    {members.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name}
                      </option>
                    ))}
                    <option value="bazar-money">From bazar money</option>
                  </select>
                </div>

                {/* Amount Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="Enter amount"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                {/* Reason Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reason/Item</label>
                  <input
                    type="text"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="e.g., Groceries, Utilities, Rent"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                {/* Submit Button */}
                <motion.button
                  whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                  whileTap={!isSubmitting ? { scale: 0.98 } : {}}
                  onClick={handleAddCost}
                  disabled={isSubmitting}
                  className={`w-full font-semibold py-2 px-4 rounded-lg transition-colors mt-6 ${
                    isSubmitting
                      ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                      : 'bg-green-500 hover:bg-green-600 text-white'
                  }`}
                >
                  {isSubmitting ? 'Adding...' : 'Add Cost'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Entry Detail Modal */}
      <AnimatePresence>
        {selectedEntry && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setSelectedEntry(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-8 max-w-md w-full shadow-lg"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-semibold text-gray-800">Cost Details</h2>
                <button
                  onClick={() => setSelectedEntry(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-5">
                <div className="bg-gray-50 rounded-lg p-5">
                  <p className="text-xs text-gray-500 mb-2">Date</p>
                  <p className="text-base font-semibold text-gray-800">{selectedEntry.transactionDate}</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-5">
                  <p className="text-xs text-gray-500 mb-2">Paid By</p>
                  <p className="text-base font-semibold text-gray-800">{selectedEntry.buyer}</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-5">
                  <p className="text-xs text-gray-500 mb-2">Amount</p>
                  <p className="text-3xl font-bold text-green-600">₹{selectedEntry.amount}</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-5">
                  <p className="text-xs text-gray-500 mb-2">Reason/Item</p>
                  <p className="text-base font-semibold text-gray-800">{selectedEntry.reason}</p>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedEntry(null)}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors mt-8"
                >
                  Close
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <QRCodeSection />
      <Footer />
      {/* Cost Added Success Animation */}
      <CostAddedSuccessAnimation
        isVisible={showCostSuccessAnimation}
        onComplete={() => setShowCostSuccessAnimation(false)}
      />
      {/* Download Report Modal */}
      <DownloadReportModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
        members={members}
        costHistory={costHistory}
        availableBalance={availableBalance}
        totalPaid={totalPaid}
        totalCost={totalCost}
      />
      {/* Member Payment History Modal */}
      <MemberPaymentHistoryModal
        isOpen={!!selectedMember}
        member={selectedMember}
        costHistory={costHistory}
        onClose={() => setSelectedMember(null)}
      />
    </div>
  );
}
