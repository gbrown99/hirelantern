import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import api from './api';
import CreateAccount from './components/CreateAccount';
import Layout from './components/Layout';
import SignIn from './components/SignIn';
import Applications from './pages/Applications';
import JobBoard from './pages/JobBoard';
import MyJobs from './pages/MyJobs';
import NotFound from './pages/NotFound';
import UserProfile from './pages/UserProfile';
import { SessionContext } from './session';

// The charts are large and only admins see them, so they load when they're needed.
const Admin = lazy(() => import('./pages/Admin'));

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [user, setUser] = useState(null);
  const [demo, setDemo] = useState(null);
  const [accountForm, setAccountForm] = useState(null); // 'sign-in', 'sign-up' or null

  // Find out who is signed in before showing anything. Otherwise a refresh on a
  // private page would look like a signed-out visitor for a moment.
  useEffect(() => {
    api
      .get('/session')
      .then((session) => {
        setUser(session.user);
        setDemo(session.demo);
      })
      .catch(() => {}) // The page itself will say that the server can't be reached.
      .finally(() => setIsReady(true));
  }, []);

  const session = useMemo(
    () => ({ user, setUser, demo, openSignIn: () => setAccountForm('sign-in') }),
    [user, demo],
  );

  if (!isReady) return null;

  const home = <Navigate to="/" replace />;
  const closeForm = () => setAccountForm(null);

  return (
    <SessionContext value={session}>
      <BrowserRouter>
        <Suspense>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<JobBoard />} />
              <Route path="user/:username" element={<UserProfile />} />
              <Route path="my-jobs" element={user ? <MyJobs /> : home} />
              <Route path="my-applications" element={user ? <Applications /> : home} />
              <Route path="admin" element={user?.isAdmin ? <Admin /> : home} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
        {accountForm === 'sign-in' && (
          <SignIn onClose={closeForm} onCreateAccount={() => setAccountForm('sign-up')} />
        )}
        {accountForm === 'sign-up' && <CreateAccount onClose={closeForm} />}
      </BrowserRouter>
    </SessionContext>
  );
}
