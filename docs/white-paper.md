# PlatformGuard

## A Risk Based Framework and API Driven Assessment System for Trust and Safety and AI Governance

**Technical White Paper**

---

## Abstract

PlatformGuard is an open source framework and accompanying software tool for
assessing Trust and Safety and AI governance risk across digital platforms. It
provides a structured methodology for evaluating AI systems across nine risk
categories, and implements that methodology as a working application combining
deterministic rule based scoring with AI generated analysis. This paper
describes the motivation, methodology, system architecture, and intended
applications of the framework.

## 1. Problem Statement

As AI systems become embedded across consumer platforms, fintech products,
marketplaces, and other digital services, the operational question facing
platform teams is rarely whether an AI system carries risk, but where that risk
concentrates and what safeguards are missing. Existing approaches to this
problem are often either purely qualitative, relying on internal review boards
without a consistent structure, or narrowly scoped to a single risk type such as
data privacy or content moderation, without a unified view across the full range
of trust and safety and governance concerns.

PlatformGuard addresses this gap by providing a structured, repeatable
assessment methodology that spans the full range of considerations relevant to
platform trust and safety, applicable across industries rather than specific to
any one type of platform.

## 2. Background

The framework draws on operational experience designing and implementing trust
and safety systems at scale, including platform abuse and circumvention
detection, content integrity operations, and cross functional AI governance work
spanning product, engineering, data science, legal, and policy teams. The
categories used in the PlatformGuard assessment reflect the recurring dimensions
that matter in practice when evaluating whether an AI enabled platform is
adequately protecting its users.

## 3. Framework Methodology

The PlatformGuard assessment is organized into nine risk categories, each
capturing a distinct dimension of platform risk.

1. **AI System Profile** — what the system is and how much autonomy it exercises
2. **User Base** — who is exposed to the system and at what scale
3. **Data Handling** — what data feeds the system and how it is managed
4. **Deployment Context** — where and how the system is used
5. **Potential Harms** — what categories of harm the system could plausibly cause
6. **Vulnerable Populations** — whether the system disproportionately affects at risk groups
7. **Human Oversight** — the degree and quality of human involvement in system decisions
8. **Safeguards** — what controls are already in place
9. **Monitoring** — how the system's behavior and impact are tracked over time

Each category is evaluated through a small set of targeted questions, and the
responses are mapped to a category level risk rating of Low, Medium, High, or
Critical using a weighted rule set. This produces a per category breakdown
alongside an overall risk level, giving assessors visibility into where risk
concentrates rather than a single opaque score.

## 4. System Architecture

The PlatformGuard application implements the framework as a hybrid system,
combining deterministic rule based scoring with an AI generated analysis layer.
The rule based scoring engine applies the weighted rule set described above to
produce consistent, auditable category ratings. Because this scoring is rule
based rather than model based, the same inputs always produce the same outputs,
and the reasoning behind any given rating can be traced directly back to
specific rules.

The AI analysis layer sits on top of this deterministic scoring. Given the
structured questionnaire answers and the calculated scores, the AI layer
generates plain language explanations of why a category was flagged, along with
specific, actionable recommendations grounded in the actual answers provided.
This division of labor, deterministic scoring paired with AI generated reasoning
and communication, is a deliberate design choice. It keeps the assessment itself
consistent and explainable while using AI for the task it is best suited to,
namely translating structured risk data into clear, specific, human readable
guidance.

## 5. Intended Applications

The framework is designed to be broadly applicable rather than specific to any
single industry. A social media platform can use it to assess a content
recommendation system. A fintech company can use it to assess an automated
credit decisioning tool. A marketplace can use it to assess a fraud detection
system. An edtech company can use it to assess a tutoring product used by
minors. The underlying categories — AI system profile, user base, data handling,
deployment context, potential harms, vulnerable populations, human oversight,
safeguards, and monitoring — apply across all of these contexts, which is what
allows a single framework to serve platforms operating in meaningfully different
domains.

## 6. Limitations and Future Work

The initial version relies on a rule based scoring engine, which is transparent
and auditable but requires the rule set to be manually maintained and updated as
new risk patterns emerge. A planned future addition, referred to as YouthShield,
will extend the framework with a dedicated scoring module focused specifically
on child and teen safety risk, given the particular importance and complexity of
that risk category. Future versions may also explore incorporating structured
feedback loops, allowing the rule set to be refined based on real world
assessment outcomes over time.

A further limitation is inherent to the assessment model rather than to the
implementation: PlatformGuard is a self assessment instrument. It evaluates the
answers it is given and has no means of establishing whether those answers are
accurate. Determinism and auditability make the scoring reproducible and
explainable; neither makes it true. The implementation detects contradictory
pairs of answers and reports them alongside the profile, but internal coherence
is a considerably weaker property than accuracy, and the framework should be
read as a structuring device for an informed conversation rather than as a
verdict.

## 7. Conclusion

PlatformGuard offers a structured, broadly applicable methodology for assessing
Trust and Safety and AI governance risk, implemented as a working open source
tool that pairs deterministic, explainable scoring with AI generated analysis.
By making both the framework and the implementation open and public, the goal is
to provide platform teams, researchers, and policymakers with a practical,
reusable tool for evaluating AI system risk, rather than a purely theoretical
model.

---

## Implementation notes

The following describe how this paper's methodology is realised in the
accompanying software. See [framework.md](./framework.md) for the full
reference.

**Traceability is a first-class output.** The claim in §4 that "the reasoning
behind any given rating can be traced directly back to specific rules" is
implemented as a `triggeredRules` array on every category score, carrying the
rule ID, its rationale, and the specific answers that satisfied each condition.
Referential integrity between rules and questions is verified mechanically at
build time and at server boot.

**The AI layer cannot influence a rating.** Scoring completes before the
analysis layer is consulted, and the analysis layer receives the finished
scores. Its output is validated against a schema and filtered so that it can
only reference categories the rules actually flagged. The layer is also optional
at runtime: any failure produces a complete profile marked
`analysis.status: "unavailable"`.

**The overall level is derived by an explicit, configurable policy.** The
default takes the highest single category rating rather than a weighted mean,
on the reasoning that an average allows a Critical finding in one category to be
offset by good scores elsewhere. A weighted policy is also implemented, with
floors preventing the same dilution. The two differ in documented ways on two of
the four scenarios in the [use case document](./use-cases.md); that divergence
is recorded in the test fixtures rather than resolved silently.
