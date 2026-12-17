import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll } from 'framer-motion';
import { X, LogOut, Copy, Check } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import QRCodeSection from '@/components/QRCodeSection';
import DownloadReportModal from '@/components/DownloadReportModal';
import MemberPaymentHistoryModal from '@/components/MemberPaymentHistoryModal';
import CostAddedSuccessAnimation from '@/components/CostAddedSuccessAnimation';
import { useAppStore } from '@/store/appStore';
import { useUserStore } from '@/store/userStore';
import { Image } from '@/components/ui/image';

export default function UserHomePage() {
  const { members, costHistory, addCostEntry, getTotalContribution, getTotalCost, updateMemberAmount, addMemberTransaction, loadMembers, loadCostHistory, loadMemberTransactions, loadCookingRotation, getTodaysCookingMemberId, startAutoRefresh, stopAutoRefresh } = useAppStore();
  const { currentUser, createUser, setCurrentUser, authenticateUser } = useUserStore();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [copiedField, setCopiedField] = useState<'userId' | 'password' | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [formData, setFormData] = useState({ memberId: '', amount: '', reason: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showCostSuccessAnimation, setShowCostSuccessAnimation] = useState(false);

  const containerRef = useRef(null);
  const { scrollY } = useScroll({ target: containerRef });

  // Load data on component mount and start auto-refresh
  useEffect(() => {
    if (isAuthenticated) {
      loadMembers();
      loadCostHistory();
      loadMemberTransactions();
      loadCookingRotation();
      startAutoRefresh();

      return () => {
        stopAutoRefresh();
      };
    }
  }, [isAuthenticated, loadMembers, loadCostHistory, loadMemberTransactions, loadCookingRotation, startAutoRefresh, stopAutoRefresh]);

  const handleCreateUser = () => {
    const user = createUser(newPassword);
    setNewPassword('');
    setShowCreateUser(false);
    setIsAuthenticated(true);
  };

  const handleLogin = () => {
    if (userId && password) {
      if (authenticateUser(userId, password)) {
        setIsAuthenticated(true);
        setUserId('');
        setPassword('');
        setAuthError('');
      } else {
        setAuthError('Invalid User ID or Password');
        setPassword('');
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    setUserId('');
    setPassword('');
    setAuthError('');
  };

  const handleCopyToClipboard = (text: string, field: 'userId' | 'password') => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const totalContribution = getTotalContribution();
  const totalPaid = getTotalContribution();
  const totalCost = getTotalCost();
  const availableBalance = totalContribution - totalCost;

  const handleAddCost = async () => {
    if (formData.memberId && formData.amount && formData.reason) {
      setIsSubmitting(true);
      const amount = parseInt(formData.amount);

      setFormData({ memberId: '', amount: '', reason: '' });
      setIsModalOpen(false);
      setShowCostSuccessAnimation(true);

      try {
        if (formData.memberId === 'bazar-money') {
          await addCostEntry({
            buyer: 'From bazar money',
            amount: amount,
            reason: formData.reason,
          });
        } else {
          const member = members.find(m => m._id === formData.memberId);

          await addCostEntry({
            buyer: member.name,
            amount: amount,
            reason: formData.reason,
          });

          await updateMemberAmount(formData.memberId, amount, false);

          await addMemberTransaction(
            formData.memberId,
            amount,
            'Cost Payment',
            `Paid for ${formData.reason}`
          );
        }
      } catch (error) {
        console.error('Error adding cost:', error);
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
    <div ref={containerRef} className="min-h-screen w-full bg-blue-100 text-gray-800 font-paragraph flex flex-col">
      <Header />
      {!isAuthenticated ? (
        <main className="flex-1 w-full px-4 py-6 sm:px-6 sm:py-8 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-2xl p-8 shadow-lg max-w-sm w-full"
          >
            {!showCreateUser ? (
              <>
                <div className="flex justify-center mb-6">
                  <div className="bg-blue-100 p-4 rounded-full">
                    <LogOut className="w-8 h-8 text-blue-600" />
                  </div>
                </div>

                <h1 className="text-2xl font-bold text-center text-gray-800 mb-2 font-heading">User Home</h1>
                <p className="text-center text-gray-600 mb-6">Sign in to your personal account</p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">User ID</label>
                    <input
                      type="text"
                      value={userId}
                      onChange={(e) => {
                        setUserId(e.target.value);
                        setAuthError('');
                      }}
                      placeholder="Enter your User ID"
                      className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setAuthError('');
                      }}
                      placeholder="Enter your password"
                      className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                    />
                  </div>

                  {authError && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 text-center"
                    >
                      {authError}
                    </motion.div>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleLogin}
                    disabled={!userId || !password}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Sign In
                  </motion.button>

                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">or</span>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowCreateUser(true)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Create New Account
                  </motion.button>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-center mb-6">
                  <div className="bg-green-100 p-4 rounded-full">
                    <Check className="w-8 h-8 text-green-600" />
                  </div>
                </div>

                <h1 className="text-2xl font-bold text-center text-gray-800 mb-2 font-heading">Create Account</h1>
                <p className="text-center text-gray-600 mb-6">Set a password for your account</p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter a password"
                      className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all"
                    />
                    <p className="text-xs text-gray-500 mt-2">Use at least 4 characters</p>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCreateUser}
                    disabled={newPassword.length < 4}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Create Account
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowCreateUser(false)}
                    className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Back
                  </motion.button>
                </div>
              </>
            )}
          </motion.div>
        </main>
      ) : (
        <main className="flex-1 w-full px-4 py-6 sm:px-6 sm:py-8 pb-24">
        <div className="w-full max-w-md mx-auto space-y-6">
          {/* User Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm opacity-90">Your User ID</p>
                <p className="text-lg font-bold font-mono">{currentUser?.userId}</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCopyToClipboard(currentUser?.userId || '', 'userId')}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 p-2 rounded-lg transition-all"
              >
                {copiedField === 'userId' ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </motion.button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Your Password</p>
                <p className="text-lg font-bold font-mono">••••••</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCopyToClipboard(currentUser?.password || '', 'password')}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 p-2 rounded-lg transition-all"
              >
                {copiedField === 'password' ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </motion.button>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLogout}
              className="w-full mt-6 bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </motion.button>
          </motion.div>

          {/* Total Contribution Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            whileHover={{ y: -4, boxShadow: '0 12px 24px rgba(0, 0, 0, 0.15)' }}
            className="rounded-2xl p-6 bg-[#ad895bff] flex items-center justify-between transition-all border-[#000000ff] border border-none shadow-[0px_1px_5px_0px_#000000] mix-blend-normal"
          >
            <div>
              <h3 className="text-sm mb-2 text-primary-foreground">Available Balance</h3>
              <p className="text-4xl font-bold text-secondary-foreground">₹{availableBalance.toLocaleString()}</p>
            </div>

            <div className="text-right text-xs text-secondary-foreground space-y-1">
              <div className="flex flex-col gap-1">
                <div>Total paid = ₹{totalPaid.toLocaleString()}</div>
                <div>Total cost = ₹{totalCost.toLocaleString()}</div>
                <div className="border-t border-secondary-foreground my-1"></div>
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

            <div className="space-y-3 mb-4">
              {members.map((member, index) => {
                const perPersonCost = members.length > 0 ? totalCost / members.length : 0;
                const balanceAmount = member.amount - perPersonCost;
                const todaysCookingMemberId = getTodaysCookingMemberId();
                const isCookingToday = member._id === todaysCookingMemberId;

                return (
                  <motion.div
                    key={member._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                    whileHover={{ x: 4, boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)' }}
                    onClick={() => setSelectedMember(member)}
                    className="rounded-lg p-4 shadow-sm flex flex-col transition-all cursor-pointer bg-white border border-dashed border-black"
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
                        <p className="text-xs text-gray-600 mt-1">[₹{balanceAmount >= 0 ? '+' : ''}{balanceAmount.toFixed(2)}]</p>
                      </div>
                    </div>
                    {isCookingToday && (
                      <motion.div
                        animate={{ opacity: [1, 0.4, 1] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                        className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full self-start mt-2 inline-block"
                      >
                        🍳 Cooking Day
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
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
              {costHistory.map((item, index) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  whileHover={{ backgroundColor: '#fef3c7', x: 4 }}
                  onClick={() => setSelectedEntry(item)}
                  className="flex items-center justify-between text-sm p-2 rounded cursor-pointer transition-all border-[#000000ff] border border-none"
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
      )}

      {isAuthenticated && (
        <>
      {/* Floating Add Cost Button */}
      <div className="fixed bottom-20 right-8 z-40">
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
      <CostAddedSuccessAnimation
        isVisible={showCostSuccessAnimation}
        onComplete={() => setShowCostSuccessAnimation(false)}
      />
      <DownloadReportModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
        members={members}
        costHistory={costHistory}
        availableBalance={availableBalance}
        totalPaid={totalPaid}
        totalCost={totalCost}
      />
      <MemberPaymentHistoryModal
        isOpen={!!selectedMember}
        member={selectedMember}
        costHistory={costHistory}
        onClose={() => setSelectedMember(null)}
      />
        </>
      )}
      <Footer />
    </div>
  );
}
