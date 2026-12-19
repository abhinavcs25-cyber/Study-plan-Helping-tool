"use client";

import { useState } from "react";
import Button from "./Button";
import Field, { inputClass } from "./Field";

export default function AddTaskForm({ maxDay, onAdd }) {
  const [values, setValues] = useState({ topic: "", minutes: 30, day: 1 });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    const minutes = parseInt(values.minutes, 10);
    const day = parseInt(values.day, 10);
    if (!values.topic.trim()) next.topic = "Enter a topic.";
    if (!minutes || minutes < 5 || minutes > 720) next.minutes = "5 to 720 minutes.";
    if (!day || day < 1 || day > maxDay) next.day = `1 to ${maxDay}.`;
    setErrors(next);
    if (Object.keys(next).length) return;

    onAdd({ topic: values.topic.trim(), notes: "", minutes, day });
    setValues({ topic: "", minutes: 30, day: values.day });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-3 rounded-2xl border border-dashed border-clay/50 bg-white p-4 dark:bg-[#202c37] sm:grid-cols-[1fr_6rem_5rem_auto] sm:items-start"
    >
      <Field label="Add a task to your plan" htmlFor="new-topic" error={errors.topic}>
        <input
          id="new-topic"
          name="topic"
          value={values.topic}
          onChange={handleChange}
          placeholder="e.g. Solve past-year paper"
          className={inputClass}
        />
      </Field>
      <Field label="Minutes" htmlFor="new-minutes" error={errors.minutes}>
        <input
          id="new-minutes"
          name="minutes"
          type="number"
          value={values.minutes}
          onChange={handleChange}
          className={inputClass}
        />
      </Field>
      <Field label="Day" htmlFor="new-day" error={errors.day}>
        <input
          id="new-day"
          name="day"
          type="number"
          value={values.day}
          onChange={handleChange}
          className={inputClass}
        />
      </Field>
      <Button type="submit" className="sm:mt-6">
        Add task
      </Button>
    </form>
  );
}
