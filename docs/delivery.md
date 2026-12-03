---
title: Task delivery
navigationTitle: Task delivery
description: Source integration, maintainer release stops and live delivery verification.
section: reference
order: 195
---

# Task delivery

Default stop: `development`.

Stops run in this order; reaching a later stop includes earlier stops.

| Stop          | Operator |
| ------------- | -------- |
| `development` | agent    |
| `main`        | agent    |
| `release`     | agent    |

## development

Follow [testing](../testing/) and the [development workflow](../compatibility-and-local-tooling/#repository-development). Commit and push the reviewed task, merge into `development`, and confirm the remote branch contains its HEAD.

## main

`main` requires a pull request. Open one targeting `main` with the reviewed `development` changes. Verify the pull request checks, merge it, and confirm the resulting commit on remote `main`.

Follow the [website guide](https://github.com/moldea-ai/skill/blob/main/website/README.md) to verify the deployment for that exact commit. Check the live artifact when the website is affected.

## release

After integration to `main`, follow the release contract and evidence procedure. Publish the immutable version tag after conformance, identity, and installation checks pass. Verify the tag and official distribution bytes. The semantic claim follows the selected recording and its artifact identity. [Release contract](../release-evidence/#repository-release-preparation) and [evidence procedure](../release-evidence/).

## Verification and cleanup

Use fresh Git and remote reads to confirm committed/pushed HEAD and each required merge. Verify any publication or deployment at its procedure owner. Remove only task-owned temporary folders, worktrees, merged local/remote task branches and claims after confirming no active session uses them. Retain unique or dirty work and report the reason. A developer-operated or unverified remaining step means delivery is incomplete.
