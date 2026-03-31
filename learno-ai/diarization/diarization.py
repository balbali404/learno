"""Core diarization functionality."""

from pyannote.core import Annotation
from .pipeline import get_pipeline


def run_diarization(wav_file: str) -> Annotation:
    """Run speaker diarization on a WAV file."""
    pipeline = get_pipeline()
    diar_output = pipeline(wav_file)

    # Handle direct Annotation result
    if isinstance(diar_output, Annotation):
        return diar_output

    # Handle DiarizeOutput - check speaker_diarization attribute first
    if hasattr(diar_output, 'speaker_diarization'):
        return diar_output.speaker_diarization

    # Try annotation attribute
    if hasattr(diar_output, 'annotation'):
        annotation = diar_output.annotation
        if hasattr(annotation, 'itertracks'):
            return annotation

    # Try index access for NamedTuple (annotation is first element)
    try:
        first_elem = diar_output[0]
        if hasattr(first_elem, 'itertracks'):
            return first_elem
    except (TypeError, IndexError, KeyError):
        pass

    # Check if the output itself has itertracks (duck typing)
    if hasattr(diar_output, 'itertracks'):
        return diar_output

    # Last resort: try to_annotation method
    if hasattr(diar_output, 'to_annotation'):
        return diar_output.to_annotation()

    raise TypeError(f"Unknown diarization output type: {type(diar_output)}")


def iter_segments(diarization: Annotation) -> list:
    """Convert diarization to a list of segment dictionaries."""
    rows = []
    for turn, _, speaker in diarization.itertracks(yield_label=True):
        rows.append({
            "speaker_label": speaker,
            "start": round(float(turn.start), 4),
            "end": round(float(turn.end), 4),
            "duration": round(float(turn.end - turn.start), 4),
        })
    return sorted(rows, key=lambda x: (x["start"], x["end"]))
