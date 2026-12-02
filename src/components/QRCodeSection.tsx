import React from 'react';
import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { Image } from '@/components/ui/image';

export default function QRCodeSection() {
  const handleDownloadQR = () => {
    // Create a canvas element to download the QR code
    const link = document.createElement('a');
    link.href = 'https://static.wixstatic.com/media/848640_d3acf3399ce94ea8a42a3ef89a3acf6f~mv2.png?originWidth=192&originHeight=192';
    link.download = 'phonepe-qr-code.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="w-full bg-gradient-to-b from-blue-50 to-white py-12 px-4">
      <div className="max-w-[100rem] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 max-w-md mx-auto"
        >
          <div className="text-center space-y-6">
            <div>
              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
                PhonePe Payment
              </h2>
              <p className="text-sm text-gray-600">
                Scan the QR code to make payment via PhonePe
              </p>
            </div>

            {/* QR Code Image */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
              className="flex justify-center"
            >
              <div className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200">
                <Image
                  src="https://static.wixstatic.com/media/848640_4edd65cb92b047ff8c754d509c196e90~mv2.png?originWidth=192&originHeight=192"
                  alt="PhonePe QR Code"
                  width={200}
                  height={200}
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
