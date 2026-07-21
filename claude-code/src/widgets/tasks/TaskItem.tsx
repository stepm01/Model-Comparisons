import { useState } from 'react'
import type { Task } from '../../lib/tasks/types'
import { formatDue } from '../../lib/tasks/types'
import { TaskEditor, type TaskDraft } from './TaskEditor'

type TaskItemProps = {
  task: Task
  onToggle: (id: string) => void
  onUpdate: (id: string, draft: TaskDraft) => void
  onDelete: (id: string) => void
}

export function TaskItem({ task, onToggle, onUpdate, onDelete }: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const done = task.status === 'done'

  if (editing) {
    return (
      <TaskEditor
        initial={task}
        onSave={(draft) => {
          onUpdate(task.id, draft)
          setEditing(false)
        }}
        onCancel={() => setEditing(false)}
      />
    )
  }

  return (
    <div className="group flex gap-3 rounded-xl px-1 py-2 hover:bg-[#efece5]">
      {/* Checkbox */}
      <button
        onClick={() => onToggle(task.id)}
        aria-label={done ? 'Mark as todo' : 'Mark as done'}
        className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
          done
            ? 'border-[#5b7a63] bg-[#5b7a63] text-white'
            : 'border-[#c4c1b8] bg-transparent hover:border-[#8c8a85]'
        }`}
      >
        {done && (
          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none">
            <path
              d="M2.5 6.5l2.5 2.5 4.5-5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* Body */}
      <div className="min-w-0 flex-1 cursor-text" onClick={() => setEditing(true)}>
        <div className="flex items-start justify-between gap-2">
          <h3
            className={`text-[15px] font-medium leading-snug ${
              done ? 'text-[#a8a59d] line-through' : 'text-[#1c1c1c]'
            }`}
          >
            {task.title}
          </h3>
          <div className="flex shrink-0 items-center gap-1">
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                done
                  ? 'bg-[#dfeae0] text-[#3f5a47]'
                  : 'bg-[#e7e5de] text-[#6b6960]'
              }`}
            >
              {done ? 'Done' : 'Todo'}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete(task.id)
              }}
              aria-label="Delete task"
              className="flex h-6 w-6 items-center justify-center rounded-md text-[#b8b5ad] opacity-0 transition hover:bg-[#e3e0d8] hover:text-[#6b6960] group-hover:opacity-100"
            >
              ✕
            </button>
          </div>
        </div>

        {task.description && (
          <p
            className={`mt-0.5 text-[13px] leading-snug ${
              done ? 'text-[#b8b5ad]' : 'text-[#6b6960]'
            }`}
          >
            {task.description}
          </p>
        )}
        {task.dueDate && (
          <p className="mt-1 text-[12px] text-[#9a978f]">
            Due {formatDue(task.dueDate)}
          </p>
        )}
      </div>
    </div>
  )
}
