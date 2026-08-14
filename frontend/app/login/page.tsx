'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { DEMO_ACCOUNTS } from '@/types';
import { Lock, Mail, ShieldCheck, ArrowRight, AlertCircle, Building2 } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      await login(email, password);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Login failed. Please verify credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-page-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-2xl bg-sidebar-active flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-7 h-7 text-sidebar-active-text" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-text-primary">
          E3OS Compliance Portal
        </h2>
        <p className="mt-1 text-center text-sm text-text-secondary">
          Multi-tenant compliance management for healthcare recruitment
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-sm rounded-2xl border border-card-border sm:px-10">
          {error && (
            <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl flex items-start gap-2.5 text-xs">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Authentication Error</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@agency.com"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-card-border rounded-xl focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-card-border rounded-xl focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold"
              >
                <span>Sign In</span>
                <ArrowRight size={16} />
              </Button>
            </div>
          </form>

          {/* Demo Accounts Quick-Select Card */}
          <div className="mt-8 pt-6 border-t border-card-border">
            <div className="flex items-center gap-2 mb-3">
              <Building2 size={15} className="text-text-secondary" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Pre-Seeded Demo Accounts
              </h3>
            </div>
            <p className="text-xs text-text-muted mb-3">
              Click any role to auto-fill credentials and test role-based permissions or multi-tenant isolation:
            </p>

            <div className="grid grid-cols-1 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleSelectDemo(acc.email, acc.password)}
                  className="w-full text-left px-3 py-2.5 rounded-xl border border-card-border hover:border-sidebar-active-text hover:bg-orange-50/40 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-text-primary group-hover:text-sidebar-active-text">
                        {acc.email}
                      </span>
                      <span
                        className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                          acc.role === 'admin'
                            ? 'bg-purple-100 text-purple-700'
                            : acc.role === 'recruiter'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {acc.role}
                      </span>
                    </div>
                    <span className="text-[11px] text-text-muted">
                      {acc.tenant_name}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-sidebar-active-text opacity-0 group-hover:opacity-100 transition-opacity">
                    Fill →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
