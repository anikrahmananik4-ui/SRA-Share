import { AppSettings, DeviceInfo, TransferTask } from '../types';

const DB_NAME = 'SRA_Share_DB';
const DB_VERSION = 1;

class IndexedDBStorage {
  private dbPromise: Promise<IDBDatabase>;

  constructor() {
    this.dbPromise = this.initDB();
  }

  private initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);

      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Transfers store
        if (!db.objectStoreNames.contains('transfers')) {
          db.createObjectStore('transfers', { keyPath: 'id' });
        }

        // Received files blob store
        if (!db.objectStoreNames.contains('file_blobs')) {
          db.createObjectStore('file_blobs', { keyPath: 'id' });
        }

        // Devices store
        if (!db.objectStoreNames.contains('devices')) {
          db.createObjectStore('devices', { keyPath: 'id' });
        }

        // App settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
    });
  }

  // --- TRANSFERS ---
  async saveTransfer(transfer: TransferTask): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      // Remove raw blob or file data from state serialization if needed
      const cleanTask = { ...transfer };
      if (cleanTask.file && cleanTask.file.blob) {
        delete (cleanTask.file as any).blob;
      }
      const tx = db.transaction('transfers', 'readwrite');
      const store = tx.objectStore('transfers');
      const request = store.put(cleanTask);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getAllTransfers(): Promise<TransferTask[]> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('transfers', 'readonly');
      const store = tx.objectStore('transfers');
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteTransfer(id: string): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('transfers', 'readwrite');
      const store = tx.objectStore('transfers');
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async clearTransferHistory(): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('transfers', 'readwrite');
      const store = tx.objectStore('transfers');
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- FILE BLOBS ---
  async saveFileBlob(fileId: string, blob: Blob): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('file_blobs', 'readwrite');
      const store = tx.objectStore('file_blobs');
      const request = store.put({ id: fileId, blob, timestamp: Date.now() });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getFileBlob(fileId: string): Promise<Blob | null> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('file_blobs', 'readonly');
      const store = tx.objectStore('file_blobs');
      const request = store.get(fileId);
      request.onsuccess = () => resolve(request.result ? request.result.blob : null);
      request.onerror = () => reject(request.error);
    });
  }

  // --- DEVICES ---
  async saveDevice(device: DeviceInfo): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('devices', 'readwrite');
      const store = tx.objectStore('devices');
      const request = store.put(device);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getAllSavedDevices(): Promise<DeviceInfo[]> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('devices', 'readonly');
      const store = tx.objectStore('devices');
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  // --- SETTINGS ---
  async getSettings(defaultSettings: AppSettings): Promise<AppSettings> {
    const db = await this.dbPromise;
    return new Promise((resolve) => {
      const tx = db.transaction('settings', 'readonly');
      const store = tx.objectStore('settings');
      const request = store.get('app_config');
      request.onsuccess = () => {
        if (request.result && request.result.value) {
          resolve({ ...defaultSettings, ...request.result.value });
        } else {
          resolve(defaultSettings);
        }
      };
      request.onerror = () => resolve(defaultSettings);
    });
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('settings', 'readwrite');
      const store = tx.objectStore('settings');
      const request = store.put({ key: 'app_config', value: settings });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

export const appStorage = new IndexedDBStorage();
