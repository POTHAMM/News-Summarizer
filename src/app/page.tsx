"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  BookOpenText,
  CalendarDays,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Globe2,
  Info,
  Loader2,
  Newspaper,
  Sparkles,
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
    if (!result) {
      return;
    }

    const keyPoints = result.keyPoints
      .map((point, index) => {
        const sources = point.sourceParagraphIds.map((id) => "P" + id).join(", ");
        return (index + 1) + ". " + point.claim + " [Source: " + sources + "]";
      })
      .join("\n\n");

    const interpretation =
      result.contextualAnalysis.length > 0
        ? "\n\nAI interpretation\n" +
          result.contextualAnalysis
            .map((item) => {
              const sources = item.basisParagraphIds
                .map((id) => "P" + id)
                .join(", ");
              return "- " + item.interpretation + " [Basis: " + sources + "]";
            })
            .join("\n")
        : "";

    const source =
      "\n\nSource: " + result.article.title + " (" + result.article.sourceUrl + ")";

    try {
      await navigator.clipboard.writeText(keyPoints + interpretation + source);
      toast({
        title: "Copied",
        description: "The summary and source references have been copied.",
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
  const sourceUrl = article?.sourceUrl ?? "";
  const quality = result?.quality;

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
            Understand the story, see where key points came from, and keep
            reported facts separate from AI-generated interpretation.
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
                    Analysing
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
                <p className="font-semibold">Reading and analysing the article</p>
                <p className="mt-0.5 text-sky-800">
                  Extracting the main content, identifying supporting
                  paragraphs, and preparing the summary.
                </p>
              </div>
            </div>
          )}
        </section>

        {result && article && quality && (
          <section className="mt-7 space-y-5" aria-live="polite">
            <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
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
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpenText className="h-3.5 w-3.5" />
                    {article.paragraphCount} source paragraphs
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-900"
                  >
                    Read original article
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <span className="text-xs text-slate-400">Source reference [S1]</span>
                </div>
              </div>

              <div className="px-5 py-5 sm:px-7">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                      Source-linked summary
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      What the article reports
                    </h3>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
                    className="shrink-0 border-slate-300"
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    Copy with references
                  </Button>
                </div>

                <div className="space-y-3">
                  {result.keyPoints.map((point, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-7 text-slate-800">
                            {point.claim}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Article paragraphs
                            </span>
                            {point.sourceParagraphIds.map((paragraphId) => (
                              <a
                                key={paragraphId}
                                href={sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={
                                  "Open source article. This takeaway references extracted paragraph P" +
                                  paragraphId +
                                  "."
                                }
                                className="rounded-md border border-sky-200 bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                              >
                                P{paragraphId}
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {result.contextualAnalysis.length > 0 && (
                  <div className="mt-7 rounded-2xl border border-violet-200 bg-violet-50/60 p-4 sm:p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-violet-700" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-700">
                          AI interpretation
                        </p>
                        <h3 className="text-base font-bold text-slate-900">
                          Context and implications
                        </h3>
                      </div>
                    </div>
                    <p className="mb-4 text-xs leading-5 text-slate-600">
                      These points are model-generated interpretations based
                      on the cited article paragraphs. They are not presented
                      as direct statements or independently verified facts.
                    </p>
                    <div className="space-y-4">
                      {result.contextualAnalysis.map((item, index) => (
                        <div key={index}>
                          <p className="text-sm leading-7 text-slate-800">
                            {item.interpretation}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Basis
                            </span>
                            {item.basisParagraphIds.map((paragraphId) => (
                              <a
                                key={paragraphId}
                                href={sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-md border border-violet-200 bg-white px-2 py-1 text-xs font-semibold text-violet-800 hover:bg-violet-100"
                              >
                                P{paragraphId}
                              </a>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <p className="mt-5 text-xs leading-5 text-slate-500">
                  Source paragraph labels refer to the extracted article text
                  in this summarization run. They are navigation aids, not
                  publisher-provided paragraph anchors.
                </p>
              </div>
            </article>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
                    Transparent quality signals
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    Source-grounding indicator
                  </h3>
                  <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
                    Measures reference coverage, valid paragraph IDs, and
                    summary structure. It is not a factual-accuracy score.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-3xl font-bold tabular-nums text-slate-900">
                      {quality.score}
                      <span className="text-base font-semibold text-slate-400">/100</span>
                    </p>
                    <p className="text-xs font-semibold text-slate-600">
                      {quality.label}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-sky-600 transition-all"
                  style={{ width: Math.max(0, Math.min(100, quality.score)) + "%" }}
                />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Evidence coverage</p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                    {quality.evidenceCoveragePercent}%
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Valid paragraph references</p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                    {quality.paragraphReferenceValidityPercent}%
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Metadata availability</p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                    {quality.metadataCompletenessPercent}%
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{quality.note}</p>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4 text-slate-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Source reference
                </h3>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-500">[S1] {article.siteName}</p>
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-start gap-2 text-sm font-semibold text-sky-800 hover:underline"
                >
                  {article.title}
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                </a>
                <p className="mt-2 break-all text-xs text-slate-500">
                  {sourceUrl}
                </p>
              </div>
            </section>

            <p className="px-2 text-center text-xs leading-5 text-slate-500">
              AI-generated summaries and interpretations may omit context or
              contain errors. Verify important details against the original
              reporting.
            </p>
          </section>
        )}

        <footer className="mt-9 text-center text-xs leading-5 text-slate-500">
          NewsDigest is an AI-assisted reading tool. Source references help
          trace takeaways to extracted article paragraphs, but do not replace
          independent fact-checking.
        </footer>
      </div>
    </main>
  );
}
