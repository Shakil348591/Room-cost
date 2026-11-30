import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, DollarSign, ArrowRight } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Image } from '@/components/ui/image';

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false);

  // Sample data for demonstration
  const sampleExpenses = [
    { id: 1, name: 'Rahul', amount: '₹600', date: '12 Nov' },
    { id: 2, name: 'Suresh', amount: '₹550', date: '13 Nov' },
    { id: 3, name: 'Amit', amount: '₹600', date: '14 Nov' },
    { id: 4, name: 'Deepak', amount: '₹500', date: '15 Nov' },
    { id: 5, name: 'Vikram', amount: '₹700', date: '16 Nov' },
    { id: 6, name: 'Manish', amount: '₹650', date: '17 Nov' },
  ];

  const totalContribution = 3230;
  const totalPaid = 4100;
  const totalCost = 1595;

  return (
    <div className="min-h-screen bg-background text-primary selection:bg-primary selection:text-background font-paragraph flex flex-col">
      <Header />

      {/* Main Layout Container */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Fixed Background Section - Left Side (Desktop) / Top (Mobile) */}
        <div className="w-full lg:w-1/2 lg:h-screen lg:overflow-hidden flex flex-col justify-between p-6 sm:p-8 lg:p-12 lg:fixed lg:left-0 lg:top-16">
          {/* Header Content */}
          <div className="flex flex-col justify-between h-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-2xl"
            >
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl leading-[0.9] tracking-tighter text-primary mb-4 sm:mb-6">
                Shared Expenses,<br />Clear Accounts
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-primary/80 max-w-xl leading-relaxed">
                Track shared expenses with your roommates, manage payments, and settle accounts effortlessly.
              </p>
            </motion.div>

            {/* Stats Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mt-8 sm:mt-12 lg:mt-0">
              {/* Left Column - Available Balance Card */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <div className="bg-white border border-primary/10 p-4 sm:p-6">
                  <h3 className="font-heading text-xs uppercase tracking-widest text-primary/60 mb-3">
                    Total Contribution
                  </h3>
                  <div className="space-y-2">
                    <p className="font-heading text-2xl sm:text-3xl text-primary">
                      ₹{totalContribution.toLocaleString()}
                    </p>
                    <p className="text-xs sm:text-sm text-primary/60">
                      Available Balance
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Middle Column - Payment History */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                <div className="bg-buttonbackground/40 border border-primary/10 p-4 sm:p-6">
                  <h3 className="font-heading text-xs uppercase tracking-widest text-primary/60 mb-3">
                    Payment History
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-primary/10">
                      <span className="text-xs font-semibold">6 Members</span>
                      <span className="text-xs text-primary/60">Active</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {sampleExpenses.slice(0, 2).map((expense) => (
                        <div
                          key={expense.id}
                          className="text-xs bg-primary/5 px-2 py-1 border border-primary/10"
                        >
                          {expense.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Right Column - Cost Summary */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="sm:col-span-2"
              >
                <div className="bg-yellow-50 border border-yellow-200 p-4 sm:p-6">
                  <h3 className="font-heading text-xs uppercase tracking-widest text-yellow-900/60 mb-3">
                    Cost Summary
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-yellow-900/70 block mb-1">Total Cost</span>
                      <span className="font-heading text-xl sm:text-2xl text-yellow-900">
                        ₹{totalCost.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-yellow-900/60 block mb-1">Total Paid</span>
                      <span className="text-sm sm:text-base font-semibold text-yellow-900">
                        ₹{totalPaid.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Scrollable Content Section - Right Side (Desktop) / Bottom (Mobile) */}
        <div className="w-full lg:w-1/2 lg:h-screen lg:overflow-y-auto lg:ml-auto">
          <div className="w-full lg:min-h-screen flex flex-col">
            {/* EXPENSE BREAKDOWN SECTION */}
            <section className="w-full py-12 sm:py-16 lg:py-20 px-6 sm:px-8 lg:px-12">
              <div className="max-w-2xl">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                  className="mb-8 sm:mb-12"
                >
                  <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl leading-tight mb-4">
                    Expense<br />Breakdown
                  </h2>
                  <div className="w-12 h-px bg-primary mb-4" />
                  <p className="text-base sm:text-lg text-primary/70">
                    Detailed view of all expenses and payments from your group.
                  </p>
                </motion.div>

                {/* Expense List */}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                  className="space-y-3 sm:space-y-4"
                >
                  {sampleExpenses.map((expense, index) => (
                    <motion.div
                      key={expense.id}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 sm:p-5 border border-primary/10 hover:border-primary/30 transition-colors"
                    >
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Users className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-primary text-sm sm:text-base truncate">{expense.name}</p>
                          <p className="text-xs sm:text-sm text-primary/60">{expense.date}</p>
                        </div>
                      </div>
                      <p className="font-heading text-lg sm:text-xl text-primary flex-shrink-0 ml-2">{expense.amount}</p>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </section>

            {/* STATS SECTION */}
            <section className="w-full bg-secondary text-secondary-foreground py-12 sm:py-16 lg:py-20 px-6 sm:px-8 lg:px-12">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.8 }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6 max-w-2xl"
              >
                {/* Stat 1 */}
                <div className="text-center sm:text-left">
                  <div className="flex sm:justify-start mb-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-secondary-foreground/10 flex items-center justify-center">
                      <Users className="w-6 h-6 sm:w-7 sm:h-7 text-secondary-foreground" />
                    </div>
                  </div>
                  <p className="font-heading text-3xl sm:text-4xl mb-2">6</p>
                  <p className="text-sm sm:text-base text-secondary-foreground/80">Active Members</p>
                </div>

                {/* Stat 2 */}
                <div className="text-center sm:text-left">
                  <div className="flex sm:justify-start mb-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-secondary-foreground/10 flex items-center justify-center">
                      <DollarSign className="w-6 h-6 sm:w-7 sm:h-7 text-secondary-foreground" />
                    </div>
                  </div>
                  <p className="font-heading text-3xl sm:text-4xl mb-2">₹{totalCost.toLocaleString()}</p>
                  <p className="text-sm sm:text-base text-secondary-foreground/80">Total Expenses</p>
                </div>

                {/* Stat 3 */}
                <div className="text-center sm:text-left">
                  <div className="flex sm:justify-start mb-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-secondary-foreground/10 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 sm:w-7 sm:h-7 text-secondary-foreground" />
                    </div>
                  </div>
                  <p className="font-heading text-3xl sm:text-4xl mb-2">₹{(totalCost / 6).toFixed(0)}</p>
                  <p className="text-sm sm:text-base text-secondary-foreground/80">Per Person Average</p>
                </div>
              </motion.div>
            </section>

            {/* CTA SECTION */}
            <section className="w-full py-12 sm:py-16 lg:py-20 px-6 sm:px-8 lg:px-12">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="text-center max-w-2xl"
              >
                <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl leading-tight mb-4 sm:mb-6">
                  Ready to Simplify<br />Your Shared Expenses?
                </h2>
                <p className="text-base sm:text-lg text-primary/70 mb-8">
                  Start tracking expenses with your group today.
                </p>
                <motion.button
                  whileHover={{ x: 8 }}
                  className="inline-flex items-center gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-primary text-primary-foreground font-semibold border border-primary hover:bg-primary/90 transition-colors text-sm sm:text-base"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.button>
              </motion.div>
            </section>

            {/* FEATURES SECTION */}
            <section className="w-full bg-buttonbackground/20 py-12 sm:py-16 lg:py-20 px-6 sm:px-8 lg:px-12">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="mb-8 sm:mb-12"
              >
                <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl leading-tight mb-4">
                  Key Features
                </h2>
                <div className="w-12 h-px bg-primary" />
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-2xl">
                {[
                  {
                    title: 'Real-time Tracking',
                    description: 'Add expenses instantly and see balances update in real-time across all members.',
                  },
                  {
                    title: 'Payment History',
                    description: 'Complete record of all payments and expenses with dates and member details.',
                  },
                  {
                    title: 'Settlement Made Easy',
                    description: 'Clear calculations show exactly who owes whom and how much.',
                  },
                  {
                    title: 'Multiple Members',
                    description: 'Support for unlimited group members in your shared expense tracking.',
                  },
                  {
                    title: 'Cost Breakdown',
                    description: 'Detailed breakdown of total costs and per-person averages.',
                  },
                  {
                    title: 'Simple Interface',
                    description: 'Intuitive design makes it easy for anyone to use without learning curve.',
                  },
                ].map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="p-4 sm:p-6 border border-primary/10 hover:border-primary/30 transition-colors"
                  >
                    <h3 className="font-heading text-base sm:text-lg mb-3 text-primary">{feature.title}</h3>
                    <p className="text-sm sm:text-base text-primary/70">{feature.description}</p>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Footer Spacing */}
            <div className="h-12 sm:h-16" />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
