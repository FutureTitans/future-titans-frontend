'use client';

// Login page — redesign (pixel-match of the approved prototype, Google/Microsoft SSO
// omitted per request). Design lives in _prototype/: login.scoped.css (styling, scoped
// under #yp-login), markup.js (the prototype body) and behavior.js (all interactions).
// This page injects the markup, runs the behaviour, and hands it a real submit callback
// that calls auth.login, stores the session, and returns the role-based redirect path.
// The global Navbar is already suppressed on /login (components/shared/Navbar.js).
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { setAuthToken, setRefreshToken, setUser, getAuthToken, getUser } from '@/lib/auth';
import { loginMarkup } from './_prototype/markup';
import { initLogin } from './_prototype/behavior';
import './_prototype/login.scoped.css';

const FONTS = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Inter:wght@400;500;600;700;800&display=swap';

export default function LoginPage() {
  const router = useRouter();
  const rootRef = useRef(null);
  const { setUser: storeSetUser, setTokens } = useAuthStore();

  // If already signed in, skip the form and go to the right portal.
  useEffect(() => {
    if (!getAuthToken()) return;
    const existing = getUser();
    if (!existing?.role) return;
    if (existing.role === 'admin') router.replace('/admin');
    else if (existing.role === 'school_poc') router.replace('/school-poc');
    else if (existing.role === 'association') router.replace('/association/login');
    else router.replace('/student/dashboard');
  }, [router]);

  useEffect(() => {
    if (!rootRef.current) return undefined;

    // Load the prototype's fonts once (Fraunces + Inter).
    if (!document.querySelector('link[data-yp-login-fonts]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = FONTS; link.setAttribute('data-yp-login-fonts', '');
      document.head.appendChild(link);
    }

    rootRef.current.innerHTML = loginMarkup();

    // Real submit: authenticate, persist the session, return the redirect path. Throw an
    // Error (its message shows under the password field) on failure.
    const onSubmit = async ({ email, password }) => {
      let response;
      try {
        response = await auth.login({ email, password });
      } catch (error) {
        let msg = error?.error || error?.message || 'Incorrect credentials';
        if (msg === 'Invalid credentials' || msg === 'Login failed') msg = 'Incorrect credentials';
        throw new Error(msg);
      }
      setAuthToken(response.accessToken);
      setRefreshToken(response.refreshToken);
      setUser(response.user);
      storeSetUser(response.user);
      setTokens(response.accessToken, response.refreshToken);

      if (response.user.role === 'association') {
        throw new Error('Please use the Association Portal to log in.');
      }
      if (response.user.role === 'admin') return '/admin';
      if (response.user.role === 'school_poc') return '/school-poc';
      return '/student/dashboard';
    };

    const cleanup = initLogin(rootRef.current, { onSubmit, onNavigate: (path) => router.push(path) });
    return cleanup;
  }, [router, storeSetUser, setTokens]);

  return <div id="yp-login" ref={rootRef} />;
}
