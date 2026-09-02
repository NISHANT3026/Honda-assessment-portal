import { OneDriveAdapter, UploadResult } from './types';

export class GraphOneDriveAdapter implements OneDriveAdapter {
  async uploadFile(file: Blob, fileName: string): Promise<UploadResult> {
    try {
      const formData = new FormData();
      formData.append('file', file, fileName);

      const response = await fetch('/api/onedrive/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed with status ${response.status}`);
      }

      const data = await response.json();
      return {
        success: data.success,
        fileId: data.fileId,
        fileName: data.fileName || fileName,
        error: data.error,
      };
    } catch (error: any) {
      console.error('[GraphOneDrive] Upload error:', error);
      return {
        success: false,
        error: error.message || 'Unknown error occurred during Graph upload',
      };
    }
  }
}
