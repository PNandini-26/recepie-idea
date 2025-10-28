const BASE = 'http://localhost:5000';

export async function askLLM(prompt, max_tokens = 400) {
  const res = await fetch(`${BASE}/api/llm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, max_tokens })
  });
  if (!res.ok) {
    const err = await res.json().catch(()=>({ error: 'unknown' }));
    throw new Error(err.error || 'LLM failed');
  }
  const data = await res.json();
  return data.text || '';
}
