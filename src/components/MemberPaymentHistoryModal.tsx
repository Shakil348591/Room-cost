import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, IndianRupee, Plus, Trash2 } from 'lucide-react';
import { Member, CostEntry, useAppStore } from '@/store/appStore';
import { MemberTransactions } from '@/entities';

interface MemberPaymentHistoryModalProps {
  isOpen: boolean;
  member: Member | null;
  costHistory: CostEntry[];
  onClose: () => void;
}

export default function MemberPaymentHistoryModal({
  isOpen,
  member,
  costHistory,
  onClose,
}: MemberPaymentHistoryModalProps) {
  const [showAddMoneyFlow, setShowAddMoneyFlow] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeVerified, setCodeVerified] = useState(false);
  const [amountInput, setAmountInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { updateMemberAmount, memberTransactions, deleteMemberTransaction } = useAppStore();

  if (!member) return null;

  // Filter cost history for this member
  const memberPayments = costHistory.filter(
    (entry) => entry.buyer.toLowerCase() === member.name.toLowerCase()
  );

  // Filter member transactions for this member
  const memberHistory = memberTransactions.filter(
    (entry) => entry.memberId === member._id
  );

  // Calculate total balance: member's current amount (which includes all transactions)
  const totalBalance = member.amount;
  
  // For display purposes, show the sum of cost history for this member
  const totalPaid = memberPayments.reduce((sum, entry) => sum + entry.amount, 0);

  const handleVerifyCode = () => {
    setErrorMessage('');
    if (codeInput === '7086363614') {
      setCodeVerified(true);
      setCodeInput('');
    } else {
      setErrorMessage('Invalid code. Please try again.');
      setCodeInput('');
    }
  };

  const handleAddMoney = async () => {
    setErrorMessage('');
    const amount = parseFloat(amountInput);
    
    if (!amountInput || amount <= 0) {
      setErrorMessage('Please enter a valid amount');
      return;
    }

    setIsProcessing(true);
    try {
      // Update member amount AND add to member transactions with "Added to Bajar Mani" label
      await updateMemberAmount(member._id, amount, true);

      // Reset form
      setAmountInput('');
      setCodeVerified(false);
      setShowAddMoneyFlow(false);
    } catch (error) {
      setErrorMessage('Failed to add money. Please try again.');
      console.error('Error adding money:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    setDeletingId(transactionId);
    try {
      await deleteMemberTransaction(transactionId);
    } catch (error) {
      console.error('Error deleting transaction:', error);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-60 flex items-end z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full h-screen bg-white rounded-t-3xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200 p-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-4">
                <div
                  className={`${member.color} w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-md`}
                >
                  {member.avatar}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{member.name}</h2>
                  <p className="text-sm text-gray-600">Payment History</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 transition-colors p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Summary Card */}
            <div className="px-6 pt-6 pb-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200 shadow-sm"
              >
                <p className="text-sm text-gray-600 mb-2">Total Balance</p>
                <p className="text-4xl font-bold text-green-600">₹{totalBalance.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-3">
                  {memberHistory.length} transaction{memberHistory.length !== 1 ? 's' : ''}
                </p>
              </motion.div>
            </div>

            {/* Payment List */}
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              {memberHistory.length > 0 ? (
                <div className="space-y-3">
                  {memberHistory.map((transaction, index) => (
                    <motion.div
                      key={transaction._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="bg-blue-100 rounded-lg p-3">
                            <IndianRupee className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{transaction.transactionType}</p>
                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{new Date(transaction.transactionDate || '').toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-lg font-bold text-green-600">₹{transaction.amount}</p>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDeleteTransaction(transaction._id)}
                            disabled={deletingId === transaction._id}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors disabled:opacity-50"
                            title="Delete transaction"
                          >
                            <Trash2 className="w-5 h-5" />
                          </motion.button>
                        </div>
                      </div>
                      {transaction.notes && (
                        <div className="flex items-center gap-2">
                          <span className="inline-block bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-full">
                            {transaction.notes}
                          </span>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center h-64 text-center"
                >
                  <div className="bg-gray-100 rounded-full p-6 mb-4">
                    <IndianRupee className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-600 font-medium">No history yet</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {member.name}'s transactions will appear here
                  </p>
                </motion.div>
              )}
            </div>

            {/* Footer Action */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 space-y-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowAddMoneyFlow(true)}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Money
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3 px-4 rounded-xl transition-colors"
              >
                Close
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Add Money Modal */}
      <AnimatePresence>
        {showAddMoneyFlow && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
            onClick={() => setShowAddMoneyFlow(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-md w-full shadow-xl overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200 p-6 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800">Add Money</h3>
                <button
                  onClick={() => {
                    setShowAddMoneyFlow(false);
                    setCodeVerified(false);
                    setCodeInput('');
                    setAmountInput('');
                    setErrorMessage('');
                  }}
                  className="text-gray-500 hover:text-gray-700 transition-colors p-2 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                {!codeVerified ? (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Enter 10-Digit Code
                      </label>
                      <input
                        type="password"
                        value={codeInput}
                        onChange={(e) => setCodeInput(e.target.value.slice(0, 10))}
                        placeholder="Enter code"
                        maxLength={10}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                      <p className="text-xs text-gray-500 mt-2">
                        {codeInput.length}/10 digits
                      </p>
                    </div>

                    {errorMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm"
                      >
                        {errorMessage}
                      </motion.div>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleVerifyCode}
                      disabled={codeInput.length !== 10}
                      className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                    >
                      Verify Code
                    </motion.button>
                  </>
                ) : (
                  <>
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg text-sm text-green-700 font-semibold"
                    >
                      ✓ Code verified successfully
                    </motion.div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Amount to Add (₹)
                      </label>
                      <input
                        type="number"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        placeholder="Enter amount"
                        min="0"
                        step="1"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>

                    {errorMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm"
                      >
                        {errorMessage}
                      </motion.div>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleAddMoney}
                      disabled={isProcessing || !amountInput}
                      className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                    >
                      {isProcessing ? 'Processing...' : 'Add Money'}
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setCodeVerified(false);
                        setCodeInput('');
                        setAmountInput('');
                        setErrorMessage('');
                      }}
                      className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
                    >
                      Back
                    </motion.button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatePresence>
  );
}
