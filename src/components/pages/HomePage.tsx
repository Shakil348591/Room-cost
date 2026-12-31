import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { X, Search, Wallet, Receipt, ShoppingBasket, Droplets, Utensils, Store, CalendarDays } from 'lucide-react';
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
  const [costFilter, setCostFilter] = useState('All');
  const [costSearch, setCostSearch] = useState('');
  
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
      <main className="flex-1 w-full px-4 py-5 sm:px-6 sm:py-8 pb-24">
        <div className="w-full max-w-md mx-auto space-y-6">
          <motion.section initial={playEntranceAnimation ? { opacity: 0, y: 18 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1E3A8A] via-[#2F5CC5] to-[#3B82F6] p-5 text-white shadow-xl shadow-blue-950/15">
            <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border-[22px] border-white/5" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-100"><span className="rounded-xl bg-white/10 p-2"><Wallet className="h-4 w-4" /></span>Available Balance</div>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-wider text-blue-100">ROOM FUND</span>
              </div>
              <p className="mt-5 text-[34px] font-extrabold leading-none tracking-tight tabular-nums">₹{availableBalance.toLocaleString()}</p>
              <p className="mt-2 text-xs text-blue-100/80">Current money left in the room fund</p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-blue-100/75">Total paid</p><p className="mt-1 text-lg font-bold tabular-nums">₹{totalPaid.toLocaleString()}</p></div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-blue-100/75">Total cost</p><p className="mt-1 text-lg font-bold tabular-nums">₹{totalCost.toLocaleString()}</p></div>
              </div>
              <div className="mt-3 flex justify-between border-t border-white/15 pt-3 text-[11px] text-blue-100/80"><span>Paid − Expenses</span><span className="font-bold text-white tabular-nums">₹{availableBalance.toLocaleString()}</span></div>
            </div>
          </motion.section>

          <motion.section initial={playEntranceAnimation ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08 }} className="space-y-3">
            <div className="flex items-end justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">Members overview</p><h2 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900">Payer Amount</h2></div><span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-500">{members.length} members</span></div>
            <div className="space-y-3">
              {members.map((member, index) => {
                const perPersonCost = members.length > 0 ? totalCost / members.length : 0;
                const balanceAmount = member.amount - perPersonCost;
                const isCookingToday = member._id === getTodaysCookingMemberId();
                return (
                  <motion.div key={member._id} initial={playEntranceAnimation ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.05 }} whileHover={{ y: -3, boxShadow: '0 14px 28px rgba(15,23,42,.11)' }} onClick={() => setSelectedMember(member)} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/75 bg-gradient-to-br from-white/75 via-white/55 to-blue-50/55 p-3.5 shadow-[0_18px_38px_rgba(30,58,138,.18)] backdrop-blur-[24px] ring-1 ring-blue-100/50 transition-all">
                    <div className={`${member.color} flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl text-lg font-bold text-white shadow-sm`}>{member.profileImage ? <Image src={member.profileImage} alt={member.name} className="h-full w-full object-cover" /> : member.avatar}</div>
                    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="truncate text-sm font-bold text-slate-800">{member.name}</p>{isCookingToday && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700 ring-1 ring-amber-100">🍳 Cooking Day</span>}</div><p className="mt-1 text-[11px] text-slate-400">Contribution</p><p className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${balanceAmount >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{balanceAmount >= 0 ? 'Balance +₹' : 'Balance −₹'}{Math.abs(balanceAmount).toFixed(2)}</p></div>
                    <div className="text-right"><p className="text-[10px] font-medium text-slate-400">Paid</p><p className="mt-1 text-base font-extrabold text-slate-900 tabular-nums">₹{member.amount.toLocaleString()}</p></div>
                  </motion.div>
                );
              })}
              {members.length === 0 && <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-400">No members to show yet.</div>}
            </div>
          </motion.section>

          <motion.section initial={playEntranceAnimation ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }} className="overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-[0_5px_22px_rgba(15,23,42,.045)]">
            <div className="p-4 pb-3">
              <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-rose-500">Expense tracker</p><h2 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900">Cost History</h2></div><div className="rounded-2xl bg-rose-50 px-3 py-2 text-right"><p className="text-[9px] font-bold uppercase tracking-wider text-rose-400">Total spent</p><p className="text-base font-extrabold text-rose-700 tabular-nums">₹{totalCost.toLocaleString()}</p></div></div>
              <div className="relative mt-4"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={costSearch} onChange={(e) => setCostSearch(e.target.value)} placeholder="Search item or payer..." className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100" /></div>
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">{['All', 'Grocery', 'Water', 'Cooking', 'Other'].map((filter) => <button key={filter} onClick={() => setCostFilter(filter)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold transition-colors ${costFilter === filter ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>{filter}</button>)}</div>
            </div>
            <div className="border-t border-slate-100 px-4 py-2"><div className="mb-2 flex items-center justify-between text-[10px] font-medium text-slate-400"><span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" />Recent transactions</span><span>{costHistory.length} entries</span></div>
              <div className="space-y-1">
                {costHistory.filter((item) => {
                  const reason = String(item.reason || '').toLowerCase();
                  const query = `${reason} ${String(item.buyer || '').toLowerCase()} ${item.transactionDate || ''}`.toLowerCase();
                  const matchesSearch = query.includes(costSearch.toLowerCase());
                  const matchesFilter = costFilter === 'All' || (costFilter === 'Grocery' && /grocery|vegetable|fruit|market|ration|food/.test(reason)) || (costFilter === 'Water' && /water|aqua|can/.test(reason)) || (costFilter === 'Cooking' && /cooking|gas|cylinder/.test(reason)) || (costFilter === 'Other' && !/grocery|vegetable|fruit|market|ration|food|water|aqua|can|cooking|gas|cylinder/.test(reason));
                  return matchesSearch && matchesFilter;
                }).map((item, index) => {
                  const reason = String(item.reason || '').toLowerCase();
                  const isWater = /water|aqua|can/.test(reason);
                  const isFood = /grocery|vegetable|fruit|market|ration|food/.test(reason);
                  const isCooking = /cooking|gas|cylinder/.test(reason);
                  const ItemIcon = isWater ? Droplets : isFood ? ShoppingBasket : isCooking ? Utensils : Store;
                  const iconStyle = isWater ? 'bg-sky-50 text-sky-600' : isFood ? 'bg-emerald-50 text-emerald-600' : isCooking ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500';
                  return <motion.button type="button" key={item._id} initial={playEntranceAnimation ? { opacity: 0, x: -8 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: index * 0.03 }} whileHover={{ backgroundColor: '#F8FAFC' }} onClick={() => setSelectedEntry(item)} className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors">
                    <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${iconStyle}`}><ItemIcon className="h-[17px] w-[17px]" /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold text-slate-800">{item.reason || 'Room expense'}</span><span className="mt-1 block truncate text-[10px] text-slate-400">{item.transactionDate} · {item.buyer}</span></span>
                    <span className="text-right"><span className="block text-sm font-extrabold text-slate-900 tabular-nums">₹{Number(item.amount || 0).toLocaleString()}</span><span className="mt-1 block text-[9px] font-semibold text-slate-400">View details</span></span>
                  </motion.button>;
                })}
                {costHistory.filter((item) => {
                  const reason = String(item.reason || '').toLowerCase();
                  const query = `${reason} ${String(item.buyer || '').toLowerCase()} ${item.transactionDate || ''}`.toLowerCase();
                  return query.includes(costSearch.toLowerCase()) && (costFilter === 'All' || (costFilter === 'Grocery' && /grocery|vegetable|fruit|market|ration|food/.test(reason)) || (costFilter === 'Water' && /water|aqua|can/.test(reason)) || (costFilter === 'Cooking' && /cooking|gas|cylinder/.test(reason)) || (costFilter === 'Other' && !/grocery|vegetable|fruit|market|ration|food|water|aqua|can|cooking|gas|cylinder/.test(reason)));
                }).length === 0 && <div className="py-8 text-center"><Receipt className="mx-auto h-7 w-7 text-slate-300" /><p className="mt-2 text-xs font-semibold text-slate-500">No matching expenses</p><p className="mt-1 text-[10px] text-slate-400">Try another search or category.</p></div>}
              </div>
            </div>
          </motion.section>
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
