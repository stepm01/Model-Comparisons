import { useState, useEffect, useRef } from 'react';
import { Plus, X, Check, Pencil } from 'lucide-react';

type Task = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: 'Todo' | 'Done';
};

const defaultTasks: Task[] = [
  { id: '1', title: 'Make notes for the Kylon App', description: 'Write the specific things noticed during the deployment', dueDate: 'Jul 30', status: 'Todo' },
  { id: '2', title: 'Wire up TODO widget to Mission Control dashboard', description: 'First widget to ship — no external dependencies.', dueDate: 'Jul 31', status: 'Todo' },
  { id: '3', title: 'Decide social networks for the feed widget', description: 'Blocks the Social Feed build.', dueDate: '', status: 'Todo' },
];

const STORAGE_KEY = 'mission-control-tasks';

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Task[];
  } catch {/* ignore */}
  return defaultTasks;
}

function saveTasks(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Inline editable field — click text to edit, blur/enter to commit
function Editable({
  value,
  placeholder,
  className,
  onCommit,
  multiline = false,
}: {
  value: string;
  placeholder: string;
  className: string;
  onCommit: (v: string) => void;
  multiline?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);

  const commit = () => {
    setEditing(false);
    onCommit(draft.trim());
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) commit();
    if (e.key === 'Escape') { setDraft(value); setEditing(false); }
  };

  if (!editing) {
    return (
      <span
        className={`${className} cursor-text group/edit relative inline-block`}
        onClick={() => { setDraft(value); setEditing(true); }}
        title="Click to edit"
      >
        {value || <span className="text-gray-300 italic">{placeholder}</span>}
        <Pencil className="inline-block ml-1 w-2.5 h-2.5 text-gray-300 opacity-0 group-hover/edit:opacity-100 transition-opacity align-middle" />
      </span>
    );
  }

  const sharedProps = {
    ref: ref as React.RefObject<HTMLInputElement>,
    value: draft,
    placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft(e.target.value),
    onBlur: commit,
    onKeyDown: handleKey,
    className: `${className} border border-teal-400 rounded px-1 outline-none bg-white w-full`,
  };

  return multiline
    ? <textarea {...(sharedProps as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} ref={ref as React.RefObject<HTMLTextAreaElement>} rows={2} />
    : <input {...sharedProps} type="text" />;
}

export function TasksWidget() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDue, setNewDue] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);

  // Sync to localStorage whenever tasks change
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    if (isAdding) titleRef.current?.focus();
  }, [isAdding]);

  const updateTask = (id: string, patch: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...patch } : t));
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t =>
      t.id === id ? { ...t, status: t.status === 'Todo' ? 'Done' : 'Todo' } : t
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const task: Task = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      description: newDesc.trim(),
      dueDate: newDue.trim(),
      status: 'Todo',
    };
    setTasks(prev => [task, ...prev]);
    setNewTitle('');
    setNewDesc('');
    setNewDue('');
    setIsAdding(false);
  };

  const incompleteCount = tasks.filter(t => t.status === 'Todo').length;

  return (
    <div className="bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden flex-1 shrink-0 h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-xs font-bold tracking-widest uppercase">TASKS</span>
          <span className="bg-teal-500 text-white rounded-full text-[10px] px-2 py-0.5 font-semibold">
            {incompleteCount}
          </span>
        </div>
        <button
          onClick={() => setIsAdding(v => !v)}
          className="text-gray-400 hover:text-gray-900 transition-colors p-1 -mr-1"
          title="New task"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {/* New-task form */}
        {isAdding && (
          <form onSubmit={handleAdd} className="p-4 border-b border-gray-100 bg-gray-50 flex flex-col gap-2.5">
            <input
              ref={titleRef}
              type="text"
              placeholder="Task title (required)"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              className="w-full text-sm font-semibold text-gray-900 bg-white border border-gray-200 rounded-md px-3 py-2 outline-none focus:border-teal-500 placeholder:text-gray-400 placeholder:font-normal"
            />
            <input
              type="text"
              placeholder="Description"
              value={newDesc}
              onChange={e => setNewDesc(e.target.value)}
              className="w-full text-sm text-gray-900 bg-white border border-gray-200 rounded-md px-3 py-2 outline-none focus:border-teal-500 placeholder:text-gray-400"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Due date (e.g. Jul 30)"
                value={newDue}
                onChange={e => setNewDue(e.target.value)}
                className="flex-1 text-sm text-gray-900 bg-white border border-gray-200 rounded-md px-3 py-2 outline-none focus:border-teal-500 placeholder:text-gray-400"
              />
              <button
                type="submit"
                className="bg-teal-500 text-white text-sm font-semibold px-4 rounded-md hover:bg-teal-600 transition-colors"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors px-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* Task list */}
        <div className="flex flex-col">
          {tasks.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-10">No tasks yet. Hit + to add one.</p>
          )}
          {tasks.map(task => {
            const isDone = task.status === 'Done';
            return (
              <div
                key={task.id}
                className="group relative flex items-start gap-3 p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors"
              >
                {/* Toggle */}
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`mt-0.5 shrink-0 w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                    isDone ? 'bg-teal-500 border-teal-500' : 'bg-white border-gray-300 hover:border-teal-500'
                  }`}
                  title={isDone ? 'Mark as todo' : 'Mark as done'}
                >
                  {isDone && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                </button>

                {/* Content */}
                <div className={`flex-1 min-w-0 ${isDone ? 'opacity-50' : ''}`}>
                  <div className="flex justify-between items-start gap-4">
                    {/* Title (editable) */}
                    <Editable
                      value={task.title}
                      placeholder="Task title"
                      className={`text-sm font-semibold text-gray-900 leading-snug ${isDone ? 'line-through' : ''}`}
                      onCommit={v => v && updateTask(task.id, { title: v })}
                    />

                    {/* Status pill + delete */}
                    <div className="shrink-0 flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ${
                        isDone
                          ? 'bg-teal-50 text-teal-600'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {isDone ? 'Done' : 'Todo'}
                      </span>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1 -mr-1"
                        title="Delete task"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Description (editable) */}
                  <div className={`mt-1 ${isDone ? 'line-through' : ''}`}>
                    <Editable
                      value={task.description}
                      placeholder="Add description…"
                      className="text-sm text-gray-500 leading-snug"
                      onCommit={v => updateTask(task.id, { description: v })}
                      multiline
                    />
                  </div>

                  {/* Due date (editable) */}
                  <div className={`mt-1.5 ${isDone ? 'line-through' : ''}`}>
                    <Editable
                      value={task.dueDate}
                      placeholder="Add due date…"
                      className="text-xs text-gray-400 font-medium"
                      onCommit={v => updateTask(task.id, { dueDate: v })}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
