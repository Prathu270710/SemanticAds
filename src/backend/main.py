from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
import time

from nlp_engine import NLPEngine
from vector_store import VectorStore

app = FastAPI(
    title="SemanticAds Contextual Ad Placement Engine",
    description="Privacy-first ad recommendations based on page content semantics",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize NLP engine and vector store at startup
print("🚀 Initializing NLP Engine...")
nlp = NLPEngine()
print("📦 Building Vector Store...")
store = VectorStore(nlp)
print("✅ Ready!")


# ─── MODELS ───────────────────────────────────────────────────────────────────

class RecommendRequest(BaseModel):
    text: str
    top_k: Optional[int] = 10
    category_filter: Optional[str] = None


class UrlRequest(BaseModel):
    url: str
    top_k: Optional[int] = 10


class AdResult(BaseModel):
    id: str
    title: str
    description: str
    category: str
    price: float
    rating: float
    image: str
    brand: str
    cta: str
    relevance_score: float
    matched_keywords: List[str]
    rank: int


class RecommendResponse(BaseModel):
    ads: List[AdResult]
    extracted_keywords: List[str]
    processing_time_ms: float
    text_length: int
    categories_found: List[str]


# ─── HELPER ───────────────────────────────────────────────────────────────────

def run_pipeline(text: str, top_k: int, category_filter: str = None) -> RecommendResponse:
    """Shared NLP pipeline used by both /recommend and /analyze-url."""
    start_time = time.time()

    keywords = nlp.extract_keywords(text, top_n=12)
    query_embedding = nlp.encode(text)

    top_k = min(top_k, 25)
    results = store.search(
        query_embedding=query_embedding,
        top_k=top_k,
        category_filter=category_filter
    )

    ads = []
    categories_found = set()
    for rank, (product, score) in enumerate(results, start=1):
        ad_text = f"{product['title']} {product['description']}".lower()
        matched = [kw for kw in keywords if kw.lower() in ad_text]

        ads.append(AdResult(
            id=product["id"],
            title=product["title"],
            description=product["description"],
            category=product["category"],
            price=product["price"],
            rating=product["rating"],
            image=product["image"],
            brand=product["brand"],
            cta=product["cta"],
            relevance_score=round(float(score) * 100, 1),
            matched_keywords=matched[:5],
            rank=rank
        ))
        categories_found.add(product["category"])

    processing_time = (time.time() - start_time) * 1000

    return RecommendResponse(
        ads=ads,
        extracted_keywords=keywords,
        processing_time_ms=round(processing_time, 2),
        text_length=len(text),
        categories_found=sorted(categories_found)
    )


# ─── ROUTES ───────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {
        "message": "SemanticAds Contextual Ad Placement Engine",
        "status": "running",
        "endpoints": {
            "recommend": "POST /api/recommend",
            "analyze_url": "POST /api/analyze-url",
            "categories": "GET /api/categories",
            "stats": "GET /api/stats",
            "health": "GET /health",
            "demo": "GET /demo"
        }
    }


@app.get("/health")
def health():
    return {"status": "healthy", "ads_loaded": len(store.products)}


@app.get("/demo")
def serve_demo():
    """Serve the demo travel blog article page."""
    return FileResponse("demo_article.html")


@app.get("/api/categories")
def get_categories():
    """Return all available product categories."""
    categories = list(set(p["category"] for p in store.products))
    return {"categories": sorted(categories)}


@app.get("/api/stats")
def get_stats():
    """Return dataset stats."""
    products = store.products
    category_counts = {}
    for p in products:
        cat = p["category"]
        category_counts[cat] = category_counts.get(cat, 0) + 1
    return {
        "total_ads": len(products),
        "categories": category_counts,
        "model": nlp.model_name,
        "embedding_dim": nlp.embedding_dim
    }


@app.post("/api/recommend", response_model=RecommendResponse)
def recommend_ads(request: RecommendRequest):
    """
    Core endpoint: analyzes page text and returns relevant ads.

    Flow:
    1. Extract semantic keywords from input text using KeyBERT
    2. Generate sentence embedding using sentence-transformers
    3. Search FAISS index for nearest neighbor ad embeddings
    4. Rank by cosine similarity score
    5. Match keywords per ad for explainability
    """
    if not request.text or len(request.text.strip()) < 20:
        raise HTTPException(
            status_code=400,
            detail="Text must be at least 20 characters long."
        )

    return run_pipeline(
        text=request.text,
        top_k=request.top_k or 10,
        category_filter=request.category_filter
    )


@app.post("/api/analyze-url", response_model=RecommendResponse)
async def analyze_url(request: UrlRequest):
    """
    Fetch a URL, extract readable text, run NLP pipeline,
    return relevant ads — exactly like Google AdSense works.

    Flow:
    1. Fetch the webpage HTML
    2. Strip scripts, nav, footer — extract clean article text
    3. Run same NLP pipeline as /recommend
    4. Return ranked ads
    """
    try:
        import httpx
        from bs4 import BeautifulSoup

        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36"
        }

        async with httpx.AsyncClient() as client:
            response = await client.get(
                request.url,
                timeout=15,
                headers=headers,
                follow_redirects=True
            )

        soup = BeautifulSoup(response.text, "html.parser")

        # Remove noise tags
        for tag in soup(["script", "style", "nav", "footer", "header", "aside", "iframe", "noscript"]):
            tag.decompose()

        # Extract readable content
        paragraphs = soup.find_all(['p', 'h1', 'h2', 'h3', 'article', 'section'])
        text = " ".join([
            p.get_text(strip=True)
            for p in paragraphs
            if len(p.get_text(strip=True)) > 30
        ])

        # Fallback to all body text
        if not text or len(text) < 50:
            text = soup.get_text(separator=" ", strip=True)

        # Limit to 4000 chars for speed
        text = text[:4000]

        if len(text) < 20:
            raise HTTPException(
                status_code=400,
                detail="Could not extract enough text from this URL."
            )

        return run_pipeline(
            text=text,
            top_k=request.top_k or 10
        )

    except httpx.TimeoutException:
        raise HTTPException(status_code=408, detail="URL took too long to load (15s timeout)")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching URL: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)