
export interface MediaFile {
  id: string;
  name: string;
  type: 'video' | 'audio' | 'image' | 'unknown';
  mimeType: string;
  url: string;
  size: number; // in bytes
  duration?: number; // in seconds
  compression: number; // 0-100
}

export interface AnalyticsData {
  summary: string;
  engagementInsights: string[];
  performanceMetrics: string[];
}

export type UploadStatus = 'pending' | 'uploading' | 'paused' | 'processing' | 'completed' | 'cancelled';

export interface UploadTask {
  id: string;
  file: File;
  progress: number;
  status: UploadStatus;
  compression: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string;
  avatarUrl?: string;
  uploadsCount: number;
  connectionsCount: number;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  status: 'online' | 'offline' | 'busy';
  lastSeen?: string;
}
