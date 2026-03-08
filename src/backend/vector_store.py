import json
import os
import numpy as np
import faiss
from typing import List, Tuple, Optional

from nlp_engine import NLPEngine


class VectorStore:
    """
    Manages the FAISS index for fast ad retrieval.
    """

    PRODUCTS_PATH = os.path.join(os.path.dirname(__file__), "data", "products.json")
    INDEX_CACHE_PATH = os.path.join(os.path.dirname(__file__), "data", "faiss.index")
    EMBEDDINGS_CACHE_PATH = os.path.join(os.path.dirname(__file__), "data", "embeddings.npy")

    def __init__(self, nlp: NLPEngine):
        self.nlp = nlp
        self.products = []
        self.embeddings = None
        self.index = None
        self._build()

    def _build(self):
        """Load products and build the FAISS index."""
        print(f"  Loading products from {self.PRODUCTS_PATH}")
        with open(self.PRODUCTS_PATH, "r", encoding="utf-8") as f:
            self.products = json.load(f)
        print(f"  Loaded {len(self.products)} products")

        if (os.path.exists(self.INDEX_CACHE_PATH) and
                os.path.exists(self.EMBEDDINGS_CACHE_PATH)):
            print("  Loading cached FAISS index...")
            self.index = faiss.read_index(self.INDEX_CACHE_PATH)
            self.embeddings = np.load(self.EMBEDDINGS_CACHE_PATH)
            print(f"  Loaded index with {self.index.ntotal} vectors ✓")
        else:
            print("  Building new FAISS index (this takes ~30s first time)...")
            self._build_index()

    def _build_index(self):
        """
        Encode all product descriptions and build the FAISS index.
        """
        texts = [
            f"{p['title']}. {p['description']}"
            for p in self.products
        ]

        print(f"  Encoding {len(texts)} product descriptions...")
        self.embeddings = self.nlp.encode_batch(texts)
        print(f"  Embeddings shape: {self.embeddings.shape}")

        dim = self.embeddings.shape[1]
        self.index = faiss.IndexFlatIP(dim)
        self.index.add(self.embeddings)

        print(f"  FAISS index built with {self.index.ntotal} vectors ✓")

        os.makedirs(os.path.dirname(self.INDEX_CACHE_PATH), exist_ok=True)
        faiss.write_index(self.index, self.INDEX_CACHE_PATH)
        np.save(self.EMBEDDINGS_CACHE_PATH, self.embeddings)
        print("  Index cached to disk ✓")

    def search(
        self,
        query_embedding: np.ndarray,
        top_k: int = 10,
        category_filter: Optional[str] = None
    ) -> List[Tuple[dict, float]]:
        """
        Search for the most relevant ads given a query embedding.
        """
        query = query_embedding.reshape(1, -1).astype(np.float32)

        if category_filter:
            search_k = min(len(self.products), top_k * 10)
            scores, indices = self.index.search(query, search_k)

            results = []
            for score, idx in zip(scores[0], indices[0]):
                if idx < 0:
                    continue
                product = self.products[idx]
                if product["category"].lower() == category_filter.lower():
                    results.append((product, score))
                if len(results) >= top_k:
                    break
        else:
            search_k = min(len(self.products), top_k)
            scores, indices = self.index.search(query, search_k)

            results = []
            for score, idx in zip(scores[0], indices[0]):
                if idx < 0:
                    continue
                results.append((self.products[idx], score))

        return results

    def get_by_id(self, product_id: str) -> Optional[dict]:
        """Retrieve a product by its ID."""
        for p in self.products:
            if p["id"] == product_id:
                return p
        return None

    def rebuild(self):
        """Force rebuild the index from scratch."""
        if os.path.exists(self.INDEX_CACHE_PATH):
            os.remove(self.INDEX_CACHE_PATH)
        if os.path.exists(self.EMBEDDINGS_CACHE_PATH):
            os.remove(self.EMBEDDINGS_CACHE_PATH)
        self._build_index()