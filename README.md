# 📄 Document Summarizer

Tempel teks/cerapan/artikel panjang → AI NVIDIA meringkas jadi versi pendek. Ada 3 gaya: **padat**, **poin-poin**, dan **bahasa sederhana**.

## Cara Jalankan

```bash
npm install
export NVIDIA_API_KEY=nvapi-xxxx   # wajib untuk fitur AI
npm start
```

Buka browser: **http://localhost:3000**

## Endpoint

| Method | Alamat | Fungsi |
|--------|--------|--------|
| GET | `/api/health` | Cek status server & AI |
| POST | `/api/summarize` | Meringkas teks `{ "text": "...", "style": "concise\|points\|simple" }` |

## Catatan

- Teks dipotong maksimal 15.000 karakter per request.
- Model: `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` (model *reasoning* — butuh `max_tokens` besar, sudah diatur).
