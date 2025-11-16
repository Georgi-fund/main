"""
Vector database client abstraction.

Supports local in-process Qdrant stub and external vector DB backends.
For production, integrate with Qdrant, Pinecone, or Weaviate.
"""

import os
from typing import Optional
from abc import ABC, abstractmethod
import hashlib
import uuid


class VectorClient(ABC):
    """Abstract base class for vector database clients."""

    @abstractmethod
    def upsert_vector(self, collection_name: str, vector_id: str, vector: list[float], metadata: dict) -> str:
        """Upsert a vector into the collection. Returns vector_id."""
        pass

    @abstractmethod
    def search(self, collection_name: str, query_vector: list[float], limit: int = 10) -> list[dict]:
        """Search for similar vectors. Returns list of results with id, similarity, and metadata."""
        pass

    @abstractmethod
    def delete_vector(self, collection_name: str, vector_id: str) -> bool:
        """Delete a vector from the collection."""
        pass


class LocalQdrantStub(VectorClient):
    """
    In-process stub for Qdrant vector database.
    
    For development and E2E testing. Stores vectors in memory.
    Production deployments should use an external Qdrant instance.
    """

    def __init__(self, dimension: int = 384):
        """Initialize the local Qdrant stub."""
        self.dimension = dimension
        self.collections = {}  # collection_name -> {vector_id -> {vector, metadata}}

    def _ensure_collection(self, collection_name: str):
        """Create collection if it doesn't exist."""
        if collection_name not in self.collections:
            self.collections[collection_name] = {}

    def upsert_vector(self, collection_name: str, vector_id: str, vector: list[float], metadata: dict) -> str:
        """Upsert a vector into the collection."""
        self._ensure_collection(collection_name)
        if len(vector) != self.dimension:
            raise ValueError(f"Vector dimension {len(vector)} does not match collection dimension {self.dimension}")
        self.collections[collection_name][vector_id] = {
            "vector": vector,
            "metadata": metadata,
        }
        return vector_id

    def search(self, collection_name: str, query_vector: list[float], limit: int = 10) -> list[dict]:
        """Search for similar vectors using cosine similarity."""
        self._ensure_collection(collection_name)
        if len(query_vector) != self.dimension:
            raise ValueError(f"Query vector dimension {len(query_vector)} does not match collection dimension {self.dimension}")

        results = []
        for vector_id, data in self.collections[collection_name].items():
            similarity = self._cosine_similarity(query_vector, data["vector"])
            results.append({
                "id": vector_id,
                "similarity": similarity,
                "metadata": data["metadata"],
            })

        # Sort by similarity descending and return top limit results
        results.sort(key=lambda x: x["similarity"], reverse=True)
        return results[:limit]

    def delete_vector(self, collection_name: str, vector_id: str) -> bool:
        """Delete a vector from the collection."""
        self._ensure_collection(collection_name)
        if vector_id in self.collections[collection_name]:
            del self.collections[collection_name][vector_id]
            return True
        return False

    @staticmethod
    def _cosine_similarity(vec1: list[float], vec2: list[float]) -> float:
        """Compute cosine similarity between two vectors."""
        dot_product = sum(a * b for a, b in zip(vec1, vec2))
        mag1 = sum(a**2 for a in vec1) ** 0.5
        mag2 = sum(b**2 for b in vec2) ** 0.5
        if mag1 == 0 or mag2 == 0:
            return 0.0
        return dot_product / (mag1 * mag2)


def get_vector_client() -> VectorClient:
    """
    Factory function to get the appropriate vector client.
    
    Reads from environment variables:
    - VECTOR_DB_TYPE: "local" (default) or "qdrant" or "pinecone"
    - QDRANT_URL: URL to external Qdrant instance (if type=qdrant)
    - QDRANT_API_KEY: API key for external Qdrant (if type=qdrant)
    """
    vector_db_type = os.getenv("VECTOR_DB_TYPE", "local").lower()

    if vector_db_type == "local":
        # In-process Qdrant stub for development
        return LocalQdrantStub(dimension=384)
    elif vector_db_type == "qdrant":
        # External Qdrant instance (future implementation)
        # from qdrant_client import QdrantClient
        # url = os.getenv("QDRANT_URL", "http://localhost:6333")
        # api_key = os.getenv("QDRANT_API_KEY")
        # return QdrantClient(url=url, api_key=api_key)
        raise NotImplementedError("External Qdrant integration not yet implemented. Use VECTOR_DB_TYPE=local.")
    else:
        raise ValueError(f"Unknown VECTOR_DB_TYPE: {vector_db_type}")


def generate_synthetic_vector(text: str, dimension: int = 384) -> list[float]:
    """
    Generate a deterministic synthetic vector from text.
    
    For development and testing only. In production, use a real embedding model
    (OpenAI text-embedding-3, Sentence Transformers, etc.).
    """
    # Use SHA-256 hash to generate consistent pseudo-random values
    hash_obj = hashlib.sha256(text.encode())
    hash_bytes = hash_obj.digest()

    # Convert hash bytes to a vector
    vector = []
    for i in range(dimension):
        byte_idx = (i * 2) % len(hash_bytes)
        byte_val = hash_bytes[byte_idx]
        # Normalize to [-1, 1]
        val = (byte_val / 128.0) - 1.0
        vector.append(val)

    # Normalize to unit vector
    magnitude = sum(v**2 for v in vector) ** 0.5
    if magnitude > 0:
        vector = [v / magnitude for v in vector]

    return vector
