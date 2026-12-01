import { CalendarBlank, CaretDown, CaretLeft, CaretRight, Clock } from '@phosphor-icons/react'
import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parse,
  setHours,
  setMinutes,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

type Mode = 'date' | 'datetime'
type Presets = 'past' | 'future' | 'none'

type Props = {
  id: string
  value: string
  onChange: (value: string) => void
  mode?: Mode
  presets?: Presets
  minYear?: number
  maxYear?: number
  placeholder?: string
  invalid?: boolean
}

const PATTERN: Record<Mode, string> = { date: 'yyyy-MM-dd', datetime: "yyyy-MM-dd'T'HH:mm" }
const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const QUICK_TIMES = ['08:00', '12:00', '18:00', '20:00']

const parseValue = (value: string, mode: Mode) => {
  if (!value) return undefined
  const date = parse(value, PATTERN[mode], new Date())
  return Number.isNaN(date.getTime()) ? undefined : date
}

const atTime = (day: Date, from?: Date) => setMinutes(setHours(startOfDay(day), from?.getHours() ?? 9), from?.getMinutes() ?? 0)

const pill =
  'inline-flex h-9 items-center rounded-full px-3.5 text-sm font-semibold transition-colors duration-150'

const selectClass =
  'h-10 appearance-none rounded-xl border border-line bg-surface px-3 pr-8 text-sm font-semibold text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15'

const SelectBox = ({ label, value, onChange, options }: { label: string; value: string | number; onChange: (v: string) => void; options: { value: string | number; label: string }[] }) => (
  <label className="relative inline-flex">
    <span className="sr-only">{label}</span>
    <select value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    <CaretDown weight="bold" className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink-faint" />
  </label>
)

export const DateField = ({
  id,
  value,
  onChange,
  mode = 'datetime',
  presets = 'none',
  minYear = new Date().getFullYear() - 5,
  maxYear = new Date().getFullYear() + 5,
  placeholder = 'Escolher data',
  invalid = false,
}: Props) => {
  const selected = parseValue(value, mode)
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(() => startOfMonth(selected ?? new Date()))

  const emit = (date: Date) => onChange(format(date, PATTERN[mode]))

  const pickDay = (day: Date) => {
    emit(mode === 'datetime' ? atTime(day, selected) : day)
    if (!isSameMonth(day, month)) setMonth(startOfMonth(day))
    if (mode === 'date') setOpen(false)
  }

  const pickPreset = (date: Date) => {
    emit(date)
    setMonth(startOfMonth(date))
  }

  const setTime = (hours: number, minutes: number) => emit(setMinutes(setHours(selected ?? new Date(), hours), minutes))

  const presetList =
    presets === 'past'
      ? [
          { label: 'Agora', date: () => new Date() },
          { label: 'Hoje cedo', date: () => setHours(startOfDay(new Date()), 9) },
          { label: 'Ontem', date: () => atTime(subDays(new Date(), 1), selected) },
        ]
      : presets === 'future'
        ? [
            { label: 'Hoje', date: () => atTime(new Date(), selected) },
            { label: 'Amanhã', date: () => atTime(addDays(new Date(), 1), selected) },
            { label: 'Em 1 semana', date: () => atTime(addWeeks(new Date(), 1), selected) },
            { label: 'Em 1 mês', date: () => atTime(addMonths(new Date(), 1), selected) },
          ]
        : []

  const days = eachDayOfInterval({ start: startOfWeek(month), end: endOfWeek(endOfMonth(month)) })
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i)
  const minuteOptions = Array.from({ length: 12 }, (_, i) => i * 5)
  if (selected && !minuteOptions.includes(selected.getMinutes())) minuteOptions.push(selected.getMinutes())
  minuteOptions.sort((a, b) => a - b)

  const dayLabel = selected ? format(selected, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR }) : placeholder
  const timeLabel = selected && mode === 'datetime' ? format(selected, 'HH:mm') : undefined

  return (
    <div className="grid gap-2">
      <button
        id={id}
        type="button"
        onClick={() => {
          if (!open && selected) setMonth(startOfMonth(selected))
          setOpen((o) => !o)
        }}
        aria-expanded={open}
        aria-invalid={invalid}
        className={cn(
          'flex min-h-12 w-full items-center gap-3 rounded-2xl border bg-surface px-4 py-2.5 text-left transition-[border-color,box-shadow] duration-150 focus:outline-none focus-visible:border-brand focus-visible:ring-4 focus-visible:ring-brand/15',
          open ? 'border-brand ring-4 ring-brand/15' : 'border-line',
          invalid && 'border-late',
        )}
      >
        <CalendarBlank weight="duotone" className="size-5 shrink-0 text-brand" />
        <span className={cn('flex-1 text-[0.95rem] first-letter:uppercase', selected ? 'font-semibold text-ink' : 'text-ink-faint')}>
          {dayLabel}
        </span>
        {timeLabel && (
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-sm font-bold text-brand tabular">
            <Clock weight="bold" className="size-3.5" />
            {timeLabel}
          </span>
        )}
        <CaretDown weight="bold" className={cn('size-4 shrink-0 text-ink-faint transition-transform', open && 'rotate-180')} />
      </button>

      {presetList.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {presetList.map((p) => {
            const date = p.date()
            const active = selected && (p.label === 'Agora' ? false : isSameDay(selected, date))
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => pickPreset(date)}
                className={cn(pill, active ? 'bg-brand text-white dark:text-brand-deep' : 'bg-surface-2 text-ink-soft hover:text-ink')}
              >
                {p.label}
              </button>
            )
          })}
        </div>
      )}

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0.5, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMonth((m) => addMonths(m, -1))}
                  className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
                  aria-label="Mês anterior"
                >
                  <CaretLeft weight="bold" className="size-4" />
                </button>
                <div className="flex flex-1 justify-center gap-2">
                  <SelectBox
                    label="Mês"
                    value={month.getMonth()}
                    onChange={(v) => setMonth(new Date(month.getFullYear(), Number(v), 1))}
                    options={Array.from({ length: 12 }, (_, i) => ({
                      value: i,
                      label: format(new Date(2026, i, 1), 'MMMM', { locale: ptBR }).replace(/^./, (c) => c.toUpperCase()),
                    }))}
                  />
                  <SelectBox
                    label="Ano"
                    value={month.getFullYear()}
                    onChange={(v) => setMonth(new Date(Number(v), month.getMonth(), 1))}
                    options={years.map((y) => ({ value: y, label: String(y) }))}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setMonth((m) => addMonths(m, 1))}
                  className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
                  aria-label="Próximo mês"
                >
                  <CaretRight weight="bold" className="size-4" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-7 text-center text-xs font-bold text-ink-faint">
                {WEEKDAYS.map((d) => (
                  <span key={d} className="py-1">
                    {d}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {days.map((day) => {
                  const isSelected = selected && isSameDay(day, selected)
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => pickDay(day)}
                      aria-pressed={!!isSelected}
                      aria-label={format(day, "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      className={cn(
                        'grid h-10 place-items-center rounded-xl text-sm font-semibold transition-colors tabular',
                        !isSameMonth(day, month) && 'text-ink-faint/50',
                        isSelected ? 'bg-brand text-white dark:text-brand-deep' : 'hover:bg-surface-2',
                        isToday(day) && !isSelected && 'ring-2 ring-brand/60 ring-inset',
                      )}
                    >
                      {format(day, 'd')}
                    </button>
                  )
                })}
              </div>

              {mode === 'datetime' && (
                <div className="mt-4 grid gap-2 border-t border-line pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mr-1 inline-flex items-center gap-1.5 text-sm font-semibold">
                      <Clock weight="duotone" className="size-5 text-brand" />
                      Horário
                    </span>
                    <SelectBox
                      label="Hora"
                      value={selected?.getHours() ?? 9}
                      onChange={(v) => setTime(Number(v), selected?.getMinutes() ?? 0)}
                      options={Array.from({ length: 24 }, (_, h) => ({ value: h, label: String(h).padStart(2, '0') }))}
                    />
                    <span className="font-bold text-ink-faint">:</span>
                    <SelectBox
                      label="Minutos"
                      value={selected?.getMinutes() ?? 0}
                      onChange={(v) => setTime(selected?.getHours() ?? 9, Number(v))}
                      options={minuteOptions.map((m) => ({ value: m, label: String(m).padStart(2, '0') }))}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_TIMES.map((t) => {
                      const [h, m] = t.split(':').map(Number)
                      const active = selected?.getHours() === h && selected?.getMinutes() === m
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTime(h, m)}
                          className={cn(pill, 'tabular', active ? 'bg-brand text-white dark:text-brand-deep' : 'bg-surface-2 text-ink-soft hover:text-ink')}
                        >
                          {t}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-4 h-10 w-full rounded-full bg-brand-soft text-sm font-bold text-brand hover:bg-brand-soft/70"
              >
                Pronto
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
