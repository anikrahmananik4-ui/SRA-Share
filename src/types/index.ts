export type TargetOS = 'android' | 'windows' | 'linux' | 'macos' | 'ios' | 'web' | 'android-tv' | 'chromeos';

export type FileCategory = 'all' | 'image' | 'video' | 'audio' | 'document' | 'apk' | 'archive' | 'folder';

export interface DeviceInfo {
  id: string;
  name: string;
  avatar: string;
  os: TargetOS;
  brand: string;
  model: string;
  ip: string;
  port: number;
  batteryLevel: number; // 0 - 100
  storageFreeGB: number;
  storageTotalGB: number;
  signalStrength: number; // dBm or percentage 0 - 100
  isTrusted: boolean;
  isFavorite: boolean;
  pin?: string;
  lastSeen: number; // timestamp
}

export type TransferStatus = 'queued' | 'connecting' | 'transferring' | 'paused' | 'completed' | 'failed' | 'cancelled' | 'rejected';

export interface FileItem {
  id: string;
  name: string;
  size: number; // bytes
  type: string; // mime or extension
  category: FileCategory;
  path?: string;
  lastModified?: number;
  dataUrl?: string; // For previews or inline binary
  blob?: Blob;
  checksum?: string; // SHA-256
  // Specific metadata
  dimensions?: { width: number; height: number };
  duration?: number; // for audio/video in seconds
  apkInfo?: {
    packageName: string;
    versionName: string;
    versionCode: number;
    appName: string;
    minSdkVersion?: number;
    permissions?: string[];
  };
}

export interface ChunkMetadata {
  transferId: string;
  fileId: string;
  chunkIndex: number;
  totalChunks: number;
  chunkSize: number;
  fileSize: number;
  checksum: string;
}

export interface TransferTask {
  id: string;
  file: FileItem;
  sender: DeviceInfo;
  receiver: DeviceInfo;
  direction: 'send' | 'receive';
  status: TransferStatus;
  progress: number; // 0 to 100
  transferredBytes: number;
  totalBytes: number;
  speedBps: number; // Bytes per second
  avgSpeedBps: number;
  maxSpeedBps: number;
  etaSeconds: number;
  startTime: number;
  endTime?: number;
  currentChunkIndex: number;
  totalChunks: number;
  chunkSize: number;
  error?: string;
  checksumVerified?: boolean;
}

export interface NetworkStats {
  connectedPeersCount: number;
  activeUploadsCount: number;
  activeDownloadsCount: number;
  currentUploadSpeedBps: number;
  currentDownloadSpeedBps: number;
  totalTransferredBytes: number;
  wifiSsid?: string;
  localIp: string;
}

export type ThemeMode = 'light' | 'dark' | 'amoled' | 'dynamic';
export type AccentColor = 'blue' | 'purple' | 'emerald' | 'amber' | 'rose' | 'cyan';

export type NavTab = 'home' | 'transfer' | 'files' | 'devices' | 'history' | 'settings';

export interface AppSettings {
  deviceName: string;
  deviceAvatar: string;
  deviceOS: TargetOS;
  saveDirectory: string;
  chunkSizeKB: number; // e.g. 512, 1048, 2048, 4096
  autoAcceptFromTrusted: boolean;
  enableEncryption: boolean;
  enableCompression: boolean;
  maxParallelStreams: number;
  themeMode: ThemeMode;
  accentColor: AccentColor;
  lowBatteryMode: boolean;
  soundNotifications: boolean;
  pinPairingCode: string;
}

export interface PeerMessage {
  type: 
    | 'HEARTBEAT'
    | 'DISCOVERY_BEACON'
    | 'TRANSFER_REQUEST'
    | 'TRANSFER_ACCEPT'
    | 'TRANSFER_REJECT'
    | 'TRANSFER_CHUNK'
    | 'TRANSFER_PAUSE'
    | 'TRANSFER_RESUME'
    | 'TRANSFER_CANCEL'
    | 'TRANSFER_COMPLETE'
    | 'PIN_PAIR_REQUEST'
    | 'PIN_PAIR_RESPONSE';
  senderId: string;
  senderInfo: DeviceInfo;
  targetId?: string;
  payload?: any;
  timestamp: number;
}
