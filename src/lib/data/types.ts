export interface Module {
  id: string;
  name: string;
  description: string;
  order: number;
  enabled: boolean;
  questionCount: number;
  timeLimit: number; // in minutes
  status: 'draft' | 'published' | 'archived';
}

export interface Question {
  id: string;
  moduleId: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  enabled: boolean;
}

export interface ModuleAttempt {
  moduleId: string;
  answers: Record<string, string>; // questionId -> selected option text
  score: number;
  totalQuestions: number;
  percentage: number;
  startedAt: string | null;
  completedAt: string | null;
  status: 'not_started' | 'in_progress' | 'completed';
}

export interface TestSession {
  id: string;
  candidateName: string;
  candidateReference: string;
  email?: string;
  department?: string;
  startedAt: string | null;
  completedAt: string | null;
  moduleAttempts: Record<string, ModuleAttempt>;
  overallScore: number;
  overallPercentage: number;
  passFailStatus: 'pass' | 'fail' | 'pending';
  oneDriveUploadStatus?: 'pending' | 'success' | 'failed';
}

export interface Result {
  id: string;
  sessionId: string;
  candidateName: string;
  candidateReference: string;
  moduleScores: Record<string, number>;
  totalScore: number;
  totalQuestions: number;
  percentage: number;
  passFailStatus: 'pass' | 'fail';
  passMark: number;
  completedAt: string;
  pdfFileName: string | null;
  jsonFileName: string | null;
  oneDriveUploadStatus: 'pending' | 'success' | 'failed';
}

export interface AppSettings {
  assessmentTitle: string;
  passMark: number;
  questionDisplayMode: 'single' | 'all';
  showExplanations: boolean;
  storageMode: 'local' | 'backend';
  oneDriveMode: 'mock' | 'graph';
}

// Internal Database Schema mapping for localStorage representation
export interface DatabaseSchema {
  settings: AppSettings;
  modules: Module[];
  questions: Question[];
  sessions: TestSession[];
  results: Result[];
}
