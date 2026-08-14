# PlatformGuard

An open-source framework and API-driven tool for assessing Trust & Safety and
AI governance risk across digital platforms.

A platform answers a structured questionnaire about one AI system. A
deterministic rule engine turns those answers into a risk rating for each of
nine categories, along with the specific rules and answers that produced each
rating. A language model then explains the findings and suggests next steps —
it sees the ratings and cannot change them.

**Runs with no API key.** With nothing configured, `npm run dev` gives you a
complete working tool: real scores, real evidence trails, and templated
explanations in place of model-written ones.

---

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000, or go straight to the API:

```bash
curl -s http://localhost:3000/api/health

curl -s -X POST http://localhost:3000/api/assessment \
  -H 'content-type: application/json' \
  -d @examples/edtech-tutoring.json | jq '.overall'
```

```json
{
  "level": "critical",
  "policy": "max",
  "riskConcentration": 6,
  "rationale": "Overall critical: highest category level, driven by Vulnerable Populations (critical), Safeguards (critical). 6 of 9 categories are at High or above."
}
```

Four worked examples from the [use case document](docs/use-cases.md) live in
`examples/`, and the web questionnaire can load any of them with one click.

---

## Why it is built this way

**Scoring is deterministic; only the writing is AI.** The rule engine is a pure
function — same answers in, byte-identical profile out. That is what allows
every rating to be traced back to specific rules and the specific answers that
satisfied them. A model is well suited to turning structured findings into
readable guidance; it is not well suited to being the thing you audit.

**The analysis layer is optional at runtime.** A missing key, a timeout, a
malformed response, or a provider outage produces a complete profile with
`analysis.status: "unavailable"` and every score intact. The assessment is
never hostage to a third-party API.

**The API is the product; the UI renders it.** The questionnaire is served as
data from `GET /api/questionnaire`. The frontend holds no question definitions
of its own, so adding a question never requires a frontend change — and
deleting the UI would leave a complete, usable tool.

**Unknown counts as risk.** A platform that cannot say whether minors use its
product is not thereby low-risk. Several rules fire on "not sure", because
every protection that depends on the answer is unavailable until it is known.

---

## The nine categories

| Category | What it assesses |
| --- | --- |
| AI System Profile | What the system is, and how much it does without a person involved |
| User Base | Who is exposed, at what scale, and on what terms |
| Data Handling | What data feeds it, how long it is kept, who else sees it |
| Deployment Context | Where it runs, whether that setting is regulated, whether users know |
| Potential Harms | What could go wrong, how badly, for how many people |
| Vulnerable Populations | Whether it disproportionately affects people less able to absorb or contest harm |
| Human Oversight | Whether a person is involved, in time, with authority to change the outcome |
| Safeguards | What controls already exist |
| Monitoring | Whether anyone would notice it going wrong |

44 questions, 58 rules. Ratings are Low, Medium, High, or Critical.

Full methodology, including every rule and the reasoning behind the thresholds:
**[docs/framework.md](docs/framework.md)**.

---

## Architecture

```
Questionnaire (data)  ──▶  Rule engine (pure)  ──▶  Deterministic profile
                                                            │
                                                            ├──▶  Analysis layer (LLM)
                                                            │      explanations + recommendations
                                                            │      may fail; never blocks
                                                            ▼
                                                     Risk profile (API / UI)
```

```
src/lib/
├── framework/     the methodology as typed data — categories, questions, schema
├── scoring/       pure rule engine: conditions, rules, aggregation, integrity
├── assessment/    orchestration — validate, score, narrate, persist
├── ai/            analysis layer; clients/ holds the only vendor-aware files
├── store/         Store interface + in-memory implementation
└── http/          response envelope, error codes, rate limiting
```

The scoring layer imports nothing from Next.js. It is a standalone
implementation of the methodology, which is what the white paper claims it is.

---

## Swapping the LLM

Provider, model, and endpoint are environment variables. No code changes.

| Target | Configuration |
| --- | --- |
| Claude (default) | `AI_PROVIDER=anthropic` `AI_API_KEY=sk-ant-…` |
| A different Claude model | `AI_MODEL=claude-sonnet-5` |
| OpenAI | `AI_PROVIDER=openai-compatible` `AI_BASE_URL=https://api.openai.com/v1` `AI_MODEL=gpt-4o-mini` `AI_API_KEY=sk-…` |
| OpenRouter / Groq / Together | same, with that host's base URL and model |
| Local Ollama | `AI_PROVIDER=openai-compatible` `AI_BASE_URL=http://localhost:11434/v1` `AI_MODEL=llama3.1` |
| No LLM at all | `AI_PROVIDER=stub` |

`GET /api/health` reports which provider and model are live, so a swap is
verifiable in one request.

This works because the vendor seam sits below the domain logic. An adapter
implements one method — *given a system prompt, a user prompt, and a JSON
schema, return conforming JSON* — and knows nothing about risk categories.
Prompt construction, validation, filtering, retry, and degradation are written
once in `src/lib/ai/analysis-service.ts`. **Adding a provider is one file in
`src/lib/ai/clients/` and one line in `src/lib/ai/registry.ts`.**

Because the OpenAI chat-completions shape is a de facto standard, one adapter
plus a base URL covers most of the ecosystem.

Copy `.env.example` to `.env.local` for the full list of settings.

---

## Testing

```bash
npm test        # 409 tests
npm run typecheck
npm run lint
```

Everything runs with no API key and no network.

| Suite | What it holds down |
| --- | --- |
| `golden.test.ts` | The four use case scenarios, end to end. Every category flag the use case document states is reproduced exactly |
| `rules.test.ts` | Every rule, fired and not-fired, with answer sets derived from each rule's own conditions — a new rule cannot be added without being covered |
| `integrity.test.ts` | No rule references a question or option that does not exist; no question is decorative |
| `determinism.test.ts` | Identical output across 100 runs, independent of key order, with no mutation of the input |
| `degradation.test.ts` | Every way the analysis layer can fail still yields a complete profile |
| `conformance.test.ts` | The `LlmClient` contract, run against each client — the definition of "done" for a new provider |

The golden tests matter most: they are the executable form of the use case
document. If the engine reproduces those four profiles, the white paper is
describing a system that behaves as claimed.

The integrity test is the least obvious and among the most important. Rules
reference questions by string; rename one and the rule silently stops firing —
no error, a valid-looking 200, and *less* risk reported than is present.
Under-reporting is the worst direction for a safety tool to fail in, so it is
checked mechanically rather than trusted to review.

---

## Documentation

- **[docs/framework.md](docs/framework.md)** — the methodology in plain language: categories, rules, aggregation, limitations
- **[docs/api.md](docs/api.md)** — endpoint reference with worked requests and responses
- **[docs/white-paper.md](docs/white-paper.md)** — motivation and system methodology
- **[docs/use-cases.md](docs/use-cases.md)** — four applied scenarios across industries

---

## Limitations

**This is a self-assessment tool, not an audit.** Answers chosen carelessly
produce a well-formed, confident, meaningless profile, and no scoring rule can
detect that. Contradictory *pairs* of answers are caught and reported as
consistency warnings, but coherence is much weaker than accuracy.

**Determinism is not validity.** The engine gives the same answer every time
and shows its work. If the questions are the wrong questions, that rigour is
decoration. The framework's authority rests on the categories and questions
being the right ones — a claim about operational experience, not about
software.

**The rule set is maintained by hand.** Every threshold is a policy judgement
that reasonable people can disagree with, and none of them update themselves as
new risk patterns emerge.

**Storage is ephemeral.** v1 keeps assessments in memory, capped at 1,000 and
24 hours. They do not survive a restart. The `Store` interface exists so that
swapping in a database is one file.

**Rate limiting is per-instance.** In-memory and not shared across instances —
a courtesy control, not a security boundary.

---

## Roadmap

**YouthShield**, a dedicated child and teen safety module, is planned for v2.
The rule format already accommodates it: an additional rule file and its own
questions, not a parallel scoring path.

---

## License

MIT. See [LICENSE](LICENSE).
