# NewsDigest

**NewsDigest** is a small AI-assisted news article summarizer. A user supplies an article URL, the application retrieves the page from the server-side Genkit flow, asks Google Gemini to produce a concise set of key points, and displays the result with a copy-to-clipboard action.

> **Project status:** Educational prototype. The server-side fetch now includes destination validation, DNS pinning, redirect revalidation, timeouts, and response-size limits. These controls still need dedicated security tests and independent review before the application is exposed as a public URL-fetching service.

## Features implemented

- **Article URL input:** Enter a URL in the web interface.
- **Server-side summarization flow:** A Genkit flow validates the input URL with a Zod URL schema and invokes the configured Gemini model.
- **Concise output:** The prompt asks the model to return no more than five key points.
- **Copy summary:** Copy the generated summary from the result field.
- **Loading and error feedback:** The interface displays a loading state and shows a toast when the summarization call fails.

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
    I --> J["First 1,000 whitespace-separated tokens"]
    J --> K["Genkit prompt"]
    K --> L["Google Gemini 2.0 Flash"]
    L --> M["Summary response"]
    M --> N["Display summary in the UI"]
    N --> O["Copy to clipboard"]
```

### Implementation details

- The UI is implemented in `src/app/page.tsx`.
- The summarization flow and URL-fetch tool are in `src/ai/flows/summarize-article.ts`.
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

1. **Basic content extraction:** The fetch tool reads the raw HTTP response body and takes the first 1,000 whitespace-separated tokens. It does not use an article-readability parser, remove HTML markup, extract the article's main content, or handle paywalls.
2. **Server-side URL fetching:** The fetch layer accepts only HTTP/HTTPS URLs on their standard ports, rejects embedded credentials and local/internal hostnames, resolves DNS records, rejects private/reserved/non-global addresses, and connects to a validated IP address while preserving the original Host header and TLS hostname verification. This reduces DNS-rebinding exposure. It follows redirects manually, revalidates each destination, limits redirects to three, blocks HTTPS-to-HTTP downgrades, accepts only HTML/XHTML/plain-text responses, caps response bodies at 2 MiB, and applies DNS/request timeouts. This is defense-in-depth, not a substitute for a dedicated security test suite, infrastructure-level egress restrictions, or independent review.
3. **Destination policy trade-off:** Custom ports are deliberately rejected. DNS hostnames that return even one non-public address are rejected. Some legitimate publishers, networks, or unusual hosting setups may therefore be unsupported.
4. **Content extraction:** The fetcher still reads the raw HTTP response body and takes the first 1,000 whitespace-separated tokens. It does not use an article-readability parser or extract the main article body. HTML markup, navigation text, or unrelated page content may reach the model.
5. **Summary verification:** The model-generated summary can omit context or make mistakes. Users should verify important claims against the original article. The current output does not include source citations or quote-level traceability.
6. **Prompt limits:** The five-point and 1,000-word limits are prompt instructions, not hard post-generation validation constraints.
7. **Prompt injection:** Retrieved article text is explicitly treated as untrusted source material in the prompt. This is a mitigation, not a guarantee that prompt injection will fail.
8. **Error handling:** Retrieval failures now throw an error rather than being passed to the model as article text. The UI displays a toast, but there is not yet a structured error taxonomy.
9. **No evaluation claim:** The repository does not currently provide a benchmark dataset, automated quality evaluation, or measured summary-accuracy score.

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
