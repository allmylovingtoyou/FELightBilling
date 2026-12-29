import { Header, Stats, Search, Pills, Mark, useDiscard } from '../ui'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Alert, Button, Flex, Input, Modal, Segmented, Select, Table, Typography, message } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import http from '../utils/http'

const endpoint = '/api/Network/Addresses'
const labels = { all: 'Все', free: 'Свободны', used: 'Заняты', reserved: 'Резерв', problem: 'Проблемы' }
const reasons: Record<string, string> = {
  duplicate: 'Дубликат IP',
  invalid: 'Некорректный IP',
  owner: 'Конфликт привязок',
  deleted: 'Абонент удалён',
  orphan: 'Пара без абонента',
  reservedLink: 'Резерв занят'
}
type Status = keyof typeof labels
type Row = {
  id: number
  pool: 'white' | 'grey'
  address: string | null
  peer: string | null
  login: string | null
  subnet: string | null
  clientId: number | null
  deleted: boolean
  reservation: string | null
  issues: string[]
  status: Exclude<Status, 'all'>
}
const order = new Intl.Collator('ru', { numeric: true })

export default function IpAddresses() {
  const [rows, setRows] = useState<Row[]>([])
  const [pool, setPool] = useState<Row['pool']>('white')
  const [status, setStatus] = useState<Status>('all')
  const [reason, setReason] = useState<string>()
  const [exact, setExact] = useState(false)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(25)
  const [selected, setSelected] = useState<Row>()
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)
  const [updated, setUpdated] = useState('')
  const [notify, holder] = message.useMessage()
  const generation = useRef(0)

  const refresh = useCallback(async (silent = false) => {
    const current = ++generation.current
    if (!silent) setLoading(true)
    try {
      const { data } = await http.get(endpoint)
      if (current !== generation.current) return
      setRows(data)
      setUpdated(new Date().toLocaleTimeString('ru-RU'))
      setError(false)
    } catch {
      if (current === generation.current) setError(true)
    } finally {
      if (current === generation.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh(true)
    }, 60000)
    return () => {
      ++generation.current
      clearInterval(timer)
    }
  }, [refresh])

  async function save() {
    if (!selected || saving) return
    setSaving(true)
    try {
      await http.put(endpoint + '/' + selected.pool + '/' + selected.id + '/reservation', {
        note: selected.reservation ? null : note.trim(),
        previous: selected.reservation
      })
      notify.success(selected.reservation ? 'Резерв снят' : 'Адрес зарезервирован')
      setSelected(undefined)
    } catch (e) {
      notify.error(e instanceof Error ? e.message : 'Не удалось сохранить')
      setSelected(undefined)
    } finally {
      setSaving(false)
      await refresh()
    }
  }

  const white = pool === 'white'
  const inPool = rows.filter((r) => r.pool === pool)
  const search = query.trim().toLowerCase()
  const filtered = inPool.filter(
    (r) =>
      (status === 'all' || r.status === status) &&
      (!reason || r.issues.includes(reason)) &&
      (!search ||
        (exact
          ? r.address === search
          : [r.address, r.peer, r.subnet, r.login, r.clientId, r.reservation].some(
              (v) => v != null && String(v).toLowerCase().includes(search)
            )))
  )
  function filter(next: Status, issue?: string) {
    if (exact) {
      setExact(false)
      setQuery('')
    }
    setStatus(next)
    setReason(issue)
    setPage(1)
  }

  const keys = Object.keys(labels) as Status[]
  const { cancel, context } = useDiscard(!!selected && !!note, () => !saving && setSelected(undefined))
  return (
    <section>
      {holder}
      {context}
      <Header title="IP-адреса">
        <Flex wrap gap={12} align="center">
          {updated && <Typography.Text type="secondary">Проверено в {updated}</Typography.Text>}
          <Button icon={<ReloadOutlined />} loading={loading} onClick={() => refresh()}>
            Обновить
          </Button>
        </Flex>
      </Header>
      <Stats
        pending={!updated}
        items={[
          ['Всего адресов', filtered.length],
          ['Занятые', filtered.filter((r) => r.status === 'used').length],
          ['Свободные', filtered.filter((r) => r.status === 'free').length]
        ]}
      />
      {error && <Alert type="error" showIcon title="Не удалось обновить адреса. Повторите запрос." />}
      <Flex wrap gap={12} style={{ margin: '18px 0' }}>
        <Segmented<Row['pool']>
          value={pool}
          onChange={(v) => {
            setPool(v)
            filter('all')
          }}
          options={[
            { value: 'white', label: 'Белые IP' },
            { value: 'grey', label: 'Серые IP' }
          ]}
        />
        <Select
          allowClear
          placeholder="Тип проблемы"
          style={{ width: 220 }}
          value={reason}
          onChange={(v) => filter(v ? 'problem' : 'all', v)}
          options={Object.entries(reasons).map(([value, label]) => ({
            value,
            label: label + ' · ' + inPool.filter((r) => r.issues.includes(value)).length
          }))}
        />
      </Flex>
      <div className="tools row">
        <Search
          value={query}
          placeholder="IP, подсеть, логин, ID или резерв"
          change={(v) => {
            setExact(false)
            setQuery(v)
            setPage(1)
          }}
        />
        <div className="grow" />
        <Pills
          value={keys.indexOf(status)}
          change={(i) => filter(keys[i])}
          labels={keys.map(
            (k) => labels[k] + ' · ' + inPool.filter((r) => k === 'all' || k === r.status).length
          )}
        />
      </div>
      <Table<Row>
        className="data-grid"
        loading={loading}
        rowKey={(r) => r.pool + r.id}
        dataSource={filtered}
        scroll={{ x: 960 }}
        locale={{ emptyText: 'Адреса не найдены' }}
        pagination={{
          current: Math.min(page, Math.ceil(filtered.length / size) || 1),
          pageSize: size,
          showSizeChanger: true,
          pageSizeOptions: [25, 50, 100],
          showTotal: (n) => 'Найдено: ' + n,
          onChange: (p, s) => {
            setPage(s === size ? p : 1)
            setSize(s)
          }
        }}
        columns={[
          {
            title: white ? 'Белый IP' : 'Серый IP',
            dataIndex: 'address',
            defaultSortOrder: 'ascend',
            sorter: (a, b) => order.compare(a.address ?? '', b.address ?? '') || a.id - b.id,
            render: (_, r) => (
              <div className="row">
                <Mark name="net" />
                <code>{r.address || 'Нет IP'}</code>
                <small>#{r.id}</small>
              </div>
            )
          },
          { title: white ? 'Серый IP' : 'Белый IP', dataIndex: 'peer', render: (v) => v || '—' },
          { title: 'Подсеть', dataIndex: 'subnet', render: (v) => v || '—' },
          {
            title: 'Абонент',
            render: (_, r) =>
              !r.clientId ? (
                '—'
              ) : r.deleted ? (
                '№ ' + r.clientId
              ) : (
                <Link to={'/clients/' + r.clientId}>{r.login || '№ ' + r.clientId}</Link>
              )
          },
          {
            title: 'Статус',
            render: (_, r) => (
              <span
                className={'badge ' + { used: 'lav', reserved: 'warm', problem: 'debt', free: '' }[r.status]}
              >
                {labels[r.status]}
              </span>
            )
          },
          {
            title: 'Причина / резерв',
            width: 210,
            render: (_, r) => (
              <span style={{ overflowWrap: 'anywhere' }}>
                {[...r.issues.map((i) => reasons[i]), r.reservation].filter(Boolean).join(' · ') || '—'}
              </span>
            )
          },
          {
            title: 'Действие',
            render: (_, r) =>
              r.status === 'free' || r.reservation ? (
                <Button
                  size="small"
                  disabled={error}
                  onClick={() => {
                    setSelected(r)
                    setNote('')
                  }}
                >
                  {r.reservation ? 'Снять резерв' : 'В резерв'}
                </Button>
              ) : r.issues.includes('duplicate') && r.address ? (
                <Button
                  type="link"
                  size="small"
                  onClick={() => {
                    filter('problem', 'duplicate')
                    setQuery(r.address!)
                    setExact(true)
                  }}
                >
                  Найти дубли
                </Button>
              ) : null
          }
        ]}
      />
      <Modal
        centered
        open={!!selected}
        title={(selected?.reservation ? 'Снять резерв с ' : 'Зарезервировать ') + selected?.address}
        okText={selected?.reservation ? 'Снять резерв' : 'Зарезервировать'}
        cancelText="Отмена"
        confirmLoading={saving}
        onOk={save}
        onCancel={cancel}
        okButtonProps={{ disabled: error || (!selected?.reservation && !note.trim()) }}
      >
        {selected?.reservation ? (
          <p>Причина резерва — {selected.reservation}</p>
        ) : (
          <Input.TextArea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Для кого или для чего нужен адрес"
            maxLength={200}
            showCount
          />
        )}
      </Modal>
    </section>
  )
}
