import { readFile } from 'node:fs/promises';

const [inputPath] = process.argv.slice(2);
if (!inputPath) throw new Error('Usage: node scripts/ingest-cp.mjs <cp-chunks.json>');

const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'OPENROUTER_API_KEY'];
for (const name of required) {
  if (!process.env[name]) throw new Error(`${name} must be set in the environment.`);
}

const rows = JSON.parse(await readFile(inputPath, 'utf8'));
if (!Array.isArray(rows) || rows.length === 0) throw new Error('Input must be a non-empty JSON array.');
const officialHost = (value) => {
  const url = new URL(value);
  return url.protocol === 'https:' && ['kurikulum.kemdikbud.go.id', 'kemendikdasmen.go.id'].some(
    (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
  );
};

for (let start = 0; start < rows.length; start += 50) {
  const batch = rows.slice(start, start + 50);
  for (const row of batch) {
    if (!row.id || !row.subject || row.phase !== 'D' || !row.code || !row.content || !row.source_title || !officialHost(row.source_url)) {
      throw new Error(`Invalid CP chunk at index ${start + batch.indexOf(row)}. Require id, subject, phase D, code, content, title and official HTTPS URL.`);
    }
  }

  const embeddingResponse = await fetch('https://openrouter.ai/api/v1/embeddings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'openai/text-embedding-3-small', dimensions: 1536, input: batch.map((row) => row.content) }),
  });
  if (!embeddingResponse.ok) throw new Error(`Embedding request failed with HTTP ${embeddingResponse.status}.`);
  const payload = await embeddingResponse.json();
  const records = batch.map((row, index) => ({ ...row, embedding: JSON.stringify(payload.data[index].embedding) }));

  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/cp_chunks?on_conflict=id`, {
    method: 'POST',
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(records),
  });
  if (!response.ok) throw new Error(`Supabase insert failed with HTTP ${response.status}: ${await response.text()}`);
  console.log(`Ingested ${Math.min(start + batch.length, rows.length)} / ${rows.length} CP chunks.`);
}
