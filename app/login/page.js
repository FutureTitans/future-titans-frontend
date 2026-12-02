'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { setAuthToken, setRefreshToken, setUser, getAuthToken, getUser } from '@/lib/auth';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

const LOGIN_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;700&display=swap');
#yp-login{font-family:Manrope,system-ui,sans-serif;color:#071F1B;background:#FAF8F3;min-height:100vh}
#yp-login .eyebrow{font-family:'Space Grotesk',monospace;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#087A61;margin:0}
#yp-login .back{font-family:'Space Grotesk',monospace;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:#556158;display:inline-flex;align-items:center;gap:8px;transition:color .25s ease}
#yp-login .back:hover{color:#063D35}
#yp-login label{display:block;font-size:13px;font-weight:600;color:#2A3A34;margin:0 0 7px 2px}
#yp-login .fld{width:100%;padding:13px 16px;border-radius:12px;border:1px solid rgba(6,61,53,.16);background:#fff;color:#071F1B;font-size:15px;transition:border-color .25s ease,box-shadow .25s ease}
#yp-login .fld::placeholder{color:#9aa69e}
#yp-login .fld:focus{outline:none;border-color:transparent;box-shadow:0 0 0 2px rgba(212,175,55,.6)}
#yp-login .fld.err{border-color:#dc2626}
#yp-login .btn{width:100%;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:15px 24px;border-radius:100px;background:linear-gradient(135deg,#D4AF37,#F3D98B);color:#04211D;font-weight:800;letter-spacing:-.01em;font-size:16px;border:0;cursor:pointer;box-shadow:0 12px 28px rgba(4,33,29,.2);transition:transform .3s cubic-bezier(.2,.7,.2,1),box-shadow .3s ease,opacity .2s ease}
#yp-login .btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 18px 38px rgba(4,33,29,.28)}
#yp-login .btn:disabled{opacity:.6;cursor:not-allowed}
#yp-login .link-gold{color:#B8952E;font-weight:700;transition:color .2s ease}
#yp-login .link-gold:hover{color:#8A6D24}
#yp-login .link-muted{color:#556158;transition:color .2s ease}
#yp-login .link-muted:hover{color:#063D35}
#yp-login .card{background:#fff;border:1px solid rgba(6,61,53,.08);border-radius:28px;box-shadow:0 30px 70px rgba(6,61,53,.12);overflow:hidden}
#yp-login .panel{position:relative;overflow:hidden;background:linear-gradient(165deg,#063D35,#087A61 58%,#04211D)}
#yp-login .panel .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(243,217,139,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(243,217,139,.06) 1px,transparent 1px);background-size:64px 64px;-webkit-mask-image:radial-gradient(90% 80% at 40% 25%,#000,transparent 82%);mask-image:radial-gradient(90% 80% at 40% 25%,#000,transparent 82%)}
#yp-login .panel .photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.22;mix-blend-mode:luminosity}
#yp-login .spin{width:20px;height:20px;border:2px solid rgba(4,33,29,.3);border-top-color:#04211D;border-radius:50%;animation:yplspin .7s linear infinite}
@keyframes yplspin{to{transform:rotate(360deg)}}
`;

export default function LoginPage() {
  const router = useRouter();
  const { setUser: storeSetUser, setTokens } = useAuthStore();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // If already signed in (valid session from last time), skip the form and go home.
  useEffect(() => {
    if (!getAuthToken()) return;
    const existing = getUser();
    if (!existing?.role) return;
    if (existing.role === 'admin') router.replace('/admin');
    else if (existing.role === 'school_poc') router.replace('/school-poc');
    else if (existing.role === 'association') router.replace('/association/login');
    else router.replace('/student/dashboard');
  }, [router]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    try {
      const response = await auth.login(formData);
      setAuthToken(response.accessToken);
      setRefreshToken(response.refreshToken);
      setUser(response.user);
      storeSetUser(response.user);
      setTokens(response.accessToken, response.refreshToken);

      if (response.user.role === 'association') {
        throw new Error('Please use the dedicated Association Portal (/association/login) to login.');
      }

      if (response.user.role === 'admin') {
        router.push('/admin');
      } else if (response.user.role === 'school_poc') {
        router.push('/school-poc');
      } else {
        router.push('/student/dashboard');
      }
    } catch (error) {
      let errMsg = error.error || error.message || 'Incorrect credentials';
      if (errMsg === 'Invalid credentials' || errMsg === 'Login failed') {
        errMsg = 'Incorrect credentials';
      }
      setErrors({ submit: errMsg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="yp-login" className="flex items-center justify-center px-4 py-8 sm:py-12">
      <style dangerouslySetInnerHTML={{ __html: LOGIN_CSS }} />

      <div className="w-full max-w-5xl grid md:grid-cols-2 card">
        {/* Brand panel */}
        <div className="panel hidden md:flex flex-col justify-between p-10 lg:p-12">
          <img src="/students_login.png" alt="" className="photo" aria-hidden="true" />
          <div className="grid" />
          <div style={{ position: 'relative' }}>
            <p className="eyebrow" style={{ color: '#F3D98B' }}>Youngpreneurs</p>
          </div>
          <div style={{ position: 'relative' }}>
            <h2 style={{ color: '#ECFDF5', fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1.08, fontSize: 'clamp(26px,2.8vw,38px)', margin: 0 }}>
              Mindset is the ultimate edge.
            </h2>
            <p style={{ color: 'rgba(236,253,245,.72)', marginTop: 14, lineHeight: 1.5, maxWidth: '34ch' }}>
              Log in to continue building, thinking and leading like a founder.
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="p-6 sm:p-8 md:p-12">
          <div className="mb-6 sm:mb-8">
            <Link href="/" className="back mb-6">
              <ArrowLeft className="w-4 h-4" />
              Back to home
            </Link>
            <img src="/logo.png" alt="Youngpreneurs" className="h-11 sm:h-12 w-auto object-contain mb-6 mt-5" />
            <p className="eyebrow">Welcome back</p>
            <h1 style={{ fontWeight: 800, letterSpacing: '-.028em', color: '#071F1B', fontSize: 'clamp(26px,3vw,34px)', margin: '12px 0 6px' }}>
              Log in to your account
            </h1>
            <p style={{ color: '#556158', fontSize: 15 }}>Continue your innovation journey</p>
          </div>

          {errors.submit && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '12px 16px', borderRadius: 14, marginBottom: 20, fontSize: 14 }} role="alert">
              {errors.submit}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                className={`fld ${errors.email ? 'err' : ''}`}
                disabled={isLoading}
                autoComplete="email"
              />
              {errors.email && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 6, marginLeft: 2 }}>{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="login-password">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={`fld ${errors.password ? 'err' : ''}`}
                  style={{ paddingRight: 48 }}
                  disabled={isLoading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg"
                  style={{ color: '#8a968f' }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p style={{ color: '#dc2626', fontSize: 12, marginTop: 6, marginLeft: 2 }}>{errors.password}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="btn">
              {isLoading ? <span className="spin" /> : 'Log In'}
            </button>
          </form>

          <div className="flex flex-col xs:flex-row items-center justify-between gap-3 mt-7 text-sm">
            <Link href="/forgot-password" className="link-muted">Forgot password?</Link>
            <p className="link-muted">
              New here?{' '}
              <Link href="/signup" className="link-gold">Create account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
