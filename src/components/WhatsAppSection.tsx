import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useAppStore } from '@/store/appStore';

export default function WhatsAppSection() {
  const { members, getTotalContribution, getTotalCost } = useAppStore();

  const totalPaid = getTotalContribution();
  const totalCost = getTotalCost();
  const availableBalance = totalPaid - totalCost;

  // Generate WhatsApp message with live data
  const generateWhatsAppMessage = () => {
    let message = '𝗔𝘃𝗮𝗶𝗹𝗮𝗯𝗹𝗲 𝗮𝗺𝘁 = ₹' + availableBalance.toLocaleString() + '\n';
    message += '----------------------------------------------------\n';
    message += '𝗧𝗼𝘁𝗮𝗹 𝗰𝗼𝘀𝘁 = ₹' + totalCost.toLocaleString() + '\n';
    message += '----------------------------------------------------\n';
    message += '𝗧𝗼𝘁𝗮𝗹 𝗽𝗮𝗶𝗱 = ₹' + totalPaid.toLocaleString() + '\n';
    message += '----------------------------------------------------\n';

    // Add member details
    members.forEach((member) => {
      const perPersonCost = members.length > 0 ? totalCost / members.length : 0;
      const balanceAmount = member.amount - perPersonCost;
      const balanceSign = balanceAmount >= 0 ? '+' : '';
      message += `${member.name} paid = ₹${member.amount} (₹${balanceSign}${balanceAmount.toFixed(2)})\n`;
    });

    message += '----------------------------------------------------';
    return message;
  };

  // Open WhatsApp with pre-filled message
  const handleWhatsAppClick = () => {
    const message = generateWhatsAppMessage();
    const encodedMessage = encodeURIComponent(message);
    // Open WhatsApp with the message - user can select group/contact
    window.open(`https://wa.me/?text=${encodedMessage}`, '_blank');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full bg-white border-t border-gray-200 py-6"
    >
      <div className="max-w-[100rem] mx-auto px-6">

      </div>
    </motion.section>
  );
}
