"""YOLO vision model helpers for classroom video analysis."""

import json
import os
import shutil
import tempfile
from collections import Counter
from datetime import datetime
from typing import Any, Dict, Optional

import cv2

_vision_model = None
_loaded_model_path: Optional[str] = None


def _default_model_path() -> str:
    env_path = os.getenv("VISION_MODEL_PATH")
    if env_path:
        return os.path.abspath(env_path)
    return os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "models", "mymodel6.pt")
    )


def _resolve_model_path(model_path: Optional[str] = None) -> str:
    return os.path.abspath(model_path or _default_model_path())


def _resolve_label(names: Any, cls_id: int) -> str:
    if isinstance(names, dict):
        value = names.get(cls_id)
        return str(value) if value is not None else str(cls_id)
    if isinstance(names, list) and 0 <= cls_id < len(names):
        return str(names[cls_id])
    return str(cls_id)


def get_vision_model(model_path: Optional[str] = None):
    """Return cached YOLO model instance, loading when needed."""
    global _vision_model, _loaded_model_path

    resolved_path = _resolve_model_path(model_path)
    if not os.path.exists(resolved_path):
        raise FileNotFoundError(f"Vision model not found: {resolved_path}")

    if _vision_model is not None and _loaded_model_path == resolved_path:
        return _vision_model

    try:
        from ultralytics import YOLO
    except Exception as exc:
        raise RuntimeError(
            "ultralytics is required for YOLO vision analysis. "
            "Install it with: pip install ultralytics"
        ) from exc

    print(f"Loading YOLO vision model from {resolved_path} ...")
    _vision_model = YOLO(resolved_path)
    _loaded_model_path = resolved_path
    print("YOLO vision model loaded")
    return _vision_model


def preload_vision_model(model_path: Optional[str] = None):
    """Warm up the YOLO model at startup."""
    print("=" * 50)
    print("PRELOADING YOLO VISION MODEL...")
    print("=" * 50)
    get_vision_model(model_path)
    print("=" * 50)
    print("YOLO VISION MODEL READY")
    print("=" * 50)


def is_vision_loaded(model_path: Optional[str] = None) -> bool:
    """Check if vision model is already loaded."""
    resolved_path = _resolve_model_path(model_path)
    return _vision_model is not None and _loaded_model_path == resolved_path


def get_vision_model_info() -> Dict[str, Any]:
    """Return runtime info about the current vision model."""
    names = {}
    if _vision_model is not None:
        names = getattr(_vision_model, "names", {}) or {}

    return {
        "loaded": _vision_model is not None,
        "model_path": _loaded_model_path or _default_model_path(),
        "class_count": len(names) if isinstance(names, (dict, list)) else 0,
    }


def analyze_video_file(
    video_path: str,
    output_json_path: Optional[str] = None,
    output_annotated_video_path: Optional[str] = None,
    frame_stride: int = 5,
    conf_threshold: float = 0.25,
    max_frames: Optional[int] = None,
    model_path: Optional[str] = None,
) -> Dict[str, Any]:
    """Run YOLO analysis over a video file and return aggregate detections."""
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video file not found: {video_path}")

    if frame_stride < 1:
        frame_stride = 1

    model = get_vision_model(model_path)

    capture = cv2.VideoCapture(video_path)
    if not capture.isOpened():
        raise RuntimeError(f"Failed to open video: {video_path}")

    fps = float(capture.get(cv2.CAP_PROP_FPS) or 0.0)
    estimated_frames = int(capture.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    capture.release()

    total_frames = 0
    processed_frames = 0
    frames_with_detections = 0
    detection_totals: Counter = Counter()
    frame_events = []

    annotated_output_abs: Optional[str] = None
    temp_project_dir: Optional[str] = None
    save_dir: Optional[str] = None
    if output_annotated_video_path:
        annotated_output_abs = os.path.abspath(output_annotated_video_path)
        annotated_dir = os.path.dirname(annotated_output_abs) or os.getcwd()
        os.makedirs(annotated_dir, exist_ok=True)
        temp_project_dir = tempfile.mkdtemp(prefix="vision_annot_", dir=annotated_dir)

    predict_kwargs: Dict[str, Any] = {
        "source": video_path,
        "stream": True,
        "conf": conf_threshold,
        "imgsz": 640,
        "verbose": False,
        "save": annotated_output_abs is not None,
    }
    if temp_project_dir:
        predict_kwargs["project"] = temp_project_dir
        predict_kwargs["name"] = "annotated"
        predict_kwargs["exist_ok"] = True

    results_stream = model.predict(**predict_kwargs)

    for frame_index, pred in enumerate(results_stream, start=1):
        total_frames = frame_index
        if save_dir is None:
            pred_save_dir = getattr(pred, "save_dir", None)
            if pred_save_dir:
                save_dir = str(pred_save_dir)

        if (frame_index - 1) % frame_stride != 0:
            continue

        processed_frames += 1
        boxes = getattr(pred, "boxes", None)
        class_ids = boxes.cls.tolist() if boxes is not None and boxes.cls is not None else []
        confidences = boxes.conf.tolist() if boxes is not None and boxes.conf is not None else []
        names = getattr(pred, "names", {})

        frame_counts: Dict[str, int] = {}
        for idx, raw_cls in enumerate(class_ids):
            confidence = float(confidences[idx]) if idx < len(confidences) else 1.0
            if confidence < conf_threshold:
                continue

            cls_id = int(raw_cls)
            label = _resolve_label(names, cls_id)
            frame_counts[label] = frame_counts.get(label, 0) + 1
            detection_totals[label] += 1

        if frame_counts:
            frames_with_detections += 1
            timestamp_sec = round((frame_index - 1) / fps, 2) if fps > 0 else None
            frame_events.append(
                {
                    "frame": frame_index,
                    "timestampSec": timestamp_sec,
                    "counts": frame_counts,
                }
            )

        if max_frames is not None and processed_frames >= max_frames:
            break

    if annotated_output_abs and save_dir:
        source_annotated = os.path.join(save_dir, os.path.basename(video_path))
        if not os.path.exists(source_annotated):
            for name in os.listdir(save_dir):
                ext = os.path.splitext(name)[1].lower()
                if ext in {".mp4", ".mov", ".mkv", ".avi", ".webm", ".m4v"}:
                    source_annotated = os.path.join(save_dir, name)
                    break

        if os.path.exists(source_annotated):
            try:
                shutil.move(source_annotated, annotated_output_abs)
            except Exception:
                shutil.copy2(source_annotated, annotated_output_abs)

    if temp_project_dir:
        shutil.rmtree(temp_project_dir, ignore_errors=True)

    sorted_totals = dict(
        sorted(detection_totals.items(), key=lambda item: item[1], reverse=True)
    )

    result = {
        "createdAt": datetime.utcnow().isoformat(),
        "model": {
            "path": _loaded_model_path or _resolve_model_path(model_path),
            "confidenceThreshold": conf_threshold,
        },
        "video": {
            "path": os.path.abspath(video_path),
            "fps": fps,
            "estimatedFrameCount": estimated_frames,
            "totalFramesRead": total_frames,
            "processedFrames": processed_frames,
            "frameStride": frame_stride,
            "annotatedPath": (
                annotated_output_abs
                if annotated_output_abs and os.path.exists(annotated_output_abs)
                else None
            ),
        },
        "summary": {
            "framesWithDetections": frames_with_detections,
            "totalDetections": int(sum(sorted_totals.values())),
            "detectionsByClass": sorted_totals,
        },
        "events": frame_events,
        "annotatedVideoPath": (
            annotated_output_abs
            if annotated_output_abs and os.path.exists(annotated_output_abs)
            else None
        ),
    }

    if output_json_path:
        output_abs = os.path.abspath(output_json_path)
        os.makedirs(os.path.dirname(output_abs), exist_ok=True)
        with open(output_abs, "w", encoding="utf-8") as fh:
            json.dump(result, fh, indent=2, ensure_ascii=False)

    return result
