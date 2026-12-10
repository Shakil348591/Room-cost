import React from 'react';
import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { Image } from '@/components/ui/image';

export default function QRCodeSection() {
  const handleDownloadQR = async () => {
    try {
      const response = await fetch('https://static.wixstatic.com/media/848640_927ba4303fb74f39ba83f51ed98c7886~mv2.jpeg');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'phonepe-qr-code.jpeg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <section className="w-full from-blue-50 to-white py-12 px-4 bg-[#dbebffff]">
      <div className="max-w-[100rem] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="rounded-2xl p-8 shadow-sm max-w-md mx-auto bg-[#dbebffff] border-black border border-none"
        >
          <div className="text-center space-y-6">
            <div>
              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">Bazar Bank Qr Code</h2>

            </div>

            {/* QR Code Image */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
              className="flex justify-center"
            >
              <div className="p-6 bg-primary-foreground rounded-[50px] border-[5px] border-solid border-black">
                <Image
                  src="https://static.wixstatic.com/media/848640_927ba4303fb74f39ba83f51ed98c7886~mv2.jpeg"
                  alt="PhonePe QR Code"
                  width={320}
                  height={320}
                  className="rounded-lg"
                />
              </div>
            </motion.div>

            {/* Download Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleDownloadQR}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <Download className="w-5 h-5" />
              Download Now
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
