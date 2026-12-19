"use client";

import React from "react";
import { HelpCircle, CheckCircle2, Clock, X } from "lucide-react";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";

interface QuizItem {
  id: number;
  title: string;
  description: string | null;
  maxScore: number;
  timeLimit: number | null;
  dueDate: string | null;
  course: { code: string; title: string };
  questions: {
    id: number;
    questionText: string;
    questionType: string;
    points: number;
    answers: { id: number; answerText: string }[];
  }[];
  submissions: { score: number | null; status: string }[];
}

export function StudentQuizzesClient({ initial }: { initial: QuizItem[] }) {
  const [quizzes, setQuizzes] = React.useState(initial);
  const [active, setActive] = React.useState<QuizItem | null>(null);
  const [answers, setAnswers] = React.useState<Record<string, string | number>>({});
  const [result, setResult] = React.useState<{ score: number; maxScore: number } | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function submitQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    setSubmitting(true);
    const res = await fetch("/api/quizzes/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quizId: active.id, answers }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (res.ok) {
      setResult({ score: data.score, maxScore: data.maxScore });
      setQuizzes(
        quizzes.map((q) =>
          q.id === active.id ? { ...q, submissions: [{ score: data.score, status: "graded" }] } : q
        )
      );
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Quizzes" subtitle="Take interactive quizzes and get instant scores" />

      {quizzes.length === 0 ? (
        <EmptyState icon={<HelpCircle className="h-7 w-7" />} title="No quizzes available" description="Your instructors haven't posted any quizzes yet." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((q) => {
            const sub = q.submissions[0];
            return (
              <div key={q.id} className="card-elevated card-elevated-hover flex flex-col p-5">
                <div className="flex items-center justify-between">
                  <StatusBadge variant="orange">{q.course.code}</StatusBadge>
                  {sub ? (
                    <StatusBadge variant="success">Score: {sub.score}/{q.maxScore}</StatusBadge>
                  ) : (
                    <StatusBadge variant="info">Available</StatusBadge>
                  )}
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-[#01172a]">{q.title}</h3>
                <p className="mt-1 flex-1 text-sm text-slate-600">{q.description}</p>
                <div className="mt-4 flex items-center gap-3 text-xs text-slate-500">
                  <span>{q.questions.length} questions</span>
                  {q.timeLimit && (
                    <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-[#f97316]" /> {q.timeLimit} min</span>
                  )}
                </div>
                <button
                  onClick={() => {
                    setAnswers({});
                    setResult(null);
                    setActive(q);
                  }}
                  className="btn-brand mt-4 rounded-xl py-2.5 text-xs font-bold"
                >
                  {sub ? "Retake Quiz" : "Start Quiz"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#01172a]">{active.title}</h3>
                <p className="text-xs text-slate-500">{active.course.code} • {active.maxScore} total points</p>
              </div>
              <button onClick={() => setActive(null)}><X className="h-5 w-5" /></button>
            </div>

            {result ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
                <h4 className="mt-3 text-2xl font-extrabold text-[#01172a]">
                  {result.score} / {result.maxScore}
                </h4>
                <p className="mt-1 text-sm text-slate-500">Quiz submitted and automatically graded!</p>
                <button onClick={() => setActive(null)} className="btn-brand mt-6 rounded-xl px-6 py-2.5 text-sm font-bold">
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={submitQuiz} className="space-y-5">
                {active.questions.map((q, idx) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-bold text-[#01172a]">
                      {idx + 1}. {q.questionText}{" "}
                      <span className="text-xs font-semibold text-slate-400">({q.points} pts)</span>
                    </p>
                    <div className="mt-3 space-y-2">
                      {q.questionType === "short_answer" ? (
                        <input
                          required
                          placeholder="Type your answer..."
                          value={String(answers[String(q.id)] || "")}
                          onChange={(e) => setAnswers({ ...answers, [String(q.id)]: e.target.value })}
                          className="input-field"
                        />
                      ) : (
                        q.answers.map((opt) => (
                          <label key={opt.id} className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm cursor-pointer hover:border-[#f97316]">
                            <input
                              type="radio"
                              required
                              name={`q-${q.id}`}
                              value={opt.id}
                              checked={Number(answers[String(q.id)]) === opt.id}
                              onChange={() => setAnswers({ ...answers, [String(q.id)]: opt.id })}
                              className="accent-[#f97316]"
                            />
                            {opt.answerText}
                          </label>
                        ))
                      )}
                    </div>
                  </div>
                ))}
                <button type="submit" disabled={submitting} className="btn-brand w-full rounded-xl py-3 text-sm font-bold">
                  {submitting ? "Submitting..." : "Submit Quiz"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
