import { Outlet } from 'react-router-dom';

import { useSession } from '../session';
import Navbar from './Navbar';

export default function Layout() {
  const { demo } = useSession();
  return (
    <div className="flex min-h-screen flex-col">
      {demo && (
        <p className="bg-neutral-900 px-4 py-1.5 text-center text-sm text-tertiary">
          This is a demo. The people and jobs are made up, and everything resets overnight.
        </p>
      )}
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 p-4">
        <Outlet />
      </main>
    </div>
  );
}
