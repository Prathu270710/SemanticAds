import numpy as np
from typing import List


class NLPEngine:
    """
    Handles all NLP operations:
    - Encoding text into 384-dim semantic vectors
    - Extracting top-N keywords from a passage
    """

    MODEL_NAME = "all-MiniLM-L6-v2"

    def __init__(self):
        self.model_name = self.MODEL_NAME
        self._model = None
        self._kw_model = None
        self._load_models()

    def _load_models(self):
        """Load sentence transformer and KeyBERT models."""
        print(f"  Loading sentence-transformer: {self.MODEL_NAME}")
        from sentence_transformers import SentenceTransformer
        self._model = SentenceTransformer(self.MODEL_NAME)
        self.embedding_dim = self._model.get_sentence_embedding_dimension()
        print(f"  Embedding dim: {self.embedding_dim}")

        print("  Loading KeyBERT model...")
        from keybert import KeyBERT
        self._kw_model = KeyBERT(model=self._model)
        print("  Models loaded ✓")

    def encode(self, text: str) -> np.ndarray:
        """
        Encode a single text into a normalized embedding vector.
        Normalization allows cosine similarity via dot product.
        """
        embedding = self._model.encode(text, convert_to_numpy=True)
        norm = np.linalg.norm(embedding)
        if norm > 0:
            embedding = embedding / norm
        return embedding.astype(np.float32)

    def encode_batch(self, texts: List[str], batch_size: int = 64) -> np.ndarray:
        """
        Encode a list of texts efficiently in batches.
        Returns a matrix of shape (len(texts), embedding_dim).
        """
        embeddings = self._model.encode(
            texts,
            batch_size=batch_size,
            convert_to_numpy=True,
            show_progress_bar=True
        )
        norms = np.linalg.norm(embeddings, axis=1, keepdims=True)
        norms = np.where(norms == 0, 1, norms)
        embeddings = embeddings / norms
        return embeddings.astype(np.float32)

    def extract_keywords(self, text: str, top_n: int = 10) -> List[str]:
        """
        Extract the most semantically relevant keywords from text.
        Uses MMR (Maximal Marginal Relevance) for diverse keywords.
        """
        if len(text.strip()) < 10:
            return []

        try:
            results = self._kw_model.extract_keywords(
                text,
                keyphrase_ngram_range=(1, 2),
                stop_words="english",
                use_mmr=True,
                diversity=0.5,
                top_n=top_n,
                highlight=False
            )
            return [kw for kw, score in results if score > 0.1]
        except Exception as e:
            print(f"Keyword extraction warning: {e}")
            return self._simple_keywords(text, top_n)

    def _simple_keywords(self, text: str, top_n: int) -> List[str]:
        """Fallback keyword extraction using word frequency."""
        import re
        from collections import Counter

        STOPWORDS = {
            "the", "a", "an", "and", "or", "but", "in", "on", "at", "to",
            "for", "of", "with", "by", "from", "is", "was", "are", "were",
            "be", "been", "have", "has", "had", "do", "does", "did", "will",
            "would", "could", "should", "may", "might", "this", "that",
            "these", "those", "it", "its", "i", "you", "he", "she", "we",
            "they", "my", "your", "his", "her", "our", "their", "not",
            "no", "as", "if", "so", "than", "then", "when", "where", "who"
        }

        words = re.findall(r'\b[a-z]{3,}\b', text.lower())
        filtered = [w for w in words if w not in STOPWORDS]
        counts = Counter(filtered)
        return [word for word, _ in counts.most_common(top_n)]