import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import RegisterStudent from './pages/RegisterStudent';
import AttendanceCheckIn from './pages/AttendanceCheckIn';
import AdminPanel from './pages/AdminPanel';
import Login from './pages/Login';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Login',
    path: '/login',
    element: <Login />,
    visible: false,
  },
  {
    name: 'Dashboard',
    path: '/',
    element: <Dashboard />,
  },
  {
    name: 'Students',
    path: '/students',
    element: <Students />,
  },
  {
    name: 'Register Student',
    path: '/register',
    element: <RegisterStudent />,
  },
  {
    name: 'Attendance Check-in',
    path: '/attendance',
    element: <AttendanceCheckIn />,
  },
  {
    name: 'Admin Panel',
    path: '/admin',
    element: <AdminPanel />,
  },
];

export default routes;
