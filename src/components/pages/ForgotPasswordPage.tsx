import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { roomAuthRequest } from '@/lib/roomAuthApi';

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const findEmail = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(''); setMaskedEmail(''); setSent(false);
    try {
      const result = await roomAuthRequest<{ maskedEmail: string }>('/forgot-info', { identifier });
      setMaskedEmail(result.maskedEmail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Room not found. Please check the Room Name.');
    } finally { setBusy(false); }
  };

  const sendLink = async () => {
    setBusy(true); setError('');
    try {
      await roomAuthRequest('/forgot', { identifier });
      setSent(true);
    } catch {
      setError('Could not send the reset link. Please try again later.');
    } finally { setBusy(false); }
  };

  return <main className="flex min-h-screen items-center justify-center bg-blue-100 px-4 py-10 text-slate-800">
    <section className="w-full max-w-md rounded-3xl border border-white/80 bg-white/90 p-7 shadow-xl">
      <div className="mb-5 text-center"><div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-2xl">🔐</div><h1 className="text-2xl font-bold">Forgot Password</h1><p className="mt-2 text-sm text-slate-500">Enter your Room Name or Gmail. A password reset link will be sent to the registered Gmail address.</p></div>
      <form onSubmit={findEmail} className="space-y-3">
        <label className="block text-sm font-semibold">Room Name or Gmail</label>
        <input value={identifier} onChange={e=>{setIdentifier(e.target.value);setMaskedEmail('');setSent(false)}} required className="w-full rounded-xl border border-slate-200 p-3" placeholder="Enter Room Name or Gmail"/>
        <button disabled={busy} className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white disabled:opacity-60">{busy ? 'Please wait…' : 'Find Registered Gmail'}</button>
      </form>
      {maskedEmail && <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Registered Gmail</p>
        <p className="mt-1 break-all font-bold text-slate-800">{maskedEmail}</p>
        {!sent ? <button onClick={sendLink} disabled={busy} className="mt-4 w-full rounded-xl bg-green-600 py-3 font-bold text-white disabled:opacity-60">{busy ? 'Sending…' : 'Send Reset Link to This Email'}</button> : <div role="status" className="mt-3 space-y-3">
        <p className="text-sm font-semibold text-green-700">Password reset link has been sent to your registered Gmail address.</p>
        <p className="text-sm text-slate-600">Please check your Spam folder in Gmail if you don't see the password reset email in your Inbox.</p>
        <a href="https://mail.google.com/mail/u/0/#spam" target="_blank" rel="noopener noreferrer" className="block w-full rounded-xl border border-blue-200 bg-white py-3 text-center font-bold text-blue-700 hover:bg-blue-50">Open Spam Folder in Gmail</a>
      </div>}
      </div>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <p className="mt-6 text-center text-sm"><Link to="/" className="font-semibold text-blue-700 underline">← Back to Login</Link></p>
    </section>
  </main>;
}
