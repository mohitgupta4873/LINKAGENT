from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from .auth import get_current_user

# Use the same logic from the notebook: prompt construction and loop states
import textwrap
import google.generativeai as genai
import os


router = APIRouter()


class JDState(BaseModel):
    role_request: str
    requirements: Optional[str] = None
    jd_draft: Optional[str] = None
    feedback: Optional[str] = None
    status: str = "INIT"


class JDSeed(BaseModel):
    role_request: Optional[str] = None
    requirements: Optional[str] = None


def make_jd_prompt(role_request: str, requirements: Optional[str], feedback: Optional[str]) -> str:
    base_instructions = f"""
    You are an expert technical recruiter. Create a clear, inclusive, and concise Job Description in **Markdown**.

    ROLE: {role_request or "[MISSING]"}
    KNOWN REQUIREMENTS (if any): {requirements or "—"}

    OUTPUT FORMAT (Markdown headings):
    # Job Title
    ## About the Role
    ## Responsibilities
    ## Must-Have Qualifications
    ## Good-to-Have Qualifications
    ## Tech Stack
    ## Impact & Growth
    ## Compensation & Benefits
    ## Location & Work Setup
    ## Interview Process
    ## How to Apply

    STYLE:
    - Inclusive, jargon-light, outcome-focused, use nice styling, bold the headlines wherever required.
    - Bullet points where it helps readability.
    - Avoid bias or age/college prestige signals; focus on skills/impact.
    - Keep it strictly 1100 characters.
    - Dont be too monotonic and machinic in tone, be a little quirky, dont make such g=rigid and structured jd, instead make something eye-catching and worth attention

    NO PLACEHOLDERS WHATSOEVER:
    - the jd shouldnt have any unknown piece of information,assume anything that u find missing
    """
    fb = f"\nRECRUITER FEEDBACK TO INCORPORATE:\n{feedback}\n" if feedback else ""
    return textwrap.dedent(base_instructions + fb).strip()


def get_model():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY not set")
    genai.configure(api_key=api_key)
    return genai.GenerativeModel("gemini-1.5-flash")


@router.post("/draft", response_model=JDState)
def draft(body: JDSeed, user=Depends(get_current_user)):
    role = (body.role_request or "").strip()
    if not role:
        raise HTTPException(status_code=400, detail="role_request is required")
    model = get_model()
    prompt = make_jd_prompt(role, body.requirements, None)
    resp = model.generate_content(prompt)
    jd_text = (getattr(resp, "text", "") or "").strip()
    if not jd_text:
        raise HTTPException(status_code=502, detail="Empty JD draft from model")
    return JDState(role_request=role, requirements=body.requirements, jd_draft=jd_text, status="DRAFTED")


class JDFeedback(BaseModel):
    role_request: str
    requirements: Optional[str] = None
    jd_draft: Optional[str] = None
    feedback: Optional[str] = None
    action: str  # approve | regenerate | edit


@router.post("/iterate", response_model=JDState)
def iterate(body: JDFeedback, user=Depends(get_current_user)):
    if body.action == "approve":
        return JDState(
            role_request=body.role_request,
            requirements=body.requirements,
            jd_draft=body.jd_draft,
            status="APPROVED",
        )
    if body.action in ("regenerate", "edit"):
        model = get_model()
        prompt = make_jd_prompt(body.role_request, body.requirements, body.feedback)
        resp = model.generate_content(prompt)
        jd_text = (getattr(resp, "text", "") or "").strip()
        if not jd_text:
            raise HTTPException(status_code=502, detail="Empty JD draft from model")
        return JDState(
            role_request=body.role_request,
            requirements=body.requirements,
            jd_draft=jd_text,
            feedback=body.feedback,
            status="DRAFTED",
        )
    raise HTTPException(status_code=400, detail="Unknown action")


