export interface UploadResult {
  success: boolean;
  fileId?: string;
  fileName?: string;
  error?: string;
}

export interface OneDriveAdapter {
  uploadFile(file: Blob, fileName: string): Promise<UploadResult>;
}
