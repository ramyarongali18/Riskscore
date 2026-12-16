import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Activity, Stethoscope, HeartPulse, ArrowLeft, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/context/LanguageContext';

type Mode = 'signin' | 'signup';
type Role = 'doctor' | 'patient';

const strings = {
  en: {
    brandTag: 'Health Risk Intelligence',
    signIn: 'Sign in',
    signUp: 'Create account',
    signInSub: 'Access your RISKWISE AI portal',
    signUpSub: 'Choose your role to get started',
    roleDoctor: 'Doctor',
    roleDoctorSub: 'Review patients and suggest actions',
    rolePatient: 'Patient',
    rolePatientSub: 'Track your health progress',
    email: 'Email',
    password: 'Password',
    fullName: 'Full name',
    patientCode: 'Your patient ID (e.g. RW-10241)',
    patientCodeHint: 'Ask your care team for your patient ID',
    goSignIn: 'Already have an account? Sign in',
    goSignUp: "Don't have an account? Create one",
    backToDashboard: 'Back to dashboard',
    submitSignIn: 'Signing in...',
    submitSignUp: 'Creating account...',
    submit: 'Continue',
    errGeneric: 'Something went wrong. Please try again.',
    errExists: 'An account with this email already exists.',
    errCreds: 'Invalid email or password.',
    errPassLength: 'Password must be at least 6 characters.',
    errFields: 'Please fill in all fields.',
    errPatientCode: 'Please enter your patient ID.',
  },
} as const;

export default function AuthPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const s = strings.en;
  const [mode, setMode] = useState<Mode>('signin');
  const [role, setRole] = useState<Role>('doctor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [patientCode, setPatientCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError(s.errFields);
      return;
    }
    if (password.length < 6) {
      setError(s.errPassLength);
      return;
    }
    if (mode === 'signup' && role === 'patient' && !patientCode.trim()) {
      setError(s.errPatientCode);
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpError) {
          setError(signUpError.message.includes('already') ? s.errExists : signUpError.message);
          return;
        }
        if (data.session && data.user) {
          const { error: profileError } = await supabase.from('profiles').insert({
            id: data.user.id,
            role,
            full_name: fullName.trim() || email.trim(),
            patient_code: role === 'patient' ? patientCode.trim().toUpperCase() : null,
          });
          if (profileError) {
            setError(profileError.message);
            return;
          }
          navigate(role === 'doctor' ? '/doctor' : '/patient', { replace: true });
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(s.errCreds);
          return;
        }
        const { data: prof } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle();
        navigate(prof?.role === 'patient' ? '/patient' : '/doctor', { replace: true });
      }
    } catch {
      setError(s.errGeneric);
    } finally {
      setBusy(false);
    }
  };

  const accent = role === 'doctor';

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden flex-1 flex-col justify-between bg-navy-950 p-10 text-white lg:flex">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600">
            <Activity className="h-6 w-6" strokeWidth={2.5} />
          </span>
          <div>
            <p className="text-base font-bold">{t.appName}</p>
            <p className="text-xs text-navy-300">{s.brandTag}</p>
          </div>
        </Link>
        <div>
          <h2 className="max-w-md text-3xl font-bold leading-tight">
            {t.appTagline}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-navy-200">{t.disclaimer}</p>
        </div>
        <p className="text-xs text-navy-400">{t.footer}</p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-slate-100 px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-navy-800"
            >
              <ArrowLeft className="h-4 w-4" />
              {s.backToDashboard}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-card">
            <div className="mb-6">
              <h1 className="text-xl font-bold text-navy-900">{mode === 'signin' ? s.signIn : s.signUp}</h1>
              <p className="mt-1 text-sm text-slate-500">{mode === 'signin' ? s.signInSub : s.signUpSub}</p>
            </div>

            {mode === 'signup' && (
              <div className="mb-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('doctor')}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    role === 'doctor' ? 'border-teal-400 bg-teal-50 ring-1 ring-teal-300' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Stethoscope className={`h-5 w-5 ${role === 'doctor' ? 'text-teal-600' : 'text-slate-400'}`} />
                  <p className="mt-1.5 text-sm font-semibold text-navy-900">{s.roleDoctor}</p>
                  <p className="text-[11px] text-slate-400">{s.roleDoctorSub}</p>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('patient')}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    role === 'patient' ? 'border-teal-400 bg-teal-50 ring-1 ring-teal-300' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <HeartPulse className={`h-5 w-5 ${role === 'patient' ? 'text-teal-600' : 'text-slate-400'}`} />
                  <p className="mt-1.5 text-sm font-semibold text-navy-900">{s.rolePatient}</p>
                  <p className="text-[11px] text-slate-400">{s.rolePatientSub}</p>
                </button>
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-navy-800">{s.fullName}</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 transition-colors focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                    placeholder={accent ? 'Dr. Priya Sharma' : 'Ravi Kumar'}
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-sm font-medium text-navy-800">{s.email}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 transition-colors focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-navy-800">{s.password}</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 transition-colors focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                  placeholder="••••••••"
                />
              </div>
              {mode === 'signup' && role === 'patient' && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-navy-800">{s.patientCode}</label>
                  <input
                    type="text"
                    value={patientCode}
                    onChange={(e) => setPatientCode(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm uppercase tracking-wide text-navy-900 transition-colors focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                    placeholder="RW-10241"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">{s.patientCodeHint}</p>
                </div>
              )}

              {error && (
                <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">{error}</p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy
                  ? mode === 'signin'
                    ? s.submitSignIn
                    : s.submitSignUp
                  : s.submit}
              </button>
            </form>

            <button
              onClick={() => {
                setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                setError(null);
              }}
              className="mt-5 w-full text-center text-sm font-medium text-teal-700 transition-colors hover:text-teal-800"
            >
              {mode === 'signin' ? s.goSignUp : s.goSignIn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
