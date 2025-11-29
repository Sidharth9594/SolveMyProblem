import React, { useState, useEffect } from 'react';
import { User, Problem, Submission, UserRole } from '../types';
import { mockDb } from '../services/mockBackend';
import { getStudentHint } from '../services/geminiService';

interface ProblemDetailProps {
  problemId: string;
  user: User;
  onBack: () => void;
}

export const ProblemDetail: React.FC<ProblemDetailProps> = ({ problemId, user, onBack }) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  
  // Student Submission State
  const [solutionText, setSolutionText] = useState('');
  const [repoLink, setRepoLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mySubmission, setMySubmission] = useState<Submission | null>(null);

  // AI Hint State
  const [hint, setHint] = useState<string | null>(null);
  const [loadingHint, setLoadingHint] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const allProblems = await mockDb.getProblems();
      const p = allProblems.find(item => item.id === problemId);
      setProblem(p || null);

      if (user.role === UserRole.COMPANY) {
        // Company sees all submissions for this problem
        const subs = await mockDb.getSubmissions(problemId);
        setSubmissions(subs);
      } else if (p) {
        // Check if student already submitted
        const subs = await mockDb.getSubmissions(problemId);
        const mySub = subs.find(s => s.studentId === user.id);
        if (mySub) setMySubmission(mySub);
      }
    };
    fetchData();
  }, [problemId, user.id, user.role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problem) return;
    setIsSubmitting(true);
    const newSub = await mockDb.submitSolution({
      problemId: problem.id,
      studentId: user.id,
      studentName: user.name,
      studentEmail: user.email,
      studentCollege: user.institutionOrCompany,
      solutionText,
      repoLink
    });
    setMySubmission(newSub);
    setIsSubmitting(false);
  };

  const handleRateSubmission = async (subId: string, rating: number, review: string) => {
    await mockDb.rateSubmission(subId, rating, review);
    // Refresh local list
    const updatedSubs = submissions.map(s => s.id === subId ? { ...s, rating, review } : s);
    setSubmissions(updatedSubs);
  };

  const requestHint = async () => {
    if (!problem) return;
    setLoadingHint(true);
    const aiHint = await getStudentHint(problem.title, problem.description);
    setHint(aiHint);
    setLoadingHint(false);
  };

  if (!problem) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={onBack} className="text-slate-500 hover:text-slate-800 mb-6 flex items-center gap-2">
        &larr; Back to Dashboard
      </button>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
        <div className="p-8 border-b border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold text-slate-900">{problem.title}</h1>
                <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100 font-medium">
                  {problem.category}
                </span>
              </div>
              <p className="text-indigo-600 font-medium text-lg">{problem.companyName}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`px-3 py-1 rounded-full font-bold text-sm ${
                problem.difficulty === 'Hard' ? 'bg-red-100 text-red-700' :
                problem.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' :
                'bg-green-100 text-green-700'
              }`}>
                {problem.difficulty}
              </span>
            </div>
          </div>
        </div>
        
        <div className="p-8 grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <section>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Description</h3>
              <div className="prose text-slate-600 whitespace-pre-wrap">{problem.description}</div>
            </section>
            
            <section>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Requirements</h3>
              <div className="flex flex-wrap gap-2">
                {problem.requirements.map(req => (
                  <span key={req} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg text-sm border border-slate-200">
                    {req}
                  </span>
                ))}
              </div>
            </section>
          </div>

          <div className="md:col-span-1 space-y-6">
            {user.role === UserRole.STUDENT && (
               <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                 <h4 className="font-bold text-indigo-900 mb-2">Need Help?</h4>
                 <p className="text-sm text-indigo-700 mb-4">Stuck? Get an AI-powered hint to point you in the right direction without spoiling the answer.</p>
                 {!hint ? (
                   <button 
                    onClick={requestHint}
                    disabled={loadingHint}
                    className="w-full bg-white text-indigo-600 border border-indigo-200 py-2 rounded-lg font-medium hover:bg-indigo-100 transition-colors shadow-sm"
                   >
                     {loadingHint ? 'Thinking...' : 'Get AI Hint'}
                   </button>
                 ) : (
                   <div className="bg-white p-3 rounded border border-indigo-200 text-sm text-slate-700 italic">
                     {hint}
                   </div>
                 )}
               </div>
            )}
          </div>
        </div>
      </div>

      {/* STUDENT SUBMISSION AREA */}
      {user.role === UserRole.STUDENT && (
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Submit Your Solution</h2>
          {mySubmission ? (
             <div className="bg-green-50 border border-green-200 text-green-800 p-6 rounded-xl">
               <div className="flex items-center gap-3 mb-4">
                 <span className="text-4xl">🎉</span>
                 <div>
                   <h3 className="font-bold text-lg">Solution Submitted!</h3>
                   <p className="text-sm">Submitted on {new Date(mySubmission.submittedDate).toLocaleDateString()}</p>
                 </div>
               </div>
               
               {mySubmission.rating ? (
                 <div className="bg-white p-4 rounded-lg border border-green-100 shadow-sm mt-4">
                    <h4 className="font-bold text-slate-800 mb-2">Company Feedback</h4>
                    <div className="flex items-center gap-1 text-amber-400 text-xl mb-2">
                      {[1,2,3,4,5].map(star => (
                        <span key={star}>{star <= mySubmission.rating! ? '★' : '☆'}</span>
                      ))}
                    </div>
                    <p className="text-slate-600 italic">"{mySubmission.review}"</p>
                 </div>
               ) : (
                 <p className="text-green-700 bg-green-100/50 p-3 rounded">The company will review your work soon.</p>
               )}
             </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Explain your approach</label>
                <textarea 
                  required
                  value={solutionText} onChange={e => setSolutionText(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none h-32"
                  placeholder="Briefly explain how you solved the problem..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Repository Link (GitHub/GitLab)</label>
                <input 
                  type="url"
                  required
                  value={repoLink} onChange={e => setRepoLink(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="https://github.com/username/repo"
                />
              </div>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg disabled:opacity-70"
              >
                {isSubmitting ? 'Sending...' : 'Submit Solution'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* COMPANY SUBMISSION REVIEW AREA */}
      {user.role === UserRole.COMPANY && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-800">Submissions ({submissions.length})</h2>
          {submissions.length === 0 ? (
            <p className="text-slate-500 italic">No submissions yet.</p>
          ) : (
            submissions.map(sub => (
              <SubmissionCard key={sub.id} submission={sub} onRate={handleRateSubmission} />
            ))
          )}
        </div>
      )}
    </div>
  );
};

// Extracted Component for cleaner rendering of rating form
const SubmissionCard: React.FC<{
  submission: Submission;
  onRate: (id: string, rating: number, review: string) => void;
}> = ({ submission, onRate }) => {
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [isRating, setIsRating] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h4 className="text-lg font-bold text-slate-900">{submission.studentName}</h4>
          <p className="text-sm text-slate-500">{submission.studentCollege}</p>
        </div>
        <span className="text-xs text-slate-400">{new Date(submission.submittedDate).toLocaleDateString()}</span>
      </div>
      
      <div className="bg-slate-50 p-4 rounded-lg mb-4 text-slate-700 text-sm">
        <p className="font-semibold mb-1 text-xs uppercase text-slate-500">Approach:</p>
        {submission.solutionText}
      </div>
      
      <div className="flex items-center gap-4 mb-4">
        {submission.repoLink && (
          <a 
            href={submission.repoLink} 
            target="_blank" 
            rel="noreferrer"
            className="text-indigo-600 font-medium hover:underline text-sm flex items-center gap-1"
          >
            View Code Repo &rarr;
          </a>
        )}
      </div>

      <div className="border-t border-slate-100 pt-4">
        {submission.rating ? (
           <div>
             <div className="flex items-center gap-2 mb-1">
               <span className="font-bold text-sm text-slate-700">Your Rating:</span>
               <div className="flex text-amber-400">
                 {[1,2,3,4,5].map(s => <span key={s}>{s <= submission.rating! ? '★' : '☆'}</span>)}
               </div>
             </div>
             {submission.review && <p className="text-sm text-slate-600 italic">"{submission.review}"</p>}
           </div>
        ) : (
          !isRating ? (
            <div className="flex gap-2">
               <button 
                onClick={() => setIsRating(true)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm"
              >
                Rate & Review Solution
              </button>
              <button 
                 onClick={() => alert(`Contacting ${submission.studentEmail}...`)}
                 className="text-indigo-600 border border-indigo-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-50"
              >
                Contact via Email
              </button>
            </div>
          ) : (
            <div className="bg-slate-50 p-4 rounded-lg animate-fade-in">
               <h5 className="font-bold text-sm text-slate-800 mb-3">Rate this submission</h5>
               <div className="flex gap-1 mb-3">
                 {[1,2,3,4,5].map(star => (
                   <button 
                     key={star}
                     type="button"
                     onClick={() => setRating(star)}
                     className={`text-2xl focus:outline-none transition-transform hover:scale-110 ${rating >= star ? 'text-amber-400' : 'text-slate-300'}`}
                   >
                     ★
                   </button>
                 ))}
               </div>
               <textarea 
                 value={review}
                 onChange={(e) => setReview(e.target.value)}
                 className="w-full border border-slate-300 rounded p-2 text-sm mb-3 outline-none focus:border-indigo-500"
                 placeholder="Write a short review..."
               />
               <div className="flex gap-2 justify-end">
                 <button 
                   onClick={() => setIsRating(false)}
                   className="text-slate-500 text-sm px-3 py-1 hover:text-slate-700"
                 >
                   Cancel
                 </button>
                 <button 
                   onClick={() => onRate(submission.id, rating, review)}
                   className="bg-indigo-600 text-white text-sm px-4 py-1.5 rounded hover:bg-indigo-700"
                 >
                   Submit Review
                 </button>
               </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};