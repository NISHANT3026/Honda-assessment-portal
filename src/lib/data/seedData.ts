import { Module, Question, TestSession, Result, AppSettings } from './types';

export const defaultSettings: AppSettings = {
  assessmentTitle: 'Candidate Assessment Portal',
  passMark: 70,
  questionDisplayMode: 'single',
  showExplanations: true,
  storageMode: 'local',
  oneDriveMode: 'mock',
};

export const mockModules: Module[] = [
  {
    id: 'mod-1',
    name: 'General Aptitude',
    description: 'Assesses logical reasoning, quantitative aptitude, and basic analytical skills.',
    order: 1,
    enabled: true,
    questionCount: 20,
    timeLimit: 30,
    status: 'published',
  },
  {
    id: 'mod-2',
    name: 'Technical Knowledge (Automotive)',
    description: 'Evaluates core engineering concepts and automotive industry knowledge.',
    order: 2,
    enabled: true,
    questionCount: 25,
    timeLimit: 40,
    status: 'published',
  },
  {
    id: 'mod-3',
    name: 'Behavioral & Culture Fit',
    description: 'Scenario-based questions to determine alignment with Honda core values.',
    order: 3,
    enabled: true,
    questionCount: 15,
    timeLimit: 20,
    status: 'published',
  },
  {
    id: 'mod-4',
    name: 'Quality & Process Management',
    description: 'Focuses on Six Sigma, lean manufacturing, and Honda Quality Standards.',
    order: 4,
    enabled: true,
    questionCount: 20,
    timeLimit: 30,
    status: 'published',
  },
  {
    id: 'mod-5',
    name: 'Communication Skills',
    description: 'Tests written comprehension and professional communication.',
    order: 5,
    enabled: true,
    questionCount: 15,
    timeLimit: 20,
    status: 'published',
  },
];

export const mockQuestions: Question[] = [
  // Mod 1: Aptitude
  {
    id: 'q-1-1',
    moduleId: 'mod-1',
    questionText: 'If a car travels 60 km in 45 minutes, what is its speed in km/hr?',
    options: ['75 km/hr', '80 km/hr', '90 km/hr', '100 km/hr'],
    correctAnswer: '80 km/hr',
    explanation: 'Speed = Distance / Time. Time = 45/60 = 0.75 hours. 60 / 0.75 = 80 km/hr.',
    difficulty: 'easy',
    enabled: true,
  },
  // Mod 2: Technical
  {
    id: 'q-2-1',
    moduleId: 'mod-2',
    questionText: 'Which of the following components is responsible for mixing air and fuel in older internal combustion engines?',
    options: ['Fuel Injector', 'Carburetor', 'Catalytic Converter', 'Alternator'],
    correctAnswer: 'Carburetor',
    explanation: 'A carburetor blends air and fuel for an internal combustion engine.',
    difficulty: 'medium',
    enabled: true,
  },
];

export const mockSessions: TestSession[] = [
  {
    id: 'session-1',
    candidateName: 'Rahul Sharma',
    candidateReference: 'REF-2024-001',
    startedAt: new Date(Date.now() - 3600000).toISOString(),
    completedAt: null,
    moduleAttempts: {
      'mod-1': {
        moduleId: 'mod-1',
        answers: {},
        score: 0,
        totalQuestions: 20,
        percentage: 0,
        startedAt: new Date(Date.now() - 3600000).toISOString(),
        completedAt: null,
        status: 'in_progress',
      }
    },
    overallScore: 0,
    overallPercentage: 0,
    passFailStatus: 'pending',
  }
];

export const mockResults: Result[] = [
  {
    id: 'res-1',
    sessionId: 'session-prev-1',
    candidateName: 'Priya Patel',
    candidateReference: 'REF-2024-000',
    moduleScores: {
      'mod-1': 18,
      'mod-2': 22,
      'mod-3': 14,
      'mod-4': 19,
      'mod-5': 12,
    },
    totalScore: 85,
    totalQuestions: 95,
    percentage: 89.47,
    passFailStatus: 'pass',
    passMark: 70,
    completedAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    pdfFileName: 'Priya_Patel_REF-2024-000_Result.pdf',
    jsonFileName: 'Priya_Patel_REF-2024-000_Data.json',
    oneDriveUploadStatus: 'success',
  }
];
