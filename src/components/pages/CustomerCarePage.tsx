import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { auth } from '@/lib/firebase';
import { Bot, Send, Sparkles, CircleHelp, Wallet, Bug, ShieldCheck } from 'lucide-react';

type ChatMessage = { id: number; role: 'user' | 'assistant'; text: string };
const WORKER_URL = 'https://room-cost-ai.shakilofficial348.workers.dev';

const suggestions = [
  { icon: Wallet, label: 'मेरा बैलेंस समझाओ', prompt: 'मेरा रूम बैलेंस कैसे समझूँ?' },
  { icon: CircleHelp, label: 'वेबसाइट कैसे इस्तेमाल करें?', prompt: 'मुझे Room Cost वेबसाइट इस्तेमाल करना सिखाओ।' },
  { icon: Bug, label: 'मुझे एक समस्या है', prompt: 'मुझे वेबसाइट में एक समस्या आ रही है।' },
];

export default function CustomerCarePage() {
  const { roomId = '' } = useParams();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');

  const sendMessage = async (value = draft) => {
    const text = value.trim();
    if (!text || loading) return;
    const user = auth.currentUser;
    if (!user) { setNotice('आपका लॉगिन सेशन खत्म हो गया है। दोबारा लॉगिन करें।'); return; }

    const history = messages.slice(-10).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', text: m.text }));
    setMessages(current => [...current, { id: Date.now(), role: 'user', text }]);
    setDraft('');
    setNotice('');
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ roomId, message: text, history }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI से जवाब नहीं मिला।');
      setMessages(current => [...current, { id: Date.now() + 1, role: 'assistant', text: data.reply }]);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'कनेक्शन में समस्या आई। दोबारा कोशिश करें।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100dvh-64px)] bg-[#F3F6FC] px-3 pb-28 pt-4 text-slate-800 sm:px-4">
      <section className="mx-auto flex min-h-[calc(100dvh-170px)] w-full max-w-2xl flex-col overflow-hidden rounded-[26px] border border-[#DCE5F2] bg-white shadow-[0_12px_35px_rgba(30,58,138,0.08)]">
        <header className="flex items-center gap-3 border-b border-slate-100 bg-white px-4 py-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-500 text-white shadow-md shadow-blue-200"><Bot size={25} /></div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold text-slate-900">Room Cost AI</h1>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500"><span className={`h-2 w-2 rounded-full ${loading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`} /> {loading ? 'जवाब तैयार हो रहा है...' : 'AI assistant · Online'}</p>
          </div>
          <div className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"><Sparkles size={13} className="mr-1 inline" /> AI Support</div>
        </header>
        <div className="flex-1 space-y-4 overflow-y-auto bg-[#F8FAFD] px-4 py-5">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700"><Bot size={18} /></div>
            <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-blue-100 bg-white px-4 py-3 shadow-sm">
              <p className="text-sm font-semibold text-slate-900">नमस्ते! मैं Room Cost AI हूँ। 👋</p>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">आप Room Cost वेबसाइट, खर्च, पेमेंट, बैलेंस या किसी समस्या के बारे में पूछ सकते हैं। मैं आपके रूम की जानकारी देखकर समझाऊँगा। मैं कोई डेटा बदल नहीं सकता।</p>
            </div>
          </div>
          {messages.map(message => (
            <div key={message.id} className={message.role === 'user' ? 'flex justify-end' : 'flex items-start gap-2.5'}>
              {message.role === 'assistant' && <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700"><Bot size={18} /></div>}
              <div className={message.role === 'user' ? 'max-w-[88%] rounded-2xl rounded-tr-md bg-gradient-to-br from-blue-700 to-indigo-600 px-4 py-3 text-sm leading-6 text-white shadow-sm' : 'max-w-[88%] rounded-2xl bg-white px-4 py-3 text-sm leading-6 text-slate-700 shadow-sm'}>{message.text}</div>
            </div>
          ))}
          {loading && <div className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" /> Room Cost AI जवाब लिख रहा है...</div>}
          {messages.length === 0 && <div className="pt-3"><p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400">आप ये पूछ सकते हैं</p><div className="grid gap-2 sm:grid-cols-3">{suggestions.map(item => { const Icon = item.icon; return <button key={item.label} type="button" onClick={() => void sendMessage(item.prompt)} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-left text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 active:scale-[0.98]"><Icon size={17} className="shrink-0 text-blue-600" />{item.label}</button>; })}</div></div>}
          {notice && <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800">{notice}</div>}
        </div>
        <form onSubmit={event => { event.preventDefault(); void sendMessage(); }} className="border-t border-slate-100 bg-white p-3">
          <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-2 transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
            <textarea value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage(); } }} rows={1} placeholder="अपना मैसेज यहाँ लिखें..." className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400" />
            <button type="submit" disabled={!draft.trim() || loading} aria-label="Send message" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-indigo-600 text-white shadow-md shadow-blue-200 transition hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"><Send size={17} /></button>
          </div>
          <p className="mt-2 flex items-center justify-center gap-1 text-[10px] text-slate-400"><ShieldCheck size={12} /> AI केवल जानकारी और सलाह देगा; वेबसाइट में खुद कोई बदलाव नहीं करेगा।</p>
        </form>
      </section>
    </main>
  );
}
