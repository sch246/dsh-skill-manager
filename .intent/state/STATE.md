# dsh-skill-manager state

## Map entry

Use the [installation and maintenance route](#installation-and-maintenance-route) and [removal route](#removal-route) for the selected deployment. The existing protocol 0.2 selection remains unchanged.

## Intent

Provide Skill enablement as one uninstallable external DeepSeek Harness plugin rather than permanent local Harness commits.

The plugin owns one settings-backed disabled-skill authority. A disabled skill is neither model-invocable nor user-invocable; re-enabling restores the winning provider's policy. `/skills` and the Web settings surface are write faces over the same authority. The management list shows all registered skills across global and scoped provider layers without changing their providers.

For a blank session, the Web hero offers a choice to inject the skill catalog on its first model step. The newest logged choice wins. Disabled-at-start suppresses only the initial publication; a later model step may publish the catalog. Once a turn has started, the choice no longer changes that session.

The browser half mounts this package's generated Remote contribution through the Host's generic Client Remote capability. Harness must not statically import this package's Remote or contain this package in official base or Web bundle manifests.

## Workspace entry and path migration

The repository root is a private development workspace. The installable package is [packages/dsh-skill-manager](../../packages/dsh-skill-manager/package.json); `.intent/`, scripts and documentation remain repository-owned. The package identity is `@deepseek-ai/dsh-skill-manager` and its Bundle row is `dsh-skill-manager`; adding the repository root is not equivalent.

`node scripts/plugin.mjs setup`, `inspect`, and `remove` inspect without mutation. `setup --install` and `remove --remove` select the operations below. Optional Bash wrappers keep the same defaults; the Node entry does not invoke Bash. No script restarts a service.

`DSH_CHECKOUT=/absolute/harness node scripts/build.mjs build` builds only this package; `typecheck` checks both compiler faces. Both commands emit this package's Host declarations and generate its Remote before checking Client, so neither relies on a retained Remote declaration from an earlier source revision. Install TypeScript 5.9.3 and tsdown 0.22.14 in the private workspace, or select an existing installed tools directory with `DSH_BUILD_TOOLS=/absolute/node_modules`. Build scripts invoke Node directly, never install tools, and create only local dependency directories with leaf links. Host dependencies are linked at the installable package's own `node_modules`, ahead of inherited resolution; its DSH peers require at least `0.1.6-alpha.2` and development dependencies pin that target. The `harness` link supplies the selected base compiler configs, compiler project references and Typert generator. The workspace records pnpm 10.17.1 for deliberate dependency management.

## Installation and maintenance route

From this repository root, select the actual Host checkout, Home and profile; all three must be explicit for installation or removal. Inspect its revision, local changes, existing Skill-manager registrations and historical Git-private receipt. The selected Host must provide `setInvocationOverrides()`, `listAll()`, `skills/initial-catalog`, ignorable Session events, Session projections, `conversation.hero.controls` with `session-maybe` scope, the settings section slot, generic Client Remote mounting, and external Typert project references. The source integration target is `0.1.6-alpha.2` with those interfaces; a version number alone is insufficient evidence. Build Host declarations and artifacts through that checkout's own workflow, then build the plugin explicitly before setup.

```sh
DSH_CHECKOUT=/absolute/harness DSH_HOME=/absolute/dsh-home DSH_PROFILE=web node scripts/plugin.mjs setup --install
```

[Setup](../../scripts/plugin.mjs) reports the current installation records and any historical `dsh-skill-manager.patch-state` receipt, checks that the package's exported `lib/` artifacts exist, then runs the selected checkout's built CLI to add the package path. It does not run a build; artifact presence does not establish freshness or acceptance. Historical receipts remain inspection evidence and neither block a profile-only transaction nor authorize source reversal. Any historical source cleanup requires a separate ownership review under the current task's authority. Setup does not modify Host source, shared catalogs or Host artifacts.

After profile mutation, setup verifies the dependency, profile lockfile, resolved package and `dsh.profile.bundles` agree and resolve to this candidate. Check composed config separately for one row. A failed profile operation or consistency check requires inspection and repair before activation. Do not add fallback registrations to make a failed build load.

On a changed Host, inspect the listed interfaces and adapt the plugin's consumers. The plugin remains the sole disabled-skill settings, command and management-UI owner; the presence of generic Host interfaces does not transfer that product responsibility. Provider discovery, filesystem access, registry resolution and model catalog rendering remain with Harness. If an interface is missing, report the exact missing capability before selecting any Host adaptation; the installer carries no source patch.

For the affected install or repair, build through the route above, then verify one served `skillManager/catalogAtStart` owner and cold loading in an isolated deployment. Rebuild stale Host artifacts through the selected Host's workflow when separately authorized; the [stale-artifact evidence](../logs/2026-08-27-stale-api-remotes-artifact.md) explains why source-only uniqueness is insufficient. Observe settings and `/skills` agreement, disabled/re-enabled invocation and first-turn catalog timing against Acceptance. The hero control consumes its slot's standard `sessionId` and `useSession`; include main and embedded Conversations, no Session, Session switching and failed preference requests in the observation. A map-only edit needs link/JSON checks, not a live reinstall.

## Removal route

```sh
DSH_CHECKOUT=/absolute/harness DSH_HOME=/absolute/dsh-home DSH_PROFILE=web node scripts/plugin.mjs remove --remove
```

[Removal](../../scripts/plugin.mjs) removes the package through the selected CLI and verifies that its dependency, root lock importer and Bundle entry are absent. An unreferenced `node_modules` link may remain after pnpm removes a local dependency; inspection reports that residual entry and whether it still resolves, without treating it as profile membership or deleting it. The composed config must omit the package, and custom direct imports need separate review. Removal preserves Host source, generated catalogs, shared capabilities and historical patch receipts. Any historical source cleanup is a separate ownership-reviewed operation. Verify the plugin's settings/command/UI/Remote effects are absent and provider policy is restored after unloading, while preserving settings data and other contributions. Scripts do not restart the service; activation follows the current deployment authority.

## Realization ownership

- Product behavior, settings and command writes, Web surfaces, this package's build artifacts and Bundle contribution, setup and uninstall procedures belong to this package's realization.
- Harness retains only the minimum generic capabilities needed to express the desired behavior. The exact adaptation mechanism is realization-level evidence rather than intent.
- Shared generated catalogs and Host artifacts belong to the Host build workflow, not this installer.
- When a target Harness compiles client interfaces into separate declaration artifacts, build the current Host interfaces before compiling this package's browser contribution. This package then generates its own Host and Remote declarations before Client compilation.
- Every realization must leave one Skill-manager behavior owner and one settings authority. Compatibility mirrors, fallback registration, static package-specific Remote imports, and second settings write paths are invalid.
- The immutable candidate 1 bundle remains historical extraction evidence after this state revision; it does not claim applicability to the current target.

## Acceptance

- Recompose the plugin against the selected clean Harness target without moving Skill-manager product ownership into Harness or carrying the alpha.2 patch forward as the design basis.
- Installation leaves exactly one served Skill-manager Remote owner, and a cold browser load completes without plugin loader failure.
- Installation completes from the selected clean Harness target with declarations and artifacts built from the selected sources.
- On the user's real machine, settings and `/skills` read and write the same disabled-skill authority; a disabled skill is unavailable to both model and user invocation, and re-enabling restores provider policy.
- On the user's real machine, a blank session records and honors the newest catalog-start choice with the stated first-turn timing.
- Uninstall removes only this package's owned effects and preserves unrelated target changes.

Build and typecheck establish mechanical completeness; evaluate the deployed behavior against Acceptance.

## Constraints and permissions

- Local source adaptation, building, catalog regeneration, profile installation and activation require the authority of the current task; this map does not grant it to a later operation.
- Do not publish, push, choose a new license, restart `dsh-web`, or mutate a remote without explicit authority.
- Do not treat build success, structural validation, profile registration, or absence of loader errors as acceptance of user-visible behavior.
- Do not keep a compatibility mirror, fallback, static Remote import, or second settings write path after cutover.

## Non-goals

- A general Skill registry redesign, generic package manager, or package-specific Remote registry parallel to the Host's generic Client Remote capability.
- Preserving the five extracted commits on an active Harness branch or treating their exact implementation as current intent.
- Owning generated catalogs or unrelated sidebar, preset, warm-minimal, settings, documentation, or workspace changes.

Default inspection compares the selected profile dependency with its exact root lock importer, checks the installed package realpath and identity and the Bundle count, and reports any patch receipt summary. Installation consistency and matching this candidate package path are separate observations. Missing target variables report not-inspected; the lock reader uses the selected checkout CLI's installed js-yaml dependency.
