# Codegeist 2026 — Hackathon Analysis & Commercial Opportunity Report

*Compiled Dec 5, 2026 · Deadline: Dec 22, 2026, 2:00 PM CST (~17 days remaining) · https://codegeist2026.devpost.com*

---

## 1. The Hackathon: Codegeist 2026

**Theme:** "Build with context. Ship with confidence."
**Tagline:** Build on Forge, extend Atlassian products, and turn connected context into powerful new apps for teams.

| Fact | Value |
|---|---|
| Organizer | Atlassian (managed by Devpost) |
| Window | Oct 27 – Dec 22, 2026 |
| Participants | ~7,700 (2× the 2024 edition's 3,700 — competition is hotter) |
| Total prizes | $120,000+ cash |
| Format | Online, public, global |
| Tags | Machine Learning/AI · Enterprise · Productivity |

### Core requirement
Build a **Forge app** integrated with at least one Atlassian product/capability (Jira, Confluence, JSM, Bitbucket, **Teamwork Graph**, **Rovo**) that uses *organizational context* to help teams act decisively.

### Categories (pick one)
1. **Apps for Software Teams** — smarter code reviews, deployment awareness, issue triage that understands what matters.
2. **Apps for Business Teams** — marketing, sales, HR, finance, support, legal moving faster with the right information.
3. **Apps for Specialized Industries** — healthcare, finance, manufacturing, automotive; insider knowledge productized.

### Bonus prizes — $1,500 each, 6 winners per track ($36K of the $120K)
These are the strategic center of gravity for 2026:

| Track | What qualifies |
|---|---|
| **Best Agents (Rovo/Assignable)** | Uses `rovo:agent`, `rovo:agentConnector`, or reusable `rovo:skill`/`rovo:action` modules other agents can invoke |
| **Best app with Atlassian MCP** | Forge app **exposing an MCP server** — rules require the `rovo:mcp` module (Preview; ≤1 per app) exposing app tools via the Atlassian MCP server (§4.6) |
| **Best Teamwork Graph integration** | Connects data *into* the graph (connector) and/or consumes data from the TWG API |
| **Best Marketplace published app** | Published or submitted for Marketplace listing (link to listing or review ticket) |

**Rule correction (verified §4.6):** one submission wins **one category prize + one bonus at most** — bonuses don't stack. Build multiple integrations to strengthen the category pitch, but declare the single most winnable bonus (for the recommended build: MCP, the scarcest track).

Note: Forge LLM usage is optional and *not* free (no credits provided); Rovo is the sanctioned AI path.

### Submission requirements
- Working install link + instructions for judges (they *test* it)
- Demo video < 5 min, public on YouTube
- Category + bonus prize declarations
- Explanation of how the tech requirement is met

### Judging criteria — 5 × 20% (no weighting toward tech alone)
1. **Technological Implementation** — genuine, working, non-trivial; not a shallow wrapper or hardcoded demo path
2. **Design** — complete, coherent *product experience*, not a proof of concept
3. **Potential Impact** — credible, specific case for a real problem and real audience
4. **Innovation/Idea** — novel; differs from existing concepts
5. **Presentation** — video demonstrates end-to-end working software; clear problem/who/why

**Implication:** a polished, demo-able, single-flow product beats a broad half-finished platform. 20% of the score is literally the video.

---

## 2. Previous Iterations — What Has Won

Codegeist is Atlassian's annual hackathon, running in some form since ~2008 (2016 was billed as the "9th add-on hackathon"). Recent editions:

| Year | Theme | Prizes | Scale |
|---|---|---|---|
| 2020 | (pre-Forge-branding era) | $315K | 1,300+ participants, ~300 submissions |
| 2022 | Business/IT/DevOps tracks | $300K | — |
| 2023 | **Codegeist Unleashed** — "Can AI fuel the workplace?" | $172.5K | 1,700+ participants, 80+ countries |
| 2024 | **System of Work** — teamwork foundations, software dev, service mgmt, executive strategy | $170K | 3,700+ participants, 143 gallery submissions |
| 2025 | **Atlassian Williams Racing Edition** — Software Teams / Business Teams / Specialized Industries | $120K | 312 gallery submissions |
| 2026 | **Teamwork Graph context** — same 3 categories + 4 tech-focused bonus tracks | $120K | ~7,700 participants |

### 2025 winners (most recent, closest signal)
- **1st Software Teams — Secure Notes for Jira:** zero-trust, encrypted, burn-after-reading notes inside Jira. *Security/governance in a mundane wrapper won the top software prize.*
- **1st Business Teams — Frank.:** HR/people management inside Jira/Confluence/Rovo with permission-aware answers and onboarding automation.
- **1st Specialized Industries — FleetOps:** AI photo analysis → auto-identified vehicle in Jira Assets → auto-generated incident tickets. *Vertical + concrete workflow.*
- **2nd:** Sherlock Sync (code→docs tribal knowledge), Sidekick4All (Jira↔calendar sync), YardMaster (yard logistics).
- **3rd:** AI Backlog for Jira (AI backlog grooming), File Field Cloud (attachment management on Forge Object Storage), Compliant Workflows for Jira (regulatory guardrails for pharma/medtech/fintech).
- **Bonus winners** spanned: Graph Goose (TWG→3D models), Asset QR Manager, Immutable Ledger (hash-chained SOX audit trail), PitStop comment manager, Smart Data Generator, Rovo Autonomous Team Orchestrator, DevOps Commander, EpicStory, Risk Manager, Sync for Confluence (→Zendesk).

### 2024 winners
Capable Images for Confluence (asset library), File Approvals for Jira, JiraDoc AI, Compass Whiteboard, Integrate with AWS for Jira, FlowSense, Runbook Rabbit (Rovo + runbooks for JSM), Apwide Booking, SLA Insights & Bottleneck Analytics for JSM, Campaign Analyser (GA+Jira), Budgety, Team Stress Analytics, Projects Insight Edge, See All Unresolved Comments, Metaview, Issue Merger w/ Rovo.

### Patterns that predict a win
1. **Unsexy workflow pain, solved completely** (images, files, comments, bookings, SLAs) beats grand AI visions.
2. **Security/compliance/governance is an Atlassian sweet spot** — Secure Notes (1st), Immutable Ledger, Compliant Workflows, File Field all placed or won bonuses. Enterprises pay for trust.
3. **Vertical specificity wins** — FleetOps and YardMaster took 1st/2nd in Specialized Industries with concrete operational workflows.
4. **AI must be embedded in a workflow**, not a chatbot bolted on ("AI suggestions" alone = commodity; every year some version of that appears and loses).
5. **Runs on Atlassian / no-egress architecture has repeatedly won bonuses** — and now pays 100% revenue share (see §3).
6. **Rovo-native apps won every Rovo bonus in 2024 and 2025** — Atlassian rewards its own AI stack.
7. Judging explicitly punishes "shallow wrappers" in 2026 — the bar for real implementation has risen.

---

## 3. Market Opportunity & Platform Economics

### Atlassian scale (FY2025, 10-K / earnings)
- Revenue **$5.2B** (FY2024: $4.4B; +18% YoY), subscription-driven
- **300,000+ customers**, **80%+ of the Fortune 500**
- Marketplace: **8,000+ apps/integrations by 1,800+ partners** (April 2025) — a large but *aging* ecosystem; most apps pre-date AI

### The 2026 economics changed dramatically — this is the core commercial insight
Atlassian's Marketplace revenue-share updates (announced May 2025, timelines adjusted):

- **0% revenue share on eligible Forge earnings up to $1M lifetime per partner**, effective Jan 1, 2026 (replaces the old 5% first-year rate). Eligibility: Forge-only modules, OAuth 2.0, Forge UI (Custom UI/UI Kit); **Forge Remotes are allowed**.
- **Runs on Atlassian apps: 100% of Marketplace revenue** until the $1M cap (expedited, already live).
- After $1M lifetime: Forge rate 16% → 17% (Oct 2026). Connect apps punished at 20% → 25% (Connect is being sunset — migration pressure is real).
- Atlassian's own words in the announcement: *"We've seen numerous success stories from partners who have gone from Codegeist app, to Ventures funding, to successful Marketplace businesses."* — they are explicitly running a funnel from this hackathon to funded companies.

**Translation:** a Forge app doing $100K/yr ARR keeps ~$100K (minus Forge compute). Distribution is free via Marketplace (300K organizations browse it). The marginal cost of reaching enterprises is ~zero. This is one of the best indie-SaaS distribution deals in enterprise software right now.

### Platform whitespace in 2026
1. **Teamwork Graph (TWG)** — brand-new unified data layer (objects + relationships across Jira, Confluence, and connected third-party tools; GraphQL + Cypher APIs; connector SDK to ingest external data; example apps shipped Nov 2025). Almost no third-party apps consume it yet. First-mover advantage is real and Atlassian is *paying $9K in bonus prizes to seed it*.
2. **Forge Remote Agents / Assignable Agents** — newly GA'd protocol (A2A-based) letting *externally hosted* agents (Claude, Codex, Copilot, your own) be assigned Jira work items, @mentioned, and chat-driven. Reference app: `atlassian-labs/explore-forge-remote-agent`. The agent *infrastructure* exists; the agent *governance/observability/productivity layer* does not.
3. **Atlassian MCP** — official cloud-hosted MCP server exists for *consuming* Atlassian data; the 2026 bonus is for Forge apps *exposing* MCP servers — i.e., letting external AI tools reach into customer context with Forge-grade auth. Enterprise "AI access management" is an exploding budget category with no Atlassian-native answer yet.
4. **Rovo** — Atlassian's AI assistant platform; `rovo:agent`, `rovo:agentConnector`, `rovo:skill`, `rovo:action` modules are new. Atlassian is trying to build an agent marketplace; reusable skills/actions that other agents invoke is explicitly the invited pattern.

### Competitive landscape / gaps (corrected Dec 5 after competitive verification — see §4)
- Existing Marketplace giants (Better Excel, ScriptRunner, Action Rocket, Power Scripts, Structure, eazyBI, BigPicture) own *reporting/project-planning* — crowded, legacy, mostly non-AI.
- ~~Nobody owns agent governance/audit/MCP-exposure~~ — **FALSE, corrected in §4**: Atlassian ships this natively ("AI Trust / agent governance") and Marketplace gateways exist (Visor MCP Gateway, miniOrange Secure MCP).
- Genuinely open after verification: **Forge apps *exposing* MCP servers** (0 entrants in 2024+2025 galleries; existing Marketplace MCP apps are governance *proxies*, not domain-data expositors) and **TWG consumption** (2 of 308 2025 entries).
- 2025 winners show judges reward concretely-built, workflow-embedded apps — including trust-flavored ones — but the specific trust ideas have since been claimed (see §4.3).

---

## 4. Competitive Validation (added Dec 5 — before committing build days)

Two checks were run before locking a build target: (a) does Atlassian already offer it natively/first-party? (b) has a past Codegeist entrant or winner already done it?

### 4.1 Atlassian's native offering — the agent-governance thesis is natively covered

- **Atlassian "AI Trust / Agent Governance"** is a live product line ("Govern agents without rebuilding your security strategy"): agent identities with explicit scoped permissions, reasoning/model controls, activity tracking, "every decision as an accountable record," plus an agent-governance whitepaper.
- **Aug 2026 blog — "Don't Build AI Governance From Scratch. Just Turn It On."** explicitly tells enterprises *not* to buy third-party governance. Shipped/announced: agent build/deploy permissions; agent identities with role-scoped access + org-level defaults; **MCP tool controls + Okta IdP verification**; centralized console to view/manage every agent org-wide (bulk actions coming); **audit logs of agent actions**; **Rovo Trends** (which agents run, how often, by whom); platform usage/credit consumption; ROI calculator (coming); Atlassian Guard content scanning, classification, connector/chat redaction.
- Jira has an org-level "Agents" admin page and "Manage agents" docs. TBC Bank case study (Nov 2026) shows human-approval-for-critical-decisions already running in production on their agent stack.
- **Implication:** the governance/observability/audit-as-a-product thesis is dead — both because Atlassian gives it away natively and because the judges *are* Atlassian employees whose marketing says "don't buy this from a third party." Duplicating their roadmap also scores poorly on Innovation (20%).

### 4.2 Marketplace crowding (agent/MCP governance space)

- **MCP Gateway for Jira** (Visor/Usercentrics, free): private MCP registry, PII detection, runtime guardrails & enforcement, dashboards/alerts/audit logs, enterprise RBAC, tool-level provisioning, 1500+ servers.
- **Secure MCP and Access Control for Jira** (miniOrange, v4.2.0 Nov 2026): group-based AI policies, operation-level allow/block, audit logs + dashboards, field-level hiding, "100% on Forge."

### 4.3 Anti-copy validation vs. previous galleries

Method: crawled **all 308 Codegeist 2025 gallery entries** (codegeistxawr.devpost.com/project-gallery) and **all 143 Codegeist 2024 entries** (codegeist.devpost.com/project-gallery); keyword sweep on audit/ledger/compliance/governance/decision/approval/provenance/tamper/MCP/agent. 2026's gallery is not yet published.

| Prior recommendation | Verdict | Evidence |
|---|---|---|
| **Provenance** (tamper-evident decision/change ledger) | ❌ **DEAD — direct copy of a 2025 winner** | **"Immutable Ledger for Jira: Verifiable Audit"** — Codegeist 2025, **winner of Bonus: Best Runs on Atlassian Apps** (Paul Cutting). Identical core: SHA-256 hash-chained "ledger blocks" in Forge `storage` with chain head in `setSecret`, proactive reconciliation for deleted issues, GDPR key-shredding, auditor "Verify" button, zero egress, SOX positioning. Its stated roadmap (Rovo auditor agent, signed PDF export, Confluence expansion) is exactly the delta a follow-up would build — i.e., derivative. Also in the space: **Compliant Workflows for Jira** (2025 3rd place), **Decision Radar** (tracks undocumented decisions, quantifies "decision debt", governance risk), **A9 SightGlass** ("enterprise-grade audit and compliance platform for Atlassian Cloud"), ComplianceGuard, FOIA Command Center, GitGov Audit, VADE, Healthcare MLR Review Assistant, Compliance Crew Coordinator, Sentinel-9, ContractGuard AI. |
| **Agent Passport** (agent governance/approval/audit gateway) | ❌ **DEAD — native overlap + marketplace + prior entrant** | §4.1 (native AI Trust platform), §4.2 (Visor, miniOrange), and 2025 entrant **"CIRIS – AI Governance Firewall"** — "evaluates agent actions *before execution*, blocking unsafe behavior via Jira and logging compliant actions in Confluence." |
| **Option B: FleetOps-style vertical agent** | ❌ **DEAD as named** | **FleetOps itself was the 1st-place 2025 Specialized Industries winner** (AI photo → vehicle identification in Jira Assets → incident tickets). Adjacent verticals also taken: YardMaster (2nd, yard logistics), GridOps (power grid IoT), LogiBrew (logistics), William Parts DNA (parts lifecycle). |
| Customer Truth (JSM triage copilot) | ⚠️ Crowded | 2025 had numerous JSM/triage copilots: Navigator for JSM, TriageNinja, Senior Mind, Pit Crew for Jira (incident response), Incident Pit Stop, InsightPilot… |
| Risk Radar (TWG risk scorer) | ⚠️ Crowded | 10+ 2025 risk/bottleneck detectors: FlowSentry, Halo Guardian, PitWall family, Backspot, Smooth Operation, Sprintly, Pit Stop Predictor… |

### 4.4 What survives validation — the open whitespace

1. **Forge apps *exposing* MCP servers** — **zero MCP entrants in the 2024+2025 galleries**; the 2026 bonus track exists precisely because it's new. The existing Marketplace MCP apps are *governance proxies for reaching into Atlassian data*, not apps exposing their **own domain data/actions as MCP tools** to external agents. Open on both the hackathon and product axes.
2. **TWG consumption** — only 2 of 308 2025 entries meaningfully used it (Graph Goose, winner — 3D visualization; Heatmap Insights). Atlassian is paying $9K in bonuses to seed it; builders are scarce.
3. **Rovo/Assignable agents** — abundant (100+ 2025 entries). An agent is now table stakes, **not** differentiation.
4. The win pattern is unchanged from §2: complete, unsexy workflow pain in a specific vertical, agent embedded in the workflow, Runs-on-Atlassian architecture.

### 4.5 Updated recommendation

No idea from the original portfolio survives intact. The surviving combination:

> **A vertical, workflow-complete agent app that (a) does real work end-to-end in a domain the builder has insider knowledge of, (b) exposes its data + actions as a scoped MCP server, and (c) consumes Teamwork Graph for context.** This hits the only three bonus tracks with no hackathon precedent — MCP exposure, TWG, Agents — plus Marketplace, while avoiding Atlassian's native roadmap and every claimed 2025 idea.

### 4.6 MCP bonus mechanics + 2026 rules corrections (verified Dec 5)

- **The MCP track requires the `rovo:mcp` Forge module** (Preview): the app exposes its own actions as MCP tools through the Atlassian MCP server, reachable by Rovo *and* supported third-party MCP clients (Claude Code, Cursor, etc.). Max **one** `rovo:mcp` module per app. "Using an existing MCP server as a client" does **not** qualify. Docs: developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/; tutorials "Build a Rovo MCP app" and "Read Jira issues with a Rovo MCP tool" exist.
- **Note:** the separate "Forge MCP Server" (mcp.atlassian.com/v1/forge/mcp) is *dev tooling* that helps coding agents build Forge apps — it is not the bonus mechanism.
- **Prize rules correction:** one submission can win **one category prize + one bonus only** (bonuses do not stack). Strategic implication: build all eligible integrations (they strengthen the main category pitch and judge impression), but declare the single bonus track with the highest win probability.
- Participant count: 3,788 registered as of Nov 16 (TheGenAI Magazine); ~7,700 per later Devpost figures. Deadline confirmed: Dec 22, 2026, 2:00 PM CST (20:00 UTC).
- **Public idea leakage:** TheGenAI Magazine published 7 Codegeist 2026 app ideas (Nov 16) incl. a release-readiness reviewer, a decision-change tracker (= Provenance territory), and a "permission-aware evidence tool" via `rovo:mcp`. A public GitHub scaffold ("arbonomous/hack-2026-atlassian-codegeist", planning docs only, 2 commits) targets a "Rovo agent for release readiness context". Expect convergence on these; avoid them as differentiators.
- Marketplace "MCP" search (Dec 5): 540 matches, but top hits are gateways/policy tools (Visor, miniOrange, SEOSiri), Atlassian's own generic connectors, or tiny early apps — **"Simplify – Agent Ready MCP & Skills for Claude Code/Cursor/Copilot" (13 installs)** and **"Secure MCP for Confluence" (Apportunity, 14 installs)** are the closest adjacent products. No dominant occupant; zero hackathon entrants in 2024–2025.

### 4.7 Recommendation for a software-engineering builder (Category 1: Apps for Software Teams)

The builder's insider domain is software engineering, so the vertical is software delivery itself. Gallery sweep confirms most classic dev-tool ideas are claimed (risk scorers, PR reviewers, pipeline health, backlog generators, incident copilots, standup reports, dependency trackers, secret scanners — 100+ 2025 entries). What has **no precedent and a real buyer**:

**Candidate A (recommended): "Context Bridge for Coding Agents"** — a Forge app that exposes a coding agent's *missing* organizational context as scoped `rovo:mcp` tools, plus a Rovo agent surface:
- Tools like: `get_issue_context` (issue + comments + linked PRs + TWG relationships), `trace_change` (ticket ↔ code ↔ incident history via TWG), `find_precedent` (how similar work was done/resolved before), `team_conventions` (from Confluence), each mapped to the *calling user's* Jira/Confluence permissions.
- **Hero demo:** in Claude Code/Cursor, "pick up PROJ-123 with full context" → agent pulls ticket history, prior attempts, linked PRs, related incident, and team conventions from the bridge — with citations. Then show a permission-denied case (tool returns "not accessible", not a leak).
- **Bonus tracks:** `rovo:mcp` ✔ (the scarcest track — Preview module, near-zero apps using it), TWG ✔ (relationship traversal is the core), Agents ✔ (rovo:agent + reusable rovo:skill), Marketplace ✔. Declare MCP as the bonus (highest win probability).
- **Why it fits a software engineer:** dogfooding — the builder is the user; the pain (AI assistants blind to org context; devs copy-pasting Jira into chat windows) is first-hand insider knowledge, which is exactly what judges' "Potential Impact" rewards.
- **Business case:** per-developer pricing; rides the Claude Code/Cursor/Copilot adoption wave; every Atlassian org with AI coding tools needs governed context access; 0% Forge rev-share to $1M; Marketplace distribution. Closest comps have <15 installs — the category is being born now.
- **Risks:** (1) Atlassian's native MCP server broadens to cover this → differentiate with TWG-enriched relationship tools + coding-workflow-specific toolset + write actions behind approval; (2) `rovo:mcp` is Preview → pin versions day 1, keep tool surface small; (3) GenAI Magazine publicly described a "permission-aware evidence tool" → execution and demo quality decide, not secrecy; ship the most complete version.
- **Rejected alternates (checked against galleries):** release-readiness reviewer (targeted by GenAI idea #1 + public repo + 2025 adjacents), incident-learning agent (Lessons Learned AI Agent 2024, Incident Time Machine 2025), decision tracker (= dead Provenance), PR truth checker (MergeMechanic, PR Guard 2025).

**Next step: confirm Candidate A (or veto it), then scaffold the Forge project per §7 with the day-0 items: provision demo site, `rovo:mcp` hello-world tool, TWG API smoke test.**

---

## 5. Idea Portfolio (scored: Win 1–5, Business 1–5, Feasibility-in-17-days) — status after §4 validation

| # | Idea | One-liner | Status (§4) | Win | Biz | Feas | Bonus tracks hit |
|---|---|---|---|---|---|---|---|
| 1 | ~~**Agent Passport**~~ | Governed agent gateway: registration, scopes, approval gates, audit, MCP exposure | ❌ Dead — native AI Trust roadmap + Visor/miniOrange + 2025 CIRIS | – | – | – | – |
| 2 | ~~**Provenance**~~ | Tamper-evident decision/change ledger for audits | ❌ Dead — copy of 2025 winner Immutable Ledger | – | – | – | – |
| 3 | **Risk Radar** | TWG-traversed PR/issue/deploy risk scoring | ⚠️ Crowded (10+ 2025 risk detectors) | 2 | 3 | 3 | Agents + TWG + Marketplace |
| 4 | **Decision Memory** | Ingest decisions into TWG as first-class objects | ⚠️ Partially claimed by 2025 Decision Radar; TWG-*ingest* angle still open | 3 | 3 | 3 | TWG + Marketplace |
| 5 | **Customer Truth** | JSM triage copilot | ⚠️ Crowded (Navigator, TriageNinja, Senior Mind…) | 3 | 3 | 4 | Agents + TWG + Marketplace |
| 6 | **Vertical: Field-Service Ops Copilot** | Field ops workflow agent (de-emphasize "compliance" framing — burned in 2025) | ⚠️ Survives only with a fresh, non-compliance vertical | 3 | 4 | 3 | Marketplace + TWG + industry |
| 7 | ~~**Backlog Alchemist**~~ | Epic → stories | ❌ Space won in 2025 (EpicStory, AI Backlog) | – | – | – | – |
| 8 | ~~**Standup Briefing Agent**~~ | Daily team briefing | ❌ Commodity | – | – | – | – |
| ★ | **NEW: Context Bridge for Coding Agents** (§4.7) | Forge app exposing permission-scoped org context (issue↔PR↔incident↔conventions via TWG) as `rovo:mcp` tools for Claude Code/Cursor/Copilot + Rovo agent surface | ✅ No precedent; scarcest bonus track | 5 | 4 | 3–4 | MCP + TWG + Agents + Marketplace |

**Recommendation: do NOT build any idea from the original table as-is.** Run the §4.5 half-day validation sprint (pick vertical → gallery/Marketplace sweep → lock target), then build the ★ combination. The Agent Passport technical skeleton (§6, now archival) remains the best reference for the agent/MCP plumbing.

---

## 6. ARCHIVED DEEP DIVE: "Agent Passport" — Governed AI Agents for Jira

> **⚠️ Archived Dec 5 after competitive validation (§4).** The governance thesis overlaps Atlassian's native AI Trust roadmap, Marketplace MCP gateways, and the 2025 CIRIS entrant. Retained because the *technical skeleton* (agentConnector round-trip, approval-gate pattern, MCP exposure, TWG queries, Runs-on-Atlassian storage) transfers directly to the new ★ target — but the governance framing must not be the product story.

### Problem
Every enterprise is about to start assigning work to AI agents in Jira (Assignable Agents is Atlassian's flagship 2026 push). Today there is no native way to answer:
- What is this agent allowed to do? (permissions/scopes)
- What did it do, why, and with what evidence? (auditability)
- Who approved consequential actions? (human-in-the-loop)
- What is agent work costing/succeeding at across the org? (observability)

Security teams will not allow ungoverned agents near production work. Atlassian built the plumbing (agentConnector, A2A task protocol, MCP) but not the trust layer. **That trust layer is the product.**

### Product (hackathon MVP)
A Forge app + small hosted remote service ("the passport office"):

1. **Register an agent** — uses `rovo:agentConnector` (Remote Agent) so users can *assign Jira issues to "Passport Agent"* or @mention it. The agent demonstrates a real capability end-to-end (e.g., incident triage: read issue + TWG context, draft diagnosis + remediation plan).
2. **Policy & approval gates** — admin configures what the agent may do autonomously vs. what requires human approval (e.g., "may comment, may transition to 'In Progress', must never close issues or transition to Done without approval"). Approval requests appear as a native Jira panel/comment; agent enters `TASK_STATE_INPUT_REQUIRED` until approved. This is the demo's hero moment.
3. **Audit ledger** — every agent action, decision, invoked tool, and approval is written to an immutable, hash-chained log (Forge SQL/entity storage → *Runs on Atlassian eligible*), queryable in an admin dashboard and exportable (CSV/JSON) for auditors.
4. **MCP exposure (bonus)** — the same Forge app exposes a scoped MCP endpoint so an *external* agent (Claude Desktop/Copilot) can query "what may agent X do, what has it done" and fetch issue context with per-user permission mapping. Demo: ask Claude "what did the triage agent do on PROJ-123 today and who approved it?" → answered from the ledger.
5. **TWG consumption (bonus)** — the agent enriches its work by querying Teamwork Graph (related docs, decisions, team history) instead of hardcoding context; show a Cypher/GraphQL call in the demo.

### Why it wins (mapped to judging criteria)
- **Implementation 20%:** Remote Agents + A2A task lifecycle + MCP server + hash-chained ledger = genuinely non-trivial; the reference starter (`atlassian-labs/explore-forge-remote-agent`) de-risks the hardest part.
- **Design 20%:** three clean surfaces (assign flow, approval card, admin ledger dashboard) — a coherent product, not a demo script.
- **Impact 20%:** every Atlassian customer buying Rovo/agents faces this exact blocker; pitch with a specific persona (SecOps/compliance lead enabling agent pilot).
- **Innovation 20%:** no Marketplace app does agent governance + MCP exposure today; 2025's Immutable Ledger/Secure Notes show judges reward the trust category but this is a new frontier.
- **Presentation 20%:** the demo writes itself: assign issue → agent works → *pauses for approval* → completes → show audit trail → ask Claude via MCP → show TWG-enriched context.
- **Bonus tracks:** Agents ✔ (agentConnector), MCP ✔ (exposed server), TWG ✔ (consumed), Marketplace ✔ (submit listing — 2–4 week review, submission ticket itself qualifies).

### Business case (post-hackathon)
- **Market:** AI governance/access management is a fast-growing enterprise category (think "Okta for AI agents"); every one of Atlassian's 300K+ customer orgs evaluating Rovo hits this need. Budget holders: CISOs, platform teams, compliance.
- **Pricing:** per-agent-per-month ($15–30) + per-seat admin tier; enterprise annual contracts. Runs on Atlassian = 100% rev-share to $1M + the trust badge enterprises demand.
- **Moat:** first-mover in the Atlassian agent-governance niche; the audit ledger and policy engine compound as agents multiply per customer; Marketplace review + installs create switching costs.
- **Expansion:** more agent types (review agent, triage agent, on-call agent each with own passport), cross-product (Confluence/JSM), SSO/SCIM, SOC2 report, private deployment tier.
- **Precedent:** Atlassian explicitly markets Codegeist → Ventures funding → Marketplace business as its partner funnel.

### Risks & mitigations
- *Remote-agent modules are new/changing* → pin versions early; the connector reference app is minimal; worst case, ship the MCP + ledger core (still 2 bonus tracks) and present the agent as "roadmap-compatible."
- *Egress vs Runs on Atlassian tension* → keep the ledger 100% on Atlassian storage (Runs-on-Atlassian badge for the compliance story); MCP/agent remote is the documented external surface.
- *17 days* → see execution plan below. Cut anything that isn't in the demo script.

---

## 7. Execution Plan (17 days, deadline Dec 22 2:00 PM CST)

> Skeleton written for the archived Agent Passport (§6); the day-by-day shape (agent round-trip → capability → secondary bonus track → polish → video) transfers to the validated ★ target. Swap the "audit ledger" milestone for the chosen differentiator (MCP exposure of domain tools, TWG context assembly), and complete the §4.5 vertical validation on day 0.

| Days | Milestone |
|---|---|
| 1–2 | Forge CLI + demo site; clone `explore-forge-remote-agent`; get a minimal Remote Agent round-trip working (assign → task → complete). Read the Dec 3 build-session recording. |
| 3–5 | Core agent capability (incident-triage flow) + approval gate (`TASK_STATE_INPUT_REQUIRED` → Jira panel → resume). |
| 6–8 | Audit ledger (hash-chained, Forge SQL) + admin dashboard (UI Kit) + CSV export. |
| 9–11 | MCP server exposure on the Forge app + TWG query integration in agent context assembly. |
| 12–13 | Polish: install flow, config screens, error states, empty states — the "Design 20%". |
| 14–15 | Marketplace listing submission (ticket = bonus eligibility); record demo video (script the 5-min flow above; end with problem/who/why). |
| 16 | Devpost submission: install link + instructions (test on a clean tenant!), category = Software Teams, declare all 4 bonus tracks, write technical explanation. |
| 17 | Buffer. Rehearse video. Sleep. |

**Submission checklist:** install link + judge instructions · public YouTube video <5 min · category + bonus declarations · tech-requirement explanation · complete Devpost form before Dec 22 2:00 PM CST.

---

## 8. Sources
- Codegeist 2026 Devpost page (overview, requirements, prizes, judging) — codegeist2026.devpost.com
- Codegeist 2025 winners — atlassian.com/blog/development/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition
- Codegeist 2025 gallery (308 entries crawled in full, Dec 5) — codegeistxawr.devpost.com/project-gallery
- Codegeist 2024 gallery (143 entries crawled in full, Dec 5) — codegeist.devpost.com/project-gallery
- "Immutable Ledger for Jira: Verifiable Audit" project page (2025 Bonus winner: Best Runs on Atlassian) — devpost.com/software/immutable-ledger
- Codegeist Unleashed 2023 winners — atlassian.com/blog/development/codegeist-unleashed-2023-winners
- Forge Remote Agents guide — developer.atlassian.com/platform/forge/remote-agents-in-jira
- Teamwork Graph docs — developer.atlassian.com/platform/teamwork-graph
- Marketplace revenue share 2026 — atlassian.com/blog/development/updates-to-marketplace-revenue-share-2026 (+ extended-timelines & runs-on-atlassian-100% follow-ups)
- Atlassian AI Trust / agent governance — atlassian.com/platform/ai-trust/agent-governance
- Atlassian blog, Aug 2026 — "Don't Build AI Governance From Scratch. Just Turn It On." — atlassian.com/blog/rovo/ai-governance-built-in
- Marketplace: MCP Gateway for Jira (Visor) — marketplace.atlassian.com/apps/1236580; Secure MCP and Access Control for Jira (miniOrange) — marketplace.atlassian.com/apps/2903572107; Marketplace "MCP" search, 540 matches (Dec 5)
- `rovo:mcp` module reference — developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/; Forge Remote Agents + Rovo MCP tutorials — developer.atlassian.com/platform/forge/tutorials-and-guides/
- TheGenAI Magazine, Nov 16 2026 — "Codegeist 2026: Build an Atlassian AI App and Win $15,000" (rules verification, 7 public ideas, participant count 3,788)
- Competitor signal: github.com/arbonomous/hack-2026-atlassian-codegeist (planning docs only, "release readiness" agent)
- Atlassian FY2025 10-K/earnings figures; Marketplace ecosystem stats (8,000+ apps, 1,800+ partners)