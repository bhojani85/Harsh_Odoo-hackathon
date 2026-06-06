/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, Eye, EyeOff, ShieldCheck, Handshake, HelpCircle, Globe, UserPlus, LogIn, Sparkles } from 'lucide-react';
import { UserRole } from '../types';
import { useFirebase } from './FirebaseContext';

interface LoginScreenProps {
  onLogin: (role: UserRole, email: string) => void;
  onRequestAccess: () => void;
  onOpenHelp: () => void;
  onToggleLang: () => void;
  currentLang: string;
}

export default function LoginScreen({
  onLogin,
  onRequestAccess,
  onOpenHelp,
  onToggleLang,
  currentLang
}: LoginScreenProps) {
  const { signIn, signUp } = useFirebase();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('Administrator');
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Email address is required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      if (isSignUp) {
        await signUp(email, password, role);
      } else {
        await signIn(email, password);
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickLogin = async (selectedRole: UserRole) => {
    setSubmitting(true);
    setError('');
    const targetEmail = selectedRole === 'Administrator' ? 'admin@vendorbridge.com' : 'vendor@vendorbridge.com';
    const targetPass = 'password123';

    try {
      // Attempt login
      await signIn(targetEmail, targetPass);
    } catch (err: any) {
      // If user does not exist, automatically sign up to create the standard environment
      if (err?.message?.includes('user-not-found') || err?.message?.includes('invalid-credential') || err?.message?.includes('auth/')) {
        try {
          await signUp(targetEmail, targetPass, selectedRole);
        } catch (signUpErr: any) {
          setError(`Auto-provisioning failed: ${signUpErr?.message || signUpErr}`);
        }
      } else {
        setError(`Bypass sign-in failed: ${err?.message || err}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-8 relative overflow-hidden bg-[#050505] text-[#E0D8D0]">
      {/* Atmosphere radial glows */}
      <div className="atmosphere" />
      <div className="absolute top-[10%] left-[5%] w-[45%] h-[45%] bg-[#FF4E00]/3 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[5%] w-[40%] h-[40%] bg-stone-500/[0.02] rounded-full blur-[100px] pointer-events-none" />

      <motion.main 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[1080px] grid grid-cols-1 md:grid-cols-12 glass rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.8)] overflow-hidden border border-white/[0.06] relative z-10"
      >
        {/* Left branding visual panel - visible on desktop */}
        <section className="hidden md:flex md:col-span-6 flex-col justify-between p-12 bg-black/40 relative min-h-[620px] overflow-hidden border-r border-white/[0.05]">
          {/* Subtle gradient pattern over image */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#050505] via-[#050505]/90 to-transparent z-10" />
          
          {/* Architectural Background Image per mock spec */}
          <div className="absolute inset-0 opacity-20">
            <img 
              alt="High-angle corporate architecture" 
              className="w-full h-full object-cover grayscale brightness-75 contrast-125" 
              src="https://images.unsplash.com/photo-1506259091721-347e791bab0f?auto=format&fit=crop&q=80&w=1024&h=768"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="z-20">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded bg-[#FF4E00] flex items-center justify-center text-white font-bold text-lg font-mono shadow-[0_0_15px_rgba(255,78,0,0.5)]">V</span>
              <h1 className="font-serif text-xl text-[#E0D8D0] tracking-[0.3em] font-light text-glow">VENDORBRIDGE</h1>
            </div>
            <p className="text-[#E0D8D0]/60 text-base leading-relaxed max-w-sm mt-6 font-light">
              The silent partner in high-stakes corporate procurement, transforming desolate logistics into structured harmonies.
            </p>
          </div>

          {/* Abstract Interactive Procurement representation mockup in visual column */}
          <div className="relative w-full h-44 mt-8 z-20">
            <div className="absolute inset-x-0 top-0 bg-white/[0.02] rounded-xl border border-white/[0.05] backdrop-blur-md p-5 shadow-lg">
              <div className="flex gap-3 mb-4">
                <div className="h-6 px-3 bg-white/[0.04] rounded-full flex items-center justify-center text-[9px] uppercase tracking-wider text-stone-300 border border-white/[0.03]">Active RFQs</div>
                <div className="h-6 px-3 bg-[#FF4E00]/10 rounded-full flex items-center justify-center text-[9px] uppercase tracking-wider text-[#FF4E00] border border-[#FF4E00]/20">Verified Vendors</div>
              </div>
              <div className="space-y-2">
                <div className="h-1.5 w-full bg-white/[0.05] rounded" />
                <div className="h-1.5 w-5/6 bg-white/[0.05] rounded" />
                <div className="h-1.5 w-2/3 bg-white/[0.05] rounded" />
              </div>
            </div>
            
            <div className="absolute top-10 left-10 right-[-10px] bottom-[-20px] bg-[#FF4E00]/[0.02] border border-[#FF4E00]/15 rounded-xl p-5 backdrop-blur-md shadow-2xl flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <div className="h-2 w-16 bg-white/[0.08] rounded" />
                <span className="text-[9px] bg-[#FF4E00]/20 text-[#FF4E00] px-2.5 py-0.5 rounded font-bold uppercase tracking-widest scale-90 border border-[#FF4E00]/30 animate-pulse">Processing</span>
              </div>
              <div className="h-0.5 bg-white/[0.05] w-full rounded" />
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-[8px] text-stone-400 block uppercase tracking-widest font-mono">Spend Ledger</span>
                  <span className="text-base font-semibold text-[#E0D8D0] font-mono">$284,900</span>
                </div>
                <div className="text-[10px] font-mono text-[#FF4E00] font-bold text-glow-orange">↑ 12%</div>
              </div>
            </div>
          </div>

          <div className="z-20 mt-8">
            <p className="text-[9px] text-[#E0D8D0]/40 uppercase tracking-[0.25em] font-light">
              Enterprise Verified · ISO 27001 · Atmospheric Audit Architecture
            </p>
          </div>
        </section>

        {/* Form panel */}
        <section className="md:col-span-6 flex flex-col justify-center p-8 md:p-14 bg-black/25">
          <div className="max-w-[360px] mx-auto w-full">
            {/* Mobile Branding showing only on mobile */}
            <div className="md:hidden flex items-center gap-2 mb-10">
              <span className="w-8 h-8 rounded bg-[#FF4E00] flex items-center justify-center text-white font-bold font-mono">V</span>
              <h1 className="font-serif text-lg text-[#E0D8D0] tracking-[0.25em] font-light">VENDORBRIDGE</h1>
            </div>

            <header className="mb-6">
              <div className="flex bg-white/[0.03] p-1 border border-white/[0.06] rounded-full mb-6">
                <button
                  type="button"
                  onClick={() => { setIsSignUp(false); setError(''); }}
                  className={`flex-1 py-1.5 rounded-full text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${!isSignUp ? 'bg-[#FF4E00] text-black font-extrabold shadow-sm' : 'text-stone-400 hover:text-stone-200'}`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setIsSignUp(true); setError(''); }}
                  className={`flex-1 py-1.5 rounded-full text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${isSignUp ? 'bg-[#FF4E00] text-black font-extrabold shadow-sm' : 'text-stone-400 hover:text-stone-200'}`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Register
                </button>
              </div>

              <h2 className="font-serif text-3xl font-light text-[#E0D8D0] tracking-wide text-glow mb-1">
                {isSignUp ? 'New Certificate' : 'The Archive'}
              </h2>
              <p className="text-xs text-stone-400 tracking-wider">
                {isSignUp ? 'Establish a secure corporate node.' : 'Access the procurement atmosphere.'}
              </p>
            </header>

            {error && (
              <div className="mb-5 p-3 bg-red-950/40 border border-red-500/20 text-[11px] text-red-400 rounded-lg font-mono">
                [SYSTEM ALERT] {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Address */}
              <div>
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-[0.15em] mb-1.5" htmlFor="email">
                  Security Certificate Email
                </label>
                <div className="relative">
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="officer@vendorbridge.com"
                    required
                    className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-lg text-sm text-[#E0D8D0] placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
                  />
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 w-4 h-4" />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-[0.15em]" htmlFor="password">
                    Verifying Passcode
                  </label>
                  {!isSignUp && (
                    <button
                      type="button"
                      onClick={() => setError('Access revoked. Direct queries to board@vendorbridge.com.')}
                      className="text-[10px] font-light text-stone-400 hover:text-[#FF4E00] hover:underline"
                    >
                      Reset Code
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="••••••••"
                    required
                    className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-lg text-sm text-[#E0D8D0] placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-[#FF4E00]/40 focus:border-[#FF4E00] transition-all font-light"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Dynamic Role Selection if Sign Up mode */}
              {isSignUp && (
                <div>
                  <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-[0.15em] mb-1.5">
                    Account Classification Role
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('Administrator')}
                      className={`py-2 px-3 border rounded-lg text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer ${role === 'Administrator' ? 'border-[#FF4E00] bg-[#FF4E00]/10 text-[#FF4E00]' : 'border-white/[0.06] bg-white/[0.01] text-stone-400 hover:text-stone-200'}`}
                    >
                      Administrator
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('Vendor')}
                      className={`py-2 px-3 border rounded-lg text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer ${role === 'Vendor' ? 'border-[#FF4E00] bg-[#FF4E00]/10 text-[#FF4E00]' : 'border-white/[0.06] bg-white/[0.01] text-stone-400 hover:text-stone-200'}`}
                    >
                      Vendor Partner
                    </button>
                  </div>
                </div>
              )}

              {/* Stay Signed In */}
              <div className="flex items-center gap-2">
                <input
                  id="remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-white/[0.1] bg-black text-[#FF4E00] focus:ring-[#FF4E00] focus:ring-offset-0 cursor-pointer"
                />
                <label htmlFor="remember" className="text-[11px] text-stone-400 cursor-pointer select-none font-light">
                  Hold session active for 30 cycles
                </label>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#FF4E00] disabled:bg-stone-800 disabled:text-stone-500 text-black hover:bg-[#ff5d12] hover:text-white active:scale-[0.98] font-bold text-xs uppercase tracking-[0.2em] rounded-full transition-all shadow-[0_4px_20px_rgba(255,78,0,0.15)] mt-4 cursor-pointer flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-black" />
                    Authenticating Node...
                  </>
                ) : isSignUp ? (
                  'Create Secure Profile'
                ) : (
                  'Authenticate Access'
                )}
              </button>
            </form>

            {/* Quick pre-populate login buttons per spec */}
            <div className="mt-8 pt-6 border-t border-white/[0.06]">
              <p className="text-[9px] font-bold text-stone-500 uppercase tracking-[0.18em] text-center mb-4">
                Bypass Terminal Credentials
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('Administrator')}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-1 border border-white/[0.05] bg-white/[0.01] hover:border-[#FF4E00]/30 hover:bg-white/[0.03] rounded-lg transition-all text-[11px] text-stone-300 font-light cursor-pointer active:scale-95"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FF4E00]" />
                  <span>Admin Panel</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('Vendor')}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-1 border border-white/[0.05] bg-white/[0.01] hover:border-[#FF4E00]/30 hover:bg-white/[0.03] rounded-lg transition-all text-[11px] text-stone-300 font-light cursor-pointer active:scale-95"
                >
                  <Handshake className="w-3.5 h-3.5 text-stone-400" />
                  <span>Vendor Deck</span>
                </button>
              </div>
            </div>

            {/* Request Access footer */}
            <footer className="mt-8 text-center">
              <p className="text-xs text-stone-400 font-light">
                {isSignUp ? 'Already registered?' : 'Unregistered Entity?'}{' '}
                <button 
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError('');
                  }}
                  className="font-semibold text-[#FF4E00] hover:underline"
                >
                  {isSignUp ? 'Authenticate instead' : 'Register Account'}
                </button>
              </p>
            </footer>
          </div>
        </section>
      </motion.main>

      {/* Floating help / Support / Lang footer indicators at bottom right */}
      <div className="fixed bottom-4 right-4 flex gap-4 md:gap-6 z-30">
        <button 
          onClick={onOpenHelp}
          className="flex items-center gap-1.5 text-[10px] text-stone-400/80 hover:text-[#FF4E00] transition-colors uppercase tracking-wider"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#FF4E00]" />
          <span className="font-semibold">Support</span>
        </button>
        <button 
          onClick={onToggleLang}
          className="flex items-center gap-1.5 text-[10px] text-stone-400/80 hover:text-[#FF4E00] transition-colors uppercase tracking-wider"
        >
          <Globe className="w-3.5 h-3.5 text-stone-500" />
          <span className="font-semibold">{currentLang}</span>
        </button>
      </div>
    </div>
  );
}
