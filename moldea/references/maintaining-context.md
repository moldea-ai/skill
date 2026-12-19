# Maintain project context

Use after established relevance for durable project facts, corrections, decisions, relationships, or an explicit consolidation or named-area request.

## Maintain owned truth

**Write down what must stay true and why, not how it currently works.**

Save a fact only if an agent working from code alone could get it wrong **and** the mistake would matter to users, money, security, data, a public contract or a product decision.

- Keep product decisions, deliberate tradeoffs that can look like bugs, non-goals, permissions, financial rules, security, privacy, retention, deletion and data guarantees. Keep promises others rely on, including API outcomes, quotas and repository format. State material conditions and exceptions.
- A rule can pass both tests even when code and tests enforce it and nobody recorded why. Include the reason when established. Never invent one. During Initialize, propose rules supported by code for the developer to confirm.
- Leave out layout, loading states, badges, tooltips, navigation, copy, caching, query settings, component structure and internal limits that make no promise. Omit facts pinned by tests, types or schemas without a decision, history, progress, task notes and generic practice.
- Separate a decision from its display. Keep “Drafts need no check until they are ready.” Drop “The row shows Draft and No check required.” Leave omitted details out everywhere. Link existing code or docs when useful.

Apply this test before proposing a destination or writing. An omitted detail warrants no owner, route, decision or relationship.

Resolve the smallest authority from [Use](using-context.md). An unambiguous developer correction to established current truth authorizes the affected canonical update when adoption and ownership are known. Read-only requests, plans, reviews, and a raw handoff without correction authority permit assessment and reporting only. A correction grants no authority for an implementation rewrite or an audit. Keep intended policy distinct from observed current behavior and use the host's plan or handoff for future work.

Before writing, establish authorized outcomes, exact paths, owning files, mirrors, affected decisions and unresolved consequential boundaries. If a material ambiguity remains, ask one focused question that distinguishes the alternatives before writing. If authorities conflict, present both claims and seek the governing choice. Never establish speculative policy by copying a proposal or implementation detail. Keep each fact in one owner and link established authority. Keep a qualifying rule without a known reason in its owner. When approved rationale governs future choices, write a decision record, link it from the rule and give the record no manifest relationships. Write each record at `/moldea/decisions/<13-digit-unix-ms>-<slug>.md` with a non-empty Markdown rationale after YAML frontmatter containing only required `status` (`proposed`, `accepted`, `rejected`, or `superseded`), required `createdAt` (the filename millisecond in ISO 8601 UTC with exactly three fractional digits and `Z`), and optional `supersedes` (a non-empty list of unique 13-digit decision IDs as strings), and when an accepted record replaces another, list the old ID in the new record’s `supersedes` and set the old record’s status to `superseded` in the same change. Update affected owners, mirrors, links, and relationships together. Remove superseded declarations made unnecessary by the authorized change. After the last write and focused native checks, run [final validation](validating.md) and report the actual result. A stopped or narrowed request leaves unfinished writes pending in the conversation.

## Keep project routing current

Keep `/moldea/project.md` a concise entry point for the project's purpose, users, goals and project-wide boundaries. Its routing section links focused owners and says which area, policy or decision each governs so future planning can select by purpose. Use established topic indexes where helpful. Update routing whenever authorized work adds, moves or removes an owner or changes its responsibility.

Give each product area, subsystem, public contract or policy domain one focused owner. Keep shared project-wide rules in `project.md`, decision records separate and agents in their own folders.

- Update the owner that already governs the responsibility, even when its name is broad. A small correction to an existing workspace permission belongs with that permission.
- If the responsibility is uncovered or only a broader owner covers a distinct one, propose a focused file, the rules it would own, its routing link and evidenced relationships together. Wait for approval before writing. A public API with its own access and response contract deserves that proposal even in a small project.

Link human documentation from the owner for procedures, approvals and other supporting detail. When moving a rule into canonical context, replace its statement in each human doc within the authorized edit scope with a link to the owner. Report each remaining duplicate whose doc is outside that scope. Keep explanations of the circumstances around the rule in the doc and the rule statement in its owner. Link to the existing authority for facts it already holds and to the canonical owner for rules. Keep this owner's distinct facts.

If an owner mixes unrelated responsibilities, a fact belongs to another owner, or a route is missing, propose the exact moves and routing for the developer to approve. Apply an approved restructure through Maintain. Move sections without changing their meaning, update the route and affected references, and give each owner only the relationships that apply to its responsibility. Run final validation after the last write. When possible, keep a focused context document within 32 KiB so a review can read it whole. Keep a cohesive single-topic document intact at any size. Size alone does not warrant measurement, splitting or an audit.

## Map a single area

For a request to map one named area, reuse the existing foundation and read its routing, indexes and bounded sources. Apply the [saving rule](#maintain-owned-truth) before proposals and writes. Where evidence shows only mechanics, omit them and report any actual gap. Propose qualifying rules from code or tests for confirmation. Use the [Initialize round format and response rules](initializing.md#guide-the-rounds) for one round, with coverage limited to the named area. After the last write and native checks, run final validation. Report the area covered, what remains and how to map another area later.

## Declare material relationships

A binding identifies one real file, optionally its supported export, owning the fact or behavior. It already makes that file relevant. Preserve an existing accurate impact entry and add no duplicate exact impact entry just to repeat a new binding. Static coverage is separate from actual consumption and answer behavior.

Derive relationships from the retained content. For an owner of rules alone, cover only paths that implement or enforce those rules. An **impact path** is an exact path or simple glob under `affectedBy` for code or configuration that implements a stated guarantee or enforces a rule, a project-owned model-facing asset that governs behavior, or the authoritative source of a directly governed authored deliverable. A match calls for checking whether the owner's stated facts still hold or its stated rules are followed. Relevance can end without an edit. Link human docs (guides, procedures, policies, READMEs, records, approvals, receipts) from their owner. Declare none directly.

Add or keep a path only with a named owner-stated fact or rule and inspected evidence of how the path qualifies under that statement. File behavior or filenames alone establish no relationship. Preserve accurate context.

- For product rules, security and value-bearing contracts, data guarantees and agent behavior, inspect effective operating configuration, agent loaders, routing, schemas, tools and tests that establish the governed behavior. Prefer the point that implements the fact or enforces the rule. Project-owned instructions, Skills, prompts and schemas qualify when they govern behavior, in any format.
- Packages, lockfiles, compiler settings and declarations need a material role. Presentation, build, CI, deployment, asset and content-production paths qualify in those roles only as the sole enforcement point of a material rule the owner states, such as mandatory sponsor disclosure. A mention of layout, styling, navigation, scrolling or component composition supplies no relationship by itself.
- When a feature uses shared UI components, routers, query or data helpers, or error or logging services, relate the consuming feature file if its behavior is material to the feature owner's facts or rules. Relate the shared module only to an owner that states the module's own contract. Ordinary use of a shared module supplies no relationship to it.
- Relate authoritative sources of directly governed authored deliverables. Use one proven coherent subtree glob per collection and replace its individual file declarations. If no coherent glob is proven, report the gap. Navigation links in `project.md` route readers without declaring impact paths.
- Exclude generated, vendored and installed artifacts, including generated deliverable copies, installed Skills and their bundled CLIs.

Use exact logical root-absolute file, binding and mirror paths. Use `/<directory>/**` for proven coherent subtrees. Reject bare directories. Keep coherent code in one glob with incidental human docs. Never list files to exclude docs. Reject globs chiefly covering docs or other ineligible content. Exclude unrelated paths and catch-alls like `/src/**`. Report unknown roles with paths and evidence gaps. Never omit material relationships, invent owners, or widen globs to hide uncertainty. Material relationships can lack export or runtime evidence.

In ordinary maintenance, add or correct established relationships only for owners whose canonical text this task changes, using inspected source. Add missing eligible relationships and correct wrong ones for those owners. Reporting a gap alone is incomplete. For an accurate unchanged owner, only correct or remove a declaration invalidated by this task's move or deletion. An established gap there can be reported in one line. Initialization, explicit relationship maintenance, and Fix retain their authorized scopes. Remove confirmed ineligible declarations with evidence. Give the reason, including when the owner states no qualifying fact or rule. Never change valid binding style merely to meet a preference.

## Consolidate context

Consolidation authorizes lossless deduplication. Preserve unique meaning and seek separate approval for discretionary trims or restructuring. On explicit consolidation, identify every fact, rationale, decision, unresolved boundary, relationship and consumer before writing. Use one needed content-free inventory and each exact in-scope canonical document once with necessary bounded pages. Distinguish exact duplication, overlapping owners, intentional repetition, verified supersession and unresolved conflict. Similar wording is not enough to prove duplication. Keep current truth, plans, history, accepted rationale, and unresolved state distinct. Move unique truth to its established owner, preserve useful repetition and unresolved differences, and update manifest paths, links and direct consumers together. A limit or consequential authority conflict stops the scoped work, without rewriting its ambiguity. When claims conflict, ask which is in force today or whether one describes a proposed or future state.

Keep consolidation in canonical context. Implementation, tests, history, generated evidence and protected instructions stay out unless independently authorized. Verify changed owners and consumers preserve all distinct meaning, run affected checks and validate. Report the requested scope, consolidation, authority, conflicts, links and coverage.

## Warnings and acceptance

Confirm errors and unchecked binding evidence independently of warnings. Offer to fix a warning. Offer acceptance of its exact `code`, `subject`, and `qualifier` only when the CLI reports `acceptable: true` and the other eligibility rules hold. The developer supplies the reason. For integration only offer acceptance for shared, Git-tracked AGENTS.md or CLAUDE.md instruction subjects, including tracked `.claude/CLAUDE.md`. An ignored file, local-only `CLAUDE.local.md`, or unproven tracking gets a fix or exact handoff. Establish tracked status with host Git evidence or the Fix helper. The link warning qualifier is its reported reason; acceptance is limited to that reason.

Use `acceptedWarnings` only with explicit developer approval and their reason. Validate once after writing it. Remove acceptance when requested or when repaired; review `MOLDEA_ACCEPTANCE_UNMATCHED` against the completed diagnostics. Acceptance has no effect on an unchecked connection.

## Own the README markers

The owned region is strictly between `<!-- moldea:start -->` and `<!-- moldea:end -->`. Only a changed hunk intersecting owned content is direct moldea relevance. README edits outside the region stay with the host. For Initialize or an authorized Fix, use the bundled managed README writer. It is authoritative for the explanatory text and canonical link, preserves outside bytes, and refuses a malformed region. Keep ordinary activation in AGENTS.md and detailed context in its actual owners.
