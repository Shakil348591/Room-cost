import React from 'react';
import { createHashRouter, RouterProvider, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ScrollToTop } from '@/lib/scroll-to-top';
import ErrorPage from '@/integrations/errorHandlers/ErrorPage';
import AuthPage from '@/components/pages/AuthPage';
import WelcomePage, { WELCOME_SEEN_KEY } from '@/components/pages/WelcomePage';
import ForgotPasswordPage from '@/components/pages/ForgotPasswordPage';
import RoomPage from '@/components/pages/RoomPage';
import RoomAdminPage from '@/components/pages/RoomAdminPage';
import MonthlyReportPage from '@/components/pages/MonthlyReportPage';
import MorePage from '@/components/pages/MorePage';
import NotificationsPage from '@/components/pages/NotificationsPage';
import MasterAdminPage from '@/components/pages/MasterAdminPage';
import HelpPage from '@/components/pages/HelpPage';
import BottomNavigation from '@/components/BottomNavigation';
import CommonHeader from '@/components/CommonHeader';
import LoadingScreen from '@/components/LoadingScreen';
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
          return;
        }
        setChecking(false);
      }, (error) => {
        console.error('[Room Cost] Room status check failed', error);
        setChecking(false);
      });
    });
    return () => { stopAuth(); stopRoom?.(); };
  }, [roomId, navigate]);
  if (location.pathname.endsWith('/deactivated')) return <>{children}</>;
  if (checking) return <LoadingScreen />;
  return <>{children}</>;
};

const RoomDeactivatedPage = () => {
  const navigate = useNavigate();
  const handleLogout = async () => { await signOut(auth); navigate("/", { replace: true }); };
  return <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-red-950 via-red-800 to-slate-950 px-5 py-10 text-white"><section role="alertdialog" aria-modal="true" className="w-full max-w-md overflow-hidden rounded-3xl border border-red-200/20 bg-white text-center text-slate-800 shadow-2xl"><div className="bg-gradient-to-br from-red-600 to-red-800 px-6 py-8 text-white"><div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/30 bg-white/15 text-4xl shadow-inner">!</div><p className="text-xs font-bold uppercase tracking-[0.25em] text-red-100">Access restricted</p><h1 className="mt-2 text-2xl font-extrabold">Room Deactivated</h1></div><div className="px-6 py-7"><div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-5"><p className="text-base font-bold leading-relaxed text-red-800">For security reasons, access to this Room has been restricted by the Room administrator or security system.</p><p className="mt-3 text-sm leading-6 text-red-700">If you believe this happened by mistake, visit Help & Support to understand the next steps and request assistance.</p></div><div className="grid grid-cols-2 gap-3"><button type="button" onClick={handleLogout} className="flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-4 font-bold text-slate-700">Logout</button><button type="button" onClick={() => navigate("/help")} className="flex w-full items-center justify-center rounded-xl bg-red-600 px-4 py-4 font-bold text-white shadow-lg shadow-red-200">Help</button></div><p className="mt-4 text-xs text-slate-400">Your Room data remains protected while access is restricted.</p></div></section></main>;
};

// Remember that the welcome page was passed, so logging out returns to login.
const LoginRoute = () => {
  useEffect(() => { try { sessionStorage.setItem(WELCOME_SEEN_KEY, '1'); } catch { /* storage blocked */ } }, []);
  return <AuthPage />;
};

const Layout = () => {
  const location = useLocation();
  const showNavigation = location.pathname.startsWith('/room/') && !location.pathname.endsWith('/admin');
  const roomMatch = location.pathname.match(/^\/room\/([^/]+)/);
  const roomId = roomMatch?.[1] || '';
  const hideHeader = location.pathname === '/' || location.pathname === '/login' || location.pathname === '/forgot-password';
  const content = <><Outlet /></>;
  return <><ScrollToTop />{!hideHeader && <CommonHeader />}{roomId ? <RoomAccessGuard roomId={roomId}>{content}</RoomAccessGuard> : content}{showNavigation && !location.pathname.endsWith('/deactivated') && <BottomNavigation />}</>;
};

const router = createHashRouter([
  { path: '/', element: <Layout />, errorElement: <ErrorPage />, children: [
    { index: true, element: <WelcomePage /> },
    { path: 'login', element: <LoginRoute /> },
    { path: 'forgot-password', element: <ForgotPasswordPage /> },
    { path: 'help', element: <HelpPage /> },
    { path: 'room/:roomId/deactivated', element: <RoomDeactivatedPage /> },
    { path: 'room/:roomId', element: <RoomPage /> },
    { path: 'room/:roomId/admin', element: <RoomAdminPage /> },
    { path: 'room/:roomId/monthly-report', element: <MonthlyReportPage /> },
    { path: 'room/:roomId/more', element: <MorePage /> },
    { path: 'room/:roomId/notifications', element: <NotificationsPage /> },
    { path: 'master-admin', element: <MasterAdminPage /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ]},
]);
export default function AppRouter(){return <RouterProvider router={router} />;}
