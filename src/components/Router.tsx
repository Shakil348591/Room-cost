import React from 'react';
import { MemberProvider } from '@/integrations';
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { ScrollToTop } from '@/lib/scroll-to-top';
import ErrorPage from '@/integrations/errorHandlers/ErrorPage';
import HomePage from '@/components/pages/HomePage';
import AdminPage from '@/components/pages/AdminPage';
import UserHomePage from '@/components/pages/UserHomePage';
import UserAdminPage from '@/components/pages/UserAdminPage';

const Layout = () => {
  return (
    <>
      <ScrollToTop />
      <Outlet />
    </>
  );
};

const AppRouter = () => {
  const router = createBrowserRouter(
    [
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
            path: "user-home",
            element: <UserHomePage />,
          },
          {
            path: "user-admin",
            element: <UserAdminPage />,
          },
          {
            path: "*",
            element: <Navigate to="/" replace />,
          },
        ],
      },
    ],
    {
      basename: import.meta.env.BASE_NAME || '/',
    }
  );

  return (
    <MemberProvider>
      <RouterProvider router={router} />
    </MemberProvider>
  );
};

export default AppRouter;
