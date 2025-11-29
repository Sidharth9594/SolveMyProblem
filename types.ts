export enum UserRole {
  STUDENT = 'STUDENT',
  COMPANY = 'COMPANY'
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  institutionOrCompany: string; // College name for student, Company name for company
}

export type ProblemCategory = 'Software Development' | 'Hardware Issues' | 'Marketing Challenges' | 'Data Analysis' | 'Design' | 'Other';

export interface Problem {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  description: string;
  category: ProblemCategory;
  requirements: string[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
  postedDate: string;
  status: 'Open' | 'Closed';
}

export interface Submission {
  id: string;
  problemId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentCollege: string;
  solutionText: string;
  repoLink?: string;
  submittedDate: string;
  rating?: number; // 1-5
  review?: string;
}

export type PageView = 'LANDING' | 'AUTH' | 'COMPANY_DASHBOARD' | 'STUDENT_DASHBOARD' | 'PROBLEM_DETAIL';