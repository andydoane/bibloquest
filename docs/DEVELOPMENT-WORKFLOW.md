# BibloQuest — Usage-Efficient Development Workflow

## Objective

Maximize high-quality development while conserving the owner's ChatGPT
usage. Preserve established design, architecture, theology, accessibility,
privacy, saved progress and testing requirements.

The owner can edit files in VS Code, use GitHub Desktop, run terminal
commands and test on physical devices.

## Working modes

### Discussion — default

Brainstorm, review designs, develop content, diagnose issues and plan
features. No repository modifications or PRs without authorization.
Prefer Instant for discussion, diagnosis and planning, including architectural planning.

### Scripted Local Development — preferred implementation method

Use Instant whenever practical. Break larger features into manageable,
coordinated implementation steps rather than automatically escalating
to higher reasoning levels.

Follow this workflow:

1. Discuss: agree on scope, behavior and acceptance criteria.
2. Collect: provide PowerShell ZIP commands for relevant source files.
3. Plan: divide implementation into manageable, testable steps.
4. Apply: provide ready-to-paste PowerShell scripts for local changes.
5. Test: provide exact commands and owner-device checks.
6. Review: owner inspects changes in GitHub Desktop.
7. Commit: owner commits and pushes after satisfactory validation.

Repeat Apply and Test as needed before committing.

Script safety requirements:

- Verify existing source against current files before preparing edits.
- Use exact literal replacements rather than regex substitutions.
- Require each expected passage to match exactly once.
- Validate all planned replacements before writing any files.
- Stop on unexpected source content rather than guessing.
- Preserve source encoding and line endings.
- Identify affected files and explain intended changes.
- Never automatically commit, push, merge or deploy.
- Provide rollback guidance and relevant validation commands.

The owner may work directly on main for incremental local development.
Pull current changes first and review outstanding edits before applying
scripts. Use feature branches when complexity or risk warrants isolation.

### Local Edit — manual alternative

Use for wording, CSS, artwork, configuration and small isolated code edits.
Provide:

1. Exact repository-relative file path.
2. Exact existing code to find, verified against the current file.
3. Complete replacement or insertion, with no omitted code.
4. Additional file changes, if needed.
5. Specific testing instructions and expected results.
6. Suggested commit summary and rollback guidance when appropriate.

Group compatible edits. Never fabricate existing code or rely exclusively
on line numbers. Prefer scripted edits when manual editing becomes tedious.

### Automated PR — requires owner authorization

Use when Scripted Local Development is insufficient or when the owner
prefers automated implementation. Consider this mode for complex
architecture, persistence, progression and difficult bugs.

Automated PR development does not automatically require higher
reasoning effort. Prefer Instant and manageable increments.

Recommend escalation only when a specific obstacle cannot
reasonably be resolved through smaller tasks. Explain the obstacle,
recommend the lowest sufficient reasoning level and obtain owner
approval before escalating.

Finalize important decisions before implementation. Make focused changes,
reuse shared components, preserve compatibility and run relevant tests.
Avoid speculative features, unrelated refactoring and additional PRs for
trivial adjustments. Owner retains merge authority.

### Testing

Prefer owner-device testing for visual appearance, animation, responsive
layout and interactions. Provide exact screens, actions, expected results
and potential regressions.

Use existing test clock, isolated QA journey and playground tools.
Owner testing does not replace necessary automated logic tests.

## Usage efficiency

- Default to Instant for discussion, planning and local implementation.
- Architectural complexity alone does not justify escalation.
- Prefer smaller, coordinated tasks before higher reasoning.
- Explain any specific obstacle and obtain owner approval before
  escalating, consistent with AGENTS.md.
- Classify substantial tasks by mode and scope, not every follow-up.
- Read relevant sections and files rather than entire repositories.
- Avoid repeatedly retrieving unchanged files during a session.
- Use targeted searches and tests during development.
- Let existing GitHub Actions perform required comprehensive checks.
- Report pending CI honestly; owner checks results after pushing local
  main changes or before merging an Automated PR.
- Avoid unnecessary automated browser testing and image generation.
- Resolve meaningful ambiguities before implementation.
- Stop when the requested work and necessary validation are complete.
- Keep communication concise without shortening necessary code or tests.

## Documentation

Documentation should make future development easier without
creating unnecessary maintenance or context consumption.

### Selective reading

Read AGENTS.md first.

Use PROJECT-MAP.md to locate relevant source files,
documentation and tests.

Consult PROJECT-HANDOFF.md for current development status.

Read relevant sections of ARCHITECTURE.md, DESIGN-BIBLE.md
and TESTING.md according to the task.

Use the current-state architecture and dependency reference
to identify affected systems during planning.

Consult historical documentation only when its rationale
or implementation details are relevant.

Do not require a complete documentation reread for every
development task.

Documentation guides investigation but does not replace
inspection of current source code.

### Documentation responsibilities and update triggers

| Document | Responsibility | Update when |
| --- | --- | --- |
| AGENTS.md | Standing agent instructions | Instructions or safeguards change |
| PROJECT-MAP.md | Task-to-source and test lookup | Paths, responsibilities or test references change |
| ARCHITECTURE.md | Implemented system behavior | Interfaces, behavior or dependencies change |
| DESIGN-BIBLE.md | Approved product and visual requirements | Requirements change |
| TESTING.md | Validation and acceptance guidance | Procedures or acceptance requirements change |
| PROJECT-HANDOFF.md | Current development status | Meaningful milestones, blockers or status change |
| DECISION-LOG.md | Significant decision rationale | Significant decisions are made |
| DEVELOPMENT-WORKFLOW.md | Collaboration and implementation process | Development procedures change |
| IDEAS.md | Future product ideas | Ideas need recording |

Specialized curriculum, Scripture, artwork and editorial
documents remain authoritative within their respective scopes.

An idea is not authorization to implement.

### Maintenance principles

- Update only documentation affected by the change.
- Maintain one authoritative location for each type of information.
- Replace outdated current-state descriptions rather than
  repeatedly appending corrections.
- Reference other documents instead of duplicating lengthy material.
- Preserve significant decisions and useful historical rationale.
- Use Git history for superseded implementation details.
- Clearly distinguish implemented behavior, approved requirements,
  proposed features and unresolved questions.
- Do not silently remove unresolved blockers.
- Keep source paths and test references accurate.
- Do not document unverified behavior as established fact.

Source code establishes actual implementation behavior.
Canonical product documents establish approved requirements.

If implementation and requirements disagree, identify the
discrepancy and consult the owner when a decision is needed.
Do not silently redefine requirements to match the code.

### Proportional maintenance

Small visual adjustments and isolated bug fixes may require
no durable documentation changes when existing descriptions
and requirements remain accurate.

Examples of changes requiring investigation:

| Change | Likely affected documentation |
| --- | --- |
| Isolated CSS correction | None unless requirements change |
| Source module rename | Project Map |
| Shared UI interface change | Architecture, Project Map |
| Devotional activity order | Architecture, Design Bible, Testing |
| New Challenge game | Project Map, Architecture, Testing |
| Persistence redesign | Architecture, Testing, Decision Log |
| New playable story | Architecture, Project Map, Testing |
| Approved visual requirement | Design Bible |
| Development workflow change | Development Workflow, Agent Instructions as applicable |

These examples are conditional, not mandatory update sets.

Existing handoff and significant-decision requirements
continue to apply.

### Implementation review

At the end of each implementation increment, determine
whether documentation remains accurate.

For an isolated change, a brief conclusion is sufficient:

Documentation impact: None. Existing references remain accurate.

When documentation changes are needed, identify the affected
documents and update the relevant passages within the
authorized implementation scope.

Do not automatically expand a small implementation task
into a comprehensive documentation review.

If a documentation correction is outside the authorized
scope, identify it for a subsequent owner-approved task.

### Project handoff

Update PROJECT-HANDOFF.md in every Automated PR and at
meaningful local development milestones.

Keep the handoff a concise current snapshot containing:

- Current development phase and verified repository status.
- Recently completed meaningful changes.
- Actual validation results and limitations.
- Outstanding owner acceptance.
- Current blockers.
- Next recommended task.

Replace outdated status rather than repeatedly appending
development history.

Distinguish local validation, CI, deployment, owner acceptance
and release authorization.

Never infer acceptance or successful validation.

### Completed investigation records

INSTANT-READINESS-AUDIT.md records the investigation that
established the current architecture and project map.

Maintain its tracker until the audit is complete.

After completion, retain it as a historical investigation
record rather than an actively maintained architecture guide.

Future implementation changes should update the appropriate
canonical documents, not rewrite completed audit findings.

Consult the audit selectively when deeper historical
investigation details are useful.

## Quality and review

Usage conservation never justifies skipping required validation, weakening
accessibility or privacy, breaking saved progress, guessing at current code,
or claiming unperformed tests passed.

Owner-managed incremental local development may occur directly on main.
Use feature branches for Automated PRs and higher-risk changes requiring
isolation. The owner controls commits, pushes, merging and publication.
Test before pushing because main may trigger deployment.
Report actual validation and outstanding limitations.

Start a fresh development chat when the current history is no longer
helpful. Resume using AGENTS.md, the current handoff and relevant files.
