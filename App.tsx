import React, { useState, useEffect } from 'react';
import { User, UserRole, PageView } from './types';
import { AuthParams, mockAuth } from './services/mockBackend';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { CompanyDashboard } from './pages/CompanyDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { ProblemDetail } from './pages/ProblemDetail';

const App: React.FC = () => {
  // Global State
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<PageView>('LANDING');
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authRole, setAuthRole] = useState<UserRole>(UserRole.STUDENT);
  const [isMockMode, setIsMockMode] = useState(false);

  // Initialize app (Listen for Auth State)
  useEffect(() => {
    setIsMockMode(mockAuth.isMock);
    
    const unsubscribe = mockAuth.onAuthStateChange((restoredUser) => {
      setUser(restoredUser);
      // If user is restored and we are on a public page, redirect to dashboard
      // However, if we just refreshed, we want to stay on the view if possible, 
      // but 'currentView' state resets on refresh.
      if (restoredUser) {
        if (currentView === 'LANDING' || currentView === 'AUTH') {
           setCurrentView(restoredUser.role === UserRole.COMPANY ? 'COMPANY_DASHBOARD' : 'STUDENT_DASHBOARD');
        }
      }
      setIsLoading(false);
    });

    // Cleanup subscription on unmount
    return () => {
      if (unsubscribe && typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleLogin = async (params: AuthParams) => {
    try {
      const loggedInUser = await mockAuth.login(params);
      // In mock mode, we force update state if the listener doesn't fire immediately (sync vs async)
      // In Firebase mode, the onAuthStateChange will handle it, but setting it here doesn't hurt for instant feedback
      setUser(loggedInUser);
      setCurrentView(loggedInUser.role === UserRole.COMPANY ? 'COMPANY_DASHBOARD' : 'STUDENT_DASHBOARD');
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const handleRegister = async (params: AuthParams) => {
    try {
      const newUser = await mockAuth.register(params);
      setUser(newUser);
      setCurrentView(newUser.role === UserRole.COMPANY ? 'COMPANY_DASHBOARD' : 'STUDENT_DASHBOARD');
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const handleLogout = async () => {
    await mockAuth.logout();
    setUser(null);
    setCurrentView('LANDING');
    setSelectedProblemId(null);
  };

  const handleNavigate = (view: PageView, problemId?: string) => {
    setCurrentView(view);
    if (problemId) {
      setSelectedProblemId(problemId);
    }
  };

  const handleLandingSelection = (role: UserRole) => {
    setAuthRole(role);
    setCurrentView('AUTH');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-slate-500 text-sm">Connecting to SolveMyProblem...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {isMockMode && (
        <div className="bg-amber-100 text-amber-800 text-xs py-1 text-center font-medium border-b border-amber-200">
          Running in Demo Mode. To save data to Firebase, add your API keys in <code>services/mockBackend.ts</code>.
        </div>
      )}
      
      <Navbar user={user} onLogout={handleLogout} onNavigate={handleNavigate} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {currentView === 'LANDING' && (
          <LandingPage onGetStarted={handleLandingSelection} />
        )}
        
        {currentView === 'AUTH' && (
          <AuthPage 
            onLogin={handleLogin} 
            onRegister={handleRegister} 
            initialRole={authRole}
          />
        )}

        {currentView === 'COMPANY_DASHBOARD' && user?.role === UserRole.COMPANY && (
          <CompanyDashboard user={user} onNavigate={handleNavigate} />
        )}

        {currentView === 'STUDENT_DASHBOARD' && user?.role === UserRole.STUDENT && (
          <StudentDashboard user={user} onNavigate={handleNavigate} />
        )}

        {currentView === 'PROBLEM_DETAIL' && selectedProblemId && user && (
          <ProblemDetail 
            problemId={selectedProblemId} 
            user={user} 
            onBack={() => handleNavigate(user.role === UserRole.COMPANY ? 'COMPANY_DASHBOARD' : 'STUDENT_DASHBOARD')}
          />
        )}
      </main>
      
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-500 text-sm">
        <p>© 2024 SolveMyProblem. Connecting Education and Industry.</p>
      </footer>
    </div>
  );
};

export default App;