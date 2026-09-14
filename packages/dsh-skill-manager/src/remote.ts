/**
 * The `skillManager` Remote: management reads and writes for configuration
 * surfaces. Reads serve the invocation-neutral catalog with the disabled
 * state; writes commit through the settings seam or the session log, never
 * around it.
 * @module @deepseek-ai/dsh-skill-manager/remote
 */

import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-skill'
import type { Session } from '@deepseek-ai/dsh-session'
import type { ProjectionDefinition } from '@deepseek-ai/dsh-session-projection'
import { z } from 'zod'
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'
import type { SkillCatalogStartResult, SkillManagerList } from './types.ts'

declare module '@deepseek-ai/dsh-session/types' {
  interface SessionEventMap {
    /**
     * Blank-session choice; absent means publish on the first model step.
     * @mode emit
     * @param data - whether initial catalog publication is enabled.
     */
    'skill/catalog-at-start': { enabled: boolean }
  }
}

/** Capabilities the plugin body hands to the Remote instance. */
export interface SkillManagerRemoteDeps {
  /** Current resolved settings value. */
  readonly current: () => { readonly disabled: Readonly<Record<string, boolean>> }
  /** Persist one skill's disabled flag through the settings seam. */
  readonly setDisabled: (name: string, disabled: boolean) => Promise<void>
}

declare module '@deepseek-ai/dsh-session-projection/types' {
  interface SessionProjectionStateMap {
    skillManagerCatalogStart: { enabled: boolean; started: boolean; stepped: boolean }
  }
}

/** Logged catalog preference and immutable turn/step milestones, restored by the projection registry. */
export const catalogStartProjection: ProjectionDefinition<'skillManagerCatalogStart'> = {
  key: 'skillManagerCatalogStart',
  stateVersion: 0,
  stateSchema: z.object({ enabled: z.boolean(), started: z.boolean(), stepped: z.boolean() }),
  init: () => ({ enabled: true, started: false, stepped: false }),
  apply: (state, event) => {
    if (event.type === 'skill/catalog-at-start' && !state.started) return { ...state, enabled: event.data.enabled }
    if (event.type === 'turn/start' && !state.started) return { ...state, started: true }
    if (event.type === 'step/start' && !state.stepped) return { ...state, stepped: true }
    return state
  },
}

/**
 * Read required catalog state from the plugin's registered projection.
 * @param ctx - context containing the projection registry.
 * @param session - session whose choice is requested.
 * @returns the current choice and immutable milestones.
 */
export function catalogStartState(ctx: Context, session: Session) {
  const state = ctx.sessionProjections.stateOf(session, 'skillManagerCatalogStart')
  if (state === undefined) throw new Error('skill-manager: catalog projection is unavailable')
  return state
}

/** Management Remote addressed by `sessionId` for the per-session choice. */
export class SkillManagerRemote extends TypertRemoteService {
  /**
   * @param ctx - host-plane plugin context.
   * @param deps - settings read/write capabilities shared with the plugin body.
   */
  constructor(ctx: Context, private readonly deps: SkillManagerRemoteDeps) {
    super(ctx, 'skillManager')
  }

  /**
   * Serve the complete invocation-neutral catalog with current disabled state.
   * @returns sorted rows for every registered source across all registry layers.
   */
  @Remote('list')
  async list(): Promise<SkillManagerList> {
    const skills = await this.ctx.skills.listAll()
    const { disabled } = this.deps.current()
    return {
      skills: skills.map(skill => ({
        name: skill.name,
        description: skill.description,
        source: skill.source,
        provider: skill.provider,
        ...(skill.path === undefined ? {} : { path: skill.path }),
        disabled: disabled[skill.name] === true,
      })),
    }
  }

  /**
   * Fully disable or re-enable one skill. The settings commit applies the
   * invocation override and hot-reloads the session catalog.
   * @param name - kebab-case skill name.
   * @param disabled - `true` disables, `false` re-enables.
   * @returns the catalog after the committed change.
   */
  @Remote('setDisabled')
  async setDisabled(name: string, disabled: boolean): Promise<SkillManagerList> {
    await this.deps.setDisabled(name, disabled)
    return this.list()
  }

  /**
   * Read the session's first-step catalog choice, newest event winning.
   * @param session - exact live session resolved from the wire identity.
   * @returns whether the first step injects the catalog; `true` while unset.
   */
  @Remote('catalogAtStart')
  catalogAtStart(session: Session): boolean {
    return catalogStartState(this.ctx, session).enabled
  }

  /**
   * Record whether this session's first model step injects the skill catalog.
   * Allowed only while the session is blank; the newest choice wins and a
   * started session keeps its already-run first step.
   * @param session - exact live session resolved from the wire identity.
   * @param enabled - whether the first step injects the catalog.
   * @returns the recorded choice, or `started` when a turn already ran.
   */
  @Remote('setCatalogAtStart')
  setCatalogAtStart(session: Session, enabled: boolean): SkillCatalogStartResult {
    if (catalogStartState(this.ctx, session).started) return { outcome: 'started' }
    session.append('skill/catalog-at-start', { enabled }, { ignorable: true })
    return { outcome: 'saved', enabled }
  }
}
