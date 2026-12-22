"""PRD & User Story Agent: generates evidence-grounded specifications with quality verification."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Dict, List, Optional
from uuid import uuid4

from agents.llm_client import generate_json


def score_prd_quality(prd: Dict, valid_workspace_feedback_ids: set[str]) -> tuple[float, List[str]]:
    """
    Evaluate PRD structural completeness and strict evidence grounding.
    Returns (quality_score_0_to_100, list_of_notes).
    """
    notes: List[str] = []
    score = 0.0

    if prd.get("problem_statement") and len(prd["problem_statement"]) >= 40:
        score += 20.0
    else:
        notes.append("Problem statement is missing or too brief.")

    if prd.get("goals") and prd.get("non_goals"):
        score += 15.0
    else:
        notes.append("Include both explicit goals and non-goals.")

    if prd.get("success_metrics"):
        score += 15.0
    else:
        notes.append("Add measurable success metrics.")

    reqs = prd.get("requirements") or []
    if reqs:
        cited_reqs = [
            r for r in reqs
            if any(fid in valid_workspace_feedback_ids for fid in r.get("supporting_feedback_ids", []))
        ]
        coverage = len(cited_reqs) / len(reqs)
        score += 25.0 * coverage
        if coverage < 1.0:
            notes.append(f"Only {len(cited_reqs)}/{len(reqs)} requirements cite verified workspace feedback.")
    else:
        notes.append("No functional requirements generated.")

    stories = prd.get("user_stories") or []
    if stories and all(s.get("acceptance_criteria") for s in stories):
        score += 25.0
    elif stories:
        score += 12.5
        notes.append("Some user stories are missing Given/When/Then acceptance criteria.")
    else:
        notes.append("No user stories generated.")

    if not notes:
        notes.append("All structural completeness and evidence traceability checks passed.")
    return round(score, 1), notes


def generate_prd(
    workspace_id: str,
    feature: Dict,
    priority: Optional[Dict],
    evidence_records: List[Dict],
    approved_by_pm: bool = False,
) -> Dict:
    """
    Generate an evidence-grounded PRD and User Stories for a prioritized feature.
    Every requirement and user story is anchored to verified workspace feedback IDs.
    """
    valid_ids = {r["feedback_id"] for r in evidence_records}
    fb_ids = [r["feedback_id"] for r in evidence_records]
    quotes = [r["cleaned_text"] for r in evidence_records[:5]]
    unique_customers = feature.get("unique_customer_count", len(evidence_records))
    mention_count = feature.get("request_count", len(evidence_records))

    problem_statement = (
        f"Across {mention_count} feedback records from {unique_customers} unique customer(s), "
        f"users report recurring friction around '{feature['feature_name']}'. "
        f"{feature.get('description', '')} "
        f"Representative customer evidence: \"{quotes[0]}\"" if quotes else feature.get("description", "")
    )
    if priority and priority.get("reasoning"):
        problem_statement += f" Prioritization context: {priority['reasoning']}"

    requirements: List[Dict] = []
    for idx, rec in enumerate(evidence_records[:4], start=1):
        requirements.append(
            {
                "req_id": f"REQ-{idx}",
                "title": f"Address customer issue from {rec.get('source', 'feedback')}",
                "description": f"Resolve the reported need: {rec['cleaned_text']}",
                "priority": "Must Have" if idx <= 2 else "Should Have",
                "supporting_feedback_ids": [rec["feedback_id"]],
            }
        )
    if not requirements:
        requirements.append(
            {
                "req_id": "REQ-1",
                "title": f"Deliver core scope for {feature['feature_name']}",
                "description": feature.get("description", "Implement core capability."),
                "priority": "Must Have",
                "supporting_feedback_ids": fb_ids[:1],
            }
        )

    user_stories: List[Dict] = []
    for idx, req in enumerate(requirements[:3], start=1):
        ref_ids = req["supporting_feedback_ids"] or fb_ids[:1]
        user_stories.append(
            {
                "story_id": str(uuid4()),
                "feature_id": feature["feature_id"],
                "title": f"Story {idx}: {req['title']}",
                "user_story": (
                    f"As an active product user, I want {feature['feature_name'].lower()} improvements "
                    f"so that the issue described in {req['req_id']} no longer blocks my workflow."
                ),
                "acceptance_criteria": [
                    f"Given a user triggers the {feature['feature_name']} flow, when the action completes, then no error or blocking delay occurs.",
                    f"Given workspace telemetry is enabled, when this flow runs, then completion latency and error rate are logged for verification.",
                ],
                "supporting_feedback_ids": ref_ids,
            }
        )

    prd_payload = {
        "prd_id": str(uuid4()),
        "workspace_id": workspace_id,
        "feature_id": feature["feature_id"],
        "feature_name": feature["feature_name"],
        "problem_statement": problem_statement.strip(),
        "target_users": f"Impacted accounts ({unique_customers} unique customer(s) across {mention_count} reports).",
        "goals": [
            f"Eliminate top customer friction in {feature['feature_name']}.",
            "Reduce related support ticket volume by >=40% within 30 days of launch.",
        ],
        "non_goals": [
            "Unrelated UI redesigns outside the scoped workflow.",
            "Breaking changes to existing workspace isolation or legacy API contracts.",
        ],
        "requirements": requirements,
        "success_metrics": [
            "Support ticket volume for this theme decreases by >=40% over 30 days.",
            "Funnel completion / feature adoption rate improves by >=15%.",
        ],
        "risks_and_open_questions": [
            "Validate edge cases from non-English or enterprise SSO accounts before general rollout.",
            "Confirm PM sign-off on scope and target sprint effort estimate.",
        ],
        "user_stories": user_stories,
        "evidence_feedback_ids": fb_ids,
        "approved_by_pm": approved_by_pm,
        "created_at": datetime.now(timezone.utc),
    }

    # Optional Gemini enrichment while preserving strict verified feedback_id provenance
    llm_prd = generate_json(
        prompt=(
            f"Draft a grounded PRD JSON for '{feature['feature_name']}'. "
            f"ONLY cite feedback_ids from this exact list: {fb_ids}. "
            f"Evidence quotes: {[{'feedback_id': r['feedback_id'], 'text': r['cleaned_text']} for r in evidence_records[:6]]}. "
            "Return JSON with keys: problem_statement, target_users, goals, non_goals, "
            "requirements (list of {req_id, title, description, priority, supporting_feedback_ids}), "
            "success_metrics, risks_and_open_questions, "
            "user_stories (list of {title, user_story, acceptance_criteria, supporting_feedback_ids})."
        ),
        system_instruction="You are a Principal Product Manager. Never invent feedback IDs or unverified claims.",
    )
    if isinstance(llm_prd, dict) and llm_prd.get("problem_statement"):
        prd_payload["problem_statement"] = str(llm_prd["problem_statement"])
        if isinstance(llm_prd.get("target_users"), str):
            prd_payload["target_users"] = llm_prd["target_users"]
        for key in ("goals", "non_goals", "success_metrics", "risks_and_open_questions"):
            if isinstance(llm_prd.get(key), list) and llm_prd[key]:
                prd_payload[key] = [str(x) for x in llm_prd[key]]
        if isinstance(llm_prd.get("requirements"), list) and llm_prd["requirements"]:
            sanitized_reqs = []
            for idx, r in enumerate(llm_prd["requirements"], start=1):
                if not isinstance(r, dict):
                    continue
                cited = [fid for fid in r.get("supporting_feedback_ids", []) if fid in valid_ids]
                if not cited and fb_ids:
                    cited = [fb_ids[0]]
                sanitized_reqs.append(
                    {
                        "req_id": str(r.get("req_id") or f"REQ-{idx}"),
                        "title": str(r.get("title") or f"Requirement {idx}"),
                        "description": str(r.get("description") or ""),
                        "priority": str(r.get("priority") or "Must Have"),
                        "supporting_feedback_ids": cited,
                    }
                )
            if sanitized_reqs:
                prd_payload["requirements"] = sanitized_reqs
        if isinstance(llm_prd.get("user_stories"), list) and llm_prd["user_stories"]:
            sanitized_stories = []
            for idx, s in enumerate(llm_prd["user_stories"], start=1):
                if not isinstance(s, dict):
                    continue
                cited = [fid for fid in s.get("supporting_feedback_ids", []) if fid in valid_ids]
                if not cited and fb_ids:
                    cited = [fb_ids[0]]
                sanitized_stories.append(
                    {
                        "story_id": str(uuid4()),
                        "feature_id": feature["feature_id"],
                        "title": str(s.get("title") or f"User Story {idx}"),
                        "user_story": str(s.get("user_story") or ""),
                        "acceptance_criteria": [str(c) for c in (s.get("acceptance_criteria") or [])],
                        "supporting_feedback_ids": cited,
                    }
                )
            if sanitized_stories:
                prd_payload["user_stories"] = sanitized_stories

    q_score, q_notes = score_prd_quality(prd_payload, valid_ids)
    prd_payload["quality_score"] = q_score
    prd_payload["quality_notes"] = q_notes
    return prd_payload
