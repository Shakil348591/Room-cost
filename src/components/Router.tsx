import React from 'react';
import { createHashRouter, RouterProvider, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ScrollToTop } from '@/lib/scroll-to-top';
import ErrorPage from '@/integrations/errorHandlers/ErrorPage';
import AuthPage from '@/components/pages/AuthPage';
import ForgotPasswordPage from '@/components/pages/ForgotPasswordPage';
import RoomPage from '@/components/pages/RoomPage';
import RoomAdminPage from '@/components/pages/RoomAdminPage';
import MonthlyReportPage from '@/components/pages/MonthlyReportPage';
import MasterAdminPage from '@/components/pages/MasterAdminPage';
import BottomNavigation from '@/components/BottomNavigation';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

const RoomAccessGuard = ({ roomId, children }: { roomId: string; children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    if (!roomId || location.pathname.endsWith('/deactivated')) { setChecking(false); return; }
    let stopRoom: (() => void) | undefined;
    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopRoom?.();
      if (!user) { navigate('/', { replace: true }); return; }
      setChecking(true);
      stopRoom = onSnapshot(doc(db, 'rooms', roomId), (snapshot) => {
        if (!snapshot.exists()) { void signOut(auth); navigate('/', { replace: true }); return; }
        const status = snapshot.data().status;
        if (status === 'deactivated' || status === 'deleted') {
          navigate(`/room/${roomId}/deactivated`, { replace: true });
          void signOut(auth);
          return;
        }
        setChecking(false);
      }, (error) => {
        console.error('[Room Cost] Room status check failed', error);
        setChecking(false);
      });
    });
    return () => { stopAuth(); stopRoom?.(); };
  }, [roomId, location.pathname, navigate]);
  if (location.pathname.endsWith('/deactivated')) return <>{children}</>;
  if (checking) return <main className="fixed inset-0 z-[9999] box-border h-[100svh] min-h-[100svh] w-full overflow-hidden bg-gradient-to-br from-white via-sky-50 to-indigo-50 flex flex-col items-center justify-center gap-5 p-6 text-center text-slate-800"><div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-cyan-200/30 blur-3xl"/><div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-violet-200/30 blur-3xl"/><div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-white/80 bg-white/70 shadow-[0_18px_55px_rgba(56,189,248,0.16)] backdrop-blur"><div className="absolute inset-4 rounded-full bg-cyan-300/20 blur-2xl"/><svg viewBox="0 0 160 125" role="img" aria-label="Animated shopping cart loading" className="relative h-32 w-32 overflow-visible" style={{filter:"drop-shadow(0 5px 9px rgba(14,165,233,.25))"}}><g fill="none" stroke="#0891B2" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><path d="M13 13H25L40 87H132"/><path d="M38 32H145L132 72H47Z"/><path d="M43 45H140M46 58H136"/><g className="origin-[59px_103px] animate-[spin_1.15s_linear_infinite]"><circle cx="59" cy="103" r="8" strokeWidth="4"/><path d="M59 98V108M54 103H64" strokeWidth="2.5"/></g><g className="origin-[116px_103px] animate-[spin_1.15s_linear_infinite]"><circle cx="116" cy="103" r="8" strokeWidth="4"/><path d="M116 98V108M111 103H121" strokeWidth="2.5"/></g></g></svg><span className="absolute -right-1 top-5 h-3 w-3 rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,.8)] animate-ping"/><span className="absolute -left-1 bottom-8 h-2.5 w-2.5 rounded-full bg-violet-400 animate-pulse"/></div><div className="relative space-y-2"><p className="text-lg font-bold tracking-wide text-slate-800">Getting your room ready...</p><p className="max-w-xs text-sm leading-6 text-slate-500">Loading your members, expenses and payments. Please wait 😊</p></div><div className="relative flex items-center gap-1.5" aria-hidden="true"><span className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce"/><span className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce [animation-delay:150ms]"/><span className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce [animation-delay:300ms]"/></div></main>;
  return <>{children}</>;
};

const RoomDeactivatedPage = () => <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-red-950 via-red-800 to-slate-950 px-5 py-10 text-white"><section role="alertdialog" aria-modal="true" className="w-full max-w-md overflow-hidden rounded-3xl border border-red-200/20 bg-white text-center text-slate-800 shadow-2xl"><div className="bg-gradient-to-br from-red-600 to-red-800 px-6 py-8 text-white"><div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/30 bg-white/15 text-4xl shadow-inner">!</div><p className="text-xs font-bold uppercase tracking-[0.25em] text-red-100">Access restricted</p><h1 className="mt-2 text-2xl font-extrabold">Room Deactivated</h1></div><div className="px-6 py-7"><div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-5"><p className="text-lg font-bold leading-relaxed text-red-800">Your room is deactivated for security reason.</p><p className="mt-2 text-sm text-red-700">Please contact developer.</p></div><a href="tel:+917086363614" className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-4 font-bold text-white shadow-lg shadow-red-200">☎ Click to contact developer</a><p className="mt-4 text-xs text-slate-400">Room access is currently unavailable.</p></div></section></main>;

const Layout = () => {
  const location = useLocation();
  const showNavigation = location.pathname.startsWith('/room/') && !location.pathname.endsWith('/admin');
  const roomMatch = location.pathname.match(/^\/room\/([^/]+)/);
  const roomId = roomMatch?.[1] || '';
  const content = <Outlet />;
  return <><ScrollToTop />{roomId ? <RoomAccessGuard roomId={roomId}>{content}</RoomAccessGuard> : content}{showNavigation && !location.pathname.endsWith('/deactivated') && <BottomNavigation />}</>;
};

const router = createHashRouter([
  { path: '/', element: <Layout />, errorElement: <ErrorPage />, children: [
    { index: true, element: <AuthPage /> },
    { path: 'forgot-password', element: <ForgotPasswordPage /> },
    { path: 'room/:roomId/deactivated', element: <RoomDeactivatedPage /> },
    { path: 'room/:roomId', element: <RoomPage /> },
    { path: 'room/:roomId/admin', element: <RoomAdminPage /> },
    { path: 'room/:roomId/monthly-report', element: <MonthlyReportPage /> },
    { path: 'master-admin', element: <MasterAdminPage /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ]},
]);
export default function AppRouter(){return <RouterProvider router={router} />;}
