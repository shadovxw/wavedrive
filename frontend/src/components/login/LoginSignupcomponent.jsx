import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Camera, Car, Check, CheckCircle2, Eye, EyeOff, Hand, Loader2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const passwordRules = [
  { id: 1, label: '8+ characters', regex: /.{8,}/ },
  { id: 2, label: 'Uppercase letter', regex: /[A-Z]/ },
  { id: 3, label: 'Lowercase letter', regex: /[a-z]/ },
  { id: 4, label: 'Number', regex: /[0-9]/ },
  { id: 5, label: 'Special character', regex: /[^A-Za-z0-9]/ },
];

const steps = [
  { icon: Camera, text: 'Your webcam streams frames to the server' },
  { icon: Hand, text: 'A hand-tracking model reads the gesture' },
  { icon: Car, text: 'The command reaches the car on the Pi' },
];

const inputClass =
  'h-11 w-full rounded-[var(--radius-ui)] border border-line bg-page px-3 text-sm text-fg placeholder:text-subtle transition-colors hover:border-line-strong focus:border-line-strong focus:outline-none';

function Field({ label, id, children, aside }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-sm text-fg">{label}</label>
        {aside}
      </div>
      {children}
    </div>
  );
}

function EnhancedLoginSignup() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const checkPassword = (rule, pwd) => rule.regex.test(pwd);
  const matchedRulesCount = passwordRules.filter(rule => checkPassword(rule, password)).length;

  const strength =
    matchedRulesCount === 0 ? { text: 'Enter a password', color: 'text-subtle', bar: 'bg-line-strong' }
    : matchedRulesCount <= 2 ? { text: 'Weak', color: 'text-red-500', bar: 'bg-red-500' }
    : matchedRulesCount <= 4 ? { text: 'Medium', color: 'text-amber-500', bar: 'bg-amber-500' }
    : { text: 'Strong', color: 'text-emerald-500', bar: 'bg-emerald-500' };

  const handleAuth = async (e, type) => {
    e.preventDefault();

    if (type === 'signup' && matchedRulesCount < 5) {
      setErrorMessage('Your password needs to meet every requirement.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      if (type === 'login') {
        await login(email, password);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          navigate('/');
        }, 1500);
      } else {
        await register(username, email, password);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          toggleMode(true);
        }, 3000);
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Couldn't sign you in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = (mode) => {
    setIsLogin(mode);
    setErrorMessage('');
    setPassword('');
    setEmail('');
    setUsername('');
  };

  const passwordField = (
    <Field label="Password" id="password">
      <div className="relative">
        <input
          id="password"
          type={passwordVisible ? 'text' : 'password'}
          required
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          className={`${inputClass} pr-10`}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setPasswordVisible(!passwordVisible)}
          aria-label={passwordVisible ? 'Hide password' : 'Show password'}
          className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[var(--radius-ui)] text-subtle transition-colors hover:text-fg"
        >
          {passwordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </Field>
  );

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Left: brand panel (desktop only) */}
      <aside className="relative hidden flex-col justify-between border-r border-line bg-surface p-10 lg:flex">
        <Link to="/" className="font-mono text-sm font-semibold tracking-tight text-fg">
          shadovxw<span className="text-accent">.</span>
        </Link>

        <div>
          <h2 className="max-w-md text-5xl font-semibold leading-[1.05] tracking-[-0.04em] text-fg">
            Drive with a <span className="text-accent">wave</span>.
          </h2>
          <ul className="mt-10 space-y-4">
            {steps.map(({ icon: Icon, text }, i) => (
              <li key={text} className="flex items-center gap-3 text-sm text-muted">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-ui)] border border-line bg-page">
                  <Icon size={15} strokeWidth={1.5} className="text-fg" />
                </span>
                <span className="font-mono text-xs text-subtle">{String(i + 1).padStart(2, '0')}</span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="font-mono text-xs text-subtle">wave drive · gesture-controlled driving</p>
      </aside>

      {/* Right: form */}
      <section className="relative flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-mono text-sm font-semibold tracking-tight text-fg lg:invisible">
            shadovxw<span className="text-accent">.</span>
          </Link>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
          >
            <ArrowLeft size={15} />
            Explore without an account
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">
            {/* Mode switch */}
            <div className="grid grid-cols-2 rounded-[var(--radius-ui)] border border-line bg-surface p-1 text-sm">
              {[
                { mode: true, label: 'Sign in' },
                { mode: false, label: 'Create account' },
              ].map(({ mode, label }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => isLogin !== mode && toggleMode(mode)}
                  aria-pressed={isLogin === mode}
                  className={`relative h-9 rounded-[calc(var(--radius-ui)-2px)] transition-colors ${
                    isLogin === mode ? 'text-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {isLogin === mode && (
                    <motion.span
                      layoutId="auth-tab"
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                      className="absolute inset-0 rounded-[calc(var(--radius-ui)-2px)] border border-line-strong bg-raised"
                    />
                  )}
                  <span className="relative">{label}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={isLogin ? 'login' : 'signup'}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <h1 className="mt-10 text-3xl font-semibold tracking-tight text-fg">
                  {isLogin ? 'Welcome back.' : 'Create your account.'}
                </h1>
                <p className="mt-2 text-sm text-muted">
                  {isLogin ? 'Sign in to drive, edit your gestures and check out.' : 'It takes a minute. Then you can buy kits and save your setup.'}
                </p>

                <form onSubmit={(e) => handleAuth(e, isLogin ? 'login' : 'signup')} className="mt-8 space-y-5">
                  {!isLogin && (
                    <Field label="Username" id="username">
                      <input
                        id="username"
                        type="text"
                        required
                        autoComplete="username"
                        placeholder="driver01"
                        className={inputClass}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </Field>
                  )}

                  <Field label="Email" id="email">
                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      className={inputClass}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </Field>

                  {passwordField}

                  {isLogin ? (
                    <div className="-mt-2 flex justify-end">
                      <button type="button" className="text-xs text-muted transition-colors hover:text-fg">
                        Forgot password?
                      </button>
                    </div>
                  ) : (
                    /* Password strength */
                    <div className="-mt-1">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-1 gap-1">
                          {[1, 2, 3, 4, 5].map((idx) => (
                            <span
                              key={idx}
                              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${idx <= matchedRulesCount ? strength.bar : 'bg-line'}`}
                            />
                          ))}
                        </div>
                        <span className={`w-24 text-right font-mono text-xs ${strength.color}`}>{strength.text}</span>
                      </div>
                      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
                        {passwordRules.map((rule) => {
                          const isMet = checkPassword(rule, password);
                          return (
                            <li key={rule.id} className={`flex items-center gap-1.5 text-xs transition-colors ${isMet ? 'text-fg' : 'text-subtle'}`}>
                              {isMet ? <Check size={13} className="text-emerald-500" /> : <X size={13} />}
                              {rule.label}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  {errorMessage && (
                    <p role="alert" className="rounded-[var(--radius-ui)] border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-500">
                      {errorMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading || (!isLogin && matchedRulesCount < 5)}
                    className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-ui)] bg-invert text-sm font-medium text-on-invert transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        {isLogin ? 'Signing in…' : 'Creating account…'}
                      </>
                    ) : (
                      <>
                        {isLogin ? 'Sign in' : 'Create account'}
                        <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                      </>
                    )}
                  </button>
                </form>

                <p className="mt-8 text-center text-sm text-muted">
                  {isLogin ? "Don't have an account? " : 'Already have an account? '}
                  <button
                    type="button"
                    onClick={() => toggleMode(!isLogin)}
                    className="text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-fg"
                  >
                    {isLogin ? 'Create one' : 'Sign in'}
                  </button>
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Success toast */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            role="status"
            className="fixed right-6 top-6 z-50 flex items-start gap-3 rounded-[var(--radius-ui)] border border-line bg-surface px-4 py-3 shadow-lg shadow-black/10"
          >
            <CheckCircle2 size={18} className="mt-0.5 text-emerald-500" />
            <div>
              <p className="text-sm font-medium text-fg">{isLogin ? 'Signed in' : 'Account created'}</p>
              <p className="mt-0.5 text-xs text-muted">{isLogin ? 'Taking you home…' : 'You can sign in now.'}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default EnhancedLoginSignup;
