import React, { useState, useEffect } from 'react';
import { User, Problem, PageView, ProblemCategory } from '../types';
import { mockDb } from '../services/mockBackend';
import { PROBLEM_CATEGORIES } from '../constants';

interface StudentDashboardProps {
  user: User;
  onNavigate: (view: PageView, problemId?: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, onNavigate }) => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [filterText, setFilterText] = useState('');
  const [filterCategory, setFilterCategory] = useState<ProblemCategory | 'All'>('All');
  
  // Stats
  const [averageRating, setAverageRating] = useState<number | null>(null);

  useEffect(() => {
    loadProblems();
    loadStudentStats();
  }, []);

  const loadProblems = async () => {
    const all = await mockDb.getProblems();
    setProblems(all);
  };

  const loadStudentStats = async () => {
    const subs = await mockDb.getStudentSubmissions(user.id);
    const ratedSubs = subs.filter(s => s.rating !== undefined);
    if (ratedSubs.length > 0) {
      const avg = ratedSubs.reduce((acc, curr) => acc + (curr.rating || 0), 0) / ratedSubs.length;
      setAverageRating(avg);
    }
  };

  const filteredProblems = problems.filter(p => {
    const matchesText = p.title.toLowerCase().includes(filterText.toLowerCase()) || 
                        p.companyName.toLowerCase().includes(filterText.toLowerCase());
    const matchesCategory = filterCategory === 'All' || p.category === filterCategory;
    return matchesText && matchesCategory;
  });

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome, {user.name}</h1>
          <p className="opacity-90 max-w-xl">
            Browse real-world problems from top companies. Compete with students from other colleges to find the best solutions.
          </p>
        </div>
        
        {averageRating !== null && (
          <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl text-center min-w-[150px]">
             <div className="text-sm font-medium opacity-90 mb-1">Your Reputation</div>
             <div className="flex items-center justify-center gap-1 text-2xl font-bold">
               <span>⭐</span>
               <span>{averageRating.toFixed(1)}</span>
               <span className="text-sm font-normal opacity-70">/ 5.0</span>
             </div>
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="flex-grow">
           <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Search</label>
           <input 
             type="text"
             placeholder="Search by company or keyword..."
             className="w-full bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
             value={filterText}
             onChange={(e) => setFilterText(e.target.value)}
           />
        </div>
        <div className="md:w-64">
           <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Filter by Category</label>
           <select 
             className="w-full bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
             value={filterCategory}
             onChange={(e) => setFilterCategory(e.target.value as any)}
           >
             <option value="All">All Categories</option>
             {PROBLEM_CATEGORIES.map(cat => (
               <option key={cat} value={cat}>{cat}</option>
             ))}
           </select>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span>📚</span> Available Challenges
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProblems.map(problem => (
            <div key={problem.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-lg transition-all flex flex-col h-full group">
              <div className="p-6 flex-grow">
                <div className="flex justify-between items-start mb-4 gap-2">
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide bg-indigo-50 px-2 py-1 rounded truncate">
                    {problem.companyName}
                  </span>
                  <div className="flex gap-1 shrink-0">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      problem.difficulty === 'Hard' ? 'bg-red-100 text-red-700' :
                      problem.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {problem.difficulty}
                    </span>
                  </div>
                </div>
                
                <div className="mb-2">
                   <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md font-medium border border-blue-100">
                     {problem.category}
                   </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">{problem.title}</h3>
                <p className="text-slate-600 text-sm line-clamp-3 mb-4">{problem.description}</p>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {problem.requirements.slice(0, 3).map((req, i) => (
                    <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                      {req}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="p-4 border-t border-slate-100 bg-slate-50">
                <button 
                  onClick={() => onNavigate('PROBLEM_DETAIL', problem.id)}
                  className="w-full bg-white border border-slate-300 text-slate-700 font-medium py-2 rounded-lg hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all"
                >
                  View Challenge
                </button>
              </div>
            </div>
          ))}
          
          {filteredProblems.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              No problems found matching your criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};