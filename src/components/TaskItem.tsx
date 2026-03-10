import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check, Star, Trash2, Edit3, ChevronDown, ChevronUp,
  Calendar, Clock, Tag, CheckSquare, Square
} from 'lucide-react';
import { format, isPast, isToday, isTomorrow, parseISO } from 'date-fns';
import { Task, PRIORITY_CONFIG, CATEGORY_COLORS } from '../types';

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onStar: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
}

function getDueDateInfo(dateStr: string | null) {
  if (!dateStr) return null;
  const date = parseISO(dateStr);
  if (isToday(date)) return { label: 'Today', className: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30' };
  if (isTomorrow(date)) return { label: 'Tomorrow', className: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30' };
  if (isPast(date)) return { label: format(date, 'MMM d'), className: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30' };
  return { label: format(date, 'MMM d'), className: 'text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700' };
}

export default function TaskItem({ task, onToggle, onStar, onDelete, onEdit, onToggleSubtask }: Props) {
  const [expanded, setExpanded] = useState(false);
  const hasDetails = task.description || task.subtasks.length > 0 || task.tags.length > 0;
  const dueInfo = getDueDateInfo(task.dueDate);
  const isOverdue = task.dueDate && !task.done && isPast(parseISO(task.dueDate)) && !isToday(parseISO(task.dueDate));
  const subtasksDone = task.subtasks.filter(s => s.done).length;
  const catColor = CATEGORY_COLORS[task.category] || '#8b5cf6';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -80, scale: 0.95 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className={`group relative bg-white dark:bg-gray-800 rounded-2xl border transition-all duration-200 hover:shadow-lg ${
        isOverdue
          ? 'border-red-200 dark:border-red-800/50 shadow-red-50 dark:shadow-none'
          : task.done
          ? 'border-gray-100 dark:border-gray-700 opacity-70'
          : 'border-gray-100 dark:border-gray-700 hover:border-violet-200 dark:hover:border-violet-700'
      }`}
    >
      {/* Priority stripe */}
      <div
        className={`absolute left-0 top-3 bottom-3 w-1 rounded-full ${PRIORITY_CONFIG[task.priority].dot}`}
      />

      <div className="pl-5 pr-4 py-4">
        {/* Main row */}
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <button
            onClick={() => onToggle(task.id)}
            className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
              task.done
                ? 'bg-gradient-to-br from-emerald-400 to-green-500 border-emerald-400 scale-110'
                : 'border-gray-300 dark:border-gray-500 hover:border-violet-400 dark:hover:border-violet-400 hover:scale-110'
            }`}
          >
            {task.done && <Check size={14} className="text-white" strokeWidth={3} />}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <h3
                  className={`text-base font-medium leading-snug transition-all ${
                    task.done
                      ? 'line-through text-gray-400 dark:text-gray-500'
                      : 'text-gray-800 dark:text-gray-100'
                  }`}
                >
                  {task.title}
                </h3>

                {/* Meta row */}
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  {/* Category badge */}
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium"
                    style={{
                      backgroundColor: `${catColor}18`,
                      color: catColor,
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: catColor }} />
                    {task.category}
                  </span>

                  {/* Priority */}
                  <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${PRIORITY_CONFIG[task.priority].color}`}>
                    {PRIORITY_CONFIG[task.priority].label}
                  </span>

                  {/* Due date */}
                  {dueInfo && (
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${dueInfo.className}`}>
                      {isOverdue ? <Clock size={12} /> : <Calendar size={12} />}
                      {isOverdue ? `Overdue · ${dueInfo.label}` : dueInfo.label}
                    </span>
                  )}

                  {/* Subtask progress */}
                  {task.subtasks.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
                      <CheckSquare size={12} />
                      {subtasksDone}/{task.subtasks.length}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onStar(task.id)}
                  className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors"
                >
                  <Star
                    size={16}
                    className={task.starred ? 'fill-amber-400 text-amber-400' : 'text-gray-400'}
                  />
                </button>
                <button
                  onClick={() => onEdit(task)}
                  className="p-1.5 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-900/30 transition-colors"
                >
                  <Edit3 size={16} className="text-gray-400 hover:text-violet-500" />
                </button>
                <button
                  onClick={() => onDelete(task.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                >
                  <Trash2 size={16} className="text-gray-400 hover:text-red-500" />
                </button>
              </div>
            </div>

            {/* Tags inline */}
            {task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {task.tags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 bg-violet-50 dark:bg-violet-900/20 text-violet-500 dark:text-violet-400 rounded-full text-xs font-medium">
                    <Tag size={10} className="inline mr-0.5" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Expand toggle */}
        {hasDetails && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-2 ml-9 flex items-center gap-1 text-xs text-gray-400 hover:text-violet-500 transition-colors"
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {expanded ? 'Less' : 'Details'}
          </button>
        )}

        {/* Expanded details */}
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="ml-9 mt-3 space-y-3"
          >
            {task.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 whitespace-pre-wrap leading-relaxed bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                {task.description}
              </p>
            )}

            {task.subtasks.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                  Checklist ({subtasksDone}/{task.subtasks.length})
                </p>
                {/* Progress bar for subtasks */}
                <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-400 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${task.subtasks.length ? (subtasksDone / task.subtasks.length) * 100 : 0}%` }}
                  />
                </div>
                <ul className="space-y-1">
                  {task.subtasks.map(sub => (
                    <li
                      key={sub.id}
                      onClick={() => onToggleSubtask(task.id, sub.id)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                    >
                      {sub.done ? (
                        <CheckSquare size={16} className="text-emerald-500 flex-shrink-0" />
                      ) : (
                        <Square size={16} className="text-gray-300 dark:text-gray-600 flex-shrink-0" />
                      )}
                      <span className={`text-sm ${sub.done ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-600 dark:text-gray-300'}`}>
                        {sub.title}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-xs text-gray-300 dark:text-gray-600">
              Created {format(parseISO(task.createdAt), 'MMM d, yyyy · h:mm a')}
              {task.completedAt && ` · Done ${format(parseISO(task.completedAt), 'MMM d')}`}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
