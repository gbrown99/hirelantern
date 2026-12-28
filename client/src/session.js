import { createContext, useContext } from 'react';

// Who is signed in, and a way to ask someone to sign in.
//   user        { id, username, isAdmin }, or null when nobody is signed in. It also has a
//               photoVersion once they've changed their profile
//   setUser     call it after signing in, signing out or changing your profile
//   demo        the account visitors share on the public demo, or null everywhere else
//   openSignIn  shows the sign-in form
export const SessionContext = createContext({
  user: null,
  setUser: () => {},
  demo: null,
  openSignIn: () => {},
});

export const useSession = () => useContext(SessionContext);
