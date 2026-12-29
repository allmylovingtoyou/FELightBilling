import { useState, useEffect, useRef, ReactNode } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router'
import { Alert, Button, DatePicker, Select, Spin, message } from 'antd'
import { IStore, IClient } from '../../interfaces'
import { actions } from './store'
import dayjs from 'dayjs'
import rest from './rest'
import clientRest from '../Clients/rest'
import { money, when } from '../Clients/History'
import AddPaymentModal from '../Clients/AddPaymentModal'
import { Header, Icon, Pills, Search, Stats, usePages } from '../../ui'

type Entry = {
  dateTime: string
  clientId: number
  fullName: string
  amount: number
  paymentType: string
  comment: string
}
export default function Report({ action }: { action?: (refresh: () => void) => ReactNode }) {
  const charges = !!action
  const dispatch = useDispatch()
  const clients = useSelector((s: IStore) => s.payments.clients) || []
  const [period, setPeriod] = useState<any>([dayjs().startOf('month'), dayjs().endOf('month')])
  const [client, setClient] = useState<IClient>()
  const [payment, setPayment] = useState<IClient>()
  const [data, setData] = useState<Entry[]>([])
  const [tab, choose] = useState(0)
  const [q, query] = useState('')
  const [sort, order] = useState('')
  const [loading, busy] = useState(true)
  const [error, fail] = useState(false)
  const [toast, holder] = message.useMessage()
  const request = useRef(0)
  const rows = data.filter(
    (r) =>
      (!charges || !tab || (tab === 1 ? Math.abs(r.amount) < 500 : Math.abs(r.amount) >= 500)) &&
      [when(r.dateTime), r.clientId, r.fullName, r.comment]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase())
  )
  if (sort)
    rows.sort((a, b) =>
      sort === 'name'
        ? a.fullName.localeCompare(b.fullName, 'ru')
        : (a.amount - b.amount) * (sort === 'asc' ? 1 : -1)
    )
  const { visible, footer, first } = usePages(rows)
  const total = rows.reduce((n, r) => n + Math.round(r.amount * 100), 0) / 100
  async function load(type = tab) {
    if (!period) return
    const id = ++request.current
    busy(true)
    fail(false)
    first()
    try {
      const result = await rest.getList({
        from: period[0],
        to: period[1],
        clientId: client?.id,
        paymentType: charges ? 2 : type || undefined
      } as any)
      if (id === request.current) setData(result.data)
    } catch {
      if (id === request.current) fail(true)
    } finally {
      if (id === request.current) busy(false)
    }
  }
  useEffect(() => {
    dispatch(actions.getClients())
    load()
    return () => {
      request.current++
      dispatch(actions.reset())
    }
  }, [])
  return (
    <>
      {holder}
      <Header title={charges ? 'Начисления' : 'Платежи'}>
        {action ? (
          action(() => load())
        ) : (
          <button className="btn primary" onClick={() => setPayment(client || ({} as IClient))}>
            <Icon name="plus" />
            Внести платёж
          </button>
        )}
      </Header>
      <Stats
        pending={loading || error}
        items={[
          [charges ? 'Системных операций' : 'Платежей', rows.length],
          ['Средняя сумма', rows.length ? money(total / rows.length) : '—'],
          [charges ? 'Сумма операций' : 'Итого', money(total)]
        ]}
      />
      <div className="row">
        <DatePicker.RangePicker format="DD.MM.YYYY" value={period} onChange={setPeriod} allowClear={false} />
        <Select
          showSearch
          onSearch={(v) => dispatch(actions.getClients(v))}
          filterOption={false}
          style={{ width: 270, maxWidth: '100%' }}
          allowClear
          placeholder="Клиент"
          value={client?.id}
          onChange={(id) => setClient(clients.find((c: IClient) => c.id === id))}
          options={clients.map((c: IClient) => ({ value: c.id, label: c.fullName + ' · № ' + c.id }))}
        />
        <Button onClick={() => load()} disabled={!period || loading}>
          Сформировать
        </Button>
      </div>
      <div className="tools row">
        <Search
          placeholder="Клиент или дата"
          value={q}
          change={(v) => {
            query(v)
            first()
          }}
        />
        <div className="grow" />
        <Pills
          labels={charges ? ['Все', 'До 500 ₽', 'От 500 ₽'] : ['Все', 'Оператор', 'Система']}
          value={tab}
          change={(v) => {
            choose(v)
            first()
            if (!charges) load(v)
          }}
        />
        <select
          className="sort"
          aria-label="Сортировка"
          value={sort}
          onChange={(e) => {
            order(e.target.value)
            first()
          }}
        >
          <option value="">По умолчанию</option>
          <option value="name">По алфавиту</option>
          <option value="asc">По сумме ↑</option>
          <option value="desc">По сумме ↓</option>
        </select>
      </div>
      {error ? (
        <Alert
          type="error"
          title="Не удалось сформировать отчёт"
          action={<Button onClick={() => load()}>Повторить</Button>}
        />
      ) : loading ? (
        <div className="empty">
          <Spin />
        </div>
      ) : (
        <>
          <div className="scroll grid">
            <table>
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Клиент</th>
                  <th>Тип</th>
                  <th>Комментарий</th>
                  <th className="right">Сумма</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r, i) => (
                  <tr key={i}>
                    <td>{when(r.dateTime)}</td>
                    <td>
                      <Link to={'/clients/' + r.clientId}>
                        <b>{r.fullName}</b>
                      </Link>
                      <small>№ {r.clientId}</small>
                    </td>
                    <td>
                      <span className="badge lav">
                        {r.paymentType === 'User'
                          ? 'Оператор'
                          : r.paymentType === 'System'
                            ? 'Система'
                            : r.paymentType}
                      </span>
                    </td>
                    <td>{r.comment || '—'}</td>
                    <td className={'money ' + (r.amount < 0 ? 'debt' : r.amount ? 'pos' : '')}>
                      {money(r.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <div className="empty">За выбранный период операций нет</div>}
          </div>
          {footer}
        </>
      )}
      {payment && (
        <AddPaymentModal
          client={payment}
          handleCancel={() => setPayment(undefined)}
          handleOk={async (sum, comment, id) => {
            setPayment(undefined)
            try {
              await clientRest.addPayment({ ClientId: id, Amount: sum, Comment: comment })
              toast.success('Платёж внесён')
              load()
            } catch {
              toast.error('Не удалось внести платёж')
            }
          }}
        />
      )}
    </>
  )
}
