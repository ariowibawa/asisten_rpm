This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## AI Provider Configuration

The application supports multiple LLM providers: **OpenRouter**, **Gemini**, **OpenAI**, and **Anthropic**.

### OpenRouter Configuration (Recommended for open models)
Set `LLM_PROVIDER=openrouter`, `OPENROUTER_API_KEY=sk-or-v1-...`, and choose your desired model:
```env
LLM_PROVIDER=openrouter
OPENROUTER_API_KEY=your_openrouter_api_key_here
LLM_MODEL=nvidia/nemotron-3.5-super-vl:free
```
- OpenRouter API endpoint: `https://openrouter.ai/api/v1/chat/completions`
- Keys can be obtained from [OpenRouter Settings / Keys](https://openrouter.ai/keys).

### Gemini Configuration

The default example configuration uses Gemini. Set `LLM_PROVIDER=gemini`, `GEMINI_API_KEY`, and a model enabled for your Google AI Studio project. `LLM_API_KEY` is also accepted as a compatibility fallback. `LLM_MODEL`, `GEMINI_API_VERSION`, `LLM_MAX_TOKENS`, and `LLM_TIMEOUT_MS` are server-side settings. The Gemini adapter uses Google's Interactions REST API and sets `store: false`; this disables saved interaction retrieval, but does not by itself define Google's data-retention terms. Review the provider's current terms before production use.

Never prefix provider keys with `NEXT_PUBLIC_`, put them in source control, or send them to the browser. Document generation and enhancement transmit the submitted teacher/student form data and document content to the selected provider only after the user requests an AI operation. Without a configured provider and key, the API returns a configuration error rather than mock AI output.

## Production readiness

1. Store `GEMINI_API_KEY` and a unique `QUOTA_SECRET` (at least 32 characters) in the deployment platform's secret manager. Do not reuse the example placeholder. Keep production environment values out of `.env.example` and source control.
2. Set `LLM_PROVIDER=gemini`, choose a model supported by your Gemini API project, and confirm API access/quotas/billing in Google AI Studio. The app's readiness check verifies that values exist; it does not make a paid test request or validate that the key/model is accepted.
3. Configure `RAG_ENABLED=true` and `RAG_API_ENDPOINT` for the official CP retrieval service. When RAG is disabled, recommendations use visibly labeled demo data. Probe the RAG service with `GET /api/cp/status` before opening production traffic.
4. Deploy on a Node.js runtime with the Playwright Chromium executable and its OS dependencies available. PDF generation depends on this runtime capability; `GET /api/health/ready` checks for the Chromium binary.
5. Keep the hosting platform's request-duration limit above `LLM_TIMEOUT_MS` (default 90 seconds); the browser allows 100 seconds for generation. Run `npm ci`, `npm run build`, and then `npm run start` (or the platform's equivalent). Confirm the production HTTPS URL, `GET /api/health/ready`, `GET /api/cp/status`, document generation, enhancement, and PDF download before launch.
6. Monitor Gemini usage, latency, rate limits, server errors, and spend. The current quota is a signed browser cookie: it survives server restarts, but clearing browser data resets it and parallel requests may race. It is not an atomic account-level or abuse-resistant server-side quota.

`GET /api/health/ready` returns 200 only when LLM settings, the production quota secret, official RAG configuration, and the Chromium binary are present; otherwise it returns 503 with boolean checks and no secret values. It does not contact Gemini or RAG. `/api/cp/status` performs the separate RAG connectivity/source validation.


## CP recommendations and RAG source

The repository includes a Supabase implementation in `supabase/`. Apply `supabase/migrations/202611280001_cp_rag.sql`, deploy the `cp-recommend` Edge Function, and add `SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY`, and a private `RAG_API_KEY` as Edge Function secrets. `OPENROUTER_API_KEY` is used only to create query embeddings; the app sends only subject, class, phase, and optional search text. It never sends teacher/student form data to this service.

The CP corpus still needs to be extracted from official CP documents and inserted into `public.cp_chunks`. Prepare a JSON array of verified CP chunks with `id`, canonical `subject`, `phase: "D"`, applicable `grade` array, `code`, `content`, `source_title`, and `source_url`. Then run `node scripts/ingest-cp.mjs <path-to-json>` with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `OPENROUTER_API_KEY` set in the shell environment. The script creates 1536-dimensional `openai/text-embedding-3-small` embeddings through OpenRouter and upserts the rows. Use the same embedding model for ingestion and search. Only ingest text and sources verified against the official documents. Keep the service-role and embedding keys server-side; do not put them in a `NEXT_PUBLIC_` variable.

Set the app server's `.env.local` (or production environment) to `RAG_ENABLED=true`, `RAG_API_ENDPOINT=https://<project-ref>.supabase.co/functions/v1/cp-recommend`, and `RAG_API_KEY=<same-private-key-as-the-edge-function>`. Restart the app server and call `GET /api/cp/status`. It should report `connected` and include official source links once matching CP rows have been ingested.

The endpoint accepts `POST` JSON `{ "query": "...", "subject": "...", "grade": 7, "phase": "D", "top_k": 10 }` with `x-rag-api-key`, and returns `{ "results": [{ "id": "...", "code": "...", "description": "...", "phase": "Fase D", "subject": "...", "source": { "title": "...", "url": "https://kurikulum.kemdikbud.go.id/..." } }] }`. Nonempty results must cite HTTPS documents from an official Kemdikbud domain; invalid or failed RAG responses are rejected and are never silently replaced with demo records.

Call `GET /api/cp/status` to probe the configured service with an IPS/Fase D query and check that it returns source links on an official Kemdikbud domain. When RAG is disabled, local sample records remain available only with the visible label **DATA CONTOH LOKAL — BUKAN CP RESMI**.

## AI quota state

All AI endpoints share a signed, HTTP-only browser cookie (ai_rpm_quota) with a 24-hour reset window. The cookie survives application/server restarts and is mirrored to localStorage for display only. Set QUOTA_SECRET to a random value at least 32 characters long in production; changing the secret invalidates existing quota cookies. Clearing browser cookies/local data starts a new browser quota. The quota is browser-scoped and stateless; parallel requests from the same browser can race, and it is not an account-wide or atomic database quota.
