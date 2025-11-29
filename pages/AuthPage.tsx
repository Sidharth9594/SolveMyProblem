import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { AuthParams } from '../services/mockBackend';

interface AuthPageProps {
  onLogin: (params: AuthParams) => void;
  onRegister: (params: AuthParams) => void;
  initialRole: UserRole;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin, onRegister, initialRole }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>(initialRole);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (isLogin) {
        // Pass the role even for login to enforce role-based constraints in backend
        await onLogin({ email, password, isLogin: true, role });
      } else {
        await onRegister({ 
          email, 
          password, 
          name, 
          role, 
          institutionOrCompany: institution, 
          isLogin: false 
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isStudentEmailValid = (email: string) => {
    const lower = email.toLowerCase();
    return lower.endsWith('.edu') || lower.endsWith('.ac.uk');
  };

  const isValidEmail = role === UserRole.STUDENT ? isStudentEmailValid(email) : true;

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        <div className="text-center mb-8">
           <span className={`inline-block p-3 rounded-full mb-4 ${role === UserRole.STUDENT ? 'bg-indigo-100 text-indigo-600' : 'bg-blue-100 text-blue-600'}`}>
             {role === UserRole.STUDENT ? '🎓' : '🏢'}
           </span>
           <h2 className="text-3xl font-bold text-slate-800">
            {role === UserRole.STUDENT ? 'Student Portal' : 'Company Portal'}
          </h2>
          <p className="text-slate-500 mt-2">
            {isLogin ? 'Welcome back, please login.' : 'Create your account to get started.'}
          </p>
        </div>

        {/* Role Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
          <button
            type="button"
            onClick={() => setRole(UserRole.STUDENT)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
              role === UserRole.STUDENT 
                ? 'bg-white text-indigo-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Student
          </button>
          <button
            type="button"
            onClick={() => setRole(UserRole.COMPANY)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
              role === UserRole.COMPANY 
                ? 'bg-white text-indigo-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Company
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {role === UserRole.STUDENT ? 'University / College Name' : 'Company Name'}
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder={role === UserRole.STUDENT ? 'Stanford University' : 'Acme Corp'}
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {role === UserRole.STUDENT ? 'College Email (.edu or .ac.uk)' : 'Work Email'}
            </label>
            <div className="relative">
              <input
                type="email"
                required
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 outline-none transition-all ${
                   role === UserRole.STUDENT && email && !isValidEmail 
                   ? 'border-red-300 focus:ring-red-200 focus:border-red-500' 
                   : 'border-slate-300 focus:ring-indigo-500 focus:border-indigo-500'
                }`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === UserRole.STUDENT ? 'you@university.edu' : 'you@company.com'}
              />
              {role === UserRole.STUDENT && email && !isValidEmail && (
                 <span className="absolute right-3 top-2.5 text-red-500 text-lg">!</span>
              )}
            </div>
            {role === UserRole.STUDENT && (
              <p className={`text-xs mt-1 transition-colors ${email && !isValidEmail ? 'text-red-600 font-medium' : 'text-slate-500'}`}>
                * Access is restricted to verified university emails.
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || (role === UserRole.STUDENT && email.length > 0 && !isValidEmail)}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-lg disabled:opacity-70 disabled:cursor-not-allowed mt-6"
          >
            {isLoading ? 'Processing...' : (isLogin ? `Log In as ${role === UserRole.STUDENT ? 'Student' : 'Company'}` : 'Create Account')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-slate-600 text-sm">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-indigo-600 font-semibold hover:underline"
            >
              {isLogin ? 'Register' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};