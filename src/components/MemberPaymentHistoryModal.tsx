import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, IndianRupee } from 'lucide-react';
import { Member, CostEntry } from '@/store/appStore';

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
  if (!member) return null;

  // Filter cost history for this member
  const memberPayments = costHistory.filter(
    (entry) => entry.buyer.toLowerCase() === member.name.toLowerCase()
  );

  const totalPaid = memberPayments.reduce((sum, entry) => sum + entry.amount, 0);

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
                <p className="text-sm text-gray-600 mb-2">Total Amount Paid</p>
                <p className="text-4xl font-bold text-green-600">₹{totalPaid.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-3">
                  {memberPayments.length} transaction{memberPayments.length !== 1 ? 's' : ''}
                </p>
              </motion.div>
            </div>

            {/* Payment List */}
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              {memberPayments.length > 0 ? (
                <div className="space-y-3">
                  {memberPayments.map((payment, index) => (
                    <motion.div
                      key={payment._id}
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
                            <p className="font-semibold text-gray-800">{payment.reason}</p>
                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{payment.transactionDate}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-green-600">₹{payment.amount}</p>
                        </div>
                      </div>
                      {payment.category && (
                        <div className="flex items-center gap-2">
                          <span className="inline-block bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-full">
                            {payment.category}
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
                  <p className="text-gray-600 font-medium">No payments yet</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {member.name} hasn't made any payments
                  </p>
                </motion.div>
              )}
            </div>

            {/* Footer Action */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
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
    </AnimatePresence>
  );
}
