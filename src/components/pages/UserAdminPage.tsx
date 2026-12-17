import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2, Plus, Edit2, X, Upload, Lock, Calendar, IndianRupee, LogOut, Copy, Check } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CookingRotationManager from '@/components/CookingRotationManager';
import CostAddedSuccessAnimation from '@/components/CostAddedSuccessAnimation';
import { useAppStore, Member, CostEntry } from '@/store/appStore';
import { useUserStore } from '@/store/userStore';
import { MemberTransactions } from '@/entities';
import { Image } from '@/components/ui/image';

export default function UserAdminPage() {
  const { members, costHistory, resetAll, addMember, editMember, deleteMember, addCostEntry, editCostEntry, deleteCostEntry, loadMembers, loadCostHistory, memberTransactions, loadMemberTransactions, deleteMemberTransaction, updateMemberAmount } = useAppStore();
  const { currentUser, currentUserType, createUser, setCurrentUser, authenticateUser } = useUserStore();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<'initial' | 'create' | 'login-type' | 'login-user' | 'login-admin'>('initial');
  const [homeCode, setHomeCode] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [loginCode, setLoginCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [copiedField, setCopiedField] = useState<'userId' | 'homeCode' | 'adminCode' | null>(null);

  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [resetConfirmed, setResetConfirmed] = useState(false);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [formData, setFormData] = useState({ name: '', amount: '', color: 'bg-orange-400', instagram: '', phone: '', profileImage: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showCostForm, setShowCostForm] = useState(false);
  const [editingCostEntry, setEditingCostEntry] = useState<CostEntry | null>(null);
  const [costFormData, setCostFormData] = useState({ buyer: '', amount: '', reason: '', category: '' });
  const [showCostSuccessAnimation, setShowCostSuccessAnimation] = useState(false);

  const [deletingMemberId, setDeletingMemberId] = useState<string | null>(null);
  const [deletingCostEntryId, setDeletingCostEntryId] = useState<string | null>(null);
  const [deletingTransactionId, setDeletingTransactionId] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadMembers();
      loadCostHistory();
      loadMemberTransactions();
    }
  }, [isAuthenticated, loadMembers, loadCostHistory, loadMemberTransactions]);

  const handleCreateUser = () => {
    if (homeCode && adminCode) {
      createUser(homeCode, adminCode);
      setHomeCode('');
      setAdminCode('');
      setAuthMode('initial');
      setIsAuthenticated(true);
    }
  };

  const handleLoginUser = () => {
    if (loginCode) {
      if (authenticateUser(loginCode, 'user')) {
        setIsAuthenticated(true);
        setLoginCode('');
        setAuthError('');
        setAuthMode('initial');
      } else {
        setAuthError('Invalid Home Code');
        setLoginCode('');
      }
    }
  };

  const handleLoginAdmin = () => {
    if (loginCode) {
      if (authenticateUser(loginCode, 'admin')) {
        setIsAuthenticated(true);
        setLoginCode('');
        setAuthError('');
        setAuthMode('initial');
      } else {
        setAuthError('Invalid Admin Code');
        setLoginCode('');
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    setLoginCode('');
    setAuthError('');
    setAuthMode('initial');
  };

  const handleCopyToClipboard = (text: string, field: 'userId' | 'homeCode' | 'adminCode') => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const colors = ['bg-orange-400', 'bg-amber-400', 'bg-blue-600', 'bg-gray-600', 'bg-gray-700', 'bg-orange-600', 'bg-red-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500'];

  const handleResetAll = async () => {
    if (resetConfirmed) {
      await resetAll();
      setShowConfirmReset(false);
      setResetConfirmed(false);
    }
  };

  const handleAddOrEditMember = async () => {
    if (formData.name && formData.amount) {
      if (editingMember) {
        await editMember(editingMember._id, {
          name: formData.name,
          amount: parseInt(formData.amount),
          color: formData.color,
          avatar: formData.name.charAt(0).toUpperCase(),
          instagram: formData.instagram || undefined,
          phone: formData.phone || undefined,
          profileImage: formData.profileImage || undefined,
        });
        setEditingMember(null);
      } else {
        await addMember({
          name: formData.name,
          amount: parseInt(formData.amount),
          avatar: formData.name.charAt(0).toUpperCase(),
          color: formData.color,
          instagram: formData.instagram || undefined,
          phone: formData.phone || undefined,
          profileImage: formData.profileImage || undefined,
        });
      }
      setFormData({ name: '', amount: '', color: 'bg-orange-400', instagram: '', phone: '', profileImage: '' });
      setShowMemberForm(false);
    }
  };

  const handleEditMember = (member: Member) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      amount: member.amount.toString(),
      color: member.color,
      instagram: member.instagram || '',
      phone: member.phone || '',
      profileImage: member.profileImage || '',
    });
    setShowMemberForm(true);
  };

  const handleCancelForm = () => {
    setShowMemberForm(false);
    setEditingMember(null);
    setFormData({ name: '', amount: '', color: 'bg-orange-400', instagram: '', phone: '', profileImage: '' });
  };

  const handleAddOrEditCostEntry = async () => {
    if (costFormData.buyer && costFormData.amount && costFormData.reason) {
      const amount = parseInt(costFormData.amount);

      if (editingCostEntry) {
        const amountDifference = amount - editingCostEntry.amount;

        if (costFormData.buyer.toLowerCase() !== 'bazar' && costFormData.buyer.toLowerCase() !== 'from bazar money') {
          const member = members.find(m => m.name.toLowerCase() === costFormData.buyer.toLowerCase());
          if (member) {
            await editMember(member._id, {
              amount: member.amount + amountDifference,
            });
          }
        }

        await editCostEntry(editingCostEntry._id, {
          buyer: costFormData.buyer,
          amount: amount,
          reason: costFormData.reason,
          category: costFormData.category,
        });
        setEditingCostEntry(null);
      } else {
        if (costFormData.buyer.toLowerCase() !== 'bazar' && costFormData.buyer.toLowerCase() !== 'from bazar money') {
          const member = members.find(m => m.name.toLowerCase() === costFormData.buyer.toLowerCase());
          if (member) {
            await editMember(member._id, {
              amount: member.amount + amount,
            });
          }
        }

        await addCostEntry({
          buyer: costFormData.buyer,
          amount: amount,
          reason: costFormData.reason,
          category: costFormData.category,
        });

        setShowCostSuccessAnimation(true);
      }
      setCostFormData({ buyer: '', amount: '', reason: '', category: '' });
      setShowCostForm(false);
    }
  };

  const handleEditCostEntry = (entry: CostEntry) => {
    setEditingCostEntry(entry);
    setCostFormData({
      buyer: entry.buyer,
      amount: entry.amount.toString(),
      reason: entry.reason,
      category: entry.category || '',
    });
    setShowCostForm(true);
  };

  const handleCancelCostForm = () => {
    setShowCostForm(false);
    setEditingCostEntry(null);
    setCostFormData({ buyer: '', amount: '', reason: '', category: '' });
  };

  const handleConfirmDeleteMember = async () => {
    if (deletingMemberId) {
      await deleteMember(deletingMemberId);
      setDeletingMemberId(null);
    }
  };

  const handleConfirmDeleteCostEntry = async () => {
    if (deletingCostEntryId) {
      await deleteCostEntry(deletingCostEntryId);
      setDeletingCostEntryId(null);
    }
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    try {
      const transaction = memberTransactions.find(t => t._id === transactionId);
      if (transaction) {
        await updateMemberAmount(transaction.memberId, -transaction.amount, false);
        await deleteMemberTransaction(transactionId);
      }
    } catch (error) {
      console.error('Error deleting transaction:', error);
    } finally {
      setDeletingTransactionId(null);
    }
  };

  const getMemberToDelete = () => {
    return members.find(m => m._id === deletingMemberId);
  };

  const getCostEntryToDelete = () => {
    return costHistory.find(e => e._id === deletingCostEntryId);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setFormData({ ...formData, profileImage: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen w-full bg-blue-100 text-gray-800 font-paragraph flex flex-col">
        <Header />
        <main className="flex-1 w-full px-4 py-6 sm:px-6 sm:py-8 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-2xl p-8 shadow-lg max-w-sm w-full"
          >
            {authMode === 'initial' && (
              <>
                <div className="flex justify-center mb-6">
                  <div className="bg-blue-100 p-4 rounded-full">
                    <Lock className="w-8 h-8 text-blue-600" />
                  </div>
                </div>

                <h1 className="text-2xl font-bold text-center text-gray-800 mb-2 font-heading">User Admin</h1>
                <p className="text-center text-gray-600 mb-6">Create or login to your admin account</p>

                <div className="space-y-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setAuthMode('create')}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Create Account
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setAuthMode('login-type')}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Login
                  </motion.button>
                </div>
              </>
            )}

            {authMode === 'create' && (
              <>
                <div className="flex justify-center mb-6">
                  <div className="bg-green-100 p-4 rounded-full">
                    <Check className="w-8 h-8 text-green-600" />
                  </div>
                </div>

                <h1 className="text-2xl font-bold text-center text-gray-800 mb-2 font-heading">Create Account</h1>
                <p className="text-center text-gray-600 mb-6">Set your home and admin codes</p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Home Code</label>
                    <input
                      type="text"
                      value={homeCode}
                      onChange={(e) => setHomeCode(e.target.value)}
                      placeholder="Enter home code"
                      className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Admin Code</label>
                    <input
                      type="text"
                      value={adminCode}
                      onChange={(e) => setAdminCode(e.target.value)}
                      placeholder="Enter admin code"
                      className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all"
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCreateUser}
                    disabled={!homeCode || !adminCode}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Create Account
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setAuthMode('initial');
                      setHomeCode('');
                      setAdminCode('');
                    }}
                    className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Back
                  </motion.button>
                </div>
              </>
            )}

            {authMode === 'login-type' && (
              <>
                <div className="flex justify-center mb-6">
                  <div className="bg-blue-100 p-4 rounded-full">
                    <Lock className="w-8 h-8 text-blue-600" />
                  </div>
                </div>

                <h1 className="text-2xl font-bold text-center text-gray-800 mb-2 font-heading">Login</h1>
                <p className="text-center text-gray-600 mb-6">Choose login type</p>

                <div className="space-y-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setAuthMode('login-user')}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    User
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setAuthMode('login-admin')}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Admin
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setAuthMode('initial');
                      setAuthError('');
                    }}
                    className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Back
                  </motion.button>
                </div>
              </>
            )}

            {authMode === 'login-user' && (
              <>
                <div className="flex justify-center mb-6">
                  <div className="bg-blue-100 p-4 rounded-full">
                    <Lock className="w-8 h-8 text-blue-600" />
                  </div>
                </div>

                <h1 className="text-2xl font-bold text-center text-gray-800 mb-2 font-heading">User Login</h1>
                <p className="text-center text-gray-600 mb-6">Enter your home code</p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Home Code</label>
                    <input
                      type="text"
                      value={loginCode}
                      onChange={(e) => {
                        setLoginCode(e.target.value);
                        setAuthError('');
                      }}
                      placeholder="Enter your home code"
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
                    onClick={handleLoginUser}
                    disabled={!loginCode}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Login
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setAuthMode('login-type');
                      setLoginCode('');
                      setAuthError('');
                    }}
                    className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Back
                  </motion.button>
                </div>
              </>
            )}

            {authMode === 'login-admin' && (
              <>
                <div className="flex justify-center mb-6">
                  <div className="bg-purple-100 p-4 rounded-full">
                    <Lock className="w-8 h-8 text-purple-600" />
                  </div>
                </div>

                <h1 className="text-2xl font-bold text-center text-gray-800 mb-2 font-heading">Admin Login</h1>
                <p className="text-center text-gray-600 mb-6">Enter your admin code</p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Admin Code</label>
                    <input
                      type="text"
                      value={loginCode}
                      onChange={(e) => {
                        setLoginCode(e.target.value);
                        setAuthError('');
                      }}
                      placeholder="Enter your admin code"
                      className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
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
                    onClick={handleLoginAdmin}
                    disabled={!loginCode}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Login
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setAuthMode('login-type');
                      setLoginCode('');
                      setAuthError('');
                    }}
                    className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    Back
                  </motion.button>
                </div>
              </>
            )}
          </motion.div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-blue-100 text-gray-800 font-paragraph flex flex-col">
      <Header />
      <main className="flex-1 w-full px-4 py-6 sm:px-6 sm:py-8 pb-24">
        <div className="w-full max-w-2xl mx-auto space-y-6">
          {/* User Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className={`rounded-2xl p-6 text-white shadow-lg ${
              currentUserType === 'admin'
                ? 'bg-gradient-to-br from-purple-500 to-purple-600'
                : 'bg-gradient-to-br from-blue-500 to-blue-600'
            }`}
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

            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm opacity-90">Home Code</p>
                <p className="text-lg font-bold font-mono">••••••</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCopyToClipboard(currentUser?.homeCode || '', 'homeCode')}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 p-2 rounded-lg transition-all"
              >
                {copiedField === 'homeCode' ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </motion.button>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm opacity-90">Admin Code</p>
                <p className="text-lg font-bold font-mono">••••••</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCopyToClipboard(currentUser?.adminCode || '', 'adminCode')}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 p-2 rounded-lg transition-all"
              >
                {copiedField === 'adminCode' ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </motion.button>
            </div>

            <div className="text-sm opacity-90 mb-4">
              <p>Mode: <span className="font-bold">{currentUserType === 'admin' ? 'Admin' : 'User'}</span></p>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLogout}
              className="w-full bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </motion.button>
          </motion.div>

          <CostAddedSuccessAnimation
            isVisible={showCostSuccessAnimation}
            onComplete={() => setShowCostSuccessAnimation(false)}
          />

          <CookingRotationManager />

          {/* Members Management Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Members Management</h2>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setEditingMember(null);
                  setFormData({ name: '', amount: '', color: 'bg-orange-400', instagram: '', phone: '', profileImage: '' });
                  setShowMemberForm(true);
                }}
                className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Member
              </motion.button>
            </div>

            <div className="space-y-3">
              {members.length > 0 ? (
                members.map((member) => (
                  <motion.div
                    key={member._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`${member.color} w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm overflow-hidden`}>
                        {member.profileImage ? (
                          <Image src={member.profileImage} alt={member.name} className="w-full h-full object-cover" />
                        ) : (
                          member.avatar
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{member.name}</p>
                        <p className="text-sm text-gray-600">₹{member.amount}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleEditMember(member)}
                        className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setDeletingMemberId(member._id)}
                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No members added yet. Click "Add Member" to get started.</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Cost History Management Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="bg-white rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Cost History Management</h2>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setEditingCostEntry(null);
                  setCostFormData({ buyer: '', amount: '', reason: '', category: '' });
                  setShowCostForm(true);
                }}
                className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Entry
              </motion.button>
            </div>

            <div className="space-y-3">
              {costHistory.length > 0 ? (
                costHistory.map((entry) => (
                  <motion.div
                    key={entry._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">{entry.reason}</p>
                          <p className="text-sm text-gray-600">By: {entry.buyer}</p>
                          {entry.category && (
                            <p className="text-xs text-gray-500 mt-1">Category: {entry.category}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg text-gray-800">₹{entry.amount}</p>
                          {entry.transactionDate && (
                            <p className="text-xs text-gray-500">{new Date(entry.transactionDate).toLocaleDateString()}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleEditCostEntry(entry)}
                        className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setDeletingCostEntryId(entry._id)}
                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No cost entries yet. Click "Add Entry" to get started.</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Member Transactions Management Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Member Transactions</h2>
            </div>

            <div className="space-y-4">
              {members.length > 0 ? (
                members.map((member) => {
                  const memberTxns = memberTransactions.filter(t => t.memberId === member._id);
                  return (
                    <motion.div
                      key={member._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`${member.color} w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                            {member.avatar}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{member.name}</p>
                            <p className="text-xs text-gray-500">{memberTxns.length} transaction{memberTxns.length !== 1 ? 's' : ''}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg text-gray-800">₹{member.amount}</p>
                          <p className="text-xs text-gray-500">Current Balance</p>
                        </div>
                      </div>

                      {memberTxns.length > 0 ? (
                        <div className="space-y-2 bg-gray-50 rounded-lg p-3">
                          {memberTxns.map((txn) => (
                            <motion.div
                              key={txn._id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-100"
                            >
                              <div className="flex items-center gap-3 flex-1">
                                <div className="bg-blue-100 rounded-lg p-2">
                                  <IndianRupee className="w-4 h-4 text-blue-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-gray-800 truncate">{txn.transactionType}</p>
                                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                    <Calendar className="w-3 h-3" />
                                    <span>{new Date(txn.transactionDate || '').toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 ml-2">
                                <div className="text-right">
                                  <p className="text-sm font-bold text-green-600">₹{txn.amount}</p>
                                </div>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleDeleteTransaction(txn._id)}
                                  disabled={deletingTransactionId === txn._id}
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors disabled:opacity-50 flex-shrink-0"
                                  title="Delete transaction"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </motion.button>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-3 text-gray-500 text-sm">
                          No transactions yet
                        </div>
                      )}
                    </motion.div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No members added yet.</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Danger Zone Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="bg-white rounded-2xl p-6 shadow-sm"
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Danger Zone</h2>

            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-red-900 mb-1">Reset All Data</h3>
                    <p className="text-sm text-red-800 mb-4">
                      This action will permanently delete all members, cost history, and amounts. This cannot be undone.
                    </p>
                  </div>
                </div>
              </div>

              {!showConfirmReset ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowConfirmReset(true)}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-5 h-5" />
                  Reset All Data
                </motion.button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-3 bg-red-50 p-4 rounded-lg border border-red-200"
                >
                  <p className="text-sm font-semibold text-red-900">
                    Are you absolutely sure? This will:
                  </p>
                  <ul className="text-sm text-red-800 space-y-1 ml-4 list-disc">
                    <li>Delete all members</li>
                    <li>Delete all cost history</li>
                    <li>Reset all amounts to zero</li>
                    <li>Clear all data permanently</li>
                  </ul>

                  <div className="flex items-center gap-2 mt-4 p-3 bg-white rounded border border-red-300">
                    <input
                      type="checkbox"
                      id="confirm-reset"
                      checked={resetConfirmed}
                      onChange={(e) => setResetConfirmed(e.target.checked)}
                      className="w-4 h-4 cursor-pointer"
                    />
                    <label htmlFor="confirm-reset" className="text-sm text-gray-700 cursor-pointer">
                      I understand and want to reset everything
                    </label>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setShowConfirmReset(false);
                        setResetConfirmed(false);
                      }}
                      className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleResetAll}
                      disabled={!resetConfirmed}
                      className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                      Reset Everything
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </main>

      {/* Member Form Modal */}
      <AnimatePresence>
        {showMemberForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50"
            onClick={handleCancelForm}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-2xl p-6 max-w-md mx-auto max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-800">
                  {editingMember ? 'Edit Member' : 'Add New Member'}
                </h2>
                <button
                  onClick={handleCancelForm}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Profile Image (Optional)</label>
                  <div className="flex flex-col gap-3">
                    {formData.profileImage && (
                      <div className="relative w-24 h-24 rounded-lg overflow-hidden border-2 border-gray-300">
                        <Image src={formData.profileImage} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          onClick={() => setFormData({ ...formData, profileImage: '' })}
                          className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-gray-300 rounded-lg p-3 flex items-center justify-center gap-2 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      <span className="text-sm font-medium">Upload Image</span>
                    </motion.button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter member name"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Avatar Color</label>
                  <div className="grid grid-cols-5 gap-2">
                    {colors.map((color) => (
                      <motion.button
                        key={color}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setFormData({ ...formData, color })}
                        className={`${color} w-10 h-10 rounded-full border-2 transition-all ${
                          formData.color === color ? 'border-gray-800' : 'border-transparent'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Instagram ID (Optional)</label>
                  <input
                    type="text"
                    value={formData.instagram}
                    onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                    placeholder="e.g., username or @username"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number (Optional)</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g., +1 (555) 123-4567"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddOrEditMember}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors mt-6"
                >
                  {editingMember ? 'Update Member' : 'Add Member'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cost Entry Form Modal */}
      <AnimatePresence>
        {showCostForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50"
            onClick={handleCancelCostForm}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-2xl p-6 max-w-2xl mx-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-800">
                  {editingCostEntry ? 'Edit Cost Entry' : 'Add New Cost Entry'}
                </h2>
                <button
                  onClick={handleCancelCostForm}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Buyer Name</label>
                  <input
                    type="text"
                    value={costFormData.buyer}
                    onChange={(e) => setCostFormData({ ...costFormData, buyer: e.target.value })}
                    placeholder="Enter buyer name"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
                  <input
                    type="number"
                    value={costFormData.amount}
                    onChange={(e) => setCostFormData({ ...costFormData, amount: e.target.value })}
                    placeholder="Enter amount"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reason</label>
                  <input
                    type="text"
                    value={costFormData.reason}
                    onChange={(e) => setCostFormData({ ...costFormData, reason: e.target.value })}
                    placeholder="Enter reason"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category (Optional)</label>
                  <input
                    type="text"
                    value={costFormData.category}
                    onChange={(e) => setCostFormData({ ...costFormData, category: e.target.value })}
                    placeholder="Enter category"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddOrEditCostEntry}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors mt-6"
                >
                  {editingCostEntry ? 'Update Entry' : 'Add Entry'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Member Confirmation Modal */}
      <AnimatePresence>
        {deletingMemberId && getMemberToDelete() && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setDeletingMemberId(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-sm mx-auto"
            >
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <h2 className="text-lg font-semibold text-gray-800">Delete Member?</h2>
              </div>

              <p className="text-gray-600 mb-2">
                Are you sure you want to delete <span className="font-semibold">{getMemberToDelete()?.name}</span>?
              </p>
              <p className="text-sm text-gray-500 mb-6">
                This action cannot be undone.
              </p>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setDeletingMemberId(null)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleConfirmDeleteMember}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Delete
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Cost Entry Confirmation Modal */}
      <AnimatePresence>
        {deletingCostEntryId && getCostEntryToDelete() && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setDeletingCostEntryId(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-sm mx-auto"
            >
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <h2 className="text-lg font-semibold text-gray-800">Delete Entry?</h2>
              </div>

              <p className="text-gray-600 mb-2">
                Are you sure you want to delete <span className="font-semibold">{getCostEntryToDelete()?.reason}</span>?
              </p>
              <p className="text-sm text-gray-500 mb-2">
                Amount: ₹{getCostEntryToDelete()?.amount}
              </p>
              <p className="text-sm text-gray-500 mb-6">
                This action cannot be undone.
              </p>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setDeletingCostEntryId(null)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleConfirmDeleteCostEntry}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Delete
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Transaction Confirmation Modal */}
      <AnimatePresence>
        {deletingTransactionId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setDeletingTransactionId(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-sm mx-auto"
            >
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <h2 className="text-lg font-semibold text-gray-800">Delete Transaction?</h2>
              </div>

              <p className="text-gray-600 mb-6">
                Are you sure you want to delete this transaction? This action cannot be undone.
              </p>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setDeletingTransactionId(null)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleDeleteTransaction(deletingTransactionId)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Delete
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
