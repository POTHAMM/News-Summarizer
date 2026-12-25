# NewsDigest

**NewsDigest** is a small AI-assisted news article summarizer. A user supplies an article URL, the application retrieves the page from the server-side Genkit flow, asks Google Gemini to produce a concise set of key points, and displays the result with a copy-to-clipboard action.

> **Project status:** Educational prototype. The server-side fetch now includes destination validation, DNS pinning, redirect revalidation, timeouts, and response-size limits. These controls still need dedicated security tests and independent review before the application is exposed as a public URL-fetching service.

## Features implemented

- **Article URL input:** Enter a public article URL in the web interface.
- **Main-content extraction:** A dependency-free heuristic extractor prioritizes semantic article/main blocks and content-like containers while removing common navigation, advertising and page-chrome elements.
- **Article metadata:** Extracts a page title, publisher/site name, author, publication date and description/excerpt when those fields are present.
- **Server-side summarization flow:** A Genkit flow validates the URL, retrieves the article using the SSRF-hardened fetch layer, and invokes the configured Gemini model.
- **Structured result:** Returns article metadata together with the generated summary.
- **Copy summary:** Copy the generated summary from the result card.
- **Loading and error feedback:** The interface shows an extraction/loading state and displays a toast when retrieval or summarization fails.

## How it works

```mermaid
flowchart TD
    A["User enters an article URL"] --> B["Next.js page"]
    B --> C["summarizeArticle server flow"]
    C --> D["Zod URL validation"]
    D --> E["URL and hostname policy checks"]
    E --> F["Resolve DNS and reject non-public IPs"]
    F --> G["Connect to validated IP"]
    G --> H["Revalidate each redirect"]
    H --> I["Bounded HTTP response"]
    I --> J["Extract title, author, date and publisher"]
    J --> K["Score article/main/content containers"]
    K --> L["Remove common page chrome and normalize text"]
    L --> M["Genkit prompt with untrusted article content"]
    M --> N["Google Gemini 2.0 Flash"]
    N --> O["Structured summary and article metadata"]
    O --> P["Display article card and key takeaways"]
    P --> Q["Copy summary or open source article"]
```

### Implementation details

- The UI is implemented in `src/app/page.tsx`.
- The summarization flow, SSRF-hardened fetch layer, metadata extraction and main-content heuristics are in `src/ai/flows/summarize-article.ts`.
- The result schema returns the summary plus title, publisher, author, publication date, excerpt and final source URL.
- The interface displaying article metadata and summary is in `src/app/page.tsx`.
- Genkit is configured in `src/ai/ai-instance.ts`.
- The configured model identifier is `googleai/gemini-2.0-flash`.
- The summarization prompt asks for up to five distinct points and a maximum of 1,000 words.

## Technology stack

| Layer | Technology |
|---|---|
| Web framework | Next.js 15 |
| UI | React 18, TypeScript |
| AI orchestration | Genkit |
| Model provider | Google Gemini |
| Input/output validation | Zod |
| Styling | Tailwind CSS |
| UI primitives | Radix UI-based components |

## Run locally

### Prerequisites

- Node.js 20 LTS or a compatible newer release.
- npm.
- A Google AI API key with access to the configured Gemini model.

### 1. Clone the repository

```bash
git clone https://github.com/POTHAMM/News-Summarizer.git
cd News-Summarizer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the API key

Copy the safe example file to a local environment file:

```bash
cp .env.example .env.local
```

Set your own key in `.env.local`:

```env
GOOGLE_GENAI_API_KEY=YOUR_GOOGLE_GENAI_API_KEY
```

**Never commit `.env.local`, `.env`, or any file containing a real API key.** The repository ignores `.env*` files except the placeholder `.env.example`.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002).

### Optional: Run the Genkit developer interface

```bash
npm run genkit:dev
```

To watch for Genkit flow changes:

```bash
npm run genkit:watch
```

### Production build

```bash
npm run typecheck
npm run build
npm run start
```

## Current limitations and security considerations

The following points describe the current implementation, not planned or assumed capabilities.

1. **Heuristic article extraction:** The application prioritizes semantic `<article>` and `<main>` elements, selected content-like containers, and paragraph fallbacks. It removes common page-chrome elements and scores candidate text by length, paragraph structure, and link density. This is a lightweight, dependency-free heuristic, not the Mozilla Readability engine or a publisher-specific parser.
2. **Publisher variation:** Extraction quality depends on the HTML structure returned by the publisher. Highly irregular markup, JavaScript-rendered articles, paywalls, consent pages, and sites that return only a shell document may not yield usable article text. In those cases the application may show an extraction error or return incomplete text.
3. **Metadata availability:** Title, publisher, author, publication date, and description are collected from common Open Graph/meta tags, JSON-LD fields, and basic HTML fallbacks. These values are optional and may be absent, stale, or incorrect on the source page.
4. **Server-side URL fetching:** The fetch layer accepts only HTTP/HTTPS URLs on their standard ports, rejects embedded credentials and local/internal hostnames, resolves DNS records, rejects private/reserved/non-global addresses, and connects to a validated IP address while preserving the original Host header and TLS hostname verification. It follows redirects manually, revalidates each destination, limits redirects to three, blocks HTTPS-to-HTTP downgrades, accepts only HTML/XHTML/plain-text responses, caps response bodies at 2 MiB, and applies DNS/request timeouts. These controls are defense-in-depth, not a substitute for security testing, infrastructure-level egress restrictions, or independent review.
5. **Destination policy trade-off:** Custom ports are deliberately rejected. DNS hostnames that return even one non-public address are rejected. Some legitimate publishers, networks, or unusual hosting setups may therefore be unsupported.
6. **Summary verification:** The model-generated summary can omit context or make mistakes. Users should verify important claims against the original article. The current output does not include source citations or quote-level traceability.
7. **Prompt limits:** The five-point and 1,000-word limits are prompt instructions, not hard post-generation validation constraints.
8. **Prompt injection:** Retrieved article text and metadata are explicitly treated as untrusted source material in the prompt. This is a mitigation, not a guarantee that prompt injection will fail.
9. **Error handling:** Retrieval and extraction failures throw errors instead of being passed to the model as article text. The UI displays an error toast, but there is not yet a structured error taxonomy.
10. **No evaluation claim:** The repository does not currently provide a benchmark dataset, automated extraction-quality evaluation, or measured summary-accuracy score.

## Repository structure

```text
.
├── docs/
│   └── blueprint.md
├── src/
│   ├── ai/
│   │   ├── flows/
│   │   │   └── summarize-article.ts
│   │   └── ai-instance.ts
│   ├── app/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── components/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Responsible use

Use this prototype with public article URLs that you are permitted to access. Do not submit private, authenticated, or sensitive URLs. Treat summaries as reading aids rather than authoritative reporting, and verify material claims against the original source.

## Author

**Pratham Solanki**  
Computer Science and Engineering | Cybersecurity  
Karnavati University
