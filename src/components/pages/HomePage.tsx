import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useAppStore } from '@/store/appStore';

export default function HomePage() {
  const { members, costHistory, addCostEntry, getTotalContribution, getTotalCost, updateMemberAmount, loadMembers, loadCostHistory, startAutoRefresh, stopAutoRefresh } = useAppStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [formData, setFormData] = useState({ memberId: '', amount: '', reason: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load data on component mount and start auto-refresh
  useEffect(() => {
    loadMembers();
    loadCostHistory();
    startAutoRefresh();

    // Cleanup: stop auto-refresh when component unmounts
    return () => {
      stopAutoRefresh();
    };
  }, []);

  const totalContribution = getTotalContribution();
  const totalPaid = getTotalContribution();
  const totalCost = getTotalCost();
  const availableBalance = totalContribution - totalCost;

  const handleAddCost = async () => {
    if (formData.memberId && formData.amount && formData.reason) {
      setIsSubmitting(true);
      const amount = parseInt(formData.amount);
      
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
          // Regular member payment
          const member = members.find(m => m._id === formData.memberId);
          
          // Add cost entry to CMS
          await addCostEntry({
            buyer: member.name,
            amount: amount,
            reason: formData.reason,
          });
          
          // Update member amount in CMS
          await updateMemberAmount(formData.memberId, amount);
        }
        
        setFormData({ memberId: '', amount: '', reason: '' });
        setIsModalOpen(false);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-blue-100 text-gray-800 font-paragraph flex flex-col">
      <Header />
      <main className="flex-1 w-full px-4 py-6 sm:px-6 sm:py-8 pb-24">
        <div className="w-full max-w-md mx-auto space-y-6">
          {/* Total Contribution Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl p-6 shadow-sm"
          >
            <div>
              <h3 className="text-sm text-gray-500 mb-2">Available Balance</h3>
              <p className="text-4xl font-bold text-gray-800">₹{availableBalance.toLocaleString()}</p>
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
              {members.map((member) => (
                <motion.div
                  key={member._id}
                  whileHover={{ x: 4 }}
                  className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 flex items-center justify-between transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className={`${member.color} w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm`}>
                      {member.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{member.name}</p>
                      <p className="text-xs text-gray-500">Paid</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-green-600">₹{member.amount}</p>
                </motion.div>
              ))}
            </div>
            {/* Total Paid Card */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 flex justify-between items-center border border-blue-100 shadow-sm"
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
            className="bg-yellow-50 rounded-lg p-4 border border-yellow-200"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-yellow-900">Cost • Total Cost History</h3>
              <span className="text-sm font-semibold text-red-600">= ₹{totalCost.toLocaleString()}</span>
            </div>

            <div className="space-y-3">
              {costHistory.map((item) => (
                <motion.div
                  key={item._id}
                  whileHover={{ backgroundColor: '#fef3c7' }}
                  onClick={() => setSelectedEntry(item)}
                  className="flex items-center justify-between text-sm p-2 rounded cursor-pointer transition-colors"
                >
                  <span className="text-gray-700">
                    {item.transactionDate} • {item.buyer}
                  </span>
                  <span className="text-gray-800 font-medium">₹{item.amount}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      {/* Floating Add Cost Button - Moved lower */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-20 right-8 bg-green-500 hover:bg-green-600 text-white rounded-full px-6 py-3 shadow-lg flex items-center justify-center gap-2 z-40 font-semibold text-sm"
      >
        Add Cost
      </motion.button>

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
              className="w-full bg-white rounded-t-2xl p-6 max-w-md mx-auto"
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
              className="bg-white rounded-2xl p-6 max-w-sm mx-auto shadow-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-800">Cost Details</h2>
                <button
                  onClick={() => setSelectedEntry(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Date</p>
                  <p className="text-sm font-semibold text-gray-800">{selectedEntry.transactionDate}</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Paid By</p>
                  <p className="text-sm font-semibold text-gray-800">{selectedEntry.buyer}</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Amount</p>
                  <p className="text-2xl font-bold text-green-600">₹{selectedEntry.amount}</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Reason/Item</p>
                  <p className="text-sm font-semibold text-gray-800">{selectedEntry.reason}</p>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedEntry(null)}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors mt-6"
                >
                  Close
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Real-Time Statistics Section - Above Footer */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full bg-gradient-to-r from-purple-50 to-pink-50 py-8 border-t border-purple-200"
      >
        <div className="max-w-[100rem] mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-heading font-bold text-gray-800 mb-2">Live Statistics</h2>
            <p className="text-sm text-gray-600">Updates automatically every second</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {/* Total Paid Card */}
            <motion.div
              key={`total-paid-${totalPaid}`}
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-purple-100"
            >
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Total Paid</p>
              <p className="text-3xl font-bold text-purple-600">₹{totalPaid.toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-2">by {members.length} members</p>
            </motion.div>

            {/* Total Cost Card */}
            <motion.div
              key={`total-cost-${totalCost}`}
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-red-100"
            >
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Total Spent</p>
              <p className="text-3xl font-bold text-red-600">₹{totalCost.toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-2">{costHistory.length} transactions</p>
            </motion.div>

            {/* Available Balance Card */}
            <motion.div
              key={`balance-${availableBalance}`}
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-green-100"
            >
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Balance</p>
              <p className="text-3xl font-bold text-green-600">₹{availableBalance.toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-2">remaining</p>
            </motion.div>
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
