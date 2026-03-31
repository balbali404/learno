"""Lesson JSON generation with Gemini API for student dashboard."""

import os
import re
import json
import uuid
from datetime import datetime
from typing import Optional, Dict, Any, List

from .config import GEMINI_URL
from .prompts import build_lesson_json_prompt
from .lesson_pdf import call_gemini_api


def _extract_json_from_response(text: str) -> dict:
    """Extract JSON object from Gemini response, handling potential markdown wrapping."""
    # Try to find JSON block in markdown code fence
    json_match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', text)
    if json_match:
        json_str = json_match.group(1)
    else:
        # Try to find raw JSON (starts with { and ends with })
        json_match = re.search(r'\{[\s\S]*\}', text)
        if json_match:
            json_str = json_match.group(0)
        else:
            raise ValueError("No JSON found in Gemini response")
    
    return json.loads(json_str)


def _generate_chapter_id() -> str:
    """Generate a unique chapter ID."""
    return f"ch_{uuid.uuid4().hex[:8]}"


def _calculate_reading_time(content: str) -> int:
    """Calculate estimated reading time in seconds (avg 200 words/min)."""
    word_count = len(content.split())
    return max(30, int(word_count / 200 * 60))


def generate_lesson_json(
    whisper_result: dict,
    audio_file: str,
    session_id: str = None,
    teacher_id: str = None,
    class_id: str = None,
    subject_id: str = None,
    grade_level: int = 10,
    age: int = None,
    out_json_path: str = None,
) -> Dict[str, Any]:
    """
    Generate structured lesson JSON from Whisper transcription using Gemini.
    
    Parameters
    ----------
    whisper_result : dict - Whisper transcription result with 'text' and 'segments'
    audio_file : str - Path to the original audio file
    session_id : str - Optional session ID from the recording session
    teacher_id : str - Optional teacher ID
    class_id : str - Optional class ID
    subject_id : str - Optional subject ID
    grade_level : int - Student grade level (default: 10)
    age : int - Student age (optional)
    out_json_path : str - Optional path to save the JSON file
    
    Returns
    -------
    dict - Structured lesson data matching the Prisma Lesson/Chapter models
    """
    # Build the prompt
    system_prompt, user_prompt, session_name, detected_lang = build_lesson_json_prompt(
        whisper_result, audio_file, grade_level, age
    )
    
    print(f"Calling Gemini API to generate lesson JSON (grade {grade_level})...")
    response_text = call_gemini_api(system_prompt, user_prompt)
    print(f"Received {len(response_text)} characters from Gemini")
    
    # Parse JSON from response
    try:
        lesson_data = _extract_json_from_response(response_text)
    except (json.JSONDecodeError, ValueError) as e:
        print(f"Error parsing Gemini JSON response: {e}")
        print(f"Raw response:\n{response_text[:500]}...")
        raise ValueError(f"Failed to parse lesson JSON from Gemini: {e}")
    
    # Generate lesson ID
    lesson_id = f"lesson_{uuid.uuid4().hex[:12]}"
    
    # Process and validate chapters
    chapters = []
    total_duration = 0
    total_xp = 0
    
    for i, ch in enumerate(lesson_data.get("chapters", []), start=1):
        chapter_content = ch.get("content", "")
        reading_time = ch.get("readingTimeSec") or _calculate_reading_time(chapter_content)
        duration = ch.get("durationMin", 5)
        xp = ch.get("xpReward", 30)
        
        chapter = {
            "chapterId": _generate_chapter_id(),
            "chapterNumber": i,
            "title": ch.get("title", f"Chapter {i}"),
            "content": chapter_content,
            "summary": ch.get("summary", ""),
            "durationMin": duration,
            "readingTimeSec": reading_time,
            "xpReward": xp,
            "keyInsight": ch.get("keyInsight", ""),
            "keyPoints": ch.get("keyPoints", []),
        }
        chapters.append(chapter)
        total_duration += duration
        total_xp += xp
    
    # Build final lesson structure
    result = {
        # Identifiers
        "lessonId": lesson_id,
        "sessionId": session_id,
        "teacherId": teacher_id,
        "classId": class_id,
        "subjectId": subject_id,
        
        # Metadata
        "title": lesson_data.get("title", session_name),
        "subject": lesson_data.get("subject", "General"),
        "subjectColor": lesson_data.get("subjectColor", "#2DD4BF"),
        "description": lesson_data.get("description", ""),
        "difficulty": lesson_data.get("difficulty", "INTERMEDIATE"),
        "gradeLevel": grade_level,
        "ageGroup": lesson_data.get("ageGroup", f"{grade_level + 4}-{grade_level + 6}"),
        
        # Duration & XP
        "totalDurationMin": total_duration or lesson_data.get("totalDurationMin", 25),
        "totalXP": total_xp or lesson_data.get("totalXP", 100),
        
        # Stats (initialized)
        "rating": 0.0,
        "ratingCount": 0,
        "studentsEnrolled": 0,
        "completionRate": 0.0,
        
        # Content
        "chapters": chapters,
        "keyVocabulary": lesson_data.get("keyVocabulary", []),
        "learningObjectives": lesson_data.get("learningObjectives", []),
        
        # Language
        "language": detected_lang,
        
        # Timestamps
        "createdAt": datetime.utcnow().isoformat(),
    }
    
    # Save to file if path provided
    if out_json_path:
        with open(out_json_path, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
        print(f"Lesson JSON saved -> {out_json_path}")
    
    return result


def generate_lesson_pdf_and_json(
    whisper_result: dict,
    audio_file: str,
    output_dir: str,
    session_id: str = None,
    teacher_id: str = None,
    class_id: str = None,
    subject_id: str = None,
    grade_level: int = 10,
) -> Dict[str, Any]:
    """
    Generate both PDF and JSON for a lesson.
    
    Returns
    -------
    dict - Contains paths and lesson data:
        {
            "lessonPdfPath": "path/to/lesson.pdf",
            "lessonJsonPath": "path/to/lesson.json",
            "lessonData": {...}
        }
    """
    from .lesson_pdf import build_lesson_pdf
    
    base_name = os.path.splitext(os.path.basename(audio_file))[0]
    
    # Generate PDF (existing functionality)
    pdf_path = os.path.join(output_dir, f"{base_name}_Lesson.pdf")
    build_lesson_pdf(whisper_result, audio_file, out_path=pdf_path)
    
    # Generate JSON
    json_path = os.path.join(output_dir, f"{base_name}_Lesson.json")
    lesson_data = generate_lesson_json(
        whisper_result=whisper_result,
        audio_file=audio_file,
        session_id=session_id,
        teacher_id=teacher_id,
        class_id=class_id,
        subject_id=subject_id,
        grade_level=grade_level,
        out_json_path=json_path,
    )
    
    # Add paths to lesson data
    lesson_data["pdfPath"] = pdf_path
    lesson_data["jsonPath"] = json_path
    
    return {
        "lessonPdfPath": pdf_path,
        "lessonJsonPath": json_path,
        "lessonData": lesson_data,
    }
