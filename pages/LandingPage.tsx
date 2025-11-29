import React from 'react';
import { UserRole } from '../types';

interface LandingPageProps {
  onGetStarted: (role: UserRole) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="text-center py-20 max-w-4xl mx-auto">
        <div className="inline-block p-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold px-4 mb-6">
          Bridging the Gap Between Academia & Industry
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
          Real Problems. <span className="text-indigo-600">Real Experience.</span>
        </h1>
        <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
          Companies post challenges. Students submit solutions. 
          Talent gets discovered through work, not just resumes.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => onGetStarted(UserRole.STUDENT)}
            className="bg-indigo-600 text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center gap-2"
          >
            <span>🎓</span> I'm a Student
          </button>
          <button 
            onClick={() => onGetStarted(UserRole.COMPANY)}
            className="bg-white text-slate-700 border border-slate-200 px-8 py-4 rounded-xl text-lg font-bold hover:bg-slate-50 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-1 flex items-center justify-center gap-2"
          >
            <span>🏢</span> I'm a Company
          </button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid md:grid-cols-2 gap-8 w-full max-w-5xl mt-12">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:border-indigo-200 transition-colors">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6 text-2xl">
            🏢
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-3">For Companies</h3>
          <p className="text-slate-600">
            Post technical hurdles your team is facing. Get innovative solutions from bright students across top universities. Identify rising talent early.
          </p>
        </div>
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:border-indigo-200 transition-colors">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-6 text-2xl">
            🎓
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-3">For Students</h3>
          <p className="text-slate-600">
            Stop building to-do apps. Solve actual industry problems. Build a portfolio that stands out and get invited to meet companies directly.
            <br/><span className="text-xs text-indigo-600 font-semibold mt-2 block">*Requires .edu email</span>
          </p>
        </div>
      </section>
    </div>
  );
};