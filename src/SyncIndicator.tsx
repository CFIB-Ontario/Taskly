import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Cloud,
  CloudOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Monitor,
  Smartphone,
  ArrowLeftRight,
  ChevronDown,
} from 'lucide-react';
import type { SyncStatus } from './useFirebaseSync';

interface SyncIndicatorProps {
  syncStatus: SyncStatus;
  lastSynced: Date | null;
  isOnline: boolean;
  firebaseReady: boolean;
  onForceSync: () => void;
}

function timeAgo(date: Date | null): string {
  if (!date) return 'Never';
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 5) return 'Just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export default function SyncIndicator({
  syncStatus,
  lastSynced,
  isOnline,
  firebaseReady,
  onForceSync,
}: SyncIndicatorProps) {
  const [expanded, setExpanded] = useState(false);

  const statusConfig = {
    connected: {
      color: 'bg-emerald-500',
      ring: 'ring-emerald-500/30',
      text: 'Synced',
      textColor: 'text-emerald-400',
      icon: CheckCircle2,
      pulse: false,
    },
    syncing: {
      color: 'bg-amber-400',
      ring: 'ring-amber-400/30',
      text: 'Syncing...',
      textColor: 'text-amber-400',
      icon: Loader2,
      pulse: true,
    },
    offline: {
      color: 'bg-red-500',
      ring: 'ring-red-500/30',
      text: firebaseReady ? 'Offline' : 'Local Only',
      textColor: 'text-red-400',
      icon: CloudOff,
      pulse: false,
    },
    error: {
      color: 'bg-red-500',
      ring: 'ring-red-500/30',
      text: 'Sync Error',
      textColor: 'text-red-400',
      icon: AlertCircle,
      pulse: false,
    },
  };

  const config = statusConfig[syncStatus];
  const StatusIcon = config.icon;

  return (
    <div className="relative">
      {/* Main indicator button */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/80 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-white dark:hover:bg-white/10 transition-all group"
      >
        {/* Sync light */}
        <span className="relative flex h-3 w-3">
          {config.pulse && (
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.color} opacity-50`} />
          )}
          <span className={`relative inline-flex rounded-full h-3 w-3 ${config.color} ring-4 ${config.ring}`} />
        </span>

        <span className={`text-xs font-semibold ${config.textColor} hidden sm:inline`}>
          {config.text}
        </span>

        <ChevronDown
          size={14}
          className={`text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Expanded panel */}
      <AnimatePresence>
        {expanded && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setExpanded(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-72 z-50 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="px-4 py-3 bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-2">
                  <Cloud size={16} className="text-indigo-500" />
                  <span className="text-sm font-bold text-gray-800 dark:text-white">
                    Sync Status
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-4">
                {/* Status row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <StatusIcon
                      size={18}
                      className={`${config.textColor} ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                    />
                    <div>
                      <p className={`text-sm font-semibold ${config.textColor}`}>
                        {config.text}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        Last synced: {timeAgo(lastSynced)}
                      </p>
                    </div>
                  </div>
                  <span className="relative flex h-3.5 w-3.5">
                    {config.pulse && (
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.color} opacity-40`} />
                    )}
                    <span className={`relative inline-flex rounded-full h-3.5 w-3.5 ${config.color}`} />
                  </span>
                </div>

                {/* Connection info */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-white/5">
                  <div className="flex items-center gap-2">
                    {isOnline ? (
                      <Wifi size={15} className="text-emerald-500" />
                    ) : (
                      <WifiOff size={15} className="text-red-400" />
                    )}
                    <span className="text-xs text-gray-600 dark:text-gray-300">
                      {isOnline ? 'Connected to internet' : 'No internet connection'}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isOnline
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
                  }`}>
                    {isOnline ? 'ONLINE' : 'OFFLINE'}
                  </span>
                </div>

                {/* Firebase status */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-white/5">
                  <div className="flex items-center gap-2">
                    {firebaseReady ? (
                      <Cloud size={15} className="text-indigo-500" />
                    ) : (
                      <CloudOff size={15} className="text-gray-400" />
                    )}
                    <span className="text-xs text-gray-600 dark:text-gray-300">
                      {firebaseReady ? 'Firebase connected' : 'Firebase not configured'}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    firebaseReady
                      ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400'
                      : 'bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-400'
                  }`}>
                    {firebaseReady ? 'ACTIVE' : 'LOCAL'}
                  </span>
                </div>

                {/* Device sync visual */}
                <div className="flex items-center justify-center gap-3 py-2">
                  <div className="flex flex-col items-center gap-1">
                    <Monitor size={20} className="text-gray-500 dark:text-gray-400" />
                    <span className="text-[10px] text-gray-400">Desktop</span>
                  </div>
                  <ArrowLeftRight
                    size={16}
                    className={syncStatus === 'connected' ? 'text-emerald-500' : 'text-gray-300 dark:text-gray-600'}
                  />
                  <div className="flex flex-col items-center gap-1">
                    <Cloud size={20} className={firebaseReady ? 'text-indigo-500' : 'text-gray-300 dark:text-gray-600'} />
                    <span className="text-[10px] text-gray-400">Cloud</span>
                  </div>
                  <ArrowLeftRight
                    size={16}
                    className={syncStatus === 'connected' ? 'text-emerald-500' : 'text-gray-300 dark:text-gray-600'}
                  />
                  <div className="flex flex-col items-center gap-1">
                    <Smartphone size={20} className="text-gray-500 dark:text-gray-400" />
                    <span className="text-[10px] text-gray-400">Mobile</span>
                  </div>
                </div>

                {/* Force sync button */}
                {firebaseReady && (
                  <button
                    onClick={onForceSync}
                    disabled={syncStatus === 'syncing'}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                  >
                    <RefreshCw size={14} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
                    {syncStatus === 'syncing' ? 'Syncing...' : 'Force Sync'}
                  </button>
                )}

                {/* Setup notice if Firebase not configured */}
                {!firebaseReady && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                    <p className="text-xs text-amber-700 dark:text-amber-400 font-medium mb-1">
                      ⚡ Enable Cloud Sync
                    </p>
                    <p className="text-[11px] text-amber-600/80 dark:text-amber-400/60 leading-relaxed">
                      Add your Firebase config to Vercel environment variables (VITE_FIREBASE_*) to enable real-time sync across all your devices.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
