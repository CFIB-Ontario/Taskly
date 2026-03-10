import { useState, useEffect, useCallback, useRef } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Task } from './types';

export type SyncStatus = 'connected' | 'syncing' | 'offline' | 'error';

const COLLECTION = 'tasks';
const STORAGE_KEY = 'taskly-tasks';

function isFirebaseConfigured(): boolean {
  return !!(
    import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID
  );
}

function getDefaultTasks(): Task[] {
  const now = new Date().toISOString();
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  return [
    {
      id: crypto.randomUUID(), title: 'Design project roadmap',
      description: 'Outline the main milestones and deliverables for Q1.\n\nInclude stakeholder review dates.',
      done: false, starred: true, priority: 'high', category: 'Work',
      tags: ['planning', 'Q1'], subtasks: [
        { id: crypto.randomUUID(), title: 'Define milestones', done: true },
        { id: crypto.randomUUID(), title: 'Assign team leads', done: false },
        { id: crypto.randomUUID(), title: 'Set deadlines', done: false },
      ], dueDate: tomorrow, createdAt: now, completedAt: null,
    },
    {
      id: crypto.randomUUID(), title: 'Buy groceries',
      description: 'Milk, eggs, bread, avocados, chicken, rice',
      done: false, starred: false, priority: 'medium', category: 'Shopping',
      tags: ['weekly'], subtasks: [], dueDate: null, createdAt: now, completedAt: null,
    },
    {
      id: crypto.randomUUID(), title: 'Morning workout routine',
      description: '30 min cardio + 20 min strength training',
      done: true, starred: false, priority: 'medium', category: 'Health',
      tags: ['fitness'], subtasks: [], dueDate: null, createdAt: now, completedAt: now,
    },
    {
      id: crypto.randomUUID(), title: 'Review pull requests', description: '',
      done: false, starred: false, priority: 'urgent', category: 'Work',
      tags: ['code-review'], subtasks: [], dueDate: yesterday, createdAt: now, completedAt: null,
    },
    {
      id: crypto.randomUUID(), title: 'Read "Atomic Habits"',
      description: 'Finish chapters 5-8 this week',
      done: false, starred: true, priority: 'low', category: 'Personal',
      tags: ['reading', 'self-improvement'], subtasks: [
        { id: crypto.randomUUID(), title: 'Chapter 5', done: true },
        { id: crypto.randomUUID(), title: 'Chapter 6', done: true },
        { id: crypto.randomUUID(), title: 'Chapter 7', done: false },
        { id: crypto.randomUUID(), title: 'Chapter 8', done: false },
      ], dueDate: null, createdAt: now, completedAt: null,
    },
  ];
}

export function useFirebaseSync() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try { return JSON.parse(stored); } catch { /* ignore */ }
    }
    return getDefaultTasks();
  });
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('offline');
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const suppressRemote = useRef(false);
  const debounceTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  // Online / offline detection
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
    };
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // Always save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  // Real-time Firestore listener
  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setSyncStatus('offline');
      return;
    }

    setFirebaseReady(true);

    const unsubscribe = onSnapshot(
      collection(db, COLLECTION),
      (snapshot) => {
        if (suppressRemote.current) return;

        const remoteTasks: Task[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          remoteTasks.push({
            id: docSnap.id,
            title: data.title || '',
            description: data.description || '',
            done: data.done || false,
            starred: data.starred || false,
            priority: data.priority || 'medium',
            category: data.category || 'Personal',
            tags: data.tags || [],
            dueDate: data.dueDate || null,
            subtasks: data.subtasks || [],
            createdAt: data.createdAt instanceof Timestamp
              ? data.createdAt.toDate().toISOString()
              : data.createdAt || new Date().toISOString(),
            completedAt: data.completedAt instanceof Timestamp
              ? data.completedAt.toDate().toISOString()
              : data.completedAt || null,
          });
        });

        remoteTasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setTasks(remoteTasks);
        setSyncStatus('connected');
        setLastSynced(new Date());
      },
      (error) => {
        console.error('Firestore listen error:', error);
        setSyncStatus('error');
      }
    );

    return () => unsubscribe();
  }, []);

  const syncTaskToFirestore = useCallback(async (task: Task) => {
    if (!firebaseReady || !isFirebaseConfigured()) return;

    const existing = debounceTimers.current.get(task.id);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(async () => {
      try {
        setSyncStatus('syncing');
        suppressRemote.current = true;

        await setDoc(doc(db, COLLECTION, task.id), {
          ...task,
          updatedAt: serverTimestamp(),
        });

        setSyncStatus('connected');
        setLastSynced(new Date());
      } catch (error) {
        console.error('Sync error:', error);
        setSyncStatus('error');
      } finally {
        setTimeout(() => { suppressRemote.current = false; }, 500);
      }
    }, 300);

    debounceTimers.current.set(task.id, timer);
  }, [firebaseReady]);

  const addTask = useCallback((task: Task) => {
    setTasks(prev => [task, ...prev]);
    syncTaskToFirestore(task);
  }, [syncTaskToFirestore]);

  const updateTask = useCallback((updater: (prev: Task[]) => Task[]) => {
    setTasks(prev => {
      const updated = updater(prev);
      // Find which tasks changed and sync them
      if (firebaseReady && isFirebaseConfigured()) {
        updated.forEach(newTask => {
          const oldTask = prev.find(t => t.id === newTask.id);
          if (!oldTask || JSON.stringify(oldTask) !== JSON.stringify(newTask)) {
            syncTaskToFirestore(newTask);
          }
        });
      }
      return updated;
    });
  }, [firebaseReady, syncTaskToFirestore]);

  const removeTask = useCallback(async (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));

    if (firebaseReady && isFirebaseConfigured()) {
      try {
        setSyncStatus('syncing');
        await deleteDoc(doc(db, COLLECTION, id));
        setSyncStatus('connected');
        setLastSynced(new Date());
      } catch (error) {
        console.error('Delete sync error:', error);
        setSyncStatus('error');
      }
    }
  }, [firebaseReady]);

  const clearCompleted = useCallback(async () => {
    const completed = tasksRef.current.filter(t => t.done);
    setTasks(prev => prev.filter(t => !t.done));

    if (firebaseReady && isFirebaseConfigured()) {
      try {
        setSyncStatus('syncing');
        const batch = writeBatch(db);
        completed.forEach(t => batch.delete(doc(db, COLLECTION, t.id)));
        await batch.commit();
        setSyncStatus('connected');
        setLastSynced(new Date());
      } catch (error) {
        console.error('Batch delete error:', error);
        setSyncStatus('error');
      }
    }
  }, [firebaseReady]);

  const forceSync = useCallback(async () => {
    if (!firebaseReady || !isFirebaseConfigured()) return;

    try {
      setSyncStatus('syncing');
      const batch = writeBatch(db);
      tasksRef.current.forEach(task => {
        batch.set(doc(db, COLLECTION, task.id), {
          ...task,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setSyncStatus('connected');
      setLastSynced(new Date());
    } catch (error) {
      console.error('Force sync error:', error);
      setSyncStatus('error');
    }
  }, [firebaseReady]);

  return {
    tasks,
    setTasks,
    syncStatus,
    lastSynced,
    isOnline,
    firebaseReady,
    addTask,
    updateTask,
    removeTask,
    clearCompleted,
    forceSync,
  };
}
