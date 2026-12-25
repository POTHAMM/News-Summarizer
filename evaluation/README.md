# NewsDigest evaluation pack

This folder contains a small curated collection of public news articles and a lightweight results template for reviewing article extraction and source-linked summaries.

## Benchmark collection

The initial collection includes five publisher articles across AI/weather, satellite Earth observation, airborne climate measurements, urban digital twins, and the space economy. The selected articles and paraphrased reference facts are stored in `cases.json`.

**Annotation provenance:** The reference facts were prepared with AI assistance from the linked publisher pages to create an initial evaluation scaffold. They have not been independently human-validated. Do not describe this collection as human-reviewed, gold-standard, or as proof of factual accuracy.

## What the evaluator measures

The dependency-free script at `scripts/evaluate-summaries.mjs` calculates:

- **Lexical reference-fact coverage:** whether generated factual key points share sufficient normalized terms with each curated reference fact.
- **Mean best reference recall:** the best token recall for each reference fact across generated key points.
- **Key-point reference coverage:** the proportion of generated key points that include at least one paragraph ID.
- **Paragraph-reference validity:** the proportion of paragraph IDs that are positive integers within the article's extracted paragraph count.
- **Metadata completeness:** the availability of title, publisher, source URL, author, and publication date.

The lexical overlap threshold is a simple screening heuristic. It is not semantic similarity, entailment, factual accuracy, or a substitute for human review. The paragraph-reference checks establish that an ID exists in the extracted article, not that the cited paragraph fully supports the claim.

## Input format

Copy `results.template.json` to `results.json`, then add the structured response objects returned by NewsDigest. Each result must include:

- `caseId`, matching one of the IDs in `cases.json`
- `article` metadata, including `paragraphCount`
- `keyPoints`, with `claim` and `sourceParagraphIds`
- Optional `contextualAnalysis` and `quality` objects

Example structure is provided in `example-result.schema.json`.

## Generate an evaluation report

From the project root:

```bash
node scripts/evaluate-summaries.mjs evaluation/results.json
```

The report is printed as JSON. It includes per-article indicators and aggregate values. Do not report these values as an accuracy score. Keep the input results and generated report together when recording an evaluation run.

## Suggested human-review rubric

For a defensible manual review, assess each generated factual key point against its cited paragraph:

1. **Supported:** the cited paragraph directly supports the claim.
2. **Partially supported:** the paragraph supports only part of the claim or important context is missing.
3. **Unsupported:** the paragraph does not support the claim.
4. **Contradicted:** the cited paragraph conflicts with the claim.

Separately assess whether the summary preserves names, dates, quantities, attribution, uncertainty, and distinctions between reported facts and interpretation. A reviewer should record their identity or reviewer role, review date, and any adjudication process before describing annotations as human-validated.

## Dataset maintenance

Keep original source URLs and publication/update dates. Refresh links if publishers move or remove articles. Update reference facts when a publisher correction or article update changes the underlying information. Never silently overwrite the annotation-provenance statement.
