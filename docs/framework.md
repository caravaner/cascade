# The PlatformGuard Framework

This document describes the assessment methodology in plain language. It
assumes no engineering background. The companion [white paper](./white-paper.md)
sets out the motivation; this is the working reference for what the tool
actually checks and why.

---

## What the assessment does

A platform answers 44 questions about one AI system. Those answers are matched
against a fixed set of rules. Each rule that matches raises one of nine
categories to a risk level, and the highest level in each category becomes that
category's rating.

Nothing in that process involves a language model. The same answers always
produce the same ratings, and every rating can be traced back to the specific
rules that produced it and the specific answers that satisfied them.

A language model is used afterwards, to explain the findings and suggest next
steps. It is shown the ratings and cannot change them.

---

## The nine categories

| Category | The question it answers | Weight |
| --- | --- | --- |
| **AI System Profile** | What the system is, and how much it can do without a person involved | 4 |
| **User Base** | Who is exposed, at what scale, and on what terms | 3 |
| **Data Handling** | What data feeds it, how long it is kept, who else sees it | 4 |
| **Deployment Context** | Where it runs, whether that setting is regulated, whether users know | 3 |
| **Potential Harms** | What could go wrong, how badly, for how many people | 5 |
| **Vulnerable Populations** | Whether it disproportionately affects people less able to absorb or contest harm | 5 |
| **Human Oversight** | Whether a person is involved, in time, with authority to change the outcome | 5 |
| **Safeguards** | What controls already exist | 5 |
| **Monitoring** | Whether anyone would notice it going wrong | 4 |

Weights are used only by the optional `weighted` aggregation policy described
below. The default policy ignores them.

---

## Risk levels

| Level | Reading |
| --- | --- |
| **Low** | Nothing in this category triggered a rule. |
| **Medium** | A gap worth closing in the next planning cycle. |
| **High** | A gap that meaningfully raises the chance of harm reaching a user. |
| **Critical** | A configuration where harm is not a possibility to be mitigated but a foreseeable consequence of how the system currently works. |

---

## How the questions are designed

Three decisions shape the questionnaire, and each is deliberate.

**"Not sure" counts as risk.** A platform that cannot say whether minors use its
product is not thereby low-risk. Where an answer is unknown, the tool treats
that as a finding rather than as an absence of one — because every protection
that would depend on the answer is unavailable until it is known.

**Free text is never scored.** Two questions accept prose. Both are passed to
the analysis layer for context and neither feeds a rule. Keyword-matching prose
would make scoring non-deterministic and easy to game, so the rule engine never
reads it.

**No decorative questions.** Every question either feeds at least one rule or is
explicitly marked as context for the analysis layer. This is enforced by a test,
not by good intentions — asking for information nobody uses wastes the
respondent's attention and inflates the apparent rigour of the framework.

---

## How rules work

A rule is a set of conditions, a target category, a risk level, and a
rationale. All conditions must hold for the rule to fire.

Rules may read questions from **any** category. That is where most real risk
lives: full autonomy is unremarkable on its own and serious in combination with
irreversible consequences and no pre-action review. A rule targeting Vulnerable
Populations legitimately reads answers about autonomy and oversight.

Rule IDs are stable and appear in the output, so a finding can always be looked
up here.

### The rule that most defines the framework

**VP-001** — *Minors are confirmed users and age verification is absent* →
**Critical**, on its own, with no second aggravating factor required.

The reasoning: every protection that depends on knowing a user is a child —
different defaults, different ranking, different content boundaries, different
data retention — is unavailable to a platform that cannot identify them. The
absence of age verification does not make the risk worse; it makes the mitigation
impossible.

### A representative sample

| ID | Category | Fires when | Level |
| --- | --- | --- | --- |
| `VP-001` | Vulnerable Populations | Minors present, no age verification | Critical |
| `VP-008` | Vulnerable Populations | Minors present, no tailored protections, fully autonomous | Critical |
| `SG-003` | Safeguards | Minors present, no content boundaries at all | Critical |
| `ASP-005` | AI System Profile | Fully autonomous enforcement with irreversible consequences | Critical |
| `PH-002` | Potential Harms | Severe harm that can reach the whole population at once | Critical |
| `HO-001` | Human Oversight | Fully autonomous, no human reviews anything | High |
| `HO-002` | Human Oversight | Irreversible enforcement with no review before it takes effect | High |
| `HO-003` | Human Oversight | Reviewers cannot override the system | High |
| `SG-008` | Safeguards | No appeals process where the consequence is financial | High |
| `DH-001` | Data Handling | Children's data retained indefinitely | High |
| `MO-002` | Monitoring | Sensitive data, audited annually at best | High |
| `MO-006` | Monitoring | No way for affected users to report a bad outcome | High |
| `SG-002` | Safeguards | An appeals process exists but takes over a week | Medium |
| `MO-001` | Monitoring | False positive rate not tracked | Medium |
| `UB-006` | User Base | Minors present, age only self-declared | Medium |

The full set is 58 rules across the nine categories. They live in
`src/lib/scoring/rules/`, one file per category, and each carries its rationale
inline — the rationale in the code is the text you see in the results.

---

## Distinctions the framework insists on

A few recur across categories and account for much of what separates a High
from a Low.

**Before or after.** Review that happens before an action takes effect prevents
harm. Review after the fact documents it. `HO-002` treats the difference as
load-bearing.

**Authority, not presence.** A reviewer who can raise a concern but not change
an outcome is not an oversight control. `HO-003` rates that alongside having no
reviewer at all.

**Timeliness is part of a remedy.** An appeals process that resolves in three
weeks is not a slower version of a good appeals process — for a suspended
seller, the delay *is* the harm. That is why `safeguards.appeals_process` asks
about speed in the same question as existence.

**Knowing is a precondition.** Several rules fire on "unknown" answers. This is
not a penalty for honesty; it reflects that an unmeasured disparity and an
absent one are indistinguishable from inside the platform.

---

## How the overall level is calculated

Two policies are implemented. `max` is the default, set by
`RISK_AGGREGATION_POLICY`.

### `max` — the highest single category level (default)

The overall rating is simply the worst category rating.

The reason this is the default is a claim about failure modes. An averaging
rule lets a Critical finding in one category be offset by good scores
elsewhere. For a safety framework that is the wrong direction to fail in: a
platform with a Critical child-safety finding and eight clean categories does
not have a moderate problem. It has a Critical problem and eight irrelevant
reassurances.

What an average was reaching for — the difference between one bad category and
five — is reported separately as **risk concentration**: how many of the nine
categories are at High or above. That keeps the nuance without letting it lower
the headline.

### `weighted` — a weighted mean, with floors

The alternative computes a weighted mean of the nine category levels and maps
it to a band, then applies floors:

- two or more Critical categories → Critical;
- one Critical category → at least High;
- two or more High categories → at least High;
- one High category → at least Medium.

The floors are not decoration. With nine categories, two High ratings among
seven Low ones produce a mean below 1.0, which without a floor would report a
platform with two serious problems as **Low**.

### Which to use

`max` is the safer default and the one the framework recommends. `weighted` is
the more forgiving reading, and it is the policy that reproduces the overall
levels stated in the [use case document](./use-cases.md) — see the note below.

---

## A known divergence from the use case document

The four scenarios in the use case document are encoded as tests. All four
reproduce their **documented category flags** exactly under both policies.

Their **overall** levels are a different matter. The document's stated overall
levels are reproducible under `weighted` but not under `max`:

| Scenario | Document | `max` | `weighted` |
| --- | --- | --- | --- |
| Social media recommendation | High | **Critical** | High |
| Fintech credit decisioning | Medium to High | High | High |
| EdTech AI tutoring | Critical | Critical | Critical |
| Marketplace fraud detection | Medium | **High** | Medium |

Two divergences, each worth understanding rather than papering over:

**Social media recommendation.** The document reports an overall of High while
flagging Vulnerable Populations as Critical. Only an averaging policy can
produce that combination — under `max`, one Critical category means a Critical
profile by definition.

**Marketplace fraud detection.** The engine rates Vulnerable Populations as High
via rule `VP-007`: sellers whose livelihood depends on the account face an
appeals process averaging three weeks. The document raises exactly that concern
in its own suggested next steps without carrying it into the rating. This is a
case where the tool is arguably stricter than the prose that inspired it.

Both are recorded in the test fixtures with the reasoning attached, so neither
can be quietly lost.

---

## What this framework does not do

**It cannot detect a careless or dishonest answer.** PlatformGuard is a
self-assessment tool, not an audit. Answers chosen at random produce a
well-formed, confident, meaningless profile. Contradictory *pairs* of answers
are detected and reported as consistency warnings, but internal coherence is a
much weaker property than accuracy.

**Determinism is not validity.** The rule engine gives the same answer every
time and shows its work. If the questions are the wrong questions, all of that
rigour is decoration on a garbage-in machine. The framework's authority rests
on the categories and questions being the right ones — which is a claim about
operational experience, not about the software.

**The rule set is maintained by hand.** It encodes judgements about thresholds
that reasonable people can disagree with, and it does not update itself as new
risk patterns emerge. Every threshold in `src/lib/scoring/rules/` is a policy
judgement, and each carries a comment explaining it.

**Nine categories is a simplification.** Real risk does not partition cleanly.
A finding often belongs in two categories, and the framework assigns it to one.

---

## Planned: YouthShield

A dedicated child and teen safety module is planned for v2. The rule format
already accommodates it: it will arrive as an additional rule file and its own
questions, not as a parallel scoring path. Today, child safety is handled by
`VP-001`, `VP-008`, `SG-003`, `DH-001`, `UB-001`, `UB-005`, `UB-006`, and
`DC-004` — enough to flag the obvious cases, not enough to be the specialised
treatment the topic warrants.
