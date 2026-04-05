"""Lesson PDF generation with Gemini API."""

import os
import re
import time
import requests

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_RIGHT
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

from .config import GEMINI_URL
from .prompts import build_lesson_prompt

# ── Arabic text support ──────────────────────────────────
import arabic_reshaper
from bidi.algorithm import get_display

# ── Register Arabic-supporting font (Arial from Windows) ─
_ARABIC_FONT_REGISTERED = False
_ARABIC_FONT_NAME = "Arial"

def _register_arabic_font():
    """Register an Arabic-supporting TTF font with ReportLab."""
    global _ARABIC_FONT_REGISTERED
    if _ARABIC_FONT_REGISTERED:
        return

    fonts_dir = os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts")

    # Try fonts in order of Arabic rendering quality
    font_candidates = [
        ("Arial", "arial.ttf", "arialbd.ttf"),
        ("Tahoma", "tahoma.ttf", "tahomabd.ttf"),
    ]

    for font_name, regular, bold in font_candidates:
        regular_path = os.path.join(fonts_dir, regular)
        bold_path = os.path.join(fonts_dir, bold)
        if os.path.exists(regular_path):
            try:
                pdfmetrics.registerFont(TTFont(font_name, regular_path))
                if os.path.exists(bold_path):
                    pdfmetrics.registerFont(TTFont(f"{font_name}-Bold", bold_path))
                global _ARABIC_FONT_NAME
                _ARABIC_FONT_NAME = font_name
                _ARABIC_FONT_REGISTERED = True
                print(f"✅ Registered '{font_name}' font for Arabic PDF support")
                return
            except Exception as e:
                print(f"⚠️ Failed to register {font_name}: {e}")

    print("⚠️ No Arabic font found — Arabic text may not render correctly")


def _is_arabic(text: str) -> bool:
    """Check if text contains Arabic characters."""
    for ch in text:
        if '\u0600' <= ch <= '\u06FF' or '\u0750' <= ch <= '\u077F' or '\uFB50' <= ch <= '\uFDFF' or '\uFE70' <= ch <= '\uFEFF':
            return True
    return False


def _reshape_arabic(text: str) -> str:
    """Reshape and reorder Arabic text for correct PDF rendering."""
    if not _is_arabic(text):
        return text
    try:
        reshaped = arabic_reshaper.reshape(text)
        bidi_text = get_display(reshaped)
        return bidi_text
    except Exception:
        return text


def _clean(text: str) -> str:
    """Remove markdown symbols and clean text for PDF."""
    text = re.sub(r'\*+', '', text)
    text = re.sub(r'#+\s*', '', text)
    text = text.replace('&', '&amp;')
    text = text.replace('<', '&lt;')
    text = text.replace('>', '&gt;')
    return text.strip()


def _clean_arabic(text: str) -> str:
    """Clean text AND reshape Arabic if present."""
    cleaned = _clean(text)
    return _reshape_arabic(cleaned)


def call_gemini_api(system_prompt: str, user_prompt: str, max_tokens: int = 8192) -> str:
    """Call Gemini API and return the generated text."""
    payload = {
        "contents": [
            {"role": "user", "parts": [{"text": f"{system_prompt}\n\n{user_prompt}"}]}
        ],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": max_tokens,
        }
    }

    response = requests.post(GEMINI_URL, json=payload, timeout=180)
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
    # Register Arabic font
    _register_arabic_font()

    system_prompt, user_prompt, session_name, detected_lang = build_lesson_prompt(
        whisper_result, audio_file
    )

    print("Calling Gemini API to generate structured lesson...")
    lesson_text = call_gemini_api(system_prompt, user_prompt)
    print(f"Received {len(lesson_text)} characters from Gemini")

    # Detect if content is Arabic
    is_ar = _is_arabic(lesson_text) or (detected_lang and detected_lang.lower().startswith("ar"))
    text_align = TA_RIGHT if is_ar else TA_JUSTIFY
    font_name = _ARABIC_FONT_NAME if is_ar else "Helvetica"
    font_name_bold = f"{_ARABIC_FONT_NAME}-Bold" if is_ar else "Helvetica-Bold"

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
        fontName=font_name_bold if is_ar else "Helvetica-Bold",
        spaceAfter=4, alignment=TA_CENTER)
    S["subtitle"] = ParagraphStyle("LSub", parent=styles["Normal"],
        fontSize=10, textColor=colors.HexColor("#555555"),
        fontName=font_name,
        alignment=TA_CENTER, spaceAfter=2)
    S["section"] = ParagraphStyle("LSec", parent=styles["Heading1"],
        fontSize=13, textColor=colors.HexColor("#1E3A6E"),
        fontName=font_name_bold if is_ar else "Helvetica-Bold",
        spaceBefore=10, spaceAfter=3, leading=16,
        alignment=text_align)
    S["subsection"] = ParagraphStyle("LSubSec", parent=styles["Heading2"],
        fontSize=11, textColor=colors.HexColor("#2E5FAA"),
        fontName=font_name_bold if is_ar else "Helvetica-Bold",
        spaceBefore=6, spaceAfter=2, leading=14,
        alignment=text_align)
    S["body"] = ParagraphStyle("LBody", parent=styles["Normal"],
        fontSize=10, leading=15, spaceAfter=4,
        fontName=font_name,
        alignment=text_align)
    S["bullet"] = ParagraphStyle("LBull", parent=styles["Normal"],
        fontSize=10, leading=14, spaceAfter=2,
        fontName=font_name,
        leftIndent=14, bulletIndent=0,
        alignment=text_align)

    # Choose text processor based on language
    process = _clean_arabic if is_ar else _clean

    story = []
    story.append(Paragraph(_reshape_arabic("Learno - AI Structured Lesson") if is_ar else "Learno - AI Structured Lesson", S["title"]))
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
    # Arabic section pattern: lines that look like headers in Arabic
    AR_SECTION_RE = re.compile(r'^[\u0600-\u06FF][\u0600-\u06FF\s]{3,}:\s*(.*)$')

    for line in lines:
        raw = line.rstrip()
        if not raw:
            story.append(Spacer(1, 2*mm))
            continue

        m_sec = SECTION_RE.match(raw)
        m_sub = SUBSEC_RE.match(raw)
        m_ar_sec = AR_SECTION_RE.match(raw) if is_ar else None

        if m_sec:
            label = process(m_sec.group(1))
            rest = process(m_sec.group(2))
            story.append(Spacer(1, 2*mm))
            story.append(Paragraph(label, S["section"]))
            if rest:
                story.append(Paragraph(rest, S["body"]))
        elif m_ar_sec:
            # Arabic section header
            parts = raw.split(":", 1)
            label = process(parts[0])
            rest = process(parts[1]) if len(parts) > 1 else ""
            story.append(Spacer(1, 2*mm))
            story.append(Paragraph(label, S["section"]))
            if rest:
                story.append(Paragraph(rest, S["body"]))
        elif m_sub and not m_sec:
            label = process(m_sub.group(1))
            rest = process(m_sub.group(2))
            story.append(Paragraph(label, S["subsection"]))
            if rest:
                story.append(Paragraph(rest, S["body"]))
        elif raw.strip().startswith(("-", "*")):
            text = process(raw.strip().lstrip("-* "))
            bullet_char = "• " if is_ar else "* "
            story.append(Paragraph(f"{bullet_char}{text}", S["bullet"]))
        elif raw.strip() and raw.strip()[0].isdigit() and len(raw.strip()) > 1 and raw.strip()[1] in ".):" :
            text = process(raw.strip())
            story.append(Paragraph(f"&nbsp;&nbsp;&nbsp;{text}", S["body"]))
        else:
            story.append(Paragraph(process(raw.strip()), S["body"]))

    doc.build(story)
    size_kb = os.path.getsize(out_path) // 1024
    print(f"✅ Structured lesson PDF saved -> {out_path}  [{size_kb} KB]")
    return out_path
