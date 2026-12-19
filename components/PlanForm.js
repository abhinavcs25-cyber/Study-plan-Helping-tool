"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePlanner } from "@/context/PlannerContext";
import { daysUntil, todayISO } from "@/lib/dates";
import Button from "./Button";
import Field, { inputClass } from "./Field";

const initialValues = { subject: "", syllabus: "", examDate: "", hoursPerDay: 2 };

const EXAMPLE = {
  subject: "Operating Systems",
  syllabus:
    "Processes and threads, CPU scheduling algorithms, process synchronization and semaphores, deadlocks, memory management and paging, virtual memory and page replacement, file systems, disk scheduling.",
  hoursPerDay: 3,
};

export default function PlanForm() {
  const router = useRouter();
  const { addPlan } = usePlanner();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadNotice, setUploadNotice] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const fillExample = () => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    const iso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    setValues({ ...EXAMPLE, examDate: iso });
    setErrors({});
    setUploadedFiles([]);
    setUploadNotice("");
    setUploadError("");
  };

  const handleFiles = async (e) => {
    const input = e.currentTarget;
    const files = Array.from(input.files || []);
    if (files.length === 0) return;

    setUploadingFiles(true);
    setUploadError("");
    setUploadNotice("");
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      const currentSyllabus = values.syllabus.trim();
      const fileLabelsLength = files.reduce((total, file) => total + file.name.length + 11, 0);
      formData.append(
        "maxCharacters",
        String(Math.max(0, 8000 - currentSyllabus.length - fileLabelsLength))
      );
      const res = await fetch("/api/extract-document", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not read the selected files.");

      const extracted = data.documents.map((document) => `--- ${document.name} ---\n${document.text}`).join("\n\n");
      setValues((current) => ({
        ...current,
        syllabus: [current.syllabus.trim(), extracted].filter(Boolean).join("\n\n"),
      }));
      setUploadedFiles((current) => [...current, ...data.documents.map((document) => document.name)]);
      setErrors((current) => ({ ...current, syllabus: undefined }));
      setUploadNotice(
        data.truncated
          ? "File text was added, but some content was trimmed to fit. Review the syllabus before generating."
          : "File text added to your syllabus. The original files are not retained."
      );
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Could not read the selected files.");
    } finally {
      setUploadingFiles(false);
      input.value = "";
    }
  };

  const validate = () => {
    const next = {};
    if (!values.subject.trim()) next.subject = "Enter the subject you are studying.";
    if (values.syllabus.trim().length < 20)
      next.syllabus = "Paste at least a few topics (20 characters or more).";
    if (!values.examDate) next.examDate = "Pick your exam date.";
    else if (daysUntil(values.examDate) < 1) next.examDate = "The exam date must be after today.";
    const h = Number(values.hoursPerDay);
    if (!h || h < 0.5 || h > 12) next.hoursPerDay = "Enter between 0.5 and 12 hours.";
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    setApiError("");
    try {
      const days = Math.min(daysUntil(values.examDate), 30);
      const res = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: values.subject.trim(),
          syllabus: values.syllabus.trim(),
          days,
          hoursPerDay: Number(values.hoursPerDay),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");

      const id = addPlan(
        {
          subject: values.subject.trim(),
          examDate: values.examDate,
          hoursPerDay: Number(values.hoursPerDay),
          syllabus: values.syllabus.trim(),
        },
        data.tasks
      );
      router.push(`/plans/${id}`);
    } catch (err) {
      setApiError(err.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 rounded-2xl border border-rule bg-white p-5 shadow-sm dark:bg-[#202c37] sm:p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay dark:text-[#f0a989]">Build your plan</p>
        <h2 className="mt-1 font-display text-2xl font-bold">Start with the essentials</h2>
        <p className="mt-1 text-sm text-ink/65 dark:text-[#b6c0c3]">Your schedule is shaped around your exam date and available time.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Subject" htmlFor="subject" error={errors.subject}>
          <input
            id="subject"
            name="subject"
            value={values.subject}
            onChange={handleChange}
            placeholder="e.g. Operating Systems"
            className={inputClass}
          />
        </Field>
        <Field
          label="Exam date"
          htmlFor="examDate"
          error={errors.examDate}
          hint="Plans cover up to 30 days from today."
        >
          <input
            id="examDate"
            name="examDate"
            type="date"
            min={todayISO()}
            value={values.examDate}
            onChange={handleChange}
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="Upload syllabus files"
        htmlFor="syllabus-files"
        error={uploadError}
        hint="PDF, DOCX, TXT, or Markdown · up to 5 files · 10 MB each (15 MB total). Scanned PDFs need OCR."
      >
        <input
          id="syllabus-files"
          type="file"
          accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
          multiple
          onChange={handleFiles}
          disabled={loading || uploadingFiles}
          className="w-full rounded-lg border border-rule bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1.5 file:font-semibold file:text-ink disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#45515b] dark:bg-[#202c37] dark:text-[#edf0e9]"
        />
      </Field>
      {uploadingFiles && (
        <p role="status" className="text-sm font-medium text-pine dark:text-[#9bd2bd]">
          Extracting text from your files…
        </p>
      )}
      {uploadNotice && <p role="status" className="text-sm text-pine dark:text-[#9bd2bd]">{uploadNotice}</p>}
      {uploadedFiles.length > 0 && (
        <p className="text-xs text-ink/60 dark:text-[#a7b0b4]">
          Added: {uploadedFiles.join(", ")}
        </p>
      )}

      <Field label="Syllabus or topics" htmlFor="syllabus" error={errors.syllabus}>
        <textarea
          id="syllabus"
          name="syllabus"
          rows={6}
          value={values.syllabus}
          onChange={handleChange}
          placeholder="Paste your syllabus, unit list or chapter names"
          className={inputClass}
        />
      </Field>

      <div className="max-w-xs">
        <Field label="Hours you can study per day" htmlFor="hoursPerDay" error={errors.hoursPerDay}>
          <input
            id="hoursPerDay"
            name="hoursPerDay"
            type="number"
            step="0.5"
            min="0.5"
            max="12"
            value={values.hoursPerDay}
            onChange={handleChange}
            className={inputClass}
          />
        </Field>
      </div>

      {apiError && (
        <p role="alert" className="rounded-lg border border-flag/30 bg-flag/5 px-3 py-2 text-sm text-flag dark:text-[#ff9288]">
          {apiError}
        </p>
      )}

      {loading && (
        <div role="status" aria-live="polite" className="space-y-2 rounded-lg bg-sheet p-4 dark:bg-[#17212b]">
          <div className="flex items-center gap-3 text-sm font-semibold">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-clay/30 border-t-clay motion-reduce:animate-none" />
            Organizing your topics into a study schedule…
          </div>
          <div className="h-2 animate-pulse rounded-full bg-rule dark:bg-[#45515b]" />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-5 dark:border-[#45515b]">
        <Button type="submit" variant="accent" disabled={loading || uploadingFiles} aria-busy={loading}>
          {loading ? "Building your schedule…" : "Generate my study plan"}
        </Button>
        <Button type="button" variant="ghost" onClick={fillExample} disabled={loading || uploadingFiles}>
          Fill with an example
        </Button>
        <span className="text-xs text-ink/55 dark:text-[#a7b0b4]">Usually takes a few seconds</span>
      </div>
    </form>
  );
}
