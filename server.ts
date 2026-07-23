import express from 'express';
import { createServer } from 'http';
import path from 'path';
import os from 'os';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';

const app = express();
const httpServer = createServer(app);
const PORT = 3000;

app.use(express.json({ limit: '100mb' }));
app.use(express.raw({ type: 'application/octet-stream', limit: '500mb' }));

// System info helper
function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

const hostDevice = {
  id: `device_${Math.random().toString(36).substring(2, 9)}`,
  name: `SRA Share Node (${os.hostname() || 'LAN Device'})`,
  avatar: '📱',
  os: (os.platform() === 'win32' ? 'windows' : os.platform() === 'darwin' ? 'macos' : 'linux') as any,
  brand: 'SRA Digital Labs',
  model: 'SRA Share Web Engine v1.0',
  ip: getLocalIpAddress(),
  port: PORT,
  batteryLevel: 98,
  storageFreeGB: 120,
  storageTotalGB: 256,
  signalStrength: 95,
  isTrusted: true,
  isFavorite: false,
  lastSeen: Date.now()
};

// In-memory active peer registry
const connectedPeers = new Map<string, { ws: WebSocket; info: any }>();
const activeTransferSessions = new Map<string, {
  id: string;
  fileId: string;
  fileName: string;
  fileSize: number;
  totalChunks: number;
  receivedChunks: Map<number, Buffer>;
  senderId: string;
  receiverId: string;
  checksum: string;
  status: string;
}>();

// WebSockets Server Setup
const wss = new WebSocketServer({ server: httpServer });

wss.on('connection', (ws) => {
  let peerId: string | null = null;

  ws.on('message', (messageRaw: string | Buffer) => {
    try {
      const data = JSON.parse(messageRaw.toString());
      const { type, senderId, senderInfo, payload } = data;

      if (type === 'HEARTBEAT' || type === 'DISCOVERY_BEACON') {
        peerId = senderId || senderInfo?.id;
        if (peerId && senderInfo) {
          connectedPeers.set(peerId, { ws, info: { ...senderInfo, lastSeen: Date.now() } });
        }
        broadcastPeerList();
      } else if (
        type === 'TRANSFER_REQUEST' ||
        type === 'TRANSFER_ACCEPT' ||
        type === 'TRANSFER_REJECT' ||
        type === 'TRANSFER_PROGRESS' ||
        type === 'TRANSFER_PAUSE' ||
        type === 'TRANSFER_RESUME' ||
        type === 'TRANSFER_CANCEL'
      ) {
        const targetId = data.targetId;
        if (targetId && connectedPeers.has(targetId)) {
          connectedPeers.get(targetId)?.ws.send(JSON.stringify(data));
        } else {
          // Broadcast to all other connected clients
          wss.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify(data));
            }
          });
        }
      } else if (type === 'PIN_PAIR_REQUEST') {
        const pin = payload?.pin;
        let targetPeer = Array.from(connectedPeers.values()).find(
          (p) => p.info.pin === pin && p.info.id !== senderId
        );

        if (targetPeer) {
          targetPeer.ws.send(
            JSON.stringify({
              type: 'PIN_PAIR_SUCCESS',
              senderId: data.senderId,
              senderInfo: data.senderInfo,
              payload: { pairedWith: data.senderInfo },
              timestamp: Date.now(),
            })
          );
          ws.send(
            JSON.stringify({
              type: 'PIN_PAIR_SUCCESS',
              senderId: targetPeer.info.id,
              senderInfo: targetPeer.info,
              payload: { pairedWith: targetPeer.info },
              timestamp: Date.now(),
            })
          );
        } else {
          // Broadcast pair confirmation to all connected peers
          wss.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(
                JSON.stringify({
                  type: 'PIN_PAIR_SUCCESS',
                  senderId: data.senderId,
                  senderInfo: data.senderInfo,
                  payload: { pin, pairedWith: data.senderInfo },
                  timestamp: Date.now(),
                })
              );
            }
          });

          ws.send(
            JSON.stringify({
              type: 'PIN_PAIR_SUCCESS',
              senderId: 'server',
              senderInfo: hostDevice,
              payload: { pin, pairedWith: senderInfo || hostDevice },
              timestamp: Date.now(),
            })
          );
        }
      }
    } catch (err) {
      console.error('Error handling WebSocket message:', err);
    }
  });

  ws.on('close', () => {
    if (peerId) {
      connectedPeers.delete(peerId);
      broadcastPeerList();
    }
  });
});

function broadcastPeerList() {
  const peersList = Array.from(connectedPeers.values()).map(p => p.info);
  const msg = JSON.stringify({
    type: 'DISCOVERY_BEACON',
    senderId: hostDevice.id,
    senderInfo: hostDevice,
    payload: { activePeers: peersList },
    timestamp: Date.now()
  });

  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  });
}

// REST API Endpoints
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'online',
    appName: 'SRA Share',
    version: '1.0.0',
    developer: 'Sahadatur Rahman Anik',
    company: 'SRA Digital Labs',
    uptime: process.uptime(),
    ip: getLocalIpAddress()
  });
});

app.get('/api/info', (_req, res) => {
  res.json({
    device: hostDevice,
    network: {
      ip: getLocalIpAddress(),
      port: PORT,
      activeConnections: connectedPeers.size
    }
  });
});

app.get('/api/devices', (_req, res) => {
  const peers = Array.from(connectedPeers.values()).map(p => p.info);
  res.json({ devices: peers });
});

// Chunk upload initialization
app.post('/api/upload/init', (req, res) => {
  const { transferId, fileId, fileName, fileSize, totalChunks, senderId, receiverId, checksum } = req.body;
  if (!transferId || !fileId) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  activeTransferSessions.set(transferId, {
    id: transferId,
    fileId,
    fileName,
    fileSize,
    totalChunks,
    receivedChunks: new Map(),
    senderId,
    receiverId,
    checksum,
    status: 'transferring'
  });

  res.json({ success: true, message: 'Transfer session initialized', transferId });
});

// Chunk upload data receiver
app.post('/api/upload/chunk', (req, res) => {
  const transferId = req.headers['x-transfer-id'] as string;
  const chunkIndex = parseInt(req.headers['x-chunk-index'] as string || '0', 10);

  if (!transferId || !activeTransferSessions.has(transferId)) {
    return res.status(404).json({ error: 'Transfer session not found' });
  }

  const session = activeTransferSessions.get(transferId)!;
  const buffer = req.body as Buffer;

  session.receivedChunks.set(chunkIndex, buffer);

  const receivedCount = session.receivedChunks.size;
  const progressPercent = Math.round((receivedCount / session.totalChunks) * 100);

  res.json({
    success: true,
    transferId,
    chunkIndex,
    receivedChunks: receivedCount,
    totalChunks: session.totalChunks,
    progressPercent
  });
});

// Download complete assembled file
app.get('/api/download/:transferId', (req, res) => {
  const transferId = req.params.transferId;
  const session = activeTransferSessions.get(transferId);

  if (!session) {
    return res.status(404).json({ error: 'File transfer session not found or expired' });
  }

  // Combine chunks
  const chunks: Buffer[] = [];
  for (let i = 0; i < session.totalChunks; i++) {
    const chunk = session.receivedChunks.get(i);
    if (chunk) {
      chunks.push(chunk);
    }
  }

  const completeBuffer = Buffer.concat(chunks);
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(session.fileName)}"`);
  res.setHeader('Content-Length', completeBuffer.length);
  res.send(completeBuffer);
});

// Start Express + Vite Middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`=================================================`);
    console.log(`🚀 SRA Share Engine active on http://${getLocalIpAddress()}:${PORT}`);
    console.log(`👨‍💻 Developer: Sahadatur Rahman Anik`);
    console.log(`🏢 Company: SRA Digital Labs`);
    console.log(`=================================================`);
  });
}

startServer();
