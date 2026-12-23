---
title: Keep your context healthy
navigationTitle: Keep context healthy
description: Five short prompts that help your coding agent find missing project context and propose what to save.
section: workflows
order: 75
---

# Find what your context is missing

Coding agents miss things, and some decisions never make it into the code. A short prompt at the right moment brings that context into `moldea`.

Copy a prompt and change the details to match your project. Review what the agent proposes, then tell it what to save.

## An area is new or its context is thin

```text
Help moldea learn the billing area.
```

The agent reads the area and asks up to five questions with proposed answers. Reply **yes** to accept them all, answer by number, or **skip**.

## The agent got something wrong

```text
You missed that refunds need approval. Propose what moldea should remember.
```

A mistake often points to a rule nobody wrote down. Say what the agent missed.

## You finished a big piece of work

```text
Did we decide anything moldea should remember?
```

Ask in the same conversation, while the agent still has the reasons behind your choices.

## You have a policy or a brief

```text
Propose what moldea should keep from docs/refunds.md.
```

The agent picks out the rules that matter. Your document stays the place for the supporting detail.

## You don't know where to start

```text
Which areas does moldea not cover yet?
```

Pick the area where a mistake would cost the most, then ask the agent to help `moldea` learn it.

## Keep it small

Save a rule when an agent reading only the code could get it wrong and the mistake would matter. Leave out how a screen looks or how the code works today. It's fine if there's nothing to add. See [what belongs in context](/docs/continuous-maintenance/#what-belongs-in-context).

These prompts look for what's missing. To correct what's already saved, run [Fix moldea](/docs/check-fix-validate/#fix-a-project) routinely and after large changes.
