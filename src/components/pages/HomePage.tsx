import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function HomePage() {
  const [members] = useState([
    { id: 1, name: 'Rahul', amount: 600, avatar: 'R', color: 'bg-orange-400' },
    { id: 2, name: 'Suresh', amount: 550, avatar: 'S', color: 'bg-amber-400' },
    { id: 3, name: 'Amit', amount: 600, avatar: 'A', color: 'bg-blue-600' },
    { id: 4, name: 'Deepak', amount: 500, avatar: 'D', color: 'bg-gray-600' },
    { id: 5, name: 'Vikram', amount: 700, avatar: 'V', color: 'bg-gray-700' },
    { id: 6, name: 'Manish', amount: 650, avatar: 'M', color: 'bg-orange-600' },
  ]);

  const [costHistory] = useState([
    { id: 1, date: '12 Nov', buyer: 'Rahul', amount: 675 },
    { id: 2, date: '13 Nov', buyer: 'Suresh', amount: 445 },
    { id: 3, date: '14 Nov', buyer: 'Deepak', amount: 320 },
  ]);

  const totalContribution = 3230;
  const totalPaid = 4100;
  const totalCost = 1595;

  return (
    <div className="min-h-screen bg-blue-100 text-gray-800 font-paragraph flex flex-col">
      <Header />

      <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="max-w-md mx-auto space-y-6">
          {/* Total Contribution Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl p-6 shadow-sm"
          >
            <h2 className="text-sm font-medium text-gray-600 mb-4">Total Contribution</h2>
            <div>
              <h3 className="text-sm text-gray-500 mb-2">Available Balance</h3>
              <p className="text-4xl font-bold text-gray-800">₹{totalContribution.toLocaleString()}</p>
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
            <p className="text-xs text-gray-600">Market Payment History for 6 Members</p>

            {/* Member Avatars */}
            <div className="flex flex-wrap gap-3 mb-4">
              {members.map((member) => (
                <div key={member.id} className="flex flex-col items-center">
                  <div className={`${member.color} w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm mb-1`}>
                    {member.avatar}
                  </div>
                  <p className="text-xs text-gray-700 font-medium">{member.name}</p>
                  <p className="text-xs text-gray-600">₹{member.amount}</p>
                </div>
              ))}
            </div>

            {/* Total Paid Card */}
            <div className="bg-white rounded-lg p-4 flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Total Paid</span>
              <span className="text-lg font-bold text-gray-800">₹{totalPaid.toLocaleString()}</span>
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
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <span className="text-gray-700">
                    {item.date} • Bought by {item.buyer}
                  </span>
                  <span className={index === 0 ? 'text-gray-800 font-medium' : 'text-gray-600'}>
                    {index === 0 ? '₹' : '+ ₹'}{item.amount}
                  </span>
                </div>
              ))}
            </div>

            {/* Add Cost Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="mt-4 w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-full flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Cost
            </motion.button>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
