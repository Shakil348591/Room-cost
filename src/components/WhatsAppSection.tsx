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
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="text-center">
            <h3 className="font-heading text-lg font-semibold text-gray-800 mb-2">
              Share Update on WhatsApp
            </h3>
            <p className="font-paragraph text-sm text-gray-600 mb-4">
              Send live group data to WhatsApp with one click
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleWhatsAppClick}
            className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors shadow-md"
          >
            <MessageCircle className="w-5 h-5" />
            Share on WhatsApp
          </motion.button>

          {/* Preview of data that will be sent */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-4 w-full max-w-md bg-gray-50 rounded-lg p-4 border border-gray-200"
          >
            <p className="text-xs font-semibold text-gray-600 mb-3">Preview:</p>
            <div className="text-xs text-gray-700 font-paragraph whitespace-pre-wrap break-words max-h-48 overflow-y-auto">
              {generateWhatsAppMessage()}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
