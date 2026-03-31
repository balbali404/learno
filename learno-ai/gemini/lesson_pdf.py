"""Lesson PDF generation with Gemini API."""

import os
import re
import time
import requests

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable

from .config import GEMINI_URL
from .prompts import build_lesson_prompt


def _clean(text: str) -> str:
    """Remove markdown symbols and clean text for PDF."""
    text = re.sub(r'\*+', '', text)
    text = re.sub(r'#+\s*', '', text)
    text = text.replace('&', '&amp;')
    text = text.replace('<', '&lt;')
    text = text.replace('>', '&gt;')
    return text.strip()


def call_gemini_api(system_prompt: str, user_prompt: str) -> str:
    """Call Gemini API and return the generated text."""
    payload = {
        "contents": [
            {"role": "user", "parts": [{"text": f"{system_prompt}\n\n{user_prompt}"}]}
        ],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 4096,
        }
    }

    response = requests.post(GEMINI_URL, json=payload, timeout=120)
    response.raise_for_status()

    data = response.json()
    candidates = data.get("candidates", [])
    if not candidates:
        raise ValueError("No candidates returned from Gemini API")

    content = candidates[0].get("content", {})
    parts = content.get("parts", [])
    if not parts:
        raise ValueError("No parts in Gemini response")

    return parts[0].get("text", "")


def build_lesson_pdf(
    whisper_result: dict,
    audio_file: str,
    out_path: str = "gemini_structured_lesson.pdf"
) -> str:
    """Generate a structured lesson PDF using Gemini API."""
    system_prompt, user_prompt, session_name, detected_lang = build_lesson_prompt(
        whisper_result, audio_file
    )

    print("Calling Gemini API to generate structured lesson...")
    lesson_text = call_gemini_api(system_prompt, user_prompt)
    print(f"Received {len(lesson_text)} characters from Gemini")

    # Build PDF
    doc = SimpleDocTemplate(
        out_path, pagesize=A4,
        leftMargin=22*mm, rightMargin=22*mm,
        topMargin=22*mm, bottomMargin=22*mm,
    )
    styles = getSampleStyleSheet()

    S = {}
    S["title"] = ParagraphStyle("LTitle", parent=styles["Title"],
        fontSize=22, textColor=colors.HexColor("#1E3A6E"),
        spaceAfter=4, alignment=TA_CENTER)
    S["subtitle"] = ParagraphStyle("LSub", parent=styles["Normal"],
        fontSize=10, textColor=colors.HexColor("#555555"),
        alignment=TA_CENTER, spaceAfter=2)
    S["section"] = ParagraphStyle("LSec", parent=styles["Heading1"],
        fontSize=13, textColor=colors.HexColor("#1E3A6E"),
        spaceBefore=10, spaceAfter=3, leading=16)
    S["subsection"] = ParagraphStyle("LSubSec", parent=styles["Heading2"],
        fontSize=11, textColor=colors.HexColor("#2E5FAA"),
        spaceBefore=6, spaceAfter=2, leading=14)
    S["body"] = ParagraphStyle("LBody", parent=styles["Normal"],
        fontSize=10, leading=15, spaceAfter=4, alignment=TA_JUSTIFY)
    S["bullet"] = ParagraphStyle("LBull", parent=styles["Normal"],
        fontSize=10, leading=14, spaceAfter=2,
        leftIndent=14, bulletIndent=0)

    story = []
    story.append(Paragraph("Learno - AI Structured Lesson", S["title"]))
    story.append(Paragraph(
        f"Session: {session_name} &nbsp;&nbsp;|&nbsp;&nbsp; Language: {detected_lang} &nbsp;&nbsp;|&nbsp;&nbsp; Generated: {time.strftime('%Y-%m-%d %H:%M')}",
        S["subtitle"]
    ))
    story.append(Spacer(1, 3*mm))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#1E3A6E")))
    story.append(Spacer(1, 4*mm))

    # Parse lines
    lines = lesson_text.split("\n")
    SECTION_RE = re.compile(r'^([A-Z][A-Z &/\-]{3,}):(.*)$')
    SUBSEC_RE = re.compile(r'^\s{2,4}([A-Za-z][^:]{2,40}):\s*(.*)$')

    for line in lines:
        raw = line.rstrip()
        if not raw:
            story.append(Spacer(1, 2*mm))
            continue

        m_sec = SECTION_RE.match(raw)
        m_sub = SUBSEC_RE.match(raw)

        if m_sec:
            label = _clean(m_sec.group(1))
            rest = _clean(m_sec.group(2))
            story.append(Spacer(1, 2*mm))
            story.append(Paragraph(label, S["section"]))
            if rest:
                story.append(Paragraph(rest, S["body"]))
        elif m_sub and not m_sec:
            label = _clean(m_sub.group(1))
            rest = _clean(m_sub.group(2))
            story.append(Paragraph(label, S["subsection"]))
            if rest:
                story.append(Paragraph(rest, S["body"]))
        elif raw.strip().startswith(("-", "*")):
            text = _clean(raw.strip().lstrip("-* "))
            story.append(Paragraph(f"* {text}", S["bullet"]))
        elif raw.strip() and raw.strip()[0].isdigit() and len(raw.strip()) > 1 and raw.strip()[1] in ".):" :
            text = _clean(raw.strip())
            story.append(Paragraph(f"&nbsp;&nbsp;&nbsp;{text}", S["body"]))
        else:
            story.append(Paragraph(_clean(raw.strip()), S["body"]))

    doc.build(story)
    size_kb = os.path.getsize(out_path) // 1024
    print(f"Structured lesson PDF saved -> {out_path}  [{size_kb} KB]")
    return out_path
