import { useState } from 'react'
import type { Task } from '../../lib/tasks/types'

export type TaskDraft = {
  title: string
  description: string
  dueDate: string
}

type TaskEditorProps = {
  initial?: Partial<Task>
  onSave: (draft: TaskDraft) => void
  onCancel: () => void
  autoFocus?: boolean
}

/** Inline form for creating or editing a task. */
export function TaskEditor({
  initial,
  onSave,
  onCancel,
  autoFocus = true,
}: TaskEditorProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? '')

  const submit = () => {
    const trimmed = title.trim()
    if (!trimmed) return
    onSave({ title: trimmed, description: description.trim(), dueDate })
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit()
    if (e.key === 'Escape') onCancel()
  }

  return (
    <div
      className="rounded-xl border border-[#e3e0d8] bg-white p-3"
      onKeyDown={onKeyDown}
    >
      <input
        autoFocus={autoFocus}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task title"
        className="w-full bg-transparent text-[15px] font-medium text-[#1c1c1c] placeholder:text-[#b8b5ad] focus:outline-none"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        rows={2}
        className="mt-1 w-full resize-none bg-transparent text-[13px] text-[#6b6960] placeholder:text-[#b8b5ad] focus:outline-none"
      />
      <div className="mt-2 flex items-center justify-between">
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="rounded-md border border-[#e9e7e0] px-2 py-1 text-[12px] text-[#6b6960] focus:outline-none"
        />
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="rounded-md px-3 py-1 text-[13px] font-medium text-[#9a978f] hover:text-[#1c1c1c]"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={!title.trim()}
            className="rounded-md bg-[#1c1c1c] px-3 py-1 text-[13px] font-medium text-white hover:bg-black disabled:opacity-40"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
