import { useState } from 'react';
import ContactMenu from '@/components/ContactMenu';
import DownloadReportModal from '@/components/DownloadReportModal';
import { useAppStore } from '@/store/appStore';

export default function Header() {
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const { members, costHistory, getTotalContribution, getTotalCost } = useAppStore();

  const totalContribution = getTotalContribution();
  const totalPaid = getTotalContribution();
  const totalCost = getTotalCost();
  const availableBalance = totalContribution - totalCost;

  return (
    <>
      <header className="w-full bg-blue-100 border-b border-blue-200 sticky top-0 z-30">
        <div className="max-w-[100rem] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <span className="font-paragraph text-lg font-semibold text-gray-800">Room No 602 Ration cost</span>
            <ContactMenu onDownloadClick={() => setShowDownloadModal(true)} />
          </div>
        </div>
      </header>

      {/* Download Report Modal */}
      <DownloadReportModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
        members={members}
        costHistory={costHistory}
        availableBalance={availableBalance}
        totalPaid={totalPaid}
        totalCost={totalCost}
      />
    </>
  );
}
