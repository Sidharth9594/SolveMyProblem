import { Problem, ProblemCategory } from "./types";

export const PROBLEM_CATEGORIES: ProblemCategory[] = [
  'Software Development', 
  'Hardware Issues', 
  'Marketing Challenges', 
  'Data Analysis', 
  'Design', 
  'Other'
];

export const MOCK_PROBLEMS: Problem[] = [
  {
    id: 'p1',
    companyId: 'c1',
    companyName: 'TechNova Inc.',
    title: 'Optimize React Rendering Performance',
    description: 'We have a large dashboard that lags when rendering >10k rows. We need a virtualized list implementation with sorting and filtering.',
    category: 'Software Development',
    requirements: ['React', 'TypeScript', 'Performance Profiling'],
    difficulty: 'Hard',
    postedDate: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'Open'
  },
  {
    id: 'p2',
    companyId: 'c2',
    companyName: 'GreenEarth Solutions',
    title: 'Carbon Footprint Calculator UI',
    description: 'Design and build a responsive form wizard that calculates carbon footprint based on user input. Needs to be mobile-friendly.',
    category: 'Design',
    requirements: ['UI/UX', 'Tailwind CSS', 'React Hook Form'],
    difficulty: 'Medium',
    postedDate: new Date(Date.now() - 86400000 * 5).toISOString(),
    status: 'Open'
  }
];