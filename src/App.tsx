import { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus, Search, Moon, Sun, ListFilter, ArrowUpDown,
  CheckCircle2, Circle, Star, AlertTriangle, Trash2,
  Undo2, X, Sparkles, BarChart3
} from 'lucide-react';
import { isPast, isToday, parseISO } from 'date-fns';
import { Task, FilterType, SortType, CATEGORIES, CATEGORY_COLORS } from './types';
import { useFirebaseSync } from './useFirebaseSync';
import TaskModal from './components/TaskModal';
import TaskItem from './components/TaskItem';
import SyncIndicator from './SyncIndicator';

const THEME_KEY = 'taskly-theme';
const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };

export default function App() {
  const {
    tasks,
    syncStatus,
    lastSynced,
    isOnline,
    firebaseReady,
    addTask,
    updateTask,
    removeTask,
    clearCompleted,
    forceSync,
  } = useFirebaseSync();

  const [dark, setDark] = useState(() => localStorage.getItem(THEME_KEY) === 'dark');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [sort, setSort] = useState<SortType>('newest');
  const [search, setSearch] = useState('');
  const [showStats, setShowStats] = useState(false);
  const [deletedTask, setDeletedTask] = useState<Task | null>(null);
  const [undoTimer, setUndoTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  // Theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  }, [dark]);

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        setEditingTask(null);
        setModalOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Task CRUD
  const handleSave = useCallback((data: Partial<Task>) => {
    if (editingTask) {
      updateTask(prev =>
        prev.map(t => t.id === editingTask.id ? { ...t, ...data } as Task : t)
      );
    } else {
      const newTask: Task = {
        id: crypto.randomUUID(),
        title: data.title || '',
        description: data.description || '',
        done: false,
        starred: false,
        priority: data.priority || 'medium',
        category: data.category || 'Personal',
        tags: data.tags || [],
        subtasks: data.subtasks || [],
        dueDate: data.dueDate || null,
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      addTask(newTask);
    }
    setEditingTask(null);
  }, [editingTask, addTask, updateTask]);

  const toggleTask = useCallback((id: string) => {
    updateTask(prev =>
      prev.map(t =>
        t.id === id
          ? { ...t, done: !t.done, completedAt: !t.done ? new Date().toISOString() : null }
          : t
      )
    );
  }, [updateTask]);

  const toggleStar = useCallback((id: string) => {
    updateTask(prev =>
      prev.map(t => t.id === id ? { ...t, starred: !t.starred } : t)
    );
  }, [updateTask]);

  const deleteTask = useCallback((id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      setDeletedTask(task);
      if (undoTimer) clearTimeout(undoTimer);
      const timer = setTimeout(() => setDeletedTask(null), 5000);
      setUndoTimer(timer);
    }
    removeTask(id);
  }, [tasks, undoTimer, removeTask]);

  const undoDelete = useCallback(() => {
    if (deletedTask) {
      addTask(deletedTask);
      setDeletedTask(null);
      if (undoTimer) clearTimeout(undoTimer);
    }
  }, [deletedTask, undoTimer, addTask]);

  const toggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    updateTask(prev =>
      prev.map(t => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          subtasks: t.subtasks.map(s =>
            s.id === subtaskId ? { ...s, done: !s.done } : s
          ),
        };
      })
    );
  }, [updateTask]);

  // Filtered + sorted
  const filteredTasks = useMemo(() => {
    let result = [...tasks];
    const q = search.toLowerCase();
    if (q) {
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }
    switch (filter) {
      case 'active': result = result.filter(t => !t.done); break;
      case 'done': result = result.filter(t => t.done); break;
      case 'overdue': result = result.filter(t => !t.done && t.dueDate && isPast(parseISO(t.dueDate)) && !isToday(parseISO(t.dueDate))); break;
      case 'starred': result = result.filter(t => t.starred); break;
    }
    result.sort((a, b) => {
      if (a.starred !== b.starred) return a.starred ? -1 : 1;
      switch (sort) {
        case 'oldest': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'priority': return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        case 'dueDate': {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        case 'alphabetical': return a.title.localeCompare(b.title);
        default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
    return result;
  }, [tasks, filter, sort, search]);

  // Stats
  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter(t => t.done).length;
    const overdue = tasks.filter(t => !t.done && t.dueDate && isPast(parseISO(t.dueDate)) && !isToday(parseISO(t.dueDate))).length;
    const starred = tasks.filter(t => t.starred).length;
    const byCategory = CATEGORIES.reduce((acc, cat) => {
      acc[cat] = {
        total: tasks.filter(t => t.category === cat).length,
        done: tasks.filter(t => t.category === cat && t.done).length,
      };
      return acc;
    }, {} as Record<string, { total: number; done: number }>);
    return {
      total,
      done,
      active: total - done,
      overdue,
      starred,
      byCategory,
      pct: total ? Math.round((done / total) * 100) : 0,
    };
  }, [tasks]);

  const filters: { key: FilterType; label: string; icon: React.ReactNode; count: number }[] = [
    { key: 'all', label: 'All', icon: <ListFilter size={15} />, count: stats.total },
    { key: 'active', label: 'Active', icon: <Circle size={15} />, count: stats.active },
    { key: 'done', label: 'Done', icon: <CheckCircle2 size={15} />, count: stats.done },
    { key: 'overdue', label: 'Overdue', icon: <AlertTriangle size={15} />, count: stats.overdue },
    { key: 'starred', label: 'Starred', icon: <Star size={15} />, count: stats.starred },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-violet-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 transition-colors duration-500">
      {/* Background decorations */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-200/30 dark:bg-violet-900/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-200/20 dark:bg-purple-900/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
                <Sparkles size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-gray-800 dark:text-gray-100 tracking-tight">
                  Taskly
                </h1>
                <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                  {stats.pct}% complete · {stats.active} remaining
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {/* Sync Indicator */}
              <SyncIndicator
                syncStatus={syncStatus}
                lastSynced={lastSynced}
                isOnline={isOnline}
                firebaseReady={firebaseReady}
                onForceSync={forceSync}
              />
              <button
                onClick={() => setShowStats(!showStats)}
                className={`p-2.5 rounded-xl transition-all ${showStats ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400'}`}
                title="Stats"
              >
                <BarChart3 size={20} />
              </button>
              <button
                onClick={() => setDark(!dark)}
                className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all text-gray-400"
                title="Toggle theme"
              >
                {dark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden mb-6">
            <motion.div
              className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${stats.pct}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>

          {/* Stats panel */}
          <AnimatePresence>
            {showStats && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-6"
              >
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-3">Category Breakdown</h3>
                  <div className="space-y-3">
                    {CATEGORIES.filter(c => stats.byCategory[c].total > 0).map(cat => {
                      const { total, done } = stats.byCategory[cat];
                      const pct = total ? Math.round((done / total) * 100) : 0;
                      return (
                        <div key={cat}>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium flex items-center gap-2 text-gray-600 dark:text-gray-300">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[cat] }} />
                              {cat}
                            </span>
                            <span className="text-xs text-gray-400">{done}/{total} · {pct}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${pct}%`, backgroundColor: CATEGORY_COLORS[cat] }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {stats.done > 0 && (
                    <button
                      onClick={clearCompleted}
                      className="mt-4 flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition-colors font-medium"
                    >
                      <Trash2 size={14} /> Clear {stats.done} completed task{stats.done > 1 ? 's' : ''}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Search */}
          <div className="relative mb-4">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tasks, tags, categories..."
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition-all text-gray-700 dark:text-gray-200 placeholder:text-gray-400"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            )}
          </div>

          {/* Filters + Sort */}
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <div className="flex flex-wrap gap-1.5">
              {filters.map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    filter === f.key
                      ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {f.icon}
                  {f.label}
                  {f.count > 0 && (
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      filter === f.key ? 'bg-violet-200 dark:bg-violet-800 text-violet-700 dark:text-violet-200' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                    }`}>
                      {f.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="relative">
              <select
                value={sort}
                onChange={e => setSort(e.target.value as SortType)}
                className="appearance-none pl-8 pr-4 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-400 cursor-pointer"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="priority">Priority</option>
                <option value="dueDate">Due Date</option>
                <option value="alphabetical">A-Z</option>
              </select>
              <ArrowUpDown size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </header>

        {/* Task List */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredTasks.map(task => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onStar={toggleStar}
                onDelete={deleteTask}
                onEdit={(t) => { setEditingTask(t); setModalOpen(true); }}
                onToggleSubtask={toggleSubtask}
              />
            ))}
          </AnimatePresence>

          {filteredTasks.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center">
                <Sparkles size={32} className="text-gray-300 dark:text-gray-600" />
              </div>
              <p className="text-gray-400 dark:text-gray-500 font-medium text-lg">
                {search ? 'No matching tasks' : filter !== 'all' ? 'No tasks in this view' : 'All clear! Add your first task'}
              </p>
              <p className="text-gray-300 dark:text-gray-600 text-sm mt-1">
                Press <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs font-mono">Ctrl+N</kbd> to create one
              </p>
            </motion.div>
          )}
        </div>

        {/* FAB */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { setEditingTask(null); setModalOpen(true); }}
          className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-600 text-white rounded-2xl shadow-lg shadow-violet-300 dark:shadow-violet-900/50 flex items-center justify-center hover:shadow-xl transition-shadow z-40"
          title="New Task (Ctrl+N)"
        >
          <Plus size={24} strokeWidth={2.5} />
        </motion.button>

        {/* Undo toast */}
        <AnimatePresence>
          {deletedTask && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-gray-800 dark:bg-gray-700 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 z-50"
            >
              <span className="text-sm">Task deleted</span>
              <button
                onClick={undoDelete}
                className="flex items-center gap-1 text-sm font-semibold text-violet-400 hover:text-violet-300 transition-colors"
              >
                <Undo2 size={14} /> Undo
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTask(null); }}
        onSave={handleSave}
        editTask={editingTask}
      />
    </div>
  );
}
