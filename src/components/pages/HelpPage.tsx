import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle, ShieldAlert, LockKeyhole, CircleHelp, ClipboardList, Headset, Copy, ExternalLink } from 'lucide-react';

const SUPPORT_NUMBER = '+917086363614';
const WHATSAPP_URL = 'https://wa.me/917086363614?text=' + encodeURIComponent('Hello Room Cost Support, my Room has been deactivated. Please help me review this issue. Room Name: ');

export default function HelpPage() {
  const navigate = useNavigate();
  const copyNumber = async () => {
    try { await navigator.clipboard.writeText(SUPPORT_NUMBER); } catch { /* clipboard may be unavailable in some browsers */ }
  };
  const items = [
    { icon: ShieldAlert, title: 'Why is my Room deactivated?', body: 'A Room may be restricted by its administrator or by a security review. This prevents members from accessing the Room until the issue is reviewed.' },
    { icon: LockKeyhole, title: 'Is my Room data deleted?', body: 'No. Deactivation restricts access; it does not mean that your Room data has been deleted.' },
    { icon: ClipboardList, title: 'What should I send to support?', body: 'Share your Room name, the Gmail or Room login you use, a screenshot of this message, and a short explanation. Never share your password or OTP.' },
    { icon: CircleHelp, title: 'How can I get access again?', body: 'Contact support on WhatsApp and request a review. Access can be restored only after the reason for restriction has been checked.' },
  ];
  return <main className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50 to-orange-50 px-4 py-6 text-slate-800">
    <div className="mx-auto w-full max-w-lg">
      <button type="button" onClick={() => navigate(-1)} className="mb-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold shadow-sm"><ArrowLeft size={17}/> Back</button>
      <div className="mb-6 rounded-3xl bg-gradient-to-br from-red-700 to-red-900 p-6 text-white shadow-xl">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><Headset size={30}/></div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-100">Room Cost Assistance</p>
        <h1 className="mt-2 text-3xl font-extrabold">Help & Support</h1>
        <p className="mt-2 text-sm leading-6 text-red-100">Your Room access is restricted. Read the information below or contact our support team for a review.</p>
      </div>
      <section className="mb-5 rounded-2xl border border-green-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700"><MessageCircle size={26}/></span><div><h2 className="font-bold">Chat with us on WhatsApp</h2><p className="text-xs text-slate-500">Recommended · Message support directly</p></div></div>
        <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3.5 font-bold text-white"><MessageCircle size={19}/> Start WhatsApp Chat <ExternalLink size={16}/></a>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5"><span className="text-sm font-semibold tabular-nums">{SUPPORT_NUMBER}</span><button type="button" onClick={copyNumber} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700"><Copy size={14}/> Copy number</button></div>
      </section>
      <h2 className="mb-3 text-lg font-bold">Common questions</h2>
      <div className="space-y-3">{items.map(({icon:Icon,title,body})=><article key={title} className="rounded-2xl border border-white bg-white/90 p-4 shadow-sm"><div className="flex items-center gap-2 font-bold"><Icon size={19} className="text-red-600"/>{title}</div><p className="mt-2 text-sm leading-6 text-slate-600">{body}</p></article>)}</div>
      <p className="mt-5 text-center text-xs leading-5 text-slate-400">For your safety, never share your password, OTP, or account recovery codes with anyone.</p>
    </div>
  </main>;
}
