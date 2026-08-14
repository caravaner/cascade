# PlatformGuard API Reference

Base path: `/api`. JSON in, JSON out. Every response carries an `x-request-id`
header.

Everything here works with no API key configured. With no LLM provider set up,
assessments return complete scores and an `analysis` block marked
`unavailable`.

---

## Error format

Every non-2xx response uses the same envelope:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "2 answers failed validation.",
    "details": [
      { "field": "users.includes_minors", "message": "Invalid enum value." }
    ]
  }
}
```

Branch on `code`, never on `message`.

| Code | Status | Meaning |
| --- | --- | --- |
| `VALIDATION_ERROR` | 400 | The answer set is incomplete or invalid. `details` names each question. |
| `MALFORMED_JSON` | 400 | The request body is not JSON. |
| `FRAMEWORK_VERSION_MISMATCH` | 409 | The request declared a framework version this deployment does not run. |
| `ASSESSMENT_NOT_FOUND` | 404 | No such assessment — or it has expired. |
| `ENDPOINT_DISABLED` | 404 | The endpoint exists but is switched off by configuration. |
| `RATE_LIMITED` | 429 | Too many requests from this address. |
| `INTERNAL_ERROR` | 500 | Something unexpected. Details are logged, never returned. |

---

## `GET /api/questionnaire`

The framework's public description: nine categories and every question, with
options and help text. The UI renders from this payload and holds no question
definitions of its own — which is also why a client should fetch it rather than
hard-code question IDs.

```bash
curl -s http://localhost:3000/api/questionnaire | jq '.categories[].name'
```

```json
{
  "frameworkVersion": "1.0.0",
  "categories": [
    {
      "id": "vulnerable_populations",
      "name": "Vulnerable Populations",
      "description": "Whether the system disproportionately affects groups less able to absorb or contest harm.",
      "weight": 5
    }
  ],
  "questions": [
    {
      "id": "users.includes_minors",
      "categoryId": "user_base",
      "type": "single_select",
      "prompt": "Are any of the people exposed to this system under 18?",
      "helpText": "“Not sure” is treated as risk-bearing rather than as an absence of risk…",
      "required": true,
      "options": [
        { "value": "no", "label": "No — the user base is adults only" },
        { "value": "yes", "label": "Yes — minors are present" },
        { "value": "unknown", "label": "Not sure" }
      ]
    }
  ]
}
```

Question types: `single_select`, `multi_select`, `boolean`, `text`, `number`.
A question marked `contextOnly` is passed to the analysis layer but never
scored.

---

## `POST /api/assessment`

Runs an assessment. Returns `201` with the full risk profile.

### Request

```json
{
  "frameworkVersion": "1.0.0",
  "platformName": "Example Social Platform",
  "answers": {
    "ai.autonomy_level": "fully_autonomous",
    "users.includes_minors": "yes",
    "users.age_verification": "none"
  }
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `answers` | yes | Every required question must be present. Unknown question IDs are rejected rather than ignored. |
| `frameworkVersion` | no | If present, must match the running version — otherwise `409`. |
| `platformName` | no | Free label for your own reference. Blank strings normalise to `null`. |

Try it against the bundled examples:

```bash
curl -s -X POST http://localhost:3000/api/assessment \
  -H 'content-type: application/json' \
  -d @examples/edtech-tutoring.json | jq '.overall'
```

### Response

```json
{
  "assessmentId": "asmt_9f2c1e4b7a8d4e0fb1c3d5e7f9a0b2c4",
  "frameworkVersion": "1.0.0",
  "createdAt": "2026-08-14T10:12:33.104Z",
  "platformName": "Example Tutoring Co",
  "overall": {
    "level": "critical",
    "policy": "max",
    "riskConcentration": 6,
    "rationale": "Overall critical: highest category level, driven by Vulnerable Populations (critical), Safeguards (critical). 6 of 9 categories are at High or above."
  },
  "categories": [
    {
      "categoryId": "safeguards",
      "level": "critical",
      "triggeredRules": [
        {
          "ruleId": "SG-003",
          "level": "critical",
          "rationale": "A system used by children has no topic or content boundaries at all…",
          "evidence": [
            { "questionId": "users.includes_minors", "answer": "yes" },
            { "questionId": "safeguards.content_boundaries", "answer": "none" }
          ]
        }
      ]
    }
  ],
  "consistencyWarnings": [],
  "analysis": {
    "status": "ok",
    "provider": "anthropic",
    "model": "claude-opus-5",
    "explanations": [
      { "categoryId": "safeguards", "explanation": "…" }
    ],
    "recommendations": [
      {
        "categoryId": "safeguards",
        "priority": "immediate",
        "action": "Introduce topic and content boundary controls scoped to a minor user base."
      }
    ]
  }
}
```

Notes on reading this:

- **`categories` always has all nine entries**, including the ones at `low`. A
  profile that listed only problems would not tell you what had been checked.
- **`triggeredRules` is the audit trail.** Every non-`low` rating carries the
  rules that produced it and the specific answers that satisfied them.
- **`consistencyWarnings`** flags pairs of answers that cannot both be true.
  Advisory only — they never affect a score.
- **`analysis` may be `unavailable`.** That is a normal `200`-level outcome,
  not an error:

  ```json
  {
    "analysis": {
      "status": "unavailable",
      "reason": "The analysis provider timed out. Risk scores are unaffected."
    }
  }
  ```

  A missing key, a timeout, a malformed model response, or a provider outage
  all land here, and the deterministic profile is unaffected in every case.

---

## `GET /api/assessment/{id}`

Retrieves a stored profile.

```bash
curl -s http://localhost:3000/api/assessment/asmt_9f2c1e4b… | jq '.overall.level'
```

> **The v1 store is in-memory and ephemeral.** Assessments do not survive a
> restart or a redeploy, and are evicted after 24 hours or once 1,000 profiles
> are held. A `404` here means "expired" as often as it means "never existed".
> The `Store` interface exists so that swapping in a database is one file.

---

## `GET /api/health`

Reports what a deployment is actually running. This is how you verify a
provider swap took effect.

```json
{
  "status": "ok",
  "frameworkVersion": "1.0.0",
  "questionCount": 44,
  "aiProvider": "anthropic",
  "aiModel": null,
  "aggregationPolicy": "max"
}
```

`aiModel` is `null` when the provider's default model is in use.

---

## `POST /api/analyze` (internal)

Runs the analysis layer against an already-computed profile, without
re-scoring. It exists so prompts and adapters can be iterated on in isolation.

Disabled by default; returns `404 ENDPOINT_DISABLED` unless
`ENABLE_ANALYZE_ENDPOINT=true`. It trusts its caller and does not re-derive the
profile it is given — which is precisely why it should stay off in production.

```json
{
  "answers": { "…": "…" },
  "profile": { "overall": { "…": "…" }, "categories": [] }
}
```

---

## Rate limiting

`POST` endpoints are limited to `RATE_LIMIT_PER_MINUTE` requests per client
address per minute (default 30), after which they return `429 RATE_LIMITED`.

The limiter is in-memory and per-instance: it does not survive a restart and
does not coordinate across instances, so behind N serverless instances the
effective limit is N times the configured one. It is a courtesy control, not a
security boundary.

---

## Logging

Assessment requests log the assessment ID, overall level, risk concentration,
analysis status, and request ID. **Answer content is never logged** — an answer
set is a description of a platform's weaknesses and does not belong in
application logs.
