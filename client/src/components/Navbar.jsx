import {
  Briefcase,
  ClipboardList,
  House,
  LayoutDashboard,
  LifeBuoy,
  LogIn,
  LogOut,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import api from '../api';
import { useSession } from '../session';
import { photoUrl, profilePath } from '../utils/format';
import CreateTicket from './CreateTicket';

const TAB =
  'flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-black hover:bg-black/15 aria-[current=page]:bg-black aria-[current=page]:text-white';
const MENU_ITEM = 'flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-neutral-700';

export default function Navbar() {
  const { user, setUser, openSignIn } = useSession();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAskingForHelp, setIsAskingForHelp] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  async function signOut() {
    closeMenu();
    try {
      await api.post('/accounts/logout');
    } catch (err) {
      window.alert(err.message); // Still signed in, so don't pretend otherwise.
      return;
    }
    setUser(null);
    navigate('/');
  }

  return (
    <header className="bg-primary text-black">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-3 sm:gap-3"
      >
        <Link to="/" className="mr-auto text-xl font-extrabold tracking-wide">
          HireLantern
        </Link>
        <NavLink to="/" end className={TAB}>
          <House size={20} aria-hidden /> <span className="max-sm:sr-only">Job Board</span>
        </NavLink>
        {user?.isAdmin && (
          <NavLink to="/admin" className={TAB}>
            <LayoutDashboard size={20} aria-hidden />
            <span className="max-sm:sr-only">Dashboard</span>
          </NavLink>
        )}

        {user ? (
          <div className="relative" onKeyDown={(event) => event.key === 'Escape' && closeMenu()}>
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg p-1 font-medium hover:bg-black/15"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <img
                src={photoUrl(user.username, user.photoVersion)}
                alt=""
                className="size-9 rounded-full border-2 border-black object-cover"
              />
              <span className="max-sm:sr-only">{user.username}</span>
            </button>
            {isMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={closeMenu} />
                <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-lg border border-neutral-600 bg-black text-white shadow-xl">
                  <Link to={profilePath(user.username)} className={MENU_ITEM} onClick={closeMenu}>
                    <User size={18} aria-hidden /> View Profile
                  </Link>
                  <Link to="/my-jobs" className={MENU_ITEM} onClick={closeMenu}>
                    <Briefcase size={18} aria-hidden /> My Jobs
                  </Link>
                  <Link to="/my-applications" className={MENU_ITEM} onClick={closeMenu}>
                    <ClipboardList size={18} aria-hidden /> My Applications
                  </Link>
                  <button
                    type="button"
                    className={MENU_ITEM}
                    onClick={() => {
                      closeMenu();
                      setIsAskingForHelp(true);
                    }}
                  >
                    <LifeBuoy size={18} aria-hidden /> Contact Support
                  </button>
                  <button type="button" className={MENU_ITEM} onClick={signOut}>
                    <LogOut size={18} aria-hidden /> Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <button type="button" className="btn" onClick={openSignIn}>
            <LogIn size={20} aria-hidden /> Sign In
          </button>
        )}
      </nav>
      {isAskingForHelp && <CreateTicket onClose={() => setIsAskingForHelp(false)} />}
    </header>
  );
}
