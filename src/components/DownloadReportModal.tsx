import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X } from 'lucide-react';

interface DownloadReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: any[];
  costHistory: any[];
  availableBalance: number;
  totalPaid: number;
  totalCost: number;
}

export default function DownloadReportModal({
  isOpen,
  onClose,
  members,
  costHistory,
  availableBalance,
  totalPaid,
  totalCost,
}: DownloadReportModalProps) {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = React.useState(false);

  // Get last 10 days of cost history
  const last10Days = costHistory.slice(0, 10);

  const handleDownload = () => {
    if (!reportRef.current) return;
    
    setIsDownloading(true);
    try {
      // Generate CSV content
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-IN');
      
      let csvContent = 'Cost Sharing Report\n';
      csvContent += `Generated on ${dateStr}\n\n`;
      
      csvContent += 'Available Balance\n';
      csvContent += `₹${availableBalance.toLocaleString()}\n\n`;
      
      csvContent += 'Member Contributions\n';
      csvContent += 'Member,Paid,Balance\n';
      
      members.forEach((member) => {
        const perPersonCost = members.length > 0 ? totalCost / members.length : 0;
        const balanceAmount = member.amount - perPersonCost;
        csvContent += `${member.name},₹${member.amount},${balanceAmount >= 0 ? '+' : ''}₹${balanceAmount.toFixed(2)}\n`;
      });
      
      csvContent += '\nTotal Paid\n';
      csvContent += `₹${totalPaid.toLocaleString()}\n\n`;
      
      csvContent += 'Cost History (Last 10 Days)\n';
      csvContent += 'Date,Buyer,Reason,Amount\n';
      
      costHistory.slice(0, 10).forEach((entry) => {
        csvContent += `${entry.transactionDate},${entry.buyer},${entry.reason},₹${entry.amount}\n`;
      });
      
      // Create and download CSV file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      const dateForFile = now.toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit' 
      }).replace(/\//g, '-');
      
      link.setAttribute('href', url);
      link.setAttribute('download', `Cost-Report-${dateForFile}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setIsDownloading(false);
    } catch (error) {
      alert('Error creating report. Please try again.');
      console.error('Error downloading report:', error);
      setIsDownloading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-lg"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Download Full Information</h2>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Hidden Report for Canvas Rendering */}
            <div
              ref={reportRef}
              className="hidden"
              style={{
                width: '210mm',
                height: '297mm',
                padding: '20mm',
                backgroundColor: '#ffffff',
                fontFamily: 'Arial, sans-serif',
              }}
            >
              {/* A4 Report Content */}
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                  <h1 style={{ fontSize: '32px', fontWeight: 'bold', margin: '0 0 10px 0', color: '#000' }}>
                    Cost Sharing Report
                  </h1>
                  <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>
                    Generated on {new Date().toLocaleDateString()}
                  </p>
                </div>

                {/* Available Balance */}
                <div style={{ marginBottom: '25px', padding: '15px', backgroundColor: '#f0f9ff', border: '2px solid #3b82f6', borderRadius: '8px' }}>
                  <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>Available Balance</p>
                  <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#000', margin: 0 }}>
                    ₹{availableBalance.toLocaleString()}
                  </p>
                </div>

                {/* Members Contribution */}
                <div style={{ marginBottom: '25px' }}>
                  <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#000' }}>
                    Member Contributions
                  </h2>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #d1d5db' }}>
                        <th style={{ padding: '8px', textAlign: 'left', fontWeight: 'bold' }}>Member</th>
                        <th style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold' }}>Paid</th>
                        <th style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold' }}>Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {members.map((member, idx) => {
                        const perPersonCost = members.length > 0 ? totalCost / members.length : 0;
                        const balanceAmount = member.amount - perPersonCost;
                        return (
                          <tr key={member._id} style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                            <td style={{ padding: '8px', textAlign: 'left' }}>{member.name}</td>
                            <td style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold', color: '#16a34a' }}>
                              ₹{member.amount}
                            </td>
                            <td style={{ padding: '8px', textAlign: 'right', color: balanceAmount >= 0 ? '#16a34a' : '#dc2626' }}>
                              {balanceAmount >= 0 ? '+' : ''}₹{balanceAmount.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Total Paid */}
                <div style={{ marginBottom: '25px', padding: '15px', backgroundColor: '#fef3c7', border: '2px solid #f59e0b', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#000', margin: 0 }}>Total Paid</p>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#000', margin: 0 }}>
                      ₹{totalPaid.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Cost History - Last 10 Days */}
                <div style={{ marginBottom: '25px', flex: 1 }}>
                  <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#000' }}>
                    Cost History (Last 10 Days)
                  </h2>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#fef3c7', borderBottom: '2px solid #f59e0b' }}>
                        <th style={{ padding: '6px', textAlign: 'left', fontWeight: 'bold' }}>Date</th>
                        <th style={{ padding: '6px', textAlign: 'left', fontWeight: 'bold' }}>Buyer</th>
                        <th style={{ padding: '6px', textAlign: 'left', fontWeight: 'bold' }}>Reason</th>
                        <th style={{ padding: '6px', textAlign: 'right', fontWeight: 'bold' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {last10Days.map((entry, idx) => (
                        <tr key={entry._id} style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: idx % 2 === 0 ? '#ffffff' : '#fafaf9' }}>
                          <td style={{ padding: '6px', textAlign: 'left' }}>{entry.transactionDate}</td>
                          <td style={{ padding: '6px', textAlign: 'left' }}>{entry.buyer}</td>
                          <td style={{ padding: '6px', textAlign: 'left' }}>{entry.reason}</td>
                          <td style={{ padding: '6px', textAlign: 'right', fontWeight: 'bold' }}>₹{entry.amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Footer */}
                <div style={{ textAlign: 'center', paddingTop: '20px', borderTop: '2px solid #d1d5db' }}>
                  <p style={{ fontSize: '12px', color: '#666', margin: '10px 0 0 0' }}>
                    Confirm by Shakil Ahmed
                  </p>
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-600 mb-3">Preview:</p>
              <div className="bg-white border border-gray-300 rounded p-4 text-sm max-h-64 overflow-y-auto">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-bold">Cost Sharing Report</h3>
                  <p className="text-xs text-gray-600">{new Date().toLocaleDateString()}</p>
                </div>
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-xs text-gray-600">Available Balance</p>
                  <p className="text-xl font-bold">₹{availableBalance.toLocaleString()}</p>
                </div>
                <div className="mb-4">
                  <p className="text-sm font-bold mb-2">Member Contributions</p>
                  <div className="space-y-1 text-xs">
                    {members.map((member) => {
                      const perPersonCost = members.length > 0 ? totalCost / members.length : 0;
                      const balanceAmount = member.amount - perPersonCost;
                      return (
                        <div key={member._id} className="flex justify-between">
                          <span>{member.name}</span>
                          <span className="font-semibold">₹{member.amount}</span>
                          <span className={balanceAmount >= 0 ? 'text-green-600' : 'text-red-600'}>
                            {balanceAmount >= 0 ? '+' : ''}₹{balanceAmount.toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <div className="flex justify-between items-center">
                    <p className="text-xs font-bold">Total Paid</p>
                    <p className="text-lg font-bold">₹{totalPaid.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Download Button with Stress Animation */}
            <motion.button
              animate={{
                scale: isDownloading ? [1, 1.05, 0.95, 1.05, 0.95, 1] : 1,
              }}
              transition={{
                duration: isDownloading ? 0.6 : 0.3,
                repeat: isDownloading ? Infinity : 0,
              }}
              onClick={handleDownload}
              disabled={isDownloading}
              className={`w-full font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors ${
                isDownloading
                  ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              <Download className="w-5 h-5" />
              {isDownloading ? 'Downloading...' : 'Download Now'}
            </motion.button>

            <button
              onClick={onClose}
              className="w-full mt-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Close
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
