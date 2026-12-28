import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { isRoomAuthBackendConfigured, roomAuthRequest } from '@/lib/roomAuthApi';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  linkWithCredential,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import { collection, doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound, Home } from 'lucide-react';

const MASTER_ADMIN_UID = 'R7j9ckqQnYNQWFJI4ZvxOLGiQio2';
const roomKeyFor = (name: string) => name.trim().toLowerCase().replace(/\s+/g, '-');
const hashSecret = async (value: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
};
const googleProvider = () => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
};

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'create'>('login');
  const [checkingSession, setCheckingSession] = useState(true);
  const [networkUnavailable, setNetworkUnavailable] = useState(!navigator.onLine);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [roomName, setRoomName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [email, setEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preparingGoogle, setPreparingGoogle] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [roomDeactivated, setRoomDeactivated] = useState(false);
  const navigate = useNavigate();
  const activeGoogleUser = googleUser || (auth.currentUser?.providerData.some((item) => item.providerId === 'google.com') ? auth.currentUser : null);

  useEffect(() => {
    const handleOffline = () => {
      setNetworkUnavailable(true);
      setCheckingSession(false);
      setBusy(false);
      setError('No internet connection. Please check your network and try again.');
    };
    const handleOnline = () => {
      setNetworkUnavailable(false);
      setError('');
    };
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    const timeout = window.setTimeout(() => {
      if (checkingSession) {
        setCheckingSession(false);
        setNetworkUnavailable(true);
        setError('Connection is taking too long. Please check your internet and retry.');
      }
    }, 12000);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.clearTimeout(timeout);
    };
  }, [checkingSession]);

  useEffect(() => onAuthStateChanged(auth, async (user) => {
    if (!user) { setCheckingSession(false); return; }
    try {
      if (user.uid === MASTER_ADMIN_UID) {
        navigate('/master-admin', { replace: true });
        return;
      }
      const profile = await getDoc(doc(db, 'roomProfiles', user.uid));
      if (profile.exists()) {
        const roomId = String(profile.data().roomId || '');
        const room = await getDoc(doc(db, 'rooms', roomId));
        if (room.exists() && (room.data().status === 'deleted' || room.data().status === 'deactivated')) {
          await signOut(auth);
          setRoomDeactivated(true);
          setCheckingSession(false);
          return;
        }
        if (room.exists()) {
          if (user.email) {
            try { await roomAuthRequest('/register', { idToken: await user.getIdToken(), roomId }); }
            catch (syncError) { console.warn('[Room Cost] Secure Gmail mapping sync will retry later', syncError); }
          }
          navigate(`/room/${roomId}`, { replace: true });
          return;
        }
      }
    } catch (err) {
      console.error('[Room Cost] Could not restore saved session', err);
      const code = err && typeof err === 'object' && 'code' in err ? String((err as { code?: string }).code) : '';
      if (!navigator.onLine || code.includes('unavailable') || code.includes('network') || code.includes('timeout')) {
        setNetworkUnavailable(true);
        setError('No internet connection. Please check your network and try again.');
      }
    }
    setCheckingSession(false);
  }), [navigate]);

  const openRoomForUser = async (user: User) => {
    if (user.uid === MASTER_ADMIN_UID) {
      navigate('/master-admin', { replace: true });
      return true;
    }
    const profile = await getDoc(doc(db, 'roomProfiles', user.uid));
    if (!profile.exists()) return false;
    const roomId = String(profile.data().roomId || '');
    const room = await getDoc(doc(db, 'rooms', roomId));
    if (!room.exists() || room.data().status === 'deleted' || room.data().status === 'deactivated') {
      await signOut(auth);
      setRoomDeactivated(true);
      return true;
    }
    if (user.email) {
      try { await roomAuthRequest('/register', { idToken: await user.getIdToken(), roomId }); }
      catch (syncError) { console.warn('[Room Cost] Secure Gmail mapping sync will retry later', syncError); }
    }
    navigate(`/room/${roomId}`, { replace: true });
    return true;
  };

  const handleGoogle = async () => {
    setBusy(true); setError(''); setNotice('');
    try {
      const credential = await signInWithPopup(auth, googleProvider());
      // Keep the selected Google user immediately; do not wait for the profile lookup.
      setGoogleUser(credential.user);
      setPreparingGoogle(true);
      if (mode === 'login') setMode('create');
      const existingRoom = await openRoomForUser(credential.user);
      if (!existingRoom) {
        setNotice('Google account connected. Complete the Room details below to create your Room.');
      }
    } catch (err) {
      const code = err && typeof err === 'object' && 'code' in err ? String((err as { code?: string }).code) : '';
      if (code === 'auth/account-exists-with-different-credential') {
        setError('This Gmail already has a password account. Sign in with Gmail and Password first, then contact support to link Google securely.');
      } else if (code === 'auth/popup-closed-by-user') {
        setError('Google sign-in was cancelled. Please try again.');
      } else {
        setError(err instanceof Error ? err.message : 'Google sign-in could not be completed.');
      }
    } finally { setBusy(false); setPreparingGoogle(false); }
  };

  const handleEmailLogin = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(false); setError(''); setNotice(''); setFieldErrors({});
    const identifier = email.trim();
    const loginErrors: Record<string,string> = {};
    if (!identifier) loginErrors.email = 'Enter your Room Name or Gmail.';
    if (!loginPassword) loginErrors.loginPassword = 'Enter your password.';
    if (Object.keys(loginErrors).length) { setFieldErrors(loginErrors); return; }
    setBusy(true);
    try {
      const loginEmail = identifier.includes('@')
        ? identifier.toLowerCase()
        : (await roomAuthRequest<{ email: string }>('/login', { roomName: identifier, password: loginPassword })).email;
      const credential = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      if (credential.user.uid === MASTER_ADMIN_UID) {
        navigate('/master-admin', { replace: true });
        return;
      }
      const opened = await openRoomForUser(credential.user);
      if (!opened) {
        await signOut(auth);
        setFieldErrors({ email: 'No Room is linked to this Gmail. Choose Create Account to make a new Room.' });
      }
    } catch (err) {
      const code = err && typeof err === 'object' && 'code' in err ? String((err as { code?: string }).code) : '';
      setFieldErrors({ loginPassword: code.startsWith('auth/') ? 'The Room Name/Gmail or password is incorrect.' : (err instanceof Error ? err.message : 'Login failed. Please try again.') });
    } finally { setBusy(false); }
  };

  const handleCreateRoom = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setNotice(''); setFieldErrors({});
    const cleanName = roomName.trim().replace(/\s+/g, ' ');
    const selectedGoogleUser = googleUser || auth.currentUser;
    if (!selectedGoogleUser || !selectedGoogleUser.providerData.some((item) => item.providerId === 'google.com')) {
      setFieldErrors({ google: 'Your Google account session expired. Please select your Google account again.' }); return;
    }
    const validation: Record<string,string> = {};
    if (!/^[a-zA-Z0-9][a-zA-Z0-9 _-]{1,38}[a-zA-Z0-9]$/.test(cleanName)) {
      validation.roomName = 'Use 3–40 letters, numbers, spaces, hyphens, or underscores.';
    }
    if (password.length < 6) validation.password = 'Use at least 6 characters.';
    if (confirmPassword !== password) validation.confirmPassword = 'Passwords do not match.';
    if (adminPassword.length < 6) validation.adminPassword = 'Use at least 6 characters.';
    if (confirmAdminPassword !== adminPassword) validation.confirmAdminPassword = 'Passwords do not match.';
    if (!isRoomAuthBackendConfigured()) validation.roomName = 'Room service is temporarily unavailable. Please try again later.';
    const googleEmail = selectedGoogleUser.email;
    if (!googleEmail || !/^[^\s@]+@gmail\.com$/i.test(googleEmail)) {
      validation.google = 'Please choose a Google account with a Gmail address.';
    }
    if (Object.keys(validation).length) { setFieldErrors(validation); return; }
    setBusy(true);
    try {
      const availability = await roomAuthRequest<{ available: boolean }>('/check-room', { roomName: cleanName });
      if (!availability.available) throw new Error('This Room Name is already in use. Please choose another one.');
      const hasPasswordProvider = selectedGoogleUser.providerData.some((item) => item.providerId === 'password');
      if (hasPasswordProvider) {
        await updatePassword(selectedGoogleUser, password);
      } else {
        await linkWithCredential(selectedGoogleUser, EmailAuthProvider.credential(googleEmail, password));
      }
      const roomId = doc(collection(db, 'rooms')).id;
      const adminHash = await hashSecret(adminPassword);
      await runTransaction(db, async (tx) => {
        tx.set(doc(db, 'rooms', roomId), {
          name: cleanName,
          roomKey: roomKeyFor(cleanName),
          ownerUid: selectedGoogleUser.uid,
          memberUids: [selectedGoogleUser.uid],
          createdAt: serverTimestamp(),
          status: 'active',
        });
        tx.set(doc(db, 'roomProfiles', selectedGoogleUser.uid), {
          roomId,
          roomName: cleanName,
          role: 'owner',
          createdAt: serverTimestamp(),
        });
        tx.set(doc(db, 'roomAdminSecrets', roomId), { pinHash: adminHash, adminPasswordHash: adminHash });
      });
      await roomAuthRequest('/register', { idToken: await selectedGoogleUser.getIdToken(true), roomId });
      navigate(`/room/${roomId}`, { replace: true });
    } catch (err) {
      console.error('[Room Cost] Room creation failed', err);
      const code = err && typeof err === 'object' && 'code' in err ? String((err as { code?: string }).code) : '';
      const message = err instanceof Error ? err.message : 'Could not create the Room.';
      if (code === 'auth/credential-already-in-use' || code === 'auth/email-already-in-use') {
        setFieldErrors({ google: 'This Gmail is already connected to another sign-in account. Sign in to that account first.' });
      } else if (code === 'permission-denied' || message.toLowerCase().includes('permission')) {
        setFieldErrors({ roomName: 'Room creation was blocked by Firebase permissions. Please contact support.' });
      } else if (message.toLowerCase().includes('already in use')) {
        setFieldErrors({ roomName: message });
      } else {
        setFieldErrors({ roomName: `Could not create Room: ${message}` });
      }
    } finally { setBusy(false); }
  };

  const switchMode = (next: 'login' | 'create') => {
    setMode(next); setError(''); setNotice(''); setFieldErrors({});
    if (next === 'login') setGoogleUser(null);
  };

  if (networkUnavailable) return <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-sky-50 to-indigo-50 px-5 py-10 text-slate-800"><section role="alert" className="w-full max-w-sm rounded-3xl border border-sky-100 bg-white p-7 text-center shadow-xl"><div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sky-50 text-3xl">📶</div><h1 className="text-xl font-bold">No Internet Connection</h1><p className="mt-2 text-sm leading-6 text-slate-500">Please check your internet connection. Room Cost needs a connection to verify your login.</p><button type="button" onClick={() => window.location.reload()} disabled={!navigator.onLine} className="mt-6 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">Retry</button><p className="mt-3 text-xs text-slate-400">{navigator.onLine ? 'Connection detected. Tap Retry to continue.' : 'Waiting for your internet connection…'}</p></section></main>;

  if (checkingSession) return <main className="fixed inset-0 z-[9999] box-border h-[100svh] min-h-[100svh] w-full overflow-hidden bg-gradient-to-br from-white via-sky-50 to-indigo-50 flex flex-col items-center justify-center gap-5 p-6 text-center text-slate-800"><div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-cyan-200/30 blur-3xl"/><div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-violet-200/30 blur-3xl"/><div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-white/80 bg-white/70 shadow-[0_18px_55px_rgba(56,189,248,0.16)] backdrop-blur"><div className="absolute inset-4 rounded-full bg-cyan-300/20 blur-2xl"/><svg viewBox="0 0 160 125" role="img" aria-label="Animated shopping cart loading" className="relative h-32 w-32 overflow-visible" style={{filter:"drop-shadow(0 5px 9px rgba(14,165,233,.25))"}}><g fill="none" stroke="#0891B2" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><path d="M13 13H25L40 87H132"/><path d="M38 32H145L132 72H47Z"/><path d="M43 45H140M46 58H136"/><g className="origin-[59px_103px] animate-[spin_1.15s_linear_infinite]"><circle cx="59" cy="103" r="8" strokeWidth="4"/><path d="M59 98V108M54 103H64" strokeWidth="2.5"/></g><g className="origin-[116px_103px] animate-[spin_1.15s_linear_infinite]"><circle cx="116" cy="103" r="8" strokeWidth="4"/><path d="M116 98V108M111 103H121" strokeWidth="2.5"/></g></g></svg><span className="absolute -right-1 top-5 h-3 w-3 rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,.8)] animate-ping"/><span className="absolute -left-1 bottom-8 h-2.5 w-2.5 rounded-full bg-violet-400 animate-pulse"/></div><div className="relative space-y-2"><p className="text-lg font-bold tracking-wide text-slate-800">Getting your room ready...</p><p className="max-w-xs text-sm leading-6 text-slate-500">Loading your members, expenses and payments. Please wait 😊</p></div><div className="relative flex items-center gap-1.5" aria-hidden="true"><span className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce"/><span className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce [animation-delay:150ms]"/><span className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce [animation-delay:300ms]"/></div></main>;

  if (roomDeactivated) return <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-950 via-red-800 to-slate-950 px-5 py-10 text-white"><section role="alertdialog" aria-modal="true" className="w-full max-w-md overflow-hidden rounded-3xl bg-white text-center text-slate-800 shadow-2xl"><div className="bg-gradient-to-br from-red-600 to-red-800 px-6 py-8 text-white"><div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/30 bg-white/15 text-4xl">!</div><h1 className="text-2xl font-extrabold">Room Deactivated</h1></div><div className="px-6 py-7"><p className="mb-5 text-red-800">Your Room is currently unavailable. Please contact support.</p><a href="tel:+917086363614" className="block rounded-xl bg-red-600 px-5 py-4 font-bold text-white">Contact Support</a></div></section></main>;

  return <main className="auth-shell">
    <div className="auth-ambient auth-ambient-one" /><div className="auth-ambient auth-ambient-two" /><div className="auth-grid" />
    <div className="auth-layout auth-layout-simple">
      <div className="auth-brand auth-brand-simple"><div className="auth-brand-icon"><Home size={22} /></div><span>ROOM<span className="auth-brand-accent">COST</span></span></div>
      <motion.section className="auth-card-wrap" initial={{ opacity: 0, y: 24, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .65, delay: .12, ease: 'easeOut' }}>
        <div className="auth-card">
            <div className="auth-heading"><div className="auth-heading-icon"><LockKeyhole size={21} /></div><div><h2>{mode === 'login' ? 'Welcome back' : googleUser ? 'Create your Room' : 'Get started'}</h2><p>{mode === 'login' ? 'Sign in to continue to your space.' : googleUser ? 'Just a few details to set up your space.' : 'Choose your Google account to begin.'}</p></div></div>

          <div className="auth-tabs"><button type="button" onClick={() => switchMode('login')} className={mode === 'login' ? 'active' : ''}>Log in</button><button type="button" onClick={() => switchMode('create')} className={mode === 'create' ? 'active' : ''}>Create account</button></div>

          <AnimatePresence mode="wait">
            {mode === 'login' ? <motion.div key="login" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: .2 }}>
              <button type="button" onClick={handleGoogle} disabled={busy} className="auth-google-button"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.72 7.18l7.62 5.91c4.45-4.11 7.14-10.17 7.14-17.56Z" /><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" /></svg><span>Continue with Google</span><ArrowRight size={17} /></button>
              <div className="auth-divider"><span>OR USE ROOM NAME OR GMAIL</span></div>
              <form onSubmit={handleEmailLogin} className="auth-form">
                <label>Room Name or Gmail</label><div className="auth-input-wrap"><Mail size={17} /><input type="text" value={email} onChange={e => {setEmail(e.target.value);setFieldErrors(v=>({...v,email:''}));}} autoComplete="username" placeholder="Enter Room Name or Gmail" /></div>{fieldErrors.email&&<p className="-mt-2 text-xs font-medium text-red-600">{fieldErrors.email}</p>}
                <label>Password</label><div className="auth-input-wrap"><KeyRound size={17} /><input type={showPassword ? 'text' : 'password'} value={loginPassword} onChange={e => {setLoginPassword(e.target.value);setFieldErrors(v=>({...v,loginPassword:''}));}} autoComplete="current-password" placeholder="Enter your password" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{fieldErrors.loginPassword&&<p className="-mt-2 text-xs font-medium text-red-600">{fieldErrors.loginPassword}</p>}
                <div className="auth-forgot-row"><Link to="/forgot-password">Forgot password?</Link></div>
                <button disabled={busy} className={`auth-primary-button !transition-colors ${email.trim() && loginPassword ? '!bg-blue-600 !text-white hover:!bg-blue-700' : '!bg-slate-200 !text-slate-500'}`}>{busy ? <><span className="auth-spinner" /> Signing in…</> : <>Sign in securely <ArrowRight size={17} /></>}</button>
              </form>
            </motion.div> : <motion.div key="create" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: .2 }}>
              {preparingGoogle ? <div className="auth-google-preparing" role="status"><span className="auth-preparing-spinner" /><strong>Preparing your account…</strong><small>Connecting your Google account securely</small></div> : !activeGoogleUser ? <><button type="button" onClick={handleGoogle} disabled={busy} className="auth-google-button"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.72 7.18l7.62 5.91c4.45-4.11 7.14-10.17 7.14-17.56Z" /><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" /></svg><span>Continue with Google</span><ArrowRight size={17} /></button><p className="auth-google-hint">Your Gmail address is securely selected from Google. No manual email entry needed.</p></> : <form onSubmit={handleCreateRoom} className="auth-form auth-create-form">
                {fieldErrors.google&&<p className="mb-2 text-xs font-medium text-red-600">{fieldErrors.google}</p>}<div className="auth-google-selected"><div className="auth-google-avatar">{(activeGoogleUser.displayName || activeGoogleUser.email || 'G').charAt(0).toUpperCase()}</div><div><small>CONNECTED GOOGLE ACCOUNT</small><b>{activeGoogleUser.email}</b></div><button type="button" onClick={async () => { await signOut(auth); setGoogleUser(null); setNotice(''); }} aria-label="Change Google account">Change</button></div>
                <label>Room Name</label><div className="auth-input-wrap"><Home size={17} /><input value={roomName} onChange={e => {setRoomName(e.target.value);setFieldErrors(v=>({...v,roomName:''}));}} placeholder="Enter a Room Name" minLength={3} maxLength={40} /></div>{fieldErrors.roomName&&<p className="-mt-2 text-xs font-medium text-red-600">{fieldErrors.roomName}</p>}
                <label>Room Password</label><div className="auth-input-wrap"><KeyRound size={17} /><input type={showPassword ? 'text' : 'password'} value={password} onChange={e => {setPassword(e.target.value);setFieldErrors(v=>({...v,password:''}));}} autoComplete="new-password" placeholder="Create Room Password" /></div>{fieldErrors.password&&<p className="-mt-2 text-xs font-medium text-red-600">{fieldErrors.password}</p>}
                <label>Confirm Room Password</label><div className="auth-input-wrap"><CheckCircle2 size={17} /><input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => {setConfirmPassword(e.target.value);setFieldErrors(v=>({...v,confirmPassword:''}));}} placeholder="Re-enter Room Password" /></div>{fieldErrors.confirmPassword&&<p className="-mt-2 text-xs font-medium text-red-600">{fieldErrors.confirmPassword}</p>}
                <label>Admin Password</label><div className="auth-input-wrap"><ShieldCheck size={17} /><input type={showAdminPassword ? 'text' : 'password'} value={adminPassword} onChange={e => {setAdminPassword(e.target.value);setFieldErrors(v=>({...v,adminPassword:''}));}} placeholder="Create Admin Password" /><button type="button" onClick={() => setShowAdminPassword(v => !v)} aria-label="Toggle Admin Password visibility">{showAdminPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{fieldErrors.adminPassword&&<p className="-mt-2 text-xs font-medium text-red-600">{fieldErrors.adminPassword}</p>}
                <label>Confirm Admin Password</label><div className="auth-input-wrap"><CheckCircle2 size={17} /><input type={showAdminPassword ? 'text' : 'password'} value={confirmAdminPassword} onChange={e => {setConfirmAdminPassword(e.target.value);setFieldErrors(v=>({...v,confirmAdminPassword:''}));}} placeholder="Re-enter Admin Password" /></div>{fieldErrors.confirmAdminPassword&&<p className="-mt-2 text-xs font-medium text-red-600">{fieldErrors.confirmAdminPassword}</p>}
                <button disabled={busy} className={`auth-primary-button !transition-colors ${roomName.trim() && password.length>=6 && confirmPassword===password && adminPassword.length>=6 && confirmAdminPassword===adminPassword ? '!bg-blue-600 !text-white hover:!bg-blue-700' : '!bg-slate-200 !text-slate-500'}`}>{busy ? <><span className="auth-spinner" /> Creating your Room…</> : <>Create Room <ArrowRight size={17} /></>}</button>
              </form>}
            </motion.div>}
          </AnimatePresence>

          {notice && <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} role="status" className="auth-notice"><CheckCircle2 size={16} />{notice}</motion.p>}

        </div>
      </motion.section>
    </div>
  </main>;
}
