from typing import Optional

import json
import requests
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, HttpUrl

from .auth import get_current_user


router = APIRouter()


class LinkedInPostRequest(BaseModel):
    role_request: str
    jd_draft: str
    google_form_link: HttpUrl
    linkedin_access_token: str
    linkedin_author_urn: str  # e.g., urn:li:person:xxxx


class LinkedInPostResponse(BaseModel):
    linkedin_post_id: Optional[str] = None
    linkedin_post_url: Optional[str] = None


@router.post("/post", response_model=LinkedInPostResponse)
def post_to_linkedin(body: LinkedInPostRequest, user=Depends(get_current_user)):
    jd = body.jd_draft
    role = body.role_request
    form_link = str(body.google_form_link)

    headers = {
        "Authorization": f"Bearer {body.linkedin_access_token}",
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
    }

    max_post_length = 1100
    initial_post_text = f"🚀 We're hiring: {role}\n\nApply here: {form_link}\n \n"
    remaining_length = max_post_length - len(initial_post_text)
    jd_to_include = jd if len(jd) <= remaining_length else jd[: remaining_length - 4] + "..."
    post_text = initial_post_text + jd_to_include

    payload = {
        "author": body.linkedin_author_urn,
        "lifecycleState": "PUBLISHED",
        "specificContent": {
            "com.linkedin.ugc.ShareContent": {
                "shareCommentary": {"text": post_text},
                "shareMediaCategory": "NONE",
            }
        },
        "visibility": {"com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"},
    }

    resp = requests.post("https://api.linkedin.com/v2/ugcPosts", headers=headers, data=json.dumps(payload))
    if resp.status_code not in (200, 201):
        raise HTTPException(status_code=resp.status_code, detail=resp.text)

    try:
        data = resp.json()
    except Exception:
        raise HTTPException(status_code=502, detail="Failed to parse LinkedIn response")

    post_id = data.get("id")
    post_url = f"https://www.linkedin.com/feed/update/{post_id}" if post_id else None
    return LinkedInPostResponse(linkedin_post_id=post_id, linkedin_post_url=post_url)


