/**
 * The new-session hero seat for the first-step skill-catalog choice: a
 * checkbox beside the agent-preset chip that records, while the session is
 * still blank, whether its first model step injects the skill catalog.
 *
 * The control disappears once a turn has run — the choice only ever governs
 * the first step, and a started session keeps the one it already ran.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { SessionId } from '@deepseek-ai/dsh-api-remotes/client'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import css from './styles.ts'

/** Registration-side Remote face used by the seat. */
export interface SkillCatalogStartSeatInjected {
  /** Read the blank session's current first-step choice. */
  read: (sessionId: SessionId) => Promise<boolean>
  /** Record a new choice; resolves `started` once the session is no longer blank. */
  set: (sessionId: SessionId, enabled: boolean) => Promise<'saved' | 'started'>
}

/** Full component props assembled by the hero slot renderer. */
export type SkillCatalogStartSeatProps =
  PropsRuntime<'conversation.hero.controls'>
  & PropsLocale<'settings.skillManager'>
  & InjectFace<SkillCatalogStartSeatInjected>

/**
 * Render the hero checkbox, or null when no blank session exists.
 * @param props - composed slot props.
 * @returns the preference control or retry action for this hero's blank Session.
 */
export function SkillCatalogStartSeat({ sessionId, useSession, read, set, t }: SkillCatalogStartSeatProps): ReactNode {
  const blank = useSession(session => session?.blank === true)
  return sessionId === undefined || !blank
    ? null
    : <CatalogChoice key={sessionId} sessionId={sessionId} read={read} set={set} t={t} />
}

type ChoiceState =
  | { status: 'loading' | 'error' }
  | { status: 'ready' | 'saving'; enabled: boolean }

/** One mounted session owns its pending reads and writes. */
function CatalogChoice({ sessionId, read, set, t }: SkillCatalogStartSeatInjected
  & PropsLocale<'settings.skillManager'> & { sessionId: SessionId }): ReactNode {
  const [state, setState] = useState<ChoiceState>({ status: 'loading' })
  const [request, setRequest] = useState(0)
  const live = useRef(false)

  useEffect(() => {
    live.current = true
    return () => { live.current = false }
  }, [])

  useEffect(() => {
    let active = true
    void read(sessionId).then(
      (enabled) => { if (active) setState({ status: 'ready', enabled }) },
      () => { if (active) setState({ status: 'error' }) },
    )
    return () => { active = false }
  }, [sessionId, read, request])

  if (state.status === 'error') return (
    <span className={css.failure}>
      <span role="alert">{t('seatError')}</span>
      <button type="button" onClick={() => { setState({ status: 'loading' }); setRequest(value => value + 1) }}>
        {t('retry')}
      </button>
    </span>
  )

  const toggle = (): void => {
    if (state.status !== 'ready') return
    const enabled = !state.enabled
    setState({ status: 'saving', enabled })
    void set(sessionId, enabled).then(
      (outcome) => {
        if (!live.current) return
        setState(outcome === 'saved' ? { status: 'ready', enabled } : { status: 'loading' })
      },
      () => { if (live.current) setState({ status: 'error' }) },
    )
  }

  return (
    <label className={css.seat} title={t('seatHint')} aria-busy={state.status !== 'ready'}>
      <input
        type="checkbox"
        className={css.checkbox}
        checked={'enabled' in state && state.enabled}
        disabled={state.status !== 'ready'}
        onChange={toggle}
      />
      <span>{t('seatLabel')}</span>
    </label>
  )
}
