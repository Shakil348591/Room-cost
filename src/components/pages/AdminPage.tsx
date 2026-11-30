import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Trash2 } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function AdminPage() {
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [resetConfirmed, setResetConfirmed] = useState(false);

  const handleResetAll = () => {
    if (resetConfirmed) {
      // Clear all data from localStorage or state management
      localStorage.clear();
      // Reload page to reset everything
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen w-full bg-blue-100 text-gray-800 font-paragraph flex flex-col">
      <Header />
      <main className="flex-1 w-full px-4 py-6 sm:px-6 sm:py-8">
        <div className="w-full max-w-md mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl p-6 shadow-sm"
          >
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Panel</h1>

            {/* Reset Section */}
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-red-900 mb-1">Danger Zone</h3>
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

            {/* Info Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-8 pt-6 border-t border-gray-200"
            >
              <h3 className="font-semibold text-gray-800 mb-3">Admin Information</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Only admins can access this page</p>
                <p>• Use this panel to manage all data</p>
                <p>• Reset will clear everything and require re-adding all members</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
