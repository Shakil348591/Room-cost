import React from 'react';
import { createHashRouter, RouterProvider, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ScrollToTop } from '@/lib/scroll-to-top';
import ErrorPage from '@/integrations/errorHandlers/ErrorPage';
import AuthPage from '@/components/pages/AuthPage';
import RoomPage from '@/components/pages/RoomPage';
import RoomAdminPage from '@/components/pages/RoomAdminPage';
import MonthlyReportPage from '@/components/pages/MonthlyReportPage';
import MasterAdminPage from '@/components/pages/MasterAdminPage';
import BottomNavigation from '@/components/BottomNavigation';

const Layout = () => {
  const location = useLocation();
  const showNavigation = location.pathname.startsWith('/room/') && !location.pathname.endsWith('/admin');
  return <><ScrollToTop /><Outlet />{showNavigation && <BottomNavigation />}</>;
};

const router = createHashRouter([
  { path: '/', element: <Layout />, errorElement: <ErrorPage />, children: [
    { index: true, element: <AuthPage /> },
    { path: 'room/:roomId', element: <RoomPage /> },
    { path: 'room/:roomId/admin', element: <RoomAdminPage /> },
    { path: 'room/:roomId/monthly-report', element: <MonthlyReportPage /> },
    { path: 'master-admin', element: <MasterAdminPage /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ]},
]);
export default function AppRouter(){return <RouterProvider router={router} />;}
