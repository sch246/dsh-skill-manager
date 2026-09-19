/** Copy dictionaries for the skill management Settings section and hero seat. */

/** Simplified Chinese dictionary and key source of truth. */
export const zh = {
  nav: '技能',
  loading: '正在读取技能…',
  error: '暂时无法读取技能。',
  retry: '重试',
  search: '搜索技能',
  catalog: '技能列表',
  empty: '暂无技能。',
  emptySearch: '没有匹配的技能。',
  enabledTag: '已启用',
  disabledTag: '已禁用',
  toggleAria: '切换启用状态',
  seatLabel: '会话开始时注入技能目录',
  seatHint: '关闭后，技能目录会在后续步骤注入',
  seatError: '暂时无法读取或保存目录选项。',
} satisfies Record<string, string>

/** Skill manager locale key union. */
export type SkillManagerLocaleKey = keyof typeof zh

/** English dictionary checked against the Chinese key set. */
export const en = {
  nav: 'Skills',
  loading: 'Reading skills…',
  error: 'Skills are temporarily unavailable.',
  retry: 'Retry',
  search: 'Search skills',
  catalog: 'Skills',
  empty: 'No skills are available.',
  emptySearch: 'No matching skills.',
  enabledTag: 'Enabled',
  disabledTag: 'Disabled',
  toggleAria: 'Toggle',
  seatLabel: 'Inject the skill catalog at session start',
  seatHint: 'When off, the catalog is injected on a later step',
  seatError: 'The catalog preference could not be read or saved.',
} satisfies Record<SkillManagerLocaleKey, string>
