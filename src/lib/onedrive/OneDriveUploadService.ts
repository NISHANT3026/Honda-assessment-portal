import { DataService } from '../data/DataService';
import { ReportService } from '../reports/ReportService';
import { MockOneDriveAdapter } from './MockOneDriveAdapter';
import { GraphOneDriveAdapter } from './GraphOneDriveAdapter';
import { OneDriveAdapter } from './types';
import { sanitizeFileName } from '../utils';

export class OneDriveUploadService {
  static getAdapter(): OneDriveAdapter {
    const settings = DataService.getSettings();
    return settings.oneDriveMode === 'graph' ? new GraphOneDriveAdapter() : new MockOneDriveAdapter();
  }

  static async uploadPdf(sessionId: string): Promise<boolean> {
    const session = DataService.getSession(sessionId);
    if (!session) throw new Error("Session not found");
    
    const adapter = this.getAdapter();
    const pdfBlob = ReportService.getPdfBlob(session);
    const safeRef = sanitizeFileName(session.candidateReference);
    const pdfName = `Result_${safeRef}_${Date.now()}.pdf`;
    
    const res = await adapter.uploadFile(pdfBlob, pdfName);
    return res.success;
  }

  static async uploadJson(sessionId: string): Promise<boolean> {
    const session = DataService.getSession(sessionId);
    if (!session) throw new Error("Session not found");
    
    const adapter = this.getAdapter();
    const jsonBlob = ReportService.getJsonBlob(session);
    const safeRef = sanitizeFileName(session.candidateReference);
    const jsonName = `Result_${safeRef}_${Date.now()}.json`;
    
    const res = await adapter.uploadFile(jsonBlob, jsonName);
    return res.success;
  }

  static async uploadAssessmentArtifacts(sessionId: string): Promise<void> {
    // 1. Mark as pending immediately
    DataService.updateSession(sessionId, { oneDriveUploadStatus: 'pending' });
    
    try {
      // 2. Upload independently, but concurrently
      const [pdfSuccess, jsonSuccess] = await Promise.all([
        this.uploadPdf(sessionId),
        this.uploadJson(sessionId)
      ]);
      
      // 3. Update status based on results
      if (pdfSuccess && jsonSuccess) {
        DataService.updateSession(sessionId, { oneDriveUploadStatus: 'success' });
      } else {
        DataService.updateSession(sessionId, { oneDriveUploadStatus: 'failed' });
      }
    } catch (error) {
      console.error("Artifact upload failed:", error);
      DataService.updateSession(sessionId, { oneDriveUploadStatus: 'failed' });
    }
  }

  static getUploadStatus(sessionId: string): 'pending' | 'success' | 'failed' | undefined {
    const session = DataService.getSession(sessionId);
    return session?.oneDriveUploadStatus;
  }
}
