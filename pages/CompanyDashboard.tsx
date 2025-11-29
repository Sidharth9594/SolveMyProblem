import React, { useState, useEffect } from 'react';
import { User, Problem, PageView, ProblemCategory } from '../types';
import { PROBLEM_CATEGORIES } from '../constants';
import { mockDb } from '../services/mockBackend';
import { enhanceProblemDescription } from '../services/geminiService';

interface CompanyDashboardProps {
  user: User;
  onNavigate: (view: PageView, problemId?: string) => void;
}

export const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ user, onNavigate }) => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [category, setCategory] = useState<ProblemCategory>('Software Development');
  const [reqs, setReqs] = useState('');
  
  const [isEnhancing, setIsEnhancing] = useState(false);

  useEffect(() => {
    loadProblems();
  }, [user.id]);

  const loadProblems = async () => {
    const all = await mockDb.getProblems();
    // Filter for this company
    setProblems(all.filter(p => p.companyId === user.id || p.companyName === user.institutionOrCompany)); // Relaxed filter for mock
  };

  const handleEnhance = async () => {
    if (!description || !title) return;
    setIsEnhancing(true);
    const improved = await enhanceProblemDescription(title, description);
    setDescription(improved);
    setIsEnhancing(false);
  };

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    await mockDb.createProblem({
      companyId: user.id,
      companyName: user.institutionOrCompany,
      title,
      description,
      difficulty,
      category,
      requirements: reqs.split(',').map(r => r.trim()).filter(Boolean)
    });
    setIsCreating(false);
    setTitle('');
    setDescription('');
    setReqs('');
    setCategory('Software Development');
    loadProblems();
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Company Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage your challenges and review submissions</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-md flex items-center gap-2"
        >
          <span>+</span> Post New Problem
        </button>
      </div>

      {isCreating && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 animate-fade-in">
          <h3 className="text-xl font-bold text-slate-800 mb-4">Draft a New Challenge</h3>
          <form onSubmit={handlePost} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Problem Title</label>
              <input 
                value={title} onChange={e => setTitle(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g., Optimize Database Queries for Analytics"
                required
              />
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-slate-700">Description</label>
                <button 
                  type="button"
                  onClick={handleEnhance}
                  disabled={isEnhancing || !description}
                  className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200 disabled:opacity-50 flex items-center gap-1"
                >
                  {isEnhancing ? (
                    <span className="animate-spin">✨</span>
                  ) : '✨'}
                  Enhance with AI
                </button>
              </div>
              <textarea 
                value={description} onChange={e => setDescription(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none h-40"
                placeholder="Describe the issue, context, and what you expect..."
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty</label>
                <select 
                  value={difficulty} onChange={e => setDifficulty(e.target.value as any)}
                  className="w-full px-4 py-2 border rounded-lg outline-none"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select 
                  value={category} onChange={e => setCategory(e.target.value as ProblemCategory)}
                  className="w-full px-4 py-2 border rounded-lg outline-none"
                >
                  {PROBLEM_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Requirements (comma separated)</label>
                <input 
                  value={reqs} onChange={e => setReqs(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg outline-none"
                  placeholder="Python, AWS, SQL..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button 
                type="button" 
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Publish Challenge
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-6">
        {problems.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-500">No problems posted yet. Start by creating one!</p>
          </div>
        ) : (
          problems.map(problem => (
            <div key={problem.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{problem.title}</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full font-medium">
                      {problem.category}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      problem.difficulty === 'Hard' ? 'bg-red-100 text-red-700' :
                      problem.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {problem.difficulty}
                    </span>
                    <span className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded-full">
                      {new Date(problem.postedDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => onNavigate('PROBLEM_DETAIL', problem.id)}
                  className="text-indigo-600 font-semibold text-sm hover:underline"
                >
                  View Details & Submissions &rarr;
                </button>
              </div>
              <p className="mt-4 text-slate-600 line-clamp-2">{problem.description}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};