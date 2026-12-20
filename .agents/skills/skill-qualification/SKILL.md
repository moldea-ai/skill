---
name: skill-qualification
description: Use in this repository for semantic evaluation, diagnostics, official recording, skill release qualification, qualification planning, and release evidence.
metadata:
  internal: true
---

# Qualify a skill release

Use [Semantic evaluation](../../../docs/semantic-evaluation.md) for evaluator mechanics. Plans that include qualification follow this workflow without defining their own stop or retry rules.

1. **Freeze inputs.** At no stage does a result authorize edits to `moldea/`, `docs/`, case prompts, fixtures or grading criteria. Only the plan supplies planned skill changes. Include suspected skill or test defects in the report and wait for the developer’s decision.
2. **Run to completion.** Run the whole selection with the evaluator’s confirmations and applicable failure limit. Use `--max-public-failures` only for official recording. Never interrupt a run because of a finding. A run ends early only if the evaluator stops it or infrastructure fails.
3. **Report once.** After the run, list all unresolved cases in one report. For each, give the agent’s actions, trial verdicts, the skill line followed or missed, the previous release result, a suggested cause (the test contradicts the skill text, an old limitation, a skill defect or a harmless miss) and a recommendation. Then stop.
4. **Apply only decisions.** The developer decides each case. Apply only those decisions, rerun only affected cases and record every decision in the [audit](../../../src/semantic/audit.md). For an accepted known limitation, remove the case and its dependent references, preserve the history and add one line under “Removed cases” with the case ID, what fails and the last evidence ID.
