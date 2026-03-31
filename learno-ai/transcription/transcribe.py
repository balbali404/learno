"""Whisper transcription for teacher audio with FR/AR NLP enhancements."""

import os
import re
import json
from collections import Counter
from typing import Dict, List, Optional, Any

import whisper


# ─────────────────────────────────────────────────────
# FR / AR confusion keyword list
# Common words that Whisper mishears in classroom French and Arabic
# ─────────────────────────────────────────────────────
CONFUSION_KEYWORDS: Dict[str, List[Dict[str, str]]] = {
    "fr": [
        {"wrong": "je comprends pas", "correct": "je ne comprends pas", "context": "negation"},
        {"wrong": "répétez", "correct": "répétez", "context": "request_repeat"},
        {"wrong": "j'ai pas compris", "correct": "je n'ai pas compris", "context": "negation"},
        {"wrong": "c'est quoi", "correct": "qu'est-ce que c'est", "context": "question"},
        {"wrong": "on peut pas", "correct": "on ne peut pas", "context": "negation"},
        {"wrong": "y'a pas", "correct": "il n'y a pas", "context": "negation"},
        {"wrong": "chais pas", "correct": "je ne sais pas", "context": "negation"},
        {"wrong": "faut que", "correct": "il faut que", "context": "obligation"},
        {"wrong": "est-ce que c'est", "correct": "est-ce que c'est", "context": "question"},
        {"wrong": "comment on fait", "correct": "comment fait-on", "context": "question"},
    ],
    "ar": [
        {"wrong": "ما فهمتش", "correct": "لم أفهم", "context": "negation"},
        {"wrong": "عاود", "correct": "أعد من فضلك", "context": "request_repeat"},
        {"wrong": "ما عرفتش", "correct": "لا أعرف", "context": "negation"},
        {"wrong": "كيفاش", "correct": "كيف", "context": "question"},
        {"wrong": "واش", "correct": "هل", "context": "question"},
        {"wrong": "بزاف", "correct": "كثيرا", "context": "quantity"},
        {"wrong": "ما قدرتش", "correct": "لم أستطع", "context": "negation"},
        {"wrong": "شنو", "correct": "ماذا", "context": "question"},
        {"wrong": "علاش", "correct": "لماذا", "context": "question"},
        {"wrong": "ما كاينش", "correct": "لا يوجد", "context": "negation"},
    ],
}

# Initial prompts to improve Whisper accuracy for educational content
INITIAL_PROMPTS: Dict[str, str] = {
    "fr": (
        "Transcription d'un cours en français. Le professeur enseigne une leçon. "
        "Vocabulaire: exercice, examen, devoir, corrigé, chapitre, théorème, "
        "équation, hypothèse, démonstration, résultat, calcul, formule, "
        "questions, réponses, compréhension, explication, objectif, évaluation."
    ),
    "ar": (
        "نص محاضرة تعليمية باللغة العربية. الأستاذ يشرح الدرس. "
        "المفردات: تمرين، امتحان، واجب، تصحيح، فصل، نظرية، "
        "معادلة، فرضية، برهان، نتيجة، حساب، صيغة، "
        "أسئلة، أجوبة، فهم، شرح، هدف، تقييم."
    ),
    "en": (
        "Transcription of a classroom lecture. The teacher is delivering a lesson. "
        "Vocabulary: exercise, exam, homework, correction, chapter, theorem, "
        "equation, hypothesis, proof, result, calculation, formula."
    ),
}

# Question markers per language for density detection
QUESTION_MARKERS: Dict[str, List[str]] = {
    "fr": [
        "est-ce que", "qu'est-ce", "pourquoi", "comment", "combien",
        "quand", "où", "qui", "quel", "quelle", "quels", "quelles",
        "n'est-ce pas", "?",
    ],
    "ar": [
        "هل", "ما", "ماذا", "لماذا", "كيف", "متى", "أين", "من",
        "كم", "أي", "؟",
    ],
    "en": [
        "what", "why", "how", "when", "where", "who", "which",
        "do you", "does", "did", "can you", "could you", "is it",
        "are there", "have you", "?",
    ],
}


def _detect_confusion_keywords(text: str, language: str) -> List[Dict[str, Any]]:
    """Find known confusion keywords in the transcript."""
    lang_key = language[:2].lower() if language else "en"
    keywords = CONFUSION_KEYWORDS.get(lang_key, [])
    found = []
    text_lower = text.lower()
    for kw in keywords:
        pattern = kw["wrong"].lower()
        count = text_lower.count(pattern)
        if count > 0:
            found.append({
                "keyword": kw["wrong"],
                "correct_form": kw["correct"],
                "context": kw["context"],
                "occurrences": count,
            })
    return found


def _count_question_density(segments: List[Dict], language: str) -> Dict[str, Any]:
    """Count questions per minute based on markers and punctuation."""
    lang_key = language[:2].lower() if language else "en"
    markers = QUESTION_MARKERS.get(lang_key, QUESTION_MARKERS["en"])

    total_questions = 0
    question_timestamps = []

    for seg in segments:
        seg_text = seg.get("text", "").lower()
        is_question = False
        for marker in markers:
            if marker in seg_text:
                is_question = True
                break
        if is_question:
            total_questions += 1
            question_timestamps.append({
                "time": round(seg.get("start", 0), 1),
                "text": seg.get("text", "").strip()[:80],
            })

    # Calculate duration in minutes
    if segments:
        total_duration_min = max(
            (seg.get("end", 0) for seg in segments), default=0
        ) / 60.0
    else:
        total_duration_min = 1.0

    density = round(total_questions / max(total_duration_min, 0.01), 2)

    return {
        "total_questions": total_questions,
        "duration_minutes": round(total_duration_min, 1),
        "questions_per_minute": density,
        "question_timestamps": question_timestamps[:20],  # cap at 20
    }


def _detect_word_repetitions(segments: List[Dict], language: str,
                              window_sec: float = 60.0,
                              min_repeats: int = 3) -> List[Dict[str, Any]]:
    """Detect words repeated >min_repeats times within a sliding window."""
    lang_key = language[:2].lower() if language else "en"

    # Common stop words to ignore
    stop_words = {
        "fr": {"le", "la", "les", "de", "du", "des", "un", "une", "et", "est",
               "en", "que", "qui", "à", "au", "aux", "ce", "se", "ne", "pas",
               "on", "il", "elle", "nous", "vous", "ils", "je", "tu", "son",
               "sa", "ses", "dans", "pour", "par", "sur", "avec", "mais", "ou"},
        "ar": {"في", "من", "على", "إلى", "هذا", "هذه", "ذلك", "التي", "الذي",
               "أن", "لا", "ما", "هو", "هي", "هم", "و", "ب", "ل", "ك"},
        "en": {"the", "a", "an", "is", "are", "was", "were", "be", "been",
               "being", "have", "has", "had", "do", "does", "did", "will",
               "would", "could", "should", "may", "might", "shall", "can",
               "to", "of", "in", "for", "on", "with", "at", "by", "from",
               "it", "this", "that", "i", "you", "he", "she", "we", "they",
               "and", "but", "or", "not", "so"},
    }
    stops = stop_words.get(lang_key, stop_words["en"])

    # Build timed word list
    timed_words = []
    for seg in segments:
        seg_text = seg.get("text", "")
        start_t = seg.get("start", 0)
        end_t = seg.get("end", start_t)
        # Simple word split (works for most languages)
        words = re.findall(r'\b\w+\b', seg_text.lower()) if lang_key != "ar" else seg_text.split()
        if not words:
            continue
        word_dur = (end_t - start_t) / max(len(words), 1)
        for i, word in enumerate(words):
            if len(word) < 2 or word in stops:
                continue
            timed_words.append({
                "word": word,
                "time": round(start_t + i * word_dur, 2),
            })

    # Sliding window detection
    repetitions = []
    seen_words = set()
    for i, tw in enumerate(timed_words):
        window_start = tw["time"]
        window_end = window_start + window_sec
        # Count occurrences in window
        window_words = [
            w for w in timed_words
            if window_start <= w["time"] <= window_end and w["word"] == tw["word"]
        ]
        count = len(window_words)
        if count >= min_repeats and tw["word"] not in seen_words:
            seen_words.add(tw["word"])
            repetitions.append({
                "word": tw["word"],
                "count_in_window": count,
                "window_start": round(window_start, 1),
                "window_end": round(window_end, 1),
            })

    return sorted(repetitions, key=lambda x: -x["count_in_window"])[:15]


def transcribe_teacher_audio(
    teacher_wav_path: str,
    model_size: str = "small",
    language: str = None,
    out_json_path: str = None,
) -> dict:
    """
    Transcribe teacher-only audio with OpenAI Whisper.

    Parameters
    ----------
    teacher_wav_path : str   - path to the teacher-only WAV
    model_size       : str   - 'tiny' / 'base' / 'small' / 'medium' / 'large'
    language         : str   - ISO code or None for auto-detect
    out_json_path    : str   - optional path to save raw Whisper JSON

    Returns
    -------
    dict  - Whisper result with keys:
            'text', 'segments', 'language',
            'transcription_meta' (model, word_count, confusion_keywords,
             question_density, word_repetitions)
    """
    if teacher_wav_path is None or not os.path.exists(teacher_wav_path):
        raise FileNotFoundError(f"Teacher audio not found: {teacher_wav_path}")

    print(f"Loading Whisper model ({model_size})...")
    model = whisper.load_model(model_size)
    print(f"Model loaded - transcribing {teacher_wav_path} ...")

    options = dict(task="transcribe", word_timestamps=True)
    if language:
        options["language"] = language
        lang_key = language[:2].lower()
        if lang_key in INITIAL_PROMPTS:
            options["initial_prompt"] = INITIAL_PROMPTS[lang_key]
    else:
        # Robust language auto-detect to avoid Whisper's known hallucination where silence/noise is predicted as Arabic/Welsh
        import numpy as np
        audio = whisper.load_audio(teacher_wav_path)
        sample_rate = whisper.audio.SAMPLE_RATE
        chunk_samples = whisper.audio.CHUNK_LENGTH * sample_rate
        
        best_lang = "en"  # fallback
        best_prob = -1.0
        
        # Test first few chunks for a confident language detection
        for i in range(min(3, max(1, len(audio) // chunk_samples + 1))):
            start = i * chunk_samples
            segment = audio[start:start + chunk_samples]
            if len(segment) < sample_rate:
                continue
                
            # Quick energy check (skip completely silent chunks)
            if np.max(np.abs(segment)) < 0.01:
                continue
                
            segment = whisper.pad_or_trim(segment)
            mel = whisper.log_mel_spectrogram(segment).to(model.device)
            _, probs = model.detect_language(mel)
            
            top_lang = max(probs, key=probs.get)
            top_prob = probs[top_lang]
            
            # Penalize known hallucination languages if confidence isn't very high
            if top_lang in ["ar", "cy", "ur"] and top_prob < 0.85:
                top_prob *= 0.5 
                
            # If after penalty it's no longer the top, get the new top
            if top_prob < probs.get("en", 0):
                top_lang = "en"
                top_prob = probs["en"]
            elif top_prob < probs.get("fr", 0):
                top_lang = "fr"
                top_prob = probs["fr"]

            if top_prob > best_prob:
                best_prob = top_prob
                best_lang = top_lang
                
            if best_prob > 0.85:
                break
                
        print(f"Robust auto-detect settled on language: '{best_lang}'")
        options["language"] = best_lang
        lang_key = best_lang[:2].lower()
        if lang_key in INITIAL_PROMPTS:
            options["initial_prompt"] = INITIAL_PROMPTS[lang_key]

    result = model.transcribe(teacher_wav_path, **options)

    detected_lang = result.get("language", "unknown")
    n_segs = len(result.get("segments", []))
    transcript_text = result.get("text", "")
    word_count = len(transcript_text.split())

    print(f"Transcription done - language: {detected_lang}, segments: {n_segs}")
    print(f"   Total characters: {len(transcript_text)}")
    print(f"   Word count: {word_count}")

    # ── NLP Post-Processing ──────────────────────────
    segments = result.get("segments", [])

    # 1. Confusion keyword detection
    confusion = _detect_confusion_keywords(transcript_text, detected_lang)
    if confusion:
        print(f"   Confusion keywords found: {len(confusion)}")

    # 2. Question density counter
    question_density = _count_question_density(segments, detected_lang)
    print(f"   Questions detected: {question_density['total_questions']} "
          f"({question_density['questions_per_minute']}/min)")

    # 3. Word repetition detector
    word_repetitions = _detect_word_repetitions(segments, detected_lang)
    if word_repetitions:
        print(f"   Word repetitions (>3x/60s): {len(word_repetitions)}")

    # Attach transcription metadata to result
    result["transcription_meta"] = {
        "model_used": model_size,
        "language": detected_lang,
        "word_count": word_count,
        "confusion_keywords": confusion,
        "question_density": question_density,
        "word_repetitions": word_repetitions,
    }

    if out_json_path:
        with open(out_json_path, "w", encoding="utf-8") as fh:
            json.dump(result, fh, indent=2, ensure_ascii=False)
        print(f"   Raw transcript JSON -> {out_json_path}")

    return result
