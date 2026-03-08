# SemanticAds — Contextual Ad Placement Engine

A privacy-first ad recommendation engine that reads webpage content and serves the most relevant product ads using NLP — no cookies, no tracking, pure semantic understanding. Works exactly like Google AdSense.

---

## What It Does

Paste any article or visit any webpage → the system extracts keywords → searches 8,790 real Amazon products using vector similarity → returns the most relevant ads ranked by relevance score.

**Example:** Read a travel article about Paris → see luggage, backpacks, travel bags. Read a gaming article → see controllers, headsets, gaming chairs.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend API | FastAPI (Python) |
| NLP Model | sentence-transformers `all-MiniLM-L6-v2` |
| Keyword Extraction | KeyBERT |
| Vector Search | FAISS (Facebook AI) |
| Dataset | 8,790 real Amazon products (Kaggle) |
| Frontend | React 18 + Vite + Tailwind CSS |
| Browser Extension | Chrome Extensions API (Manifest V3) |

---

## Project Structure

```
SemanticAds/
├── backend/
│   ├── main.py              ← FastAPI server + all API endpoints
│   ├── nlp_engine.py        ← NLP embeddings + keyword extraction
│   ├── vector_store.py      ← FAISS index + similarity search
│   ├── data_prep.py         ← Processes Kaggle CSVs into products.json
│   ├── demo_article.html    ← Live travel blog demo with auto-injected ads
│   ├── requirements.txt
│   └── data/
│       ├── products.json    ← 8,790 Amazon products
│       ├── faiss.index      ← Auto-generated on first run
│       └── embeddings.npy   ← Auto-generated on first run
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api/
│   │   └── components/
│   ├── package.json
│   └── vite.config.js
│
├── chrome-extension/
│   ├── manifest.json
│   └── content.js           ← Reads any webpage + injects ad panel
│
└── README.md
```

---

## How To Run

**Step 1 — Backend**
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
python main.py
```
First run downloads the NLP model (~80MB) and builds the FAISS index (~2 min). Cached after that.

**Step 2 — Frontend**
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**

**Step 3 — Demo Blog Page**

Open **http://localhost:8000/demo** to see a real travel blog with ads auto-injected into the banner, sidebar, and between paragraphs.

---

## Chrome Extension

Test on any real website:

1. Open `chrome://extensions` in Chrome
2. Turn on **Developer Mode** (top right)
3. Click **Load unpacked**
4. Select the `SemanticAds/chrome-extension/` folder
5. Visit any article or blog post
6. Wait 2 seconds → contextual ad panel appears bottom right showing matched keywords and ranked products

---

## How It Works

```
Webpage Text
     │
     ▼
KeyBERT extracts keywords
["paris", "travel", "hotels", "flights"]
     │
     ▼
sentence-transformers encodes text
→ 384-dimensional semantic vector
     │
     ▼
FAISS searches 8,790 product embeddings
→ cosine similarity in <100ms
     │
     ▼
Ranked ads returned with relevance scores
```

---

*Prathamesh Parab*

Contact 
prparab@syr.edu
https://www.linkedin.com/in/prathameshparab27/
https://github.com/Prathu270710