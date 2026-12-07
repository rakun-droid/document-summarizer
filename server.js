// Document Summarizer — ringkas teks panjang pakai AI (NVIDIA)
// Jalankan: npm start  →  http://localhost:3000
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const MODEL = process.env.NVIDIA_MODEL || 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning';

const STYLES = {
  concise: 'Ringkas dalam 2-3 kalimat padat.',
  points:  'Ringkas menjadi maksimal 5 poin berbutir (pakai tanda -).',
  simple:  'Ringkas dengan bahasa yang sangat sederhana, bisa dipahami anak SMP.'
};

async function askAI(text, style) {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) throw new Error('NVIDIA_API_KEY belum di-set');
  const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: `Kamu ahli meringkas dokumen dalam bahasa Indonesia. ${STYLES[style] || STYLES.concise} Jawab langsung hasil ringkasannya tanpa pembuka.` },
        { role: 'user', content: text.slice(0, 15000) }
      ],
      max_tokens: 2048,
      temperature: 0.3
    })
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`NVIDIA API error: ${res.status} ${body.slice(0, 120)}`);
  }
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('AI tidak mengembalikan isi (coba perbesar max_tokens)');
  return content;
}

app.get('/api/health', (req, res) => res.json({ status: 'ok', nvidia_configured: !!process.env.NVIDIA_API_KEY, model: MODEL }));

app.post('/api/summarize', async (req, res) => {
  const { text, style } = req.body;
  if (!text || !text.trim()) return res.status(400).json({ error: 'Teks tidak boleh kosong' });
  try {
    const summary = await askAI(text, style);
    res.json({ summary });
  } catch (e) {
    res.status(500).json({ error: 'Gagal meringkas dokumen: ' + e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Document Summarizer jalan di http://localhost:${PORT}`));
