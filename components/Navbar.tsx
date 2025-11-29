import React from 'react';
import { User, UserRole, PageView } from '../types';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onNavigate: (view: PageView) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onNavigate }) => {
  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          className="flex items-center space-x-2 cursor-pointer"
          onClick={() => onNavigate(user ? (user.role === UserRole.COMPANY ? 'COMPANY_DASHBOARD' : 'STUDENT_DASHBOARD') : 'LANDING')}
        >
          <div className="bg-indigo-600 w-8 h-8 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <span className="text-xl font-bold text-slate-800 tracking-tight">SolveMyProblem</span>
        </div>

        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-sm font-semibold text-slate-800">{user.name}</span>
                <span className="text-xs text-slate-500 uppercase tracking-wide">{user.role === UserRole.COMPANY ? 'Company' : 'Student'}</span>
              </div>
              <button 
                onClick={onLogout}
                className="text-slate-600 hover:text-red-600 font-medium text-sm transition-colors"
              >
                Sign Out
              </button>
            </>
          ) : (
            <button 
              onClick={() => onNavigate('AUTH')}
              className="text-indigo-600 font-medium hover:bg-indigo-50 px-4 py-2 rounded-md transition-colors"
            >
              Log In / Register
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};