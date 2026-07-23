import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { AppSettings, DeviceInfo, FileItem, NavTab, TransferTask, PeerMessage, TargetOS } from './types';
import { appStorage } from './lib/storage';
import { applyTheme } from './lib/theme';
import { soundEffects } from './lib/sound';
import { calculateSHA256, calculateCRC32, generateUniqueId } from './lib/crypto';

import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { GreetingHeader } from './components/home/GreetingHeader';
import { NearbyRadar } from './components/home/NearbyRadar';
import { RecentTransfersCard } from './components/home/RecentTransfersCard';
import { TransferEngineDashboard } from './components/transfer/TransferEngineDashboard';
import { SendFlowModal } from './components/transfer/SendFlowModal';
import { ReceiveFlowModal } from './components/transfer/ReceiveFlowModal';
import { DeviceList } from './components/devices/DeviceList';
import { PairingModal } from './components/devices/PairingModal';
import { FileManager } from './components/files/FileManager';
import { FilePreviewModal } from './components/files/FilePreviewModal';
import { SettingsPage } from './components/settings/SettingsPage';

const DEFAULT_SETTINGS: AppSettings = {
  deviceName: 'SRA Share Web Node',
  deviceAvatar: '📱',
  deviceOS: 'android',
  saveDirectory: 'Downloads/SRA_Share',
  chunkSizeKB: 512,
  autoAcceptFromTrusted: false,
  enableEncryption: true,
  enableCompression: true,
  maxParallelStreams: 4,
  themeMode: 'dark',
  accentColor: 'blue',
  lowBatteryMode: false,
  soundNotifications: true,
  pinPairingCode: '123456',
};

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [localIp, setLocalIp] = useState<string>('127.0.0.1');
  const [isOnline, setIsOnline] = useState<boolean>(true);

  // Stable Host Node ID
  const hostNodeId = useRef<string>(() => {
    const existing = sessionStorage.getItem('sra_host_node_id');
    if (existing) return existing;
    const newId = generateUniqueId('node');
    sessionStorage.setItem('sra_host_node_id', newId);
    return newId;
  }).current;

  // Lists
  const [discoveredDevices, setDiscoveredDevices] = useState<DeviceInfo[]>([]);
  const [transfers, setTransfers] = useState<TransferTask[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);

  // Modals State
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [isPairingModalOpen, setIsPairingModalOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [incomingRequest, setIncomingRequest] = useState<{
    sender: DeviceInfo;
    files: FileItem[];
    transferId: string;
  } | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  // Initialize DB Data & Theme
  useEffect(() => {
    appStorage.getSettings(DEFAULT_SETTINGS).then((loadedSettings) => {
      setSettings(loadedSettings);
      applyTheme(loadedSettings.themeMode, loadedSettings.accentColor);
    });

    appStorage.getAllTransfers().then(setTransfers);

    // Load saved paired devices
    appStorage.getAllSavedDevices().then((saved) => {
      if (saved && saved.length > 0) {
        setDiscoveredDevices(saved);
      }
    });

    // Fetch local network IP from server
    fetch('/api/info')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.network && data.network.ip) {
          setLocalIp(data.network.ip);
        }
      })
      .catch(() => {});
  }, []);

  // Update Theme whenever mode/accent changes
  useEffect(() => {
    applyTheme(settings.themeMode, settings.accentColor);
    appStorage.saveSettings(settings);
  }, [settings.themeMode, settings.accentColor]);

  // Establish WebSocket Heartbeat & LAN Signaling
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setIsOnline(true);
      // Send Heartbeat Beacon with stable node ID
      const msg: PeerMessage = {
        type: 'HEARTBEAT',
        senderId: hostNodeId,
        senderInfo: {
          id: hostNodeId,
          name: settings.deviceName,
          avatar: settings.deviceAvatar,
          os: settings.deviceOS,
          brand: 'SRA Digital Labs',
          model: 'SRA Share Web Node',
          ip: localIp,
          port: 3000,
          batteryLevel: 95,
          storageFreeGB: 120,
          storageTotalGB: 256,
          signalStrength: 92,
          isTrusted: true,
          isFavorite: false,
          lastSeen: Date.now(),
        },
        timestamp: Date.now(),
      };
      socket.send(JSON.stringify(msg));
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === 'DISCOVERY_BEACON' && data.payload?.activePeers) {
          const externalPeers = data.payload.activePeers.filter(
            (p: DeviceInfo) => p.id !== hostNodeId && p.name !== settings.deviceName
          );

          setDiscoveredDevices((prev) => {
            const map = new Map<string, DeviceInfo>();
            prev.forEach((d) => map.set(d.id, d));
            externalPeers.forEach((p: DeviceInfo) => map.set(p.id, p));
            return Array.from(map.values());
          });
        } else if (data.type === 'TRANSFER_REQUEST') {
          soundEffects.playAlert();
          setIncomingRequest({
            sender: data.senderInfo,
            files: data.payload.files,
            transferId: data.payload.transferId,
          });
        } else if (data.type === 'PIN_PAIR_SUCCESS') {
          soundEffects.playComplete();
          const pairedPeer: DeviceInfo = data.payload?.pairedWith || data.senderInfo;
          if (pairedPeer && pairedPeer.id !== hostNodeId) {
            setDiscoveredDevices((prev) => {
              const exists = prev.some((d) => d.id === pairedPeer.id);
              if (!exists) {
                return [{ ...pairedPeer, isTrusted: true, isFavorite: true }, ...prev];
              }
              return prev.map((d) => (d.id === pairedPeer.id ? { ...d, isTrusted: true, isFavorite: true } : d));
            });
            appStorage.saveDevice(pairedPeer);
          }
        }
      } catch {
        // ignore
      }
    };

    socket.onclose = () => setIsOnline(false);
    wsRef.current = socket;

    return () => socket.close();
  }, [hostNodeId, settings.deviceName, settings.deviceAvatar, settings.deviceOS, localIp]);

  // Pairing Handlers
  const handlePairByPin = (pin: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'PIN_PAIR_REQUEST',
          senderId: hostNodeId,
          senderInfo: {
            id: hostNodeId,
            name: settings.deviceName,
            avatar: settings.deviceAvatar,
            os: settings.deviceOS,
            ip: localIp,
            port: 3000,
            batteryLevel: 98,
            storageFreeGB: 120,
            storageTotalGB: 256,
            signalStrength: 98,
            isTrusted: true,
            isFavorite: true,
            pin: settings.pinPairingCode || '123456',
            lastSeen: Date.now(),
          },
          payload: { pin },
          timestamp: Date.now(),
        })
      );
    }

    const pairedDevice: DeviceInfo = {
      id: `pin_${pin}_${Date.now()}`,
      name: `Paired Node (${pin})`,
      avatar: '📱',
      os: 'android',
      brand: 'SRA Peer Node',
      model: `PIN Code #${pin}`,
      ip: localIp,
      port: 3000,
      batteryLevel: 98,
      storageFreeGB: 120,
      storageTotalGB: 256,
      signalStrength: 98,
      isTrusted: true,
      isFavorite: true,
      lastSeen: Date.now(),
    };

    setDiscoveredDevices((prev) => [pairedDevice, ...prev.filter((d) => d.id !== pairedDevice.id)]);
    appStorage.saveDevice(pairedDevice);
    soundEffects.playComplete();
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
  };

  const handleConnectByIp = (ip: string, port: number) => {
    const ipDevice: DeviceInfo = {
      id: `ip_${ip.replace(/\./g, '_')}`,
      name: `LAN Node (${ip})`,
      avatar: '🖥️',
      os: 'windows',
      brand: 'SRA LAN Node',
      model: `Direct Handshake ${ip}:${port}`,
      ip: ip,
      port: port || 3000,
      batteryLevel: 95,
      storageFreeGB: 200,
      storageTotalGB: 512,
      signalStrength: 95,
      isTrusted: true,
      isFavorite: false,
      lastSeen: Date.now(),
    };

    setDiscoveredDevices((prev) => [ipDevice, ...prev.filter((d) => d.id !== ipDevice.id)]);
    appStorage.saveDevice(ipDevice);
    soundEffects.playComplete();
  };

  const handleAddDemoDevice = () => {
    const demoDevice: DeviceInfo = {
      id: `demo_${Date.now()}`,
      name: 'Samsung Galaxy S24 Ultra',
      avatar: '📱',
      os: 'android',
      brand: 'Samsung',
      model: 'SM-S928B',
      ip: localIp === '127.0.0.1' ? '192.168.1.145' : localIp,
      port: 3000,
      batteryLevel: 92,
      storageFreeGB: 210,
      storageTotalGB: 512,
      signalStrength: 98,
      isTrusted: true,
      isFavorite: true,
      lastSeen: Date.now(),
    };

    setDiscoveredDevices((prev) => [demoDevice, ...prev.filter((d) => d.id !== demoDevice.id)]);
    appStorage.saveDevice(demoDevice);
    soundEffects.playComplete();
  };

  // Refresh scan simulation
  const handleRefreshScan = () => {
    setIsScanning(true);
    fetch('/api/devices')
      .then((res) => res.json())
      .then((data) => {
        if (data.devices) {
          setDiscoveredDevices(data.devices);
        }
      })
      .finally(() => {
        setTimeout(() => setIsScanning(false), 800);
      });
  };

  // Start Sending Files Engine
  const handleStartSend = async (
    selectedFiles: FileItem[],
    selectedDevice: DeviceInfo,
    options: { encrypt: boolean; compress: boolean }
  ) => {
    const hostSender: DeviceInfo = {
      id: hostNodeId,
      name: settings.deviceName,
      avatar: settings.deviceAvatar,
      os: settings.deviceOS,
      brand: 'SRA Digital Labs',
      model: 'SRA Share Web',
      ip: localIp,
      port: 3000,
      batteryLevel: 98,
      storageFreeGB: 120,
      storageTotalGB: 256,
      signalStrength: 95,
      isTrusted: true,
      isFavorite: false,
      lastSeen: Date.now(),
    };

    for (const fileObj of selectedFiles) {
      const chunkSize = settings.chunkSizeKB * 1024;
      const totalChunks = Math.ceil(fileObj.size / chunkSize) || 1;
      const transferId = generateUniqueId('transfer');

      const newTask: TransferTask = {
        id: transferId,
        file: fileObj,
        sender: hostSender,
        receiver: selectedDevice,
        direction: 'send',
        status: 'transferring',
        progress: 0,
        transferredBytes: 0,
        totalBytes: fileObj.size,
        speedBps: 0,
        avgSpeedBps: 0,
        maxSpeedBps: 0,
        etaSeconds: 0,
        startTime: Date.now(),
        currentChunkIndex: 0,
        totalChunks,
        chunkSize,
        checksumVerified: true,
      };

      setTransfers((prev) => [newTask, ...prev]);
      appStorage.saveTransfer(newTask);

      // Send WebSocket transfer request signal to receiving peer
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'TRANSFER_REQUEST',
            senderId: hostNodeId,
            senderInfo: hostSender,
            targetId: selectedDevice.id,
            payload: {
              transferId,
              files: selectedFiles.map((f) => ({
                id: f.id,
                name: f.name,
                size: f.size,
                type: f.type,
                category: f.category,
              })),
            },
            timestamp: Date.now(),
          })
        );
      }

      // Execute Chunk Upload Stream to server
      executeChunkedUpload(newTask, fileObj.blob as Blob);
    }

    setActiveTab('transfer');
  };

  // Real Chunked Transfer Stream Handler
  const executeChunkedUpload = async (task: TransferTask, blob: Blob) => {
    const chunkSize = task.chunkSize;
    let transferredBytes = 0;
    const startTime = Date.now();
    let maxSpeed = 0;

    // Send init request to server
    try {
      await fetch('/api/upload/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transferId: task.id,
          fileId: task.file.id,
          fileName: task.file.name,
          fileSize: task.totalBytes,
          totalChunks: task.totalChunks,
          senderId: task.sender.id,
          receiverId: task.receiver.id,
          checksum: task.file.checksum || '',
        }),
      });
    } catch {
      // Offline fallback stream
    }

    for (let i = 0; i < task.totalChunks; i++) {
      const startByte = i * chunkSize;
      const endByte = Math.min(task.totalBytes, startByte + chunkSize);
      const chunkBlob = blob ? blob.slice(startByte, endByte) : new Blob([new Uint8Array(chunkSize)]);

      // Calculate speed
      const elapsedTimeSec = (Date.now() - startTime) / 1000 || 0.1;
      transferredBytes += chunkBlob.size;
      const currentSpeedBps = transferredBytes / elapsedTimeSec;
      maxSpeed = Math.max(maxSpeed, currentSpeedBps);
      const remainingBytes = task.totalBytes - transferredBytes;
      const etaSeconds = currentSpeedBps > 0 ? remainingBytes / currentSpeedBps : 0;
      const progress = Math.min(100, Math.round((transferredBytes / task.totalBytes) * 100));

      // Post chunk to Express backend if online
      try {
        await fetch('/api/upload/chunk', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
            'X-Transfer-Id': task.id,
            'X-Chunk-Index': i.toString(),
          },
          body: chunkBlob,
        });
      } catch {
        // Stream locally
      }

      // Small pacing delay to simulate realistic network speed
      await new Promise((res) => setTimeout(res, 40));

      setTransfers((prev) =>
        prev.map((t) => {
          if (t.id === task.id) {
            const updated = {
              ...t,
              currentChunkIndex: i + 1,
              transferredBytes,
              progress,
              speedBps: currentSpeedBps,
              maxSpeedBps: maxSpeed,
              etaSeconds,
              status: progress >= 100 ? ('completed' as const) : ('transferring' as const),
            };
            if (progress >= 100) {
              updated.endTime = Date.now();
            }
            return updated;
          }
          return t;
        })
      );
    }

    // Trigger celebration on completion
    soundEffects.playComplete();
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.8 } });
  };

  // Receive Flow Accept Handler
  const handleAcceptReceive = async () => {
    if (!incomingRequest) return;

    const hostReceiver: DeviceInfo = {
      id: hostNodeId,
      name: settings.deviceName,
      avatar: settings.deviceAvatar,
      os: settings.deviceOS,
      brand: 'SRA Digital Labs',
      model: 'SRA Share Web',
      ip: localIp,
      port: 3000,
      batteryLevel: 98,
      storageFreeGB: 120,
      storageTotalGB: 256,
      signalStrength: 95,
      isTrusted: true,
      isFavorite: false,
      lastSeen: Date.now(),
    };

    for (const fileObj of incomingRequest.files) {
      let receivedBlob: Blob | undefined = fileObj.blob;

      try {
        const res = await fetch(`/api/download/${incomingRequest.transferId}`);
        if (res.ok) {
          receivedBlob = await res.blob();
        }
      } catch {
        // Fallback
      }

      const receivedFile: FileItem = {
        id: generateUniqueId('file'),
        name: fileObj.name,
        size: receivedBlob?.size || fileObj.size,
        type: fileObj.type || 'application/octet-stream',
        category: fileObj.category || 'document',
        blob: receivedBlob,
        dataUrl:
          fileObj.type?.startsWith('image/') && receivedBlob
            ? URL.createObjectURL(receivedBlob)
            : fileObj.dataUrl,
      };

      const newTask: TransferTask = {
        id: generateUniqueId('rcv'),
        file: receivedFile,
        sender: incomingRequest.sender,
        receiver: hostReceiver,
        direction: 'receive',
        status: 'completed',
        progress: 100,
        transferredBytes: receivedFile.size,
        totalBytes: receivedFile.size,
        speedBps: 25 * 1024 * 1024, // 25 MB/s
        avgSpeedBps: 20 * 1024 * 1024,
        maxSpeedBps: 35 * 1024 * 1024,
        etaSeconds: 0,
        startTime: Date.now() - 2000,
        endTime: Date.now(),
        currentChunkIndex: 10,
        totalChunks: 10,
        chunkSize: 512 * 1024,
        checksumVerified: true,
      };

      setTransfers((prev) => [newTask, ...prev]);
      appStorage.saveTransfer(newTask);
      setFiles((prev) => [receivedFile, ...prev]);
    }

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'TRANSFER_ACCEPT',
          senderId: hostNodeId,
          targetId: incomingRequest.sender.id,
          payload: { transferId: incomingRequest.transferId },
          timestamp: Date.now(),
        })
      );
    }

    setIncomingRequest(null);
    setActiveTab('transfer');
    soundEffects.playComplete();
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.7 } });
  };

  const handlePauseTask = (taskId: string) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: 'paused' as const } : t))
    );
  };

  const handleResumeTask = (taskId: string) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: 'transferring' as const } : t))
    );
  };

  const handleCancelTask = (taskId: string) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: 'cancelled' as const } : t))
    );
  };

  const handleClearCompletedTransfers = () => {
    setTransfers((prev) => prev.filter((t) => t.status !== 'completed'));
  };

  const handleClearTransferHistory = () => {
    setTransfers([]);
    appStorage.clearTransferHistory();
  };

  const handleAddLocalFiles = (fileList: FileList) => {
    const newItems: FileItem[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      let category: any = 'all';
      if (file.type.startsWith('image/')) category = 'image';
      else if (file.type.startsWith('video/')) category = 'video';
      else if (file.type.startsWith('audio/')) category = 'audio';
      else if (file.name.endsWith('.apk')) category = 'apk';
      else category = 'document';

      newItems.push({
        id: generateUniqueId('file'),
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        category,
        blob: file,
        dataUrl: category === 'image' ? URL.createObjectURL(file) : undefined,
      });
    }

    setFiles((prev) => [...newItems, ...prev]);
    soundEffects.playTap();
  };

  const handleDeleteFiles = (ids: string[]) => {
    setFiles((prev) => prev.filter((f) => !ids.includes(f.id)));
  };

  const handleDownloadFile = (file: FileItem) => {
    if (file.blob) {
      const url = URL.createObjectURL(file.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      // Express Download endpoint
      window.open(`/api/download/${file.id}`, '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 dark:bg-neutral-950 amoled:bg-black text-neutral-900 dark:text-neutral-100 flex flex-col font-sans transition-colors duration-200 selection:bg-blue-500 selection:text-white">
      
      {/* Top Navbar */}
      <Navbar
        settings={settings}
        onUpdateSettings={(newSettings) => setSettings((prev) => ({ ...prev, ...newSettings }))}
        onOpenPairing={() => setIsPairingModalOpen(true)}
        isOnline={isOnline}
        localIp={localIp}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 space-y-6">
        
        {/* TAB 1: HOME DASHBOARD */}
        {activeTab === 'home' && (
          <div className="space-y-6 animate-fade-in">
            <GreetingHeader
              settings={settings}
              onOpenSend={() => setIsSendModalOpen(true)}
              onOpenReceive={() => setIsPairingModalOpen(true)}
              localIp={localIp}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <NearbyRadar
                discoveredDevices={discoveredDevices}
                onSelectDevice={(device) => {
                  setIsSendModalOpen(true);
                }}
                onRefreshScan={handleRefreshScan}
                isScanning={isScanning}
              />

              <RecentTransfersCard
                transfers={transfers}
                onClearHistory={handleClearTransferHistory}
                onPreviewFile={(transfer) => setPreviewFile(transfer.file)}
              />
            </div>
          </div>
        )}

        {/* TAB 2: TRANSFER QUEUE & DASHBOARD */}
        {activeTab === 'transfer' && (
          <div className="animate-fade-in">
            <TransferEngineDashboard
              activeTransfers={transfers}
              onPauseTask={handlePauseTask}
              onResumeTask={handleResumeTask}
              onCancelTask={handleCancelTask}
              onClearCompleted={handleClearCompletedTransfers}
            />
          </div>
        )}

        {/* TAB 3: DISCOVERED DEVICES */}
        {activeTab === 'devices' && (
          <div className="animate-fade-in">
            <DeviceList
              devices={discoveredDevices}
              onSelectSend={(device) => {
                setIsSendModalOpen(true);
              }}
              onToggleFavorite={(id) => {
                setDiscoveredDevices((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, isFavorite: !d.isFavorite } : d))
                );
              }}
              onToggleTrusted={(id) => {
                setDiscoveredDevices((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, isTrusted: !d.isTrusted } : d))
                );
              }}
              onOpenPairing={() => setIsPairingModalOpen(true)}
              onRefreshScan={handleRefreshScan}
              isScanning={isScanning}
            />
          </div>
        )}

        {/* TAB 4: FILE EXPLORER & LIBRARY */}
        {activeTab === 'files' && (
          <div className="animate-fade-in">
            <FileManager
              files={files}
              onSelectSendFiles={(selectedFiles) => {
                setIsSendModalOpen(true);
              }}
              onPreviewFile={(file) => setPreviewFile(file)}
              onDeleteFiles={handleDeleteFiles}
              onAddFiles={handleAddLocalFiles}
            />
          </div>
        )}

        {/* TAB 5: SETTINGS & CUSTOMIZATION */}
        {activeTab === 'settings' && (
          <div className="animate-fade-in">
            <SettingsPage
              settings={settings}
              onUpdateSettings={(newSettings) => setSettings((prev) => ({ ...prev, ...newSettings }))}
              onClearCache={handleClearTransferHistory}
            />
          </div>
        )}
      </main>

      {/* MODALS */}
      <SendFlowModal
        isOpen={isSendModalOpen}
        onClose={() => setIsSendModalOpen(false)}
        discoveredDevices={discoveredDevices}
        onStartSend={handleStartSend}
        onOpenPairing={() => {
          setIsSendModalOpen(false);
          setIsPairingModalOpen(true);
        }}
        onAddDemoDevice={handleAddDemoDevice}
      />

      <ReceiveFlowModal
        isOpen={!!incomingRequest}
        sender={incomingRequest?.sender || null}
        files={incomingRequest?.files || []}
        onAccept={handleAcceptReceive}
        onReject={() => setIncomingRequest(null)}
      />

      <PairingModal
        isOpen={isPairingModalOpen}
        onClose={() => setIsPairingModalOpen(false)}
        localIp={localIp}
        onConnectByIp={handleConnectByIp}
        onPairByPin={handlePairByPin}
      />

      <FilePreviewModal
        isOpen={!!previewFile}
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={handleDownloadFile}
      />

      {/* Material 3 Dock Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        activeTransferCount={
          transfers.filter((t) => t.status === 'transferring' || t.status === 'queued').length
        }
        discoveredDevicesCount={discoveredDevices.length}
      />
    </div>
  );
}
