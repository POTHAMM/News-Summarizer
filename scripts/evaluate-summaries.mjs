#!/usr/bin/env node

/**
 * NewsDigest benchmark evaluator.
 *
 * This dependency-free script computes transparent, lightweight indicators:
 * - lexical recall of curated reference facts by generated key-point claims;
 * - percentage of generated points carrying valid 1-based source paragraph IDs;
 * - validity of the supplied paragraph IDs against extracted paragraph counts;
 * - availability of core article metadata.
 *
 * Lexical overlap is only a screening proxy. It does not establish semantic
 * equivalence, factual correctness, or human evaluation.
 */

import { readFileSync } from "node:fs";

const casesPath = new URL("../evaluation/cases.json", import.meta.url);
const casesDocument = JSON.parse(readFileSync(casesPath, "utf8"));
const cases = casesDocument.cases ?? [];

const inputPath = process.argv[2];

if (!inputPath) {
  console.error(
    "Usage: node scripts/evaluate-summaries.mjs evaluation/results.json",
  );
  console.error(
    "Provide saved NewsDigest response objects in a JSON object with a results array.",
  );
  process.exit(1);
}

const input = JSON.parse(readFileSync(inputPath, "utf8"));
const results = Array.isArray(input) ? input : input.results;

if (!Array.isArray(results)) {
  throw new Error('Input must be an array or an object with a "results" array.');
}

const stopWords = new Set([
  "about", "after", "again", "against", "also", "among", "because", "been",
  "before", "being", "between", "both", "could", "does", "during", "each",
  "from", "have", "having", "into", "more", "most", "other", "over", "same",
  "some", "such", "than", "that", "their", "them", "then", "there", "these",
  "they", "this", "those", "through", "under", "upon", "were", "which",
  "while", "with", "would", "your", "when", "where", "what", "will", "whose",
  "using", "uses", "used", "could", "should", "article", "reports", "reported",
]);

function tokens(value) {
  return new Set(
    String(value ?? "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .map((word) => word.trim())
      .filter((word) => word.length >= 3 && !stopWords.has(word)),
  );
}

function referenceRecall(referenceFact, claims) {
  const referenceTokens = tokens(referenceFact);

  if (referenceTokens.size === 0 || claims.length === 0) {
    return 0;
  }

  let best = 0;

  for (const claim of claims) {
    const claimTokens = tokens(claim);
    let overlap = 0;

    for (const word of referenceTokens) {
      if (claimTokens.has(word)) overlap += 1;
    }

    best = Math.max(best, overlap / referenceTokens.size);
  }

  return best;
}

function percentage(numerator, denominator) {
  return denominator > 0 ? Math.round((numerator / denominator) * 100) : 0;
}

const outputCases = [];
const overall = {
  casesFound: 0,
  referenceFacts: 0,
  referenceFactsLexicallyCovered: 0,
  keyPoints: 0,
  keyPointsWithValidReferences: 0,
  paragraphReferences: 0,
  validParagraphReferences: 0,
  metadataFields: 0,
  metadataFieldsPresent: 0,
  recallValues: [],
};

for (const benchmarkCase of cases) {
  const result = results.find((item) => item.caseId === benchmarkCase.id);

  if (!result) {
    outputCases.push({
      caseId: benchmarkCase.id,
      title: benchmarkCase.title,
      status: "missing-result",
    });
    continue;
  }

  overall.casesFound += 1;

  const keyPoints = Array.isArray(result.keyPoints) ? result.keyPoints : [];
  const claims = keyPoints.map((point) => point.claim ?? point.text ?? "");
  const factScores = benchmarkCase.referenceFacts.map((fact) =>
    referenceRecall(fact, claims),
  );

  // A lexical recall threshold is used only as a coarse review flag.
  const lexicalThreshold = 0.35;
  const coveredFacts = factScores.filter((score) => score >= lexicalThreshold).length;

  const paragraphCount = Number(result.article?.paragraphCount ?? 0);
  let validReferences = 0;
  let totalReferences = 0;
  let keyPointsWithReferences = 0;

  for (const point of keyPoints) {
    const ids = Array.isArray(point.sourceParagraphIds)
      ? point.sourceParagraphIds
      : [];

    let hasValidReference = false;

    for (const id of ids) {
      totalReferences += 1;

      if (
        Number.isInteger(id) &&
        id >= 1 &&
        paragraphCount > 0 &&
        id <= paragraphCount
      ) {
        validReferences += 1;
        hasValidReference = true;
      }
    }

    if (hasValidReference) keyPointsWithReferences += 1;
  }

  const metadataValues = [
    result.article?.title,
    result.article?.siteName,
    result.article?.sourceUrl,
    result.article?.author,
    result.article?.publishedAt,
  ];

  const metadataPresent = metadataValues.filter(
    (value) =>
      typeof value === "string" &&
      value.trim().length > 0 &&
      value !== "Not provided",
  ).length;

  overall.referenceFacts += factScores.length;
  overall.referenceFactsLexicallyCovered += coveredFacts;
  overall.keyPoints += keyPoints.length;
  overall.keyPointsWithValidReferences += keyPointsWithReferences;
  overall.paragraphReferences += totalReferences;
  overall.validParagraphReferences += validReferences;
  overall.metadataFields += metadataValues.length;
  overall.metadataFieldsPresent += metadataPresent;
  overall.recallValues.push(...factScores);

  outputCases.push({
    caseId: benchmarkCase.id,
    title: benchmarkCase.title,
    status: "evaluated",
    referenceFacts: factScores.length,
    lexicalFactCoveragePercent: percentage(coveredFacts, factScores.length),
    meanBestReferenceRecallPercent: percentage(
      factScores.reduce((sum, score) => sum + score, 0),
      factScores.length,
    ),
    keyPoints: keyPoints.length,
    keyPointReferenceCoveragePercent: percentage(
      keyPointsWithReferences,
      keyPoints.length,
    ),
    paragraphReferenceValidityPercent: percentage(
      validReferences,
      totalReferences,
    ),
    articleMetadataCompletenessPercent: percentage(
      metadataPresent,
      metadataValues.length,
    ),
    modelGroundingIndicator: result.quality?.score ?? null,
  });
}

const report = {
  title: "NewsDigest source-grounding evaluation",
  generatedAt: new Date().toISOString(),
  annotationProvenance: casesDocument.annotationProvenance,
  interpretationWarning:
    "Lexical overlap and paragraph-ID integrity are screening indicators only. They do not establish semantic correctness, factual accuracy, or human-validated performance.",
  cases: outputCases,
  overall: {
    casesFound: overall.casesFound,
    totalCases: cases.length,
    lexicalFactCoveragePercent: percentage(
      overall.referenceFactsLexicallyCovered,
      overall.referenceFacts,
    ),
    meanBestReferenceRecallPercent: percentage(
      overall.recallValues.reduce((sum, score) => sum + score, 0),
      overall.recallValues.length,
    ),
    keyPointReferenceCoveragePercent: percentage(
      overall.keyPointsWithValidReferences,
      overall.keyPoints,
    ),
    paragraphReferenceValidityPercent: percentage(
      overall.validParagraphReferences,
      overall.paragraphReferences,
    ),
    articleMetadataCompletenessPercent: percentage(
      overall.metadataFieldsPresent,
      overall.metadataFields,
    ),
  },
};

console.log(JSON.stringify(report, null, 2));
