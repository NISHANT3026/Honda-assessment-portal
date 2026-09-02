import { ReportData } from './types';
import { sanitizeFileName } from '../utils';

export class JsonReportService {
  static generateJsonString(reportData: ReportData): string {
    const jsonContent = {
      $schemaVersion: '1.0.0',
      generatedAt: new Date().toISOString(),
      report: reportData,
    };
    return JSON.stringify(jsonContent, null, 2);
  }

  static generateBlob(reportData: ReportData): Blob {
    const jsonString = this.generateJsonString(reportData);
    return new Blob([jsonString], { type: 'application/json' });
  }

  static generateAndDownload(reportData: ReportData): void {
    const blob = this.generateBlob(reportData);
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    const safeRef = sanitizeFileName(reportData.candidateReference);
    a.download = `Result_${safeRef}_${new Date().getTime()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
