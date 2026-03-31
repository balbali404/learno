"""Pipeline loading for pyannote speaker diarization."""

from pyannote.audio import Pipeline, Model, Inference
from .config import HF_TOKEN

_pipeline = None
_embedding_model = None


def load_pipeline():
    """Load and cache the diarization pipeline."""
    global _pipeline
    if _pipeline is None:
        print("Loading diarization pipeline... (may take 1-2 min first time)")
        _pipeline = Pipeline.from_pretrained(
            "pyannote/speaker-diarization-3.1",
            token=HF_TOKEN
        )
        print("Diarization pipeline loaded")
    return _pipeline


def load_embedding_model():
    """Load and cache the speaker embedding model."""
    global _embedding_model
    if _embedding_model is None:
        print("Loading speaker embedding model...")
        _embedding_model = Inference(
            Model.from_pretrained("pyannote/embedding", token=HF_TOKEN),
            window="whole"
        )
        print("Embedding model loaded")
    return _embedding_model


def get_pipeline():
    """Get the cached pipeline (loads if not already loaded)."""
    return load_pipeline()


def get_embedding_model():
    """Get the cached embedding model (loads if not already loaded)."""
    return load_embedding_model()
