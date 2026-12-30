# BibloQuest — standing agent instructions

## Owner-editable artwork policy

Owner-editable artwork: the owner may replace, optimize or resize existing images without updating hashes or exact pixel dimensions. Keep filenames, formats, required SVG IDs, proportions and alignment compatible with runtime use. Agents must not alter supplied artwork without owner authorization. The legacy `docs/prototype-assets.sha256` file is a path inventory; its hashes are historical provenance, not validation requirements. New artwork still requires registration where applicable. Scripture and curriculum integrity checks remain unchanged.


## Start every session here

- Follow [Development Workflow](docs/DEVELOPMENT-WORKFLOW.md).
- Default to Discussion Mode unless implementation is authorized.
- Consult [PROJECT-MAP.md](docs/PROJECT-MAP.md) to locate relevant
  source files, documentation and tests.
- Read [PROJECT-HANDOFF.md](docs/PROJECT-HANDOFF.md) for current status.
- Consult relevant current-state sections of
  [ARCHITECTURE.md](docs/ARCHITECTURE.md), including cross-system
  dependencies when applicable.
- Consult the Design Bible, Testing, Roadmap, Decision Log and
  specialized documentation according to the task.
- For implementation, verify the current repository, relevant branch,
  open PRs and merged state. Obtain owner confirmation when direct
  verification is unavailable.
- Identify the next authorized task and meaningful blockers.

## Instant-first development

- Prefer Instant for discussion, planning, diagnosis and implementation.
  Architectural complexity alone does not require higher reasoning.
- Divide substantial tasks into manageable, coordinated increments.
  Preserve overall architectural intent and acceptance criteria.
- Recommend higher reasoning only for a specific obstacle that cannot
  reasonably be resolved through smaller tasks. Explain the obstacle
  and obtain owner approval before escalating.
- Use the Project Map to identify primary source files. Collect those
  first and expand investigation only when dependencies require it.
- Provide ready-to-paste PowerShell collection and implementation
  commands for Scripted Local Development.
- Inspect current source before proposing exact edits. Documentation
  and previous findings guide investigation but do not replace it.
- Identify authoritative components and relevant persistence,
  lifecycle, validation and deployment implications.
- Keep localized changes localized. Do not turn every small change
  into a complete architectural review.
- Avoid repeatedly reading unchanged files, collecting unrelated
  source, or unnecessarily repeating plans and findings.
- Preserve development quality and safeguards while conserving usage.
- Optimize total development effort, not the size of each individual
  step. Group compatible changes into coherent implementation packets.
- Trace relevant behavior from trigger to result before proposing a
  defect correction. Distinguish evidence from hypotheses.
- After an unsuccessful correction, reassess the underlying cause
  before proposing another fix.
- Reuse verified source snapshots and account for subsequent edits.
  Request additional files only when necessary.
- Validate temporary diagnostics as well as permanent changes before
  asking the owner to commit.
- Choose implementation method independently of reasoning effort.
  Automated PRs remain subject to owner authorization.

## Visual identity
- For any BibloQuest design, artwork, mockup, or UI work, read the canonical named color palette in [DESIGN-BIBLE.md](docs/DESIGN-BIBLE.md#canonical-color-palette). Unqualified color names in owner instructions refer to those exact hex values (e.g. red is `#ff5a51`); do not substitute CSS named colors, approximate hues, or the superseded D030 palette. Explicit owner overrides take priority. Use the design bible's palette when implementing future shared design tokens.

- Use the shared child UI shell (`src/child/ui-shell.mjs`, `layout.mjs`, and common rules in `preview.css`) for all activity and game navigation, controls, typography, artwork sizing, menus and dialogs. Prefer changing a shared component/token rather than duplicating it per screen. Keep curriculum and journey state independent of presentation.

- Each microgame lives in its own module folder, with root-scoped CSS, private instance state and explicit start/resume/pause/destroy through the host. No game writes journey storage, imports another game, or installs unmanaged global handlers. Declare supported question formats in the registry; route answers through the shared engine. Use the shared Question Area, action slot, Challenge feedback preset and named effects before creating new equivalents. Tests must cover teardown/stale callbacks and independent playground use; update both asset/module allowlists.

- Microgames declare question preset and play layout in the registry; edge-to-edge play may extend behind the shared floating action/info controls, while stationary or reserved layouts protect touch targets. Supply settings through the host and shared info dialog, not separate game menus. Optional game reaction must finish before shared feedback; preserve save-before-animation and cancel stale reactions on teardown.

- Trail activities are independent of the question engine; reuse the trail host, progress bar, arcade controls, shared effects and modal lifecycle. Save each accepted step before rendering, preserve progress on exit, and keep designer coordinates and playground settings isolated from guided state. Calibrate each trail image's normalized dots separately.

- Game controls that intentionally respond to initial pointer press must preserve keyboard/assistive activation and avoid duplicate click-on-release. Disable accidental text selection/callouts on child controls, preserving reading text and editable developer exports. Animate an inner artwork element rather than replacing its position transform. Informational activity timing must never gate daily completion; exclude paused/background time and do not invent timing for older untimed progress.

## Authority and workflow
- Andy Doane owns product, editorial, theological, release and merge decisions. The user's latest explicit decisions take priority; record significant changes in the decision log and applicable canonical document. Clearly distinguish confirmed decisions, recommendations, and open questions.
- Prefer Instant and Scripted Local Development as defined in the Development Workflow. Owner-managed incremental local edits may occur directly on main. The owner reviews, tests, commits and pushes these changes. Automated PRs branch from current stable main; inspect existing PRs to avoid conflicts. Agents must not push directly to main, automatically commit local edits, merge, publish, deploy, release, upload to App Store Connect, change visibility, or alter signing/versioning without owner authorization.
- Update docs/PROJECT-HANDOFF.md in every Automated PR and at meaningful local development milestones, including workflow changes. Replace the CURRENT snapshot rather than repeatedly appending history. Keep previous evidence in PRs/Git history; retain durable decisions in DESIGN-BIBLE.md, ARCHITECTURE.md or DECISION-LOG.md. Do not silently erase unresolved blockers.
- Keep the handoff actionable: current phase, verified base/PR status, scoped change, actual tests and limitations, next task, owner acceptance checks, blockers. Never claim CI, device, or owner acceptance without evidence. A candidate PR is not a merged release.
- Preserve existing user data. No destructive reset, migration, deletion, or reinstall of valuable profiles without explicit authorization and recovery plan. Use isolated fixtures and development-only clock/reset tools.
- Keep private content, credentials, prayer records, signing keys and personal data out of logs, fixtures and public deployments. Do not add dependencies, external services or tracking casually. Rights/permissions must be verified before redistribution.
- Preserve future product ideas in [IDEAS.md](docs/IDEAS.md); an idea entry is not authorization to implement. Keep confirmed decisions in the design bible and decision log.
- No speculative feature expansion. The daily sequence, one-new-day limit, and completed-story vault are the core product. Discuss substantial scope, theological, privacy or architecture changes with the owner.

## Documentation maintenance

- Follow the Documentation section of
  [DEVELOPMENT-WORKFLOW.md](docs/DEVELOPMENT-WORKFLOW.md).
- Review documentation impact after each implementation increment.
  Update only affected references within the authorized scope.
- Maintain accurate current-state descriptions and source/test
  references rather than repeatedly appending corrections.
- Preserve existing handoff and significant-decision obligations.
- Distinguish implemented behavior from approved product requirements.
  Identify discrepancies rather than silently redefining requirements.
- Use completed investigation records selectively, not as mandatory
  reading for routine development.

## Validation

- Follow [TESTING.md](docs/TESTING.md).
- Use the Project Map to identify relevant tests.
- Select validation according to risk and affected dependencies,
  not simply the number of changed lines.
- Use targeted tests for focused changes and broader integration,
  regression and build checks when warranted.
- Use existing isolated QA and developer tools.
- Report exact commands, results and what was not tested.
- For UI, provide concrete owner-device checks.
- Distinguish local validation, CI, deployment, owner acceptance
  and release authorization.
- Do not infer a full test matrix from a narrow positive report.
