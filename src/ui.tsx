import { useEffect, useRef, useState, ReactNode } from 'react'
import { Modal, Pagination } from 'antd'
import purpleDna from './assets/dna/clients.png'
import coralDna from './assets/dna/debtors.png'
import tealDna from './assets/dna/debt.png'

const paths: Record<string, string> = {
  search: 'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
  plus: 'M12 5v14M5 12h14',
  users:
    'M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q6 3 0 6M18 14q4 1 4 6',
  home: 'M3 21h18M5 21V4h10v17M15 10h5v11M9 8h2M9 12h2M9 16h2',
  layers: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  card: 'M2 5h20v14H2zM2 10h20M6 15h3',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20V7',
  net: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  x: 'M5 5l14 14M5 19L19 5',
  pin: 'M19 10q0 5-7 12-7-7-7-12a7 7 0 0 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  edit: 'M15 5l4 4M3 21l5-1L21 7l-4-4L4 16z',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
  filter: 'M3 5h18l-7 8v6l-4 2v-8z'
}
export function Icon({ name }: { name: string }) {
  return (
    <svg
      className="glyph"
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
export function Mark({ name }: { name: string }) {
  return (
    <span className="mark">
      <Icon name={name} />
    </span>
  )
}
export function Avatar({ name = '', index = 0 }: { name?: string; index?: number }) {
  return (
    <span
      aria-hidden
      className="avatar"
      style={{ background: ['#e3efff', '#ffe4d5', '#eae3ff', '#d5f3e7', '#f9deea'][index % 5] }}
    >
      {(name || '')
        .trim()
        .replaceAll('«', '')
        .split(/ +/)
        .slice(0, 2)
        .map((s) => s[0])
        .join('')}
    </span>
  )
}
export function Header({ title, children }: { title: string; children?: ReactNode }) {
  useEffect(() => {
    document.title = title + ' · Light Billing v' + import.meta.env.VITE_APP_VERSION
  }, [title])
  return (
    <header>
      <h1 className="grow">{title}</h1>
      {children}
    </header>
  )
}
const statThemes = [
  { background: '#ece6ff', dna: purpleDna },
  { background: '#ffe7de', dna: coralDna },
  { background: '#d9f6ec', dna: tealDna }
]

export function Stats({ items, pending }: { items: [string, ReactNode][]; pending?: boolean }) {
  return (
    <div className="stats">
      {items.map(([label, value], i) => (
        <div className="stat" key={label} style={{ background: statThemes[i].background }}>
          <div className="stat-copy">
            <span>{label}</span>
            <strong>{pending ? '—' : value}</strong>
          </div>
          <div className="stat-art" aria-hidden="true">
            <img src={statThemes[i].dna} alt="" draggable={false} />
          </div>
        </div>
      ))}
    </div>
  )
}
export function Search({
  placeholder,
  value,
  change
}: {
  placeholder: string
  value: string
  change: (v: string) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function focus(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !document.querySelector('[role=dialog],input:focus,textarea:focus,[contenteditable=true]:focus')
      ) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', focus)
    return () => window.removeEventListener('keydown', focus)
  }, [])
  return (
    <label className="search">
      <Icon name="search" />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        ref={input}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
      <kbd>/</kbd>
    </label>
  )
}
export function Pills({
  labels,
  value,
  change
}: {
  labels: string[]
  value: number
  change: (i: number) => void
}) {
  return (
    <div className="tabs">
      {labels.map((l, i) => (
        <button
          key={l}
          aria-pressed={i === value}
          className={i === value ? 'active' : ''}
          onClick={() => change(i)}
        >
          {l}
        </button>
      ))}
    </div>
  )
}
export function usePages<T>(rows: T[], initial = 10) {
  const [size, resize] = useState(initial)
  const [page, set] = useState(1)
  const current = Math.min(page, Math.max(1, Math.ceil(rows.length / size)))
  const footer = (
    <footer>
      <span className="grow">Всего записей · {rows.length}</span>
      <Pagination
        current={current}
        total={rows.length}
        showSizeChanger
        pageSize={size}
        pageSizeOptions={[10, 20, 50, 100]}
        onChange={(p, s) => {
          resize(s)
          set(size === s ? p : 1)
        }}
      />
    </footer>
  )
  return { visible: rows.slice((current - 1) * size, current * size), footer, first: () => set(1) }
}
export function useDiscard(dirty: boolean, close: () => void) {
  const [modal, context] = Modal.useModal()
  useEffect(() => {
    if (!dirty) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  function cancel() {
    if (!dirty) return close()
    modal.confirm({
      title: 'Отменить несохранённые изменения?',
      okText: 'Отменить изменения',
      cancelText: 'Продолжить редактирование',
      onOk: close
    })
  }
  return { cancel, context }
}
export function Editor({
  title,
  icon,
  children,
  dirty,
  close,
  submit,
  ok = 'Сохранить',
  open = true
}: {
  title: string
  icon: string
  children: ReactNode
  dirty: boolean
  close: () => void
  submit: () => void
  ok?: string
  open?: boolean
}) {
  const { cancel, context } = useDiscard(dirty, close)
  return (
    <>
      {context}
      <Modal
        open={open}
        centered
        width={548}
        className="editor"
        onCancel={cancel}
        title={
          <div className="row heading">
            <Mark name={icon} />
            <h2>{title}</h2>
          </div>
        }
        footer={
          <div className="actions row">
            <button className="btn" onClick={cancel}>
              Отмена
            </button>
            <button className="btn primary" onClick={submit}>
              {ok}
            </button>
          </div>
        }
      >
        {children}
      </Modal>
    </>
  )
}
