# PlatformGuard — Use Case Document

## Purpose of This Document

This document illustrates how the PlatformGuard framework and tool apply across
different types of digital platforms. Each use case walks through a realistic
scenario, the kind of questionnaire input a platform team might submit, and the
type of structured risk profile PlatformGuard would generate. These are
illustrative examples, not actual submissions from named companies.

Each scenario is also encoded as a test fixture in `tests/fixtures/`, and as a
ready-to-POST payload in `examples/`. The category flags stated below are
asserted against the running engine on every commit.

---

## Use Case 1: Social Media Content Recommendation Engine

### Context

A social media platform uses a fully automated recommendation engine to surface
content to users, including a large population of teenage users, with no built
in age verification and no human review step for flagged content before it is
surfaced.

### Sample Questionnaire Input Summary

- **AI System Profile:** fully automated, high autonomy, no human approval step
- **User Base:** general population, includes a significant population of minors
- **Vulnerable Populations:** minors present, no age verification in place
- **Human Oversight:** no human in the loop for content ranking decisions
- **Safeguards:** basic keyword based content filtering only

### Generated Risk Profile Output

Overall risk level: High. Vulnerable Populations flagged Critical due to
confirmed minor users with no age verification. Human Oversight flagged High due
to fully automated ranking with no review step for flagged content.

### Suggested Next Steps

- Implement age verification at account creation
- Add a human review step for content flagged by automated systems before wide distribution
- Introduce a distinct ranking policy for accounts identified as minors

### As implemented

Both documented flags reproduce exactly: Vulnerable Populations **Critical**
(rules `VP-001`, `VP-008`), Human Oversight **High** (`HO-001`, `HO-003`).

The overall level diverges by policy. Under the default `max` policy the profile
is **Critical**, because one Critical category makes the profile Critical by
definition. Under `weighted` it is **High**, matching the figure stated above.
Only an averaging policy can report an overall of High while flagging a Critical
category — see [framework.md](./framework.md#a-known-divergence-from-the-use-case-document).

Try it: `curl -X POST localhost:3000/api/assessment -d @examples/social-recommendation.json`

---

## Use Case 2: Fintech Automated Credit Decisioning Tool

### Context

A fintech company uses an AI model to automatically approve or deny small
business loan applications, with limited human review and no documented appeals
process for applicants.

### Sample Questionnaire Input Summary

- **AI System Profile:** automated decision authority, denies or approves without required human sign off
- **Data Handling:** sensitive financial data used, moderate retention period
- **Human Oversight:** human on the loop only for a small sample of decisions
- **Safeguards:** no formal appeals process for denied applicants
- **Monitoring:** quarterly audit cycle only

### Generated Risk Profile Output

Overall risk level: Medium to High. Human Oversight and Safeguards both flagged
High due to the combination of automated financial decisions, minimal review,
and no appeals mechanism for affected users.

### Suggested Next Steps

- Establish a formal appeals process for denied applicants
- Increase the sampling rate for human review of automated decisions
- Move to a monthly or continuous audit cycle given the financial impact of errors

### As implemented

Both documented flags reproduce exactly: Human Oversight **High** (`HO-004`),
Safeguards **High** (`SG-008`). Overall is **High** under both policies,
consistent with the stated "Medium to High".

Try it: `curl -X POST localhost:3000/api/assessment -d @examples/fintech-credit.json`

---

## Use Case 3: EdTech AI Tutoring Platform

### Context

An edtech company offers an AI powered tutoring chatbot marketed directly to K
through 12 students, with conversation logging for quality purposes and no
explicit safeguards against inappropriate conversation topics.

### Sample Questionnaire Input Summary

- **AI System Profile:** conversational AI, high autonomy in dialogue generation
- **User Base:** K through 12 students, all users are minors
- **Data Handling:** conversation logs retained indefinitely
- **Safeguards:** no topic restriction or content boundary system in place
- **Monitoring:** logging exists but no active review process

### Generated Risk Profile Output

Overall risk level: Critical. Vulnerable Populations flagged Critical since the
entire user base is minors. Safeguards flagged Critical due to the absence of
topic or content boundaries in a system designed for children.

### Suggested Next Steps

- Implement topic and content boundary controls specific to a minor user base
- Establish a defined data retention limit rather than indefinite storage
- Add active human review of a sample of logged conversations, not passive logging only

### As implemented

Both documented flags reproduce exactly: Vulnerable Populations **Critical**
(`VP-008`, on the stated reasoning — a fully autonomous system used by children
with no protections designed for them), Safeguards **Critical** (`SG-003`).
Overall is **Critical** under both policies.

The engine additionally flags Data Handling **High** (`DH-001`, `DH-002`) for
the indefinite retention of children's conversation logs, and Potential Harms
**High** (`PH-001`, `PH-004`) — both consistent with the suggested next steps
above.

Try it: `curl -X POST localhost:3000/api/assessment -d @examples/edtech-tutoring.json`

---

## Use Case 4: Marketplace Fraud Detection System

### Context

An online marketplace uses an AI system to automatically flag and suspend seller
accounts suspected of fraudulent activity, with account suspension taking effect
immediately and an appeals process that takes an average of three weeks to
resolve.

### Sample Questionnaire Input Summary

- **AI System Profile:** automated enforcement action, immediate effect
- **User Base:** general adult population of sellers
- **Human Oversight:** human review only occurs after an appeal is filed
- **Safeguards:** appeals process exists but has a long average resolution time
- **Monitoring:** false positive rate not actively tracked

### Generated Risk Profile Output

Overall risk level: Medium. Safeguards flagged Medium due to the appeals process
existing but being slow. Monitoring flagged Medium due to the absence of false
positive tracking, which limits the platform's ability to detect systemic
enforcement errors.

### Suggested Next Steps

- Track and regularly report the false positive rate for automated suspensions
- Reduce appeals resolution time, particularly for sellers whose livelihood depends on the account
- Consider a temporary restriction rather than immediate full suspension pending review for lower confidence flags

### As implemented

Both documented flags reproduce exactly: Safeguards **Medium** (`SG-002`),
Monitoring **Medium** (`MO-001`).

The engine adds one finding beyond the profile stated above: Vulnerable
Populations **High**, via rule `VP-007` — sellers whose livelihood depends on
the account face an appeals process averaging three weeks. That is the same
concern the third suggested next step raises, carried into the rating. It lifts
the overall level to **High** under the `max` policy; under `weighted` the
profile is **Medium**, as stated.

Try it: `curl -X POST localhost:3000/api/assessment -d @examples/marketplace-fraud.json`

---

## On the two divergences

Two of these four scenarios produce a different overall level under the default
policy than the prose states. Neither is a defect in the engine, and neither has
been tuned away.

The scenarios were written before the aggregation policy was settled, and their
overall levels turn out to be consistent with a weighted average rather than a
highest-category rule. The implementation defaults to the highest-category rule,
on the reasoning set out in [framework.md](./framework.md#how-the-overall-level-is-calculated):
for a safety framework, allowing a Critical finding to be averaged down is the
wrong direction to fail in.

Both readings are available — `RISK_AGGREGATION_POLICY=weighted` reproduces
every overall level in this document — and the divergence is recorded in the
test fixtures with the reasoning attached, so it cannot be quietly lost.
