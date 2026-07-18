import { useState, useEffect } from 'react';
import { Plus, X, Check } from 'lucide-react';

type Task = {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  status: 'Todo' | 'Done';
};

const defaultTasks: Task[] = [
  { id: '1', title: "Make notes for the Kylon App", description: "Write the specific things noticed during the deployment", dueDate: "Jul 30", status: "Todo" },
  { id: '2', title: "Wire up TODO widget to Mission Control dashboard", description: "First widget to ship — no external dependencies.", dueDate: "Jul 31", status: "Todo" },
  { id: '3', title: "Decide social networks for the feed widget", description: "Blocks the Social Feed build.", dueDate: null, status: "Todo" },
];

export function TasksWidget() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('mission-control-tasks');
    if (saved) {
      setTasks(JSON.parse(saved));
    } else {
      setTasks(defaultTasks);
      localStorage.setItem('mission-control-tasks', JSON.stringify(defaultTasks));
    }
  }, []);

  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('mission-control-tasks', JSON.stringify(newTasks));
  };

  const toggleTask = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === 'Todo' ? 'Done' : 'Todo' } : t));
  };

  const deleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      description: newTaskDesc,
      dueDate: newTaskDue || null,
      status: 'Todo'
    };
    
    saveTasks([newTask, ...tasks]);
    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskDue('');
    setIsAdding(false);
  };

  const todoCount = tasks.filter(t => t.status === 'Todo').length;

  return (
    <div className="bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden flex-1 shrink-0 h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-xs font-bold tracking-widest uppercase">TASKS</span>
          <span className="bg-teal-500 text-white rounded-full text-[10px] px-2 py-0.5 font-semibold">
            {todoCount}
          </span>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="text-gray-400 hover:text-gray-900 transition-colors p-1 -mr-1"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      
      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {isAdding && (
          <form onSubmit={handleAdd} className="p-4 border-b border-gray-100 bg-gray-50 flex flex-col gap-3">
            <input
              type="text"
              placeholder="Task title (required)"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full text-sm font-semibold text-gray-900 bg-white border border-gray-200 rounded-md px-3 py-2 outline-none focus:border-teal-500 placeholder:text-gray-400 placeholder:font-normal"
              autoFocus
            />
            <input
              type="text"
              placeholder="Description"
              value={newTaskDesc}
              onChange={(e) => setNewTaskDesc(e.target.value)}
              className="w-full text-sm text-gray-900 bg-white border border-gray-200 rounded-md px-3 py-2 outline-none focus:border-teal-500 placeholder:text-gray-400"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Due date (e.g. Jul 30)"
                value={newTaskDue}
                onChange={(e) => setNewTaskDue(e.target.value)}
                className="flex-1 text-sm text-gray-900 bg-white border border-gray-200 rounded-md px-3 py-2 outline-none focus:border-teal-500 placeholder:text-gray-400"
              />
              <button type="submit" className="bg-teal-500 text-white text-sm font-semibold px-4 rounded-md hover:bg-teal-600 transition-colors">
                Add
              </button>
            </div>
          </form>
        )}
        
        <div className="flex flex-col">
          {tasks.map((task) => {
            const isDone = task.status === 'Done';
            return (
              <div key={task.id} className="group relative flex items-start gap-3 p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`mt-0.5 shrink-0 w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                    isDone ? 'bg-teal-500 border-teal-500' : 'bg-white border-gray-300 hover:border-teal-500'
                  }`}
                >
                  {isDone && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                </button>
                
                <div className={`flex-1 min-w-0 ${isDone ? 'opacity-50' : ''}`}>
                  <div className="flex justify-between items-start gap-4">
                    <h3 className={`text-sm font-semibold text-gray-900 ${isDone ? 'line-through' : ''}`}>
                      {task.title}
                    </h3>
                    <div className="shrink-0 flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-semibold rounded-full">
                        Todo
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
                  {task.description && (
                    <p className={`text-sm text-gray-500 mt-1 line-clamp-2 ${isDone ? 'line-through' : ''}`}>
                      {task.description}
                    </p>
                  )}
                  {task.dueDate && (
                    <p className={`text-xs text-gray-400 mt-2 font-medium ${isDone ? 'line-through' : ''}`}>
                      Due {task.dueDate}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
