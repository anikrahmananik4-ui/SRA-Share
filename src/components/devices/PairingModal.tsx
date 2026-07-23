import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { QrCode, KeyRound, Network, X, CheckCircle2, ShieldAlert } from 'lucide-react';
import { generatePairingPin } from '../../lib/crypto';
import { soundEffects } from '../../lib/sound';

interface PairingModalProps {
  isOpen: boolean;
  onClose: () => void;
  localIp: string;
  onConnectByIp: (ip: string, port: number) => void;
  onPairByPin: (pin: string) => void;
}

export const PairingModal: React.FC<PairingModalProps> = ({
  isOpen,
  onClose,
  localIp,
  onConnectByIp,
  onPairByPin,
}) => {
  const [activeTab, setActiveTab] = useState<'qr' | 'pin' | 'ip'>('qr');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [generatedPin] = useState<string>(() => generatePairingPin());
  const [inputPin, setInputPin] = useState<string>('');
  const [targetIp, setTargetIp] = useState<string>('');
  const [targetPort, setTargetPort] = useState<number>(3000);
  const [pinSuccess, setPinSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      const qrString = `srashare://connect?ip=${localIp}&port=3000&pin=${generatedPin}`;
      QRCode.toDataURL(qrString, { width: 300, margin: 2 })
        .then((url) => setQrDataUrl(url))
        .catch(console.error);
    }
  }, [isOpen, localIp, generatedPin]);

  if (!isOpen) return null;

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputPin.length < 6) return;
    soundEffects.playTap();
    onPairByPin(inputPin);
    setPinSuccess(true);
    setTimeout(() => {
      setPinSuccess(false);
      onClose();
    }, 1500);
  };

  const handleIpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetIp) return;
    soundEffects.playTap();
    onConnectByIp(targetIp, targetPort);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-neutral-900 amoled:bg-neutral-950 rounded-3xl max-w-md w-full p-6 border border-neutral-200 dark:border-neutral-800 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white">Device Pairing</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Connect nearby devices instantly via QR, PIN, or IP
            </p>
          </div>

          <button
            onClick={() => {
              soundEffects.playTap();
              onClose();
            }}
            className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-1 rounded-2xl bg-neutral-100 dark:bg-neutral-800/80 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <button
            onClick={() => {
              soundEffects.playTap();
              setActiveTab('qr');
            }}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'qr'
                ? 'bg-white dark:bg-neutral-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : ''
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR Code</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playTap();
              setActiveTab('pin');
            }}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'pin'
                ? 'bg-white dark:bg-neutral-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : ''
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>PIN Pair</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playTap();
              setActiveTab('ip');
            }}
            className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'ip'
                ? 'bg-white dark:bg-neutral-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : ''
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>Manual IP</span>
          </button>
        </div>

        {/* TAB 1: QR CODE */}
        {activeTab === 'qr' && (
          <div className="text-center space-y-4">
            <div className="p-4 rounded-3xl bg-white border border-neutral-200 inline-block shadow-md">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="SRA Share QR Code" className="w-56 h-56 mx-auto rounded-2xl" />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center text-xs text-neutral-400">
                  Generating QR...
                </div>
              )}
            </div>

            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Scan this QR code with camera or another SRA Share app to auto-connect over WiFi.
            </p>
          </div>
        )}

        {/* TAB 2: PIN PAIRING */}
        {activeTab === 'pin' && (
          <div className="space-y-4 text-center">
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/60 dark:border-neutral-700/50">
              <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                Your Device Pairing PIN
              </p>
              <p className="text-3xl font-extrabold tracking-widest text-blue-600 dark:text-blue-400 mt-1 font-mono">
                {generatedPin}
              </p>
            </div>

            <form onSubmit={handlePinSubmit} className="space-y-3 text-left">
              <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
                Enter Peer's 6-Digit PIN
              </label>
              <input
                type="text"
                maxLength={6}
                value={inputPin}
                onChange={(e) => setInputPin(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full px-4 py-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white font-mono text-center text-xl tracking-widest border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              {pinSuccess && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>PIN Authenticated! Pairing established.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={inputPin.length < 6}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-md"
              >
                Connect via PIN
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: MANUAL IP */}
        {activeTab === 'ip' && (
          <form onSubmit={handleIpSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
                Target IP Address
              </label>
              <input
                type="text"
                value={targetIp}
                onChange={(e) => setTargetIp(e.target.value)}
                placeholder="192.168.1.100"
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white font-mono text-sm border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
                Port Number
              </label>
              <input
                type="number"
                value={targetPort}
                onChange={(e) => setTargetPort(parseInt(e.target.value, 10) || 3000)}
                placeholder="3000"
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white font-mono text-sm border border-neutral-200 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={!targetIp}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-md"
            >
              Direct IP Handshake
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
