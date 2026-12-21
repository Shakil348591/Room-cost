import React from 'react';
import { MemberProvider } from '@/integrations';
import { createHashRouter, RouterProvider, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ScrollToTop } from '@/lib/scroll-to-top';
import ErrorPage from '@/integrations/errorHandlers/ErrorPage';
import HomePage from '@/components/pages/HomePage';
import AdminPage from '@/components/pages/AdminPage';
import BottomNavigation from '@/components/BottomNavigation';

const Layout = () => {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <Outlet />
      {location.pathname === '/' && <BottomNavigation />}
    </>
  );
};

const router = createHashRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "admin",
        element: <AdminPage />,
      },
      {
        path: "*",
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);

const AppRouter = () => {
  return (
    <MemberProvider>
      <RouterProvider router={router} />
    </MemberProvider>
  );
};

export default AppRouter;
