import { TestSession, AppSettings, Module } from '../data/types';

export interface ReportData {
  assessmentTitle: string;
  candidateName: string;
  candidateReference: string;
  completionDate: string;
  overallScore: number;
  totalQuestions: number;
  overallPercentage: number;
  passMark: number;
  isPassed: boolean;
  modules: ReportModuleData[];
}

export interface ReportModuleData {
  moduleId: string;
  moduleName: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  isPassed: boolean;
}
