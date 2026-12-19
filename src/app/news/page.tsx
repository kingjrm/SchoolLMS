import Link from "next/link";
import { Calendar, Newspaper, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const sp = await searchParams;
  const selectedId = sp.id ? Number(sp.id) : null;

  let articles: {
    id: number;
    title: string;
    summary: string | null;
    content: string;
    imageUrl: string | null;
    author: string | null;
    publishedAt: Date;
    views: number;
  }[] = [];

  try {
    articles = await prisma.news.findMany({
      where: { status: "published" },
      orderBy: { publishedAt: "desc" },
    });
  } catch {
    articles = [];
  }

  const featured = selectedId ? articles.find((a) => a.id === selectedId) : null;

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="flex-1">
        <section className="mesh-hero border-b border-slate-200 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#f97316]">
              Campus Newsroom
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#01172a] sm:text-4xl">
              Latest News &amp; Stories
            </h1>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          {featured ? (
            <article className="card-elevated mx-auto max-w-3xl overflow-hidden">
              {featured.imageUrl && (
                <img
                  src={featured.imageUrl}
                  alt={featured.title}
                  className="h-72 w-full object-cover"
                />
              )}
              <div className="p-8">
                <Link
                  href="/news"
                  className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#ea580c] hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to all news
                </Link>
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-[#f97316]" />
                  <span>{formatDate(featured.publishedAt)}</span>
                  {featured.author && <span>• {featured.author}</span>}
                </div>
                <h2 className="text-2xl font-extrabold text-[#01172a] sm:text-3xl">{featured.title}</h2>
                <div className="mt-5 space-y-4 whitespace-pre-line text-sm leading-7 text-slate-700">
                  {featured.content}
                </div>
              </div>
            </article>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <Link
                  key={article.id}
                  href={`/news?id=${article.id}`}
                  className="card-elevated card-elevated-hover overflow-hidden"
                >
                  <div className="h-44 bg-[#01172a]">
                    {article.imageUrl ? (
                      <img
                        src={article.imageUrl}
                        alt={article.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Newspaper className="h-10 w-10 text-[#f97316]/60" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-[#f97316]" />
                      {formatDate(article.publishedAt)}
                    </div>
                    <h3 className="text-base font-extrabold text-[#01172a]">{article.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 line-clamp-3">{article.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
