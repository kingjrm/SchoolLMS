import { PageHeader } from "@/components/ui";
import { HelpCircle, Plus, FileText, Award } from "lucide-react";

export default function StudentHelpPage() {
  const faqs = [
    {
      icon: Plus,
      q: "How do I join a course?",
      a: "Click the floating orange + button in the bottom-right corner of any Student Portal page, enter your 6-character invite code (for example CS101A or WEB201), and click Join Course.",
    },
    {
      icon: FileText,
      q: "How do I submit an assignment?",
      a: "Open Assignments from the sidebar, click Submit Work on your task, write your response or attach a PDF/Word/image file, and submit. You can also post private comments to your instructor.",
    },
    {
      icon: Award,
      q: "Where can I see my grades and feedback?",
      a: "Open the Grades tab to see your overall average, individual assignment scores, and written feedback from your instructors.",
    },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Help & Support" subtitle="Quick answers for getting the most out of SchoolSKILLS LMS" />
      <div className="space-y-4">
        {faqs.map((f) => (
          <div key={f.q} className="card-elevated flex items-start gap-4 p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#f97316]">
              <f.icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#01172a]">{f.q}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </div>
          </div>
        ))}
        <div className="card-elevated flex items-center gap-3 bg-[#01172a] p-5 text-white">
          <HelpCircle className="h-5 w-5 text-[#f97316]" />
          <p className="text-sm text-slate-200">
            Still need assistance? Reach out to <strong className="text-white">info@schoollms.com</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
