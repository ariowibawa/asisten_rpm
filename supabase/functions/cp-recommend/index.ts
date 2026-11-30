const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const expectedKey = Deno.env.get('RAG_API_KEY');
  const suppliedKey = request.headers.get('x-rag-api-key');
  if (!expectedKey || suppliedKey !== expectedKey) return json({ error: 'Unauthorized.' }, 401);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const openrouterKey = Deno.env.get('OPENROUTER_API_KEY');
  if (!supabaseUrl || !serviceKey || !openrouterKey) return json({ error: 'RAG service is not configured.' }, 503);

  try {
    const body = await request.json();
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const grade = Number(body.grade);
    const query = typeof body.query === 'string' ? body.query.trim() : '';
    if (!subject || ![7, 8, 9].includes(grade) || !query) {
      return json({ error: 'subject, grade 7–9, and query are required.' }, 400);
    }

    const embeddingResponse = await fetch('https://openrouter.ai/api/v1/embeddings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${openrouterKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai/text-embedding-3-small', dimensions: 1536, input: query }),
    });
    if (!embeddingResponse.ok) throw new Error('Embedding provider request failed.');
    const embeddingPayload = await embeddingResponse.json();
    const embedding = embeddingPayload.data?.[0]?.embedding;
    if (!Array.isArray(embedding) || embedding.length !== 1536) throw new Error('Embedding response has an invalid dimension.');

    const searchResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/search_cp_chunks`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query_embedding: JSON.stringify(embedding),
        query_subject: subject,
        query_phase: 'D',
        query_grade: grade,
        result_limit: Math.min(20, Math.max(1, Number(body.top_k) || 10)),
      }),
    });
    if (!searchResponse.ok) throw new Error('CP database search failed.');
    const matches = await searchResponse.json();
    const results = (Array.isArray(matches) ? matches : []).map((item) => ({
      id: item.id,
      code: item.code,
      description: item.content,
      subject: item.subject,
      phase: `Fase ${item.phase}`,
      source: { title: item.source_title, url: item.source_url },
    }));
    return json({ results });
  } catch (error) {
    console.error('CP RAG request failed:', error);
    return json({ error: 'CP search service failed.' }, 502);
  }
});
