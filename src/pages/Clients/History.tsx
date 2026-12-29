import { useState } from 'react'
import { Button, Flex, Input, Select, Table, Tag, Typography, message } from 'antd'
import dayjs from 'dayjs'
import http from '../../utils/http'

export type Entry = { id: number; at: string; kind: string; detail: string; resumeAt?: string }
type Payment = { id: number; dateTime: string; amount: number; comment: string; type: number }
export type HistoryData = { events: Entry[]; payments: Payment[] }
export const when = (value?: string) => (value ? dayjs(value).format('DD.MM.YYYY HH:mm') : 'Нет данных')
export const money = (n: number) =>
  n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₽'
const kinds: Record<string, string> = {
  tariff: 'Тарифы',
  ip: 'IP-адреса',
  block: 'Блокировки',
  credit: 'Кредит',
  connect: 'Подключение',
  disconnect: 'Отключение'
}
const paging = { pageSize: 8, hideOnSinglePage: true, showSizeChanger: false }

export function Payments({ rows }: { rows: Payment[] }) {
  const [type, setType] = useState(0)
  return (
    <>
      <Select
        style={{ width: 220, marginBottom: 14 }}
        value={type}
        onChange={setType}
        options={[
          { value: 0, label: 'Все операции · ' + rows.length },
          { value: 1, label: 'Ручные операции' },
          { value: 2, label: 'Системные операции' }
        ]}
      />
      <Table<Payment>
        rowKey="id"
        size="small"
        scroll={{ x: 560 }}
        pagination={paging}
        dataSource={rows.filter((p) => !type || type === p.type)}
        locale={{ emptyText: 'Платежей нет' }}
        columns={[
          { title: 'Дата', dataIndex: 'dateTime', render: when, width: 155 },
          {
            title: 'Сумма',
            align: 'right',
            width: 135,
            render: (_, p) => (
              <Typography.Text type={p.amount < 0 ? 'danger' : 'success'}>
                {p.amount > 0 ? '+' : ''}
                {money(p.amount)}
              </Typography.Text>
            )
          },
          { title: 'Источник', width: 115, render: (_, p) => (p.type === 2 ? 'Система' : 'Оператор') },
          { title: 'Комментарий', dataIndex: 'comment', render: (v) => v || '—' }
        ]}
      />
    </>
  )
}

export function Journal({ entries }: { entries: Entry[] }) {
  const [kind, setKind] = useState('')
  const events = entries.filter((e) => e.kind !== 'note' && (!kind || e.kind === kind))
  return (
    <>
      <Flex vertical gap={12} style={{ marginBottom: 12 }}>
        <Typography.Text type="secondary">
          Здесь видны изменения с момента запуска журнала. Блокировки отражают действия оператора и
          автоматическое снятие паузы.
        </Typography.Text>
        <Select
          style={{ width: 210 }}
          value={kind}
          onChange={setKind}
          options={[
            { value: '', label: 'Все события' },
            ...Object.entries(kinds).map(([value, label]) => ({ value, label }))
          ]}
        />
      </Flex>
      <Table<Entry>
        rowKey="id"
        size="small"
        scroll={{ x: 560 }}
        dataSource={events}
        pagination={paging}
        locale={{ emptyText: 'Событий пока нет' }}
        columns={[
          { title: 'Дата', dataIndex: 'at', render: when, width: 155 },
          { title: 'Событие', width: 140, render: (_, e) => <Tag>{kinds[e.kind]}</Tag> },
          { title: 'Подробности', dataIndex: 'detail' }
        ]}
      />
    </>
  )
}

export function Notes({
  id,
  entries,
  reload,
  onDirty
}: {
  onDirty: (value: boolean) => void
  id: number
  entries: Entry[]
  reload: () => void
}) {
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, holder] = message.useMessage()
  async function add() {
    setSaving(true)
    try {
      await http.post('/api/Client/' + id + '/notes', { text: text.trim() })
      setText('')
      onDirty(false)
      reload()
    } catch {
      toast.error('Не удалось добавить заметку')
    } finally {
      setSaving(false)
    }
  }
  return (
    <Flex vertical gap={14}>
      {holder}
      <Input.TextArea
        rows={5}
        placeholder="Заметка оператора"
        maxLength={2000}
        disabled={saving}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          onDirty(!!e.target.value)
        }}
      />
      <Button
        type="primary"
        style={{ alignSelf: 'flex-start' }}
        disabled={!text.trim()}
        loading={saving}
        onClick={add}
      >
        Добавить заметку
      </Button>
      <Table<Entry>
        rowKey="id"
        size="small"
        scroll={{ x: 560 }}
        dataSource={entries.filter((e) => e.kind === 'note')}
        pagination={paging}
        locale={{ emptyText: 'Заметок пока нет' }}
        columns={[
          { title: 'Дата', dataIndex: 'at', render: when, width: 155 },
          {
            title: 'Заметка',
            render: (_, e) => (
              <div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{e.detail}</div>
            )
          }
        ]}
      />
    </Flex>
  )
}
