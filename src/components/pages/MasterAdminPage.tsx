import React from 'react';

const workflowUrl = 'https://github.com/Shakil348591/Room-cost/actions/workflows/master-admin.yml';
const setupUrl = 'https://github.com/Shakil348591/Room-cost/blob/main/MASTER_ADMIN_SETUP.md';

export default function MasterAdminPage() {
  return <main className="min-h-screen bg-blue-100 px-4 py-8 text-slate-800">
    <div className="mx-auto max-w-2xl">
      <header className="mb-6 rounded-2xl bg-white p-5 shadow">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Free secure access</p>
        <h1 className="mt-1 text-2xl font-bold">Master Admin</h1>
        <p className="mt-2 text-sm text-slate-600">Room की सूची देखना और किसी एक Room को हमेशा के लिए हटाना GitHub के सुरक्षित Actions पैनल से होगा। Firebase में कोई Paid Cloud Function इस्तेमाल नहीं होगा।</p>
      </header>

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow">
        <div>
          <h2 className="font-bold">पहली बार सेटअप</h2>
          <p className="mt-1 text-sm text-slate-600">पहले GitHub Repository में FIREBASE_SERVICE_ACCOUNT_JSON Secret जोड़ना जरूरी है। Secret के बिना कोई Firebase डेटा नहीं पढ़ा या बदला जाएगा।</p>
          <a href={setupUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold text-blue-700 underline">Free setup instructions खोलें</a>
        </div>
        <div className="border-t pt-4">
          <h2 className="font-bold">Room Manager चलाएँ</h2>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-600">
            <li>GitHub Actions खोलकर <b>Master Admin - Room Manager</b> चुनें।</li>
            <li>पहले <b>list</b> चलाकर Room Name और Room ID देखें।</li>
            <li>किसी Room को हटाना हो तो दोबारा workflow चलाकर <b>delete</b> चुनें, Room ID और उसका exact नाम लिखें।</li>
            <li>Delete केवल GitHub पर workflow run करने की अनुमति वाले व्यक्ति द्वारा शुरू होगा।</li>
          </ol>
          <a href={workflowUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-3 font-bold text-white shadow hover:bg-blue-700">Open GitHub Room Manager</a>
        </div>
      </section>

      <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">ध्यान दें: Room Delete स्थायी है। सही Room ID और exact Room Name दोनों देने पर ही workflow deletion करेगा। अभी इस पेज को खोलने से कोई डेटा डिलीट नहीं होता।</p>
    </div>
  </main>;
}
