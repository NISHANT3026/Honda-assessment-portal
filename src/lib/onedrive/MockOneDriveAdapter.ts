import { OneDriveAdapter, UploadResult } from './types';

export class MockOneDriveAdapter implements OneDriveAdapter {
  async uploadFile(file: Blob, fileName: string): Promise<UploadResult> {
    console.log(`[MockOneDrive] Starting simulated upload for ${fileName}...`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 90% success rate simulation
    if (Math.random() > 0.1) {
      console.log(`[MockOneDrive] Upload successful: ${fileName}`);
      return {
        success: true,
        fileId: `mock-id-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        fileName,
      };
    } else {
      console.error(`[MockOneDrive] Upload failed: ${fileName}`);
      return {
        success: false,
        error: 'Simulated mock upload failure',
      };
    }
  }
}
