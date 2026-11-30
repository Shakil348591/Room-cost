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
    <div className="min-h-screen bg-background text-primary selection:bg-primary selection:text-background font-paragraph">
      <Header />

      <main className="w-full flex flex-col">
        {/* HERO SECTION - Inspired by the expense tracker design */}
        <section className="relative w-full min-h-[85vh] pt-20 pb-16 flex flex-col justify-between overflow-hidden">
          <div className="w-full max-w-[120rem] mx-auto px-8 lg:px-16 z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-3xl"
            >
              <h1 className="font-heading text-6xl lg:text-8xl leading-[0.9] tracking-tighter text-primary mb-8">
                Shared Expenses,<br />Clear Accounts
              </h1>
              <p className="text-xl lg:text-2xl text-primary/80 max-w-2xl leading-relaxed">
                Track shared expenses with your roommates, manage payments, and settle accounts effortlessly. Perfect for hostels, shared apartments, and group living.
              </p>
            </motion.div>
          </div>

          {/* Main Content Grid - Inspired by the screenshot layout */}
          <div className="w-full max-w-[120rem] mx-auto px-8 lg:px-16 mt-20">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Available Balance Card */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="lg:col-span-1"
              >
                <div className="bg-white border border-primary/10 p-8 lg:p-10">
                  <h3 className="font-heading text-sm uppercase tracking-widest text-primary/60 mb-6">
                    Total Contribution
                  </h3>
                  <div className="space-y-4">
                    <p className="font-heading text-4xl lg:text-5xl text-primary">
                      ₹{totalContribution.toLocaleString()}
                    </p>
                    <p className="text-sm text-primary/60">
                      Available Balance across all members
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Middle Column - Payment History */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="lg:col-span-1"
              >
                <div className="bg-buttonbackground/40 border border-primary/10 p-8 lg:p-10">
                  <h3 className="font-heading text-sm uppercase tracking-widest text-primary/60 mb-6">
                    Payment History
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-primary/10">
                      <span className="text-sm font-semibold">6 Members</span>
                      <span className="text-xs text-primary/60">Active</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {sampleExpenses.slice(0, 3).map((expense) => (
                        <div
                          key={expense.id}
                          className="text-xs bg-primary/5 px-3 py-2 border border-primary/10"
                        >
                          {expense.name}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-primary/60 pt-2">
                      +3 more members
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Right Column - Cost Summary */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="lg:col-span-1"
              >
                <div className="bg-yellow-50 border border-yellow-200 p-8 lg:p-10">
                  <h3 className="font-heading text-sm uppercase tracking-widest text-yellow-900/60 mb-6">
                    Cost Summary
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-yellow-900/70">Total Cost</span>
                      <span className="font-heading text-2xl text-yellow-900">
                        ₹{totalCost.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-yellow-200">
                      <span className="text-xs text-yellow-900/60">Total Paid</span>
                      <span className="text-sm font-semibold text-yellow-900">
                        ₹{totalPaid.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* DIVIDER */}
        <div className="w-full max-w-[120rem] mx-auto px-8 lg:px-16">
          <div className="w-full h-px bg-primary/10" />
        </div>

        {/* EXPENSE BREAKDOWN SECTION */}
        <section className="w-full py-32 relative">
          <div className="max-w-[120rem] mx-auto px-8 lg:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
              {/* Section Title */}
              <div className="lg:col-span-4">
                <div className="sticky top-32">
                  <h2 className="font-heading text-5xl lg:text-6xl leading-tight mb-6">
                    Expense<br />Breakdown
                  </h2>
                  <div className="w-12 h-px bg-primary mb-6" />
                  <p className="text-lg text-primary/70">
                    Detailed view of all expenses and payments from your group.
                  </p>
                </div>
              </div>

              {/* Expense List */}
              <div className="lg:col-span-8">
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                  className="space-y-4"
                >
                  {sampleExpenses.map((expense, index) => (
                    <motion.div
                      key={expense.id}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      className="flex items-center justify-between p-6 border border-primary/10 hover:border-primary/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-primary">{expense.name}</p>
                          <p className="text-sm text-primary/60">{expense.date}</p>
                        </div>
                      </div>
                      <p className="font-heading text-xl text-primary">{expense.amount}</p>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* STATS SECTION */}
        <section className="w-full bg-secondary text-secondary-foreground py-32">
          <div className="max-w-[120rem] mx-auto px-8 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.8 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-12"
            >
              {/* Stat 1 */}
              <div className="text-center">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-secondary-foreground/10 flex items-center justify-center">
                    <Users className="w-8 h-8 text-secondary-foreground" />
                  </div>
                </div>
                <p className="font-heading text-5xl mb-3">6</p>
                <p className="text-lg text-secondary-foreground/80">Active Members</p>
              </div>

              {/* Stat 2 */}
              <div className="text-center">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-secondary-foreground/10 flex items-center justify-center">
                    <DollarSign className="w-8 h-8 text-secondary-foreground" />
                  </div>
                </div>
                <p className="font-heading text-5xl mb-3">₹{totalCost.toLocaleString()}</p>
                <p className="text-lg text-secondary-foreground/80">Total Expenses</p>
              </div>

              {/* Stat 3 */}
              <div className="text-center">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-secondary-foreground/10 flex items-center justify-center">
                    <TrendingUp className="w-8 h-8 text-secondary-foreground" />
                  </div>
                </div>
                <p className="font-heading text-5xl mb-3">₹{(totalCost / 6).toFixed(0)}</p>
                <p className="text-lg text-secondary-foreground/80">Per Person Average</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="w-full py-32 relative">
          <div className="max-w-[120rem] mx-auto px-8 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center max-w-3xl mx-auto"
            >
              <h2 className="font-heading text-5xl lg:text-6xl leading-tight mb-8">
                Ready to Simplify<br />Your Shared Expenses?
              </h2>
              <p className="text-xl text-primary/70 mb-12">
                Start tracking expenses with your group today. No more confusion about who owes whom.
              </p>
              <motion.button
                whileHover={{ x: 8 }}
                className="inline-flex items-center gap-3 px-8 py-4 bg-primary text-primary-foreground font-semibold border border-primary hover:bg-primary/90 transition-colors"
              >
                Get Started
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="w-full bg-buttonbackground/20 py-32">
          <div className="max-w-[120rem] mx-auto px-8 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="mb-16"
            >
              <h2 className="font-heading text-5xl lg:text-6xl leading-tight mb-6">
                Key Features
              </h2>
              <div className="w-12 h-px bg-primary" />
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                  className="p-8 border border-primary/10 hover:border-primary/30 transition-colors"
                >
                  <h3 className="font-heading text-xl mb-4 text-primary">{feature.title}</h3>
                  <p className="text-primary/70">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
