"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  CalendarDays,
  Copy,
  ExternalLink,
  Globe2,
  Loader2,
  Newspaper,
  UserRound,
} from "lucide-react";
import {
  summarizeArticle,
  type SummarizeArticleOutput,
} from "@/ai/flows/summarize-article";

export default function Home() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<SummarizeArticleOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSummarize = async () => {
    const articleUrl = url.trim();

    if (!articleUrl) {
      toast({
        title: "Article URL required",
        description: "Enter the public URL of a news article to continue.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const response = await summarizeArticle({ url: articleUrl });
      setResult(response);
    } catch (error: unknown) {
      console.error("Error summarizing article:", error);

      toast({
        title: "Unable to summarize article",
        description:
          error instanceof Error
            ? error.message
            : "The article could not be retrieved or summarized.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result?.summary) {
      return;
    }

    try {
      await navigator.clipboard.writeText(result.summary);
      toast({
        title: "Copied",
        description: "The summary has been copied to your clipboard.",
      });
    } catch {
      toast({
        title: "Copy unavailable",
        description: "Your browser did not allow clipboard access.",
        variant: "destructive",
      });
    }
  };

  const article = result?.article;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-4xl">
        <header className="mb-9 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
            <Newspaper className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
            AI-powered article intelligence
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            NewsDigest
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Turn long news articles into clear, concise takeaways. Paste a
            public article URL to extract its main content and generate an
            AI-assisted summary.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-4">
            <label
              htmlFor="article-url"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Article URL
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="article-url"
                type="url"
                inputMode="url"
                autoComplete="url"
                placeholder="https://example.com/news/article"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                disabled={isLoading}
                className="h-11 flex-1 border-slate-300 bg-white"
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !isLoading) {
                    void handleSummarize();
                  }
                }}
              />
              <Button
                onClick={handleSummarize}
                disabled={isLoading}
                className="h-11 min-w-40 bg-slate-900 px-6 text-white hover:bg-slate-700"
              >
                {isLoading ? (
                  <>
                    Extracting
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  </>
                ) : (
                  "Summarize article"
                )}
              </Button>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Use a publicly accessible article page. Private URLs, login-only
              pages, and non-standard ports are not supported.
            </p>
          </div>

          {isLoading && (
            <div
              className="mt-6 flex items-center gap-3 rounded-xl border border-sky-100 bg-sky-50 px-4 py-4 text-sm text-sky-900"
              role="status"
              aria-live="polite"
            >
              <Loader2 className="h-5 w-5 animate-spin" />
              <div>
                <p className="font-semibold">Reading the article</p>
                <p className="mt-0.5 text-sky-800">
                  Extracting the main content and preparing the summary.
                </p>
              </div>
            </div>
          )}
        </section>

        {result && article && (
          <section className="mt-7 space-y-5" aria-live="polite">
            <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <span className="mr-2 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Article extracted
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Globe2 className="h-3.5 w-3.5" />
                    {article.siteName}
                  </span>
                </div>

                <h2 className="text-xl font-bold leading-snug tracking-tight text-slate-900 sm:text-2xl">
                  {article.title}
                </h2>

                {article.excerpt && (
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {article.excerpt}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                  {article.author && article.author !== "Not provided" && (
                    <span className="inline-flex items-center gap-1.5">
                      <UserRound className="h-3.5 w-3.5" />
                      {article.author}
                    </span>
                  )}
                  {article.publishedAt &&
                    article.publishedAt !== "Not provided" && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {article.publishedAt}
                      </span>
                    )}
                </div>

                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-900"
                >
                  Read original article
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              <div className="px-5 py-5 sm:px-7">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                      AI-generated summary
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      Key takeaways
                    </h3>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
                    className="shrink-0 border-slate-300"
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </Button>
                </div>

                <div className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-800 sm:p-5">
                  {result.summary}
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-500">
                  AI-generated summaries may omit context or contain errors.
                  Verify important details against the original article.
                </p>
              </div>
            </article>
          </section>
        )}

        <footer className="mt-9 text-center text-xs leading-5 text-slate-500">
          NewsDigest uses AI to help organize information from public news
          articles. It is a reading aid, not a substitute for the original
          reporting.
        </footer>
      </div>
    </main>
  );
}
