import { NextRequest, NextResponse } from 'next/server';
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { artistName, albumTitle, genre, releaseYear, tracklist, artisticContext, yourRelation } = body;
  if (!artistName || !albumTitle) return NextResponse.json({ error: 'Artist name and album title are required' }, { status: 400 });
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'API key not configured' }, { status: 500 });

  const prompt = `You are a professional music critic and journalist. Generate a comprehensive album review and artist bio based on:

**Artist Name:** ${artistName}
**Album Title:** ${albumTitle}
**Genre:** ${genre || 'Not specified'}
**Release Year:** ${releaseYear || 'Not specified'}
**Tracklist:** ${tracklist || 'Not specified'}
**Artistic Context:** ${artisticContext || 'Not specified'}
**Your Relationship to Artist:** ${yourRelation || 'Not specified'}

Please generate:

1. **ALBUM REVIEW (800-1200 words)** — A thorough critical review covering:
   - Opening paragraph establishing the album's context, the artist's trajectory, and your verdict
   - Deep dive into the album's sound, themes, and standout tracks (use tracklist if provided)
   - Discussion of the album's place in the artist's career and the broader genre landscape
   - Final verdict with recommendation for who should listen

2. **TRACK-BY-TRACK BREAKDOWN** — For each track (or grouping if tracklist is extensive):
   - Track name
   - Brief description/critique (2-3 sentences)
   - Highlight moments
   - Rating out of 10

3. **ARTIST BIO — LONG VERSION** (250-300 words) — Professional bio suitable for press kits, Wikipedia, or features. Include: origin, career highlights, musical evolution, notable achievements, current status.

4. **ARTIST BIO — SHORT VERSION** (75-100 words) — Tight, punchy bio for show flyers, social media, or press releases. 2-3 key facts only.

5. **QUOTE FOR PRESS** — A 1-2 sentence pull quote from the artist's perspective about this album, suitable for use in press materials and marketing.

Write in an authoritative but passionate music journalism voice. Be specific and opinionated.`;

  try {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'user', content: prompt }], max_tokens: 4500, temperature: 0.85 }),
    });
    if (!response.ok) return NextResponse.json({ error: `API error: ${response.status}` }, { status: 500 });
    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || 'No output generated.' });
  } catch (error: unknown) {
    return NextResponse.json({ error: `Request failed: ${error instanceof Error ? error.message : 'Unknown'}` }, { status: 500 });
  }
}