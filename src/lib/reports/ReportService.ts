import { ReportData } from './types';
import { JsonReportService } from './JsonReportService';
import { PdfReportService } from './PdfReportService';
import { TestSession, AppSettings, Module } from '../data/types';
import { DataService } from '../data/DataService';

export class ReportService {
  static buildReportData(session: TestSession): ReportData {
    const settings = DataService.getSettings();
    const modules = DataService.getModules();
    
    const reportModules = Object.values(session.moduleAttempts).map(attempt => {
      const mod = modules.find(m => m.id === attempt.moduleId);
      return {
        moduleId: attempt.moduleId,
        moduleName: mod ? mod.name : 'Unknown Module',
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        percentage: attempt.percentage,
        isPassed: attempt.percentage >= settings.passMark
      };
    });

    const isPassed = session.overallPercentage !== undefined ? (session.overallPercentage >= settings.passMark) : false;

    const totalQuestions = Object.values(session.moduleAttempts).reduce((acc, attempt) => acc + (attempt.totalQuestions || 0), 0);

    return {
      assessmentTitle: settings.assessmentTitle,
      candidateName: session.candidateName,
      candidateReference: session.candidateReference,
      completionDate: session.completedAt || session.startedAt || new Date().toISOString(),
      overallScore: session.overallScore || 0,
      totalQuestions: totalQuestions,
      overallPercentage: session.overallPercentage || 0,
      passMark: settings.passMark,
      isPassed,
      modules: reportModules
    };
  }

  static getPdfBlob(session: TestSession): Blob {
    const data = this.buildReportData(session);
    return PdfReportService.generateBlob(data);
  }

  static getJsonBlob(session: TestSession): Blob {
    const data = this.buildReportData(session);
    return JsonReportService.generateBlob(data);
  }

  static downloadJson(session: TestSession): void {
    const data = this.buildReportData(session);
    JsonReportService.generateAndDownload(data);
  }

  static downloadPdf(session: TestSession): void {
    const data = this.buildReportData(session);
    PdfReportService.generateAndDownload(data);
  }
}
