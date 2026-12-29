import { ComponentType, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router'
import { Alert, Input, Popconfirm, Popover, Spin } from 'antd'
import { IStore } from '../interfaces'
import { Avatar, Header, Icon, Mark, Pills, Search, Stats, usePages } from '../ui'
import { money } from './Clients/History'
import AddPaymentModal from './Clients/AddPaymentModal'
import type { actions as clientActions } from './Clients/store'

const directories = {
  clients: ['Клиенты', 'клиента', 'ФИО, логин, адрес или ID', 'users'],
  houses: ['Дома', 'дом', 'Улица, дом или подсеть', 'home'],
  tariffs: ['Тарифы', 'тариф', 'Найти тариф', 'layers'],
  services: ['Услуги', 'услугу', 'Найти услугу', 'grid']
}
const labels: Record<string, string> = {
  id: 'ID',
  fullName: 'ФИО',
  login: 'Логин',
  compositeAddress: 'Адрес',
  balance: 'Баланс',
  status: 'Статус',
  isActive: 'Активность',
  address: 'Улица',
  number: 'Дом',
  additionalNumber: 'Корпус',
  porch: 'Подъезд',
  subnetString: 'Подсеть',
  comment: 'Комментарий',
  name: 'Название',
  isPeriodic: 'Списание',
  inputRate: '↓ Входящая',
  outputRate: '↑ Исходящая',
  cost: 'Стоимость'
}
const columns = {
  clients: ['id', 'fullName', 'compositeAddress', 'balance', 'status'],
  houses: ['address', 'number', 'additionalNumber', 'porch', 'subnetString', 'comment'],
  tariffs: ['name', 'isPeriodic', 'inputRate', 'outputRate', 'cost'],
  services: ['name', 'isPeriodic', 'comment', 'cost']
}
const statuses: Record<string, string> = {
  Active: 'Активен',
  NotActive: 'Неактивен',
  NegativeBalance: 'Задолженность'
}
const collator = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' })
function value(r: any, k: string) {
  if (k === 'isActive') return r.isActive ? 'Да' : 'Нет'
  if (k === 'isPeriodic') return r.isPeriodic ? 'Периодическое' : 'Разовое'
  if (k === 'status') return statuses[r.status] || r.status
  if (k === 'subnetString' && r.subnet) return r.subnet.net + '/' + r.subnet.mask
  return r[k] ?? ''
}

type DirectoryActions = Pick<typeof clientActions, 'getList' | 'reset' | 'removeItem'>
type DirectoryProps = { Editor: ComponentType } & (
  | { name: 'clients'; actions: DirectoryActions & Pick<typeof clientActions, 'addPayment'> }
  | { name: Exclude<keyof typeof directories, 'clients'>; actions: DirectoryActions }
)

export default function Directory({ name, actions, Editor }: DirectoryProps) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { id } = useParams()
  const { list, loading, loadFailed } = useSelector((s: IStore) => s[name])
  const [title, noun, hint, icon] = directories[name]
  const client = name === 'clients',
    house = name === 'houses'
  const [pay, setPay] = useState<any>()
  const [q, query] = useState('')
  const [tab, choose] = useState(0)
  const [filters, filter] = useState<Record<string, string>>({})
  const [sort, order] = useState('')
  const key = sort.replace(/^-/, '')
  const amount = client ? 'balance' : 'cost'
  const cols = columns[name]
  function fields(k: string) {
    return k === 'fullName'
      ? [k, 'login']
      : k === 'status'
        ? [k, 'isActive']
        : k === 'name' && name === 'tariffs'
          ? [k, 'comment']
          : [k]
  }
  const all = cols.flatMap(fields)
  const start = () => dispatch(actions.getList())
  useEffect(() => {
    start()
    return () => {
      dispatch(actions.reset())
    }
  }, [name, actions, dispatch])
  const flagged = (r: any) => (client ? r.balance < 0 : house ? !!value(r, 'subnetString') : r.isPeriodic)
  const rows = list.filter((r: any) => {
    if (
      tab &&
      !(tab === 1 ? flagged(r) : client ? (tab === 2 ? r.balance === 0 : r.balance > 0) : !flagged(r))
    )
      return false
    const includes = (k: string, v: string) =>
      String(value(r, k)).toLowerCase().includes(v.trim().toLowerCase())
    return (
      (!q || all.some((k) => includes(k, q))) &&
      Object.entries(filters).every(
        ([k, v]) =>
          !v ||
          (k === 'id'
            ? String(r.id) === v.trim()
            : k === 'status' && Object.values(statuses).includes(v)
              ? value(r, k) === v
              : includes(k, v) ||
                (k === 'status' && String(r.status).toLowerCase().includes(v.toLowerCase())))
      )
    )
  })
  if (key)
    rows.sort((a, b) => {
      const x = value(a, key),
        y = value(b, key)
      return (
        (typeof x === 'number' && typeof y === 'number' ? x - y : collator.compare(x, y)) *
        (sort.startsWith('-') ? -1 : 1)
      )
    })
  const { visible, footer, first } = usePages(rows)
  const marked = rows.filter(flagged)
  const edit = (r: any) => navigate('/' + name + '/' + r.id)
  function cell(r: any, k: string, i: number) {
    const v = value(r, k)
    switch (k) {
      case 'fullName':
        return (
          <div className="row">
            <Avatar name={v} index={i} />
            <div>
              <b>{v}</b>
              <small>{r.login}</small>
            </div>
          </div>
        )
      case 'address':
      case 'name':
        return (
          <div className="row">
            <Mark name={icon} />
            <div>
              <b>{v}</b>
              {name === 'tariffs' && r.comment && <small>{r.comment}</small>}
            </div>
          </div>
        )
      case 'balance':
      case 'cost':
        return <div className={'money ' + (k === 'cost' || !v ? '' : v < 0 ? 'debt' : 'pos')}>{money(v)}</div>
      case 'status':
        return (
          <>
            <span title={r.status} className={'badge ' + (r.status === 'Active' ? '' : 'warm')}>
              {v}
            </span>
            <small>Активность · {r.isActive ? 'да' : 'нет'}</small>
          </>
        )
      case 'isPeriodic':
        return <span className={'badge ' + (r.isPeriodic ? 'lav' : 'subtle')}>{v}</span>
      case 'inputRate':
      case 'outputRate':
        return v + ' Мбит/с'
      case 'subnetString':
        return v ? <code>{v}</code> : '—'
      default:
        return v || '—'
    }
  }
  return (
    <>
      <Header title={title}>
        <button className="btn primary" onClick={() => edit({ id: 'new' })}>
          <Icon name="plus" />
          Добавить {noun}
        </button>
      </Header>
      <Stats
        pending={loading || loadFailed}
        items={
          client
            ? [
                ['Всего клиентов', rows.length],
                ['С долгом', marked.length],
                ['Общий долг', money(marked.reduce((n, r: any) => n + Math.round(r.balance * 100), 0) / 100)]
              ]
            : house
              ? [
                  ['Всего домов', rows.length],
                  ['Без подсети', rows.length - marked.length],
                  ['С подсетью', marked.length]
                ]
              : [
                  [name === 'tariffs' ? 'Всего тарифов' : 'Всего услуг', rows.length],
                  ['Разовые', rows.length - marked.length],
                  ['Периодические', marked.length]
                ]
        }
      />
      <div className="tools row">
        <Search
          value={q}
          placeholder={hint}
          change={(v) => {
            query(v)
            first()
          }}
        />
        <div className="grow" />
        <Pills
          labels={
            client
              ? ['Все', 'С долгом', 'Нулевой баланс', 'С остатком']
              : house
                ? ['Все', 'С подсетью', 'Без подсети']
                : ['Все', 'Периодические', 'Разовые']
          }
          value={tab}
          change={(v) => {
            choose(v)
            first()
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
          <option value={client ? 'fullName' : house ? 'address' : 'name'}>По алфавиту</option>
          {!house && (
            <>
              <option value={amount}>По сумме ↑</option>
              <option value={'-' + amount}>По сумме ↓</option>
            </>
          )}
          {sort && (
            <option hidden value={sort}>
              {labels[key]} {sort.startsWith('-') ? '↓' : '↑'}
            </option>
          )}
        </select>
        {Object.values(filters).some(Boolean) && (
          <button
            className="pay"
            onClick={() => {
              filter({})
              first()
            }}
          >
            Сбросить фильтры колонок
          </button>
        )}
      </div>
      {loadFailed ? (
        <Alert
          type="error"
          title="Не удалось загрузить список"
          action={
            <button className="btn" onClick={start}>
              Повторить
            </button>
          }
        />
      ) : (
        <div className="scroll grid">
          <table>
            <thead>
              <tr>
                {cols.map((k) => {
                  const toggle = (field: string) => {
                    order(sort === field ? '-' + field : sort === '-' + field ? '' : field)
                    first()
                  }
                  const heading = k === 'fullName' ? 'Клиент / Логин' : labels[k]
                  return (
                    <th key={k} className={k === amount ? 'right' : ''}>
                      <button onClick={() => toggle(k)}>
                        {heading}
                        {fields(k).includes(key) ? (sort.startsWith('-') ? ' ↓' : ' ↑') : ''}
                      </button>
                      <Popover
                        trigger="click"
                        content={
                          <div style={{ width: 210 }}>
                            {fields(k).map((field) => (
                              <div key={field}>
                                <button className="pay" onClick={() => toggle(field)}>
                                  {labels[field]} ↕
                                </button>
                                {field === 'status' ? (
                                  <select
                                    className="sort"
                                    value={filters[field] || ''}
                                    aria-label="Статус"
                                    onChange={(e) => {
                                      filter({ ...filters, [field]: e.target.value })
                                      first()
                                    }}
                                  >
                                    <option value="">Все статусы</option>
                                    {Object.values(statuses).map((status) => (
                                      <option key={status}>{status}</option>
                                    ))}
                                  </select>
                                ) : (
                                  <Input
                                    allowClear
                                    placeholder={labels[field]}
                                    value={filters[field] || ''}
                                    onChange={(e) => {
                                      filter({ ...filters, [field]: e.target.value })
                                      first()
                                    }}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        }
                      >
                        <button
                          aria-label={'Фильтр · ' + heading}
                          className={'filter ' + (fields(k).some((f) => filters[f]) ? 'active' : '')}
                        >
                          <Icon name="filter" />
                        </button>
                      </Popover>
                    </th>
                  )
                })}
                <th aria-label="Действия" />
              </tr>
            </thead>
            <tbody>
              {!loading &&
                visible.map((r: any, i) => (
                  <tr
                    key={r.id}
                    tabIndex={0}
                    onClick={() => edit(r)}
                    onKeyDown={(e) => {
                      if (e.target === e.currentTarget && e.key === 'Enter') edit(r)
                    }}
                  >
                    {cols.map((k) => (
                      <td key={k}>{cell(r, k, i)}</td>
                    ))}
                    <td className="actions-cell" onClick={(e) => e.stopPropagation()}>
                      {client ? (
                        <button className="pay" onClick={() => setPay(r)}>
                          <Icon name="card" />
                          Платёж
                        </button>
                      ) : (
                        <button className="icon" aria-label="Редактировать" onClick={() => edit(r)}>
                          <Icon name="edit" />
                        </button>
                      )}
                      <Popconfirm
                        title="Удалить запись?"
                        okText="Удалить"
                        cancelText="Отмена"
                        onConfirm={() => dispatch(actions.removeItem(r))}
                      >
                        <button className="icon" aria-label="Удалить">
                          <Icon name="trash" />
                        </button>
                      </Popconfirm>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {loading ? (
            <div className="empty">
              <Spin />
            </div>
          ) : (
            !rows.length && <div className="empty">Ничего не найдено</div>
          )}
        </div>
      )}
      {!loading && !loadFailed && footer}
      {id && <Editor key={id} />}
      {name === 'clients' && pay && (
        <AddPaymentModal
          client={pay}
          handleCancel={() => setPay(undefined)}
          handleOk={(sum: number, comment: string) => {
            dispatch(actions.addPayment({ ClientId: pay.id, Amount: sum, Comment: comment }))
            setPay(undefined)
          }}
        />
      )}
    </>
  )
}
