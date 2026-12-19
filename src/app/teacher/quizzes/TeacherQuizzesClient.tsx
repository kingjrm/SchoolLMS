"use client";

import React from "react";
import { Plus, Trash2, HelpCircle, X } from "lucide-react";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/utils";

interface QuizRow {
  id: number;
  title: string;
  description: string | null;
  dueDate: string | null;
  maxScore: number;
  timeLimit: number | null;
  course: { code: string; title: string };
  _count: { questions: number; submissions: number };
}

interface DraftQuestion {
  questionText: string;
  questionType: "multiple_choice" | "true_false" | "short_answer";
  points: number;
  options: { text: string; isCorrect: boolean }[];
}

export function TeacherQuizzesClient({
  courses,
  initial,
}: {
  courses: { id: number; code: string; title: string }[];
  initial: QuizRow[];
}) {
  const [quizzes, setQuizzes] = React.useState(initial);
  const [open, setOpen] = React.useState(false);
  const [courseId, setCourseId] = React.useState(courses[0]?.id || 0);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [timeLimit, setTimeLimit] = React.useState(15);
  const [questions, setQuestions] = React.useState<DraftQuestion[]>([
    {
      questionText: "",
      questionType: "multiple_choice",
      points: 10,
      options: [
        { text: "", isCorrect: true },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ],
    },
  ]);

  function addQuestion() {
    setQuestions([
      ...questions,
      {
        questionText: "",
        questionType: "multiple_choice",
        points: 10,
        options: [
          { text: "", isCorrect: true },
          { text: "", isCorrect: false },
        ],
      },
    ]);
  }

  async function saveQuiz(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/quizzes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, title, description, timeLimit, questions }),
    });
    const data = await res.json();
    if (res.ok) {
      setQuizzes([data.quiz, ...quizzes]);
      setOpen(false);
      setTitle("");
      setDescription("");
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this quiz?")) return;
    await fetch(`/api/quizzes?id=${id}`, { method: "DELETE" });
    setQuizzes(quizzes.filter((q) => q.id !== id));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quizzes"
        subtitle="Build interactive multiple-choice, true/false, and short-answer assessments"
        action={
          <button onClick={() => setOpen(true)} className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold">
            <Plus className="h-4 w-4" /> Create Quiz
          </button>
        }
      />

      {quizzes.length === 0 ? (
        <EmptyState icon={<HelpCircle className="h-7 w-7" />} title="No quizzes created" description="Use the quiz builder to create your first auto-graded assessment." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((q) => (
            <div key={q.id} className="card-elevated p-5">
              <div className="flex items-start justify-between">
                <StatusBadge variant="orange">{q.course.code}</StatusBadge>
                <button onClick={() => remove(q.id)} className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
              </div>
              <h3 className="mt-3 text-lg font-extrabold text-[#01172a]">{q.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{q.description || "Interactive quiz"}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">{q._count.questions} questions</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">{q.maxScore} pts</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">{q._count.submissions} attempts</span>
              </div>
              {q.dueDate && <p className="mt-3 text-xs text-slate-400">Due: {formatDate(q.dueDate)}</p>}
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#01172a]">Quiz Builder</h3>
              <button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={saveQuiz} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <select value={courseId} onChange={(e) => setCourseId(Number(e.target.value))} className="input-field">
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
                </select>
                <input required placeholder="Quiz Title" value={title} onChange={(e) => setTitle(e.target.value)} className="input-field sm:col-span-2" />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="input-field sm:col-span-2" />
                <input type="number" min={1} placeholder="Minutes" value={timeLimit} onChange={(e) => setTimeLimit(Number(e.target.value))} className="input-field" />
              </div>

              <div className="space-y-3">
                {questions.map((q, qi) => (
                  <div key={qi} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-[#ea580c]">Question {qi + 1}</span>
                      <select
                        value={q.questionType}
                        onChange={(e) => {
                          const next = [...questions];
                          const type = e.target.value as DraftQuestion["questionType"];
                          next[qi].questionType = type;
                          next[qi].options =
                            type === "true_false"
                              ? [
                                  { text: "True", isCorrect: true },
                                  { text: "False", isCorrect: false },
                                ]
                              : type === "short_answer"
                              ? []
                              : [
                                  { text: "", isCorrect: true },
                                  { text: "", isCorrect: false },
                                ];
                          setQuestions(next);
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="multiple_choice">Multiple Choice</option>
                        <option value="true_false">True / False</option>
                        <option value="short_answer">Short Answer</option>
                      </select>
                    </div>
                    <input
                      required
                      placeholder="Question prompt..."
                      value={q.questionText}
                      onChange={(e) => {
                        const next = [...questions];
                        next[qi].questionText = e.target.value;
                        setQuestions(next);
                      }}
                      className="input-field"
                    />
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${qi}`}
                          checked={opt.isCorrect}
                          onChange={() => {
                            const next = [...questions];
                            next[qi].options = next[qi].options.map((o, idx) => ({ ...o, isCorrect: idx === oi }));
                            setQuestions(next);
                          }}
                          className="accent-[#f97316]"
                        />
                        <input
                          required
                          placeholder={`Option ${oi + 1}`}
                          value={opt.text}
                          onChange={(e) => {
                            const next = [...questions];
                            next[qi].options[oi].text = e.target.value;
                            setQuestions(next);
                          }}
                          className="input-field py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                ))}
                <button type="button" onClick={addQuestion} className="rounded-xl border border-dashed border-orange-300 bg-orange-50 px-4 py-2 text-xs font-bold text-[#ea580c]">
                  + Add Question
                </button>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="submit" className="btn-brand rounded-xl px-5 py-2 text-sm font-bold">Save Quiz</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
