import { useState } from 'react'
import { Card } from '../components/Card'
import { useLocalStorage } from '../lib/useLocalStorage'
import type { Task } from '../lib/tasks/types'
import { STORAGE_KEY, seedTasks } from '../lib/tasks/types'
import { TaskItem } from './tasks/TaskItem'
import { TaskEditor, type TaskDraft } from './tasks/TaskEditor'

function draftToFields(draft: TaskDraft) {
  return {
    title: draft.title,
    description: draft.description || undefined,
    dueDate: draft.dueDate || undefined,
  }
}

export function TasksWidget() {
  const [tasks, setTasks] = useLocalStorage<Task[]>(STORAGE_KEY, seedTasks)
  const [adding, setAdding] = useState(false)

  const openCount = tasks.filter((t) => t.status === 'todo').length

  const addTask = (draft: TaskDraft) => {
    const task: Task = {
      id: crypto.randomUUID(),
      status: 'todo',
      createdAt: Date.now(),
      ...draftToFields(draft),
    }
    setTasks((prev) => [task, ...prev])
    setAdding(false)
  }

  const updateTask = (id: string, draft: TaskDraft) =>
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...draftToFields(draft) } : t)),
    )

  const toggleTask = (id: string) =>
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === 'todo' ? 'done' : 'todo' }
          : t,
      ),
    )

  const deleteTask = (id: string) =>
    setTasks((prev) => prev.filter((t) => t.id !== id))

  return (
    <Card variant="filled">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9a978f]">
            Tasks
          </h2>
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1c1c1c] px-1.5 text-[11px] font-semibold text-white">
            {openCount}
          </span>
        </div>
        <button
          onClick={() => setAdding((v) => !v)}
          aria-label="Add task"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[18px] leading-none text-[#6b6960] hover:bg-[#e3e0d8]"
        >
          +
        </button>
      </div>

      {/* List */}
      <div className="flex flex-col gap-0.5 px-4 pb-4">
        {adding && (
          <div className="mb-1 px-1">
            <TaskEditor onSave={addTask} onCancel={() => setAdding(false)} />
          </div>
        )}

        {tasks.length === 0 && !adding ? (
          <p className="px-1 py-8 text-center text-sm text-[#9a978f]">
            No tasks yet. Click + to add one.
          </p>
        ) : (
          tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={toggleTask}
              onUpdate={updateTask}
              onDelete={deleteTask}
            />
          ))
        )}
      </div>
    </Card>
  )
}
