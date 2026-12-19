"use client";

import { useState } from "react";
import Button from "./Button";
import { inputClass } from "./Field";

export default function TaskCard({ task, maxDay, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDraft((d) => ({ ...d, [name]: value }));
  };

  const save = () => {
    const minutes = parseInt(draft.minutes, 10);
    const day = parseInt(draft.day, 10);
    if (!draft.topic.trim()) return setError("Topic cannot be empty.");
    if (!minutes || minutes < 5 || minutes > 720) return setError("Minutes must be between 5 and 720.");
    if (!day || day < 1 || day > maxDay) return setError(`Day must be between 1 and ${maxDay}.`);
    onUpdate({ topic: draft.topic.trim(), notes: draft.notes.trim(), minutes, day });
    setError("");
    setEditing(false);
  };

  const cancel = () => {
    setDraft(task);
    setError("");
    setEditing(false);
  };

  if (editing) {
    return (
      <li className="space-y-3 rounded-xl border border-clay/60 bg-white p-4 dark:bg-[#26323d]">
        <input
          name="topic"
          aria-label="Topic"
          value={draft.topic}
          onChange={handleChange}
          className={inputClass}
        />
        <textarea
          name="notes"
          aria-label="Notes"
          rows={2}
          value={draft.notes}
          onChange={handleChange}
          className={inputClass}
        />
        <div className="flex gap-3">
          <label className="text-xs font-semibold">
            Minutes
            <input
              name="minutes"
              type="number"
              value={draft.minutes}
              onChange={handleChange}
              className={`${inputClass} mt-1 w-24`}
            />
          </label>
          <label className="text-xs font-semibold">
            Day
            <input
              name="day"
              type="number"
              value={draft.day}
              onChange={handleChange}
              className={`${inputClass} mt-1 w-20`}
            />
          </label>
        </div>
        {error && (
          <p role="alert" className="text-xs font-medium text-flag">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="button" onClick={save}>Save changes</Button>
          <Button variant="ghost" onClick={cancel}>
            Cancel
          </Button>
        </div>
      </li>
    );
  }

  return (
    <li className={`flex items-start gap-3 rounded-xl border p-3 transition-colors sm:p-4 ${task.done ? "border-pine/25 bg-pine/5 dark:bg-pine/10" : "border-rule bg-white dark:bg-[#26323d]"}`}>
      <input
        type="checkbox"
        checked={task.done}
        onChange={onToggle}
        aria-label={task.done ? `Mark "${task.topic}" as not done` : `Mark "${task.topic}" as done`}
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#367765]"
      />
      <div className="min-w-0 flex-1">
        <p className={`font-semibold ${task.done ? "text-pine dark:text-[#9bd2bd]" : ""}`}>
          <span className={task.done ? "line-through decoration-pine/50 decoration-2" : ""}>{task.topic}</span>
        </p>
        {task.notes && <p className="mt-0.5 text-sm text-ink/70 dark:text-[#b6c0c3]">{task.notes}</p>}
        <p className="mt-1 text-xs font-semibold text-ink/60 dark:text-[#a7b0b4]">{task.minutes} min</p>
      </div>
      <div className="flex shrink-0 flex-col gap-1 sm:flex-row sm:gap-2">
        <Button variant="ghost" className="px-3 py-1.5" onClick={() => setEditing(true)} aria-label={`Edit ${task.topic}`}>
          Edit
        </Button>
        <Button variant="danger" className="px-3 py-1.5" onClick={onDelete} aria-label={`Delete ${task.topic}`}>
          Delete
        </Button>
      </div>
    </li>
  );
}
