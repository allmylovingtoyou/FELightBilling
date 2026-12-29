import { Icon } from '../../ui'
import { diagnostics, subscriberAddress } from './diagnostics'
import { useState } from 'react'
import {
  Alert,
  Button,
  Checkbox,
  DatePicker,
  Flex,
  InputNumber,
  Modal,
  Radio,
  Typography,
  message
} from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { IClient } from '../../interfaces'
import http from '../../utils/http'
import { Entry, money, when } from './History'

function copy(value?: string) {
  return value ? <Typography.Text copyable={{ text: value.trim() }}>{value}</Typography.Text> : '—'
}

type Props = { item: IClient; events: Entry[]; disabled: boolean; refresh: () => void }
const titles = {
  promise: 'Обещанный платёж',
  pause: 'Временная блокировка',
  resume: 'Снять блокировку',
  permanent: 'Оставить заблокированным'
}
type Action = keyof typeof titles

export default function Overview({ item: c, events, disabled, refresh }: Props) {
  const [dialog, setDialog] = useState<Action>()
  const [mode, setMode] = useState('day')
  const [until, setUntil] = useState<Dayjs | null>(null)
  const [amount, setAmount] = useState<number | null>(null)
  const [replace, setReplace] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, holder] = message.useMessage()
  const resume = events.find((e) => e.resumeAt)?.resumeAt
  const existing = c.credit > 0 && c.creditValidTo && dayjs(c.creditValidTo).isAfter(dayjs())
  const promise = dialog === 'promise'
  const manual = promise && mode === 'manual'
  const dateNeeded = dialog === 'pause' || manual
  const address = subscriberAddress(c)
  async function copyDiagnostics() {
    const text = diagnostics(c, window.location.origin)
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Данные для диагностики скопированы')
    } catch {
      Modal.info({
        title: 'Скопируйте данные вручную',
        content: <div style={{ whiteSpace: 'pre-wrap', userSelect: 'all' }}>{text}</div>
      })
    }
  }
  function open(action: Action) {
    setDialog(action)
    setMode(c.balance < 0 ? 'day' : 'manual')
    setAmount(c.balance < 0 ? -c.balance : null)
    setUntil(dayjs().add(1, 'day').startOf('minute'))
    setReplace(false)
  }
  async function submit() {
    setSaving(true)
    try {
      await http.post('/api/Client/' + c.id + '/access', {
        action: promise ? mode : dialog,
        version: c.version,
        until: dateNeeded ? until?.toISOString() : undefined,
        amount: manual ? amount : undefined,
        replace
      })
      setDialog(undefined)
      refresh()
      toast.success('Изменения сохранены')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }
  function pair(label: string, value: React.ReactNode) {
    return (
      <div className="kv">
        <span>{label}</span>
        <b>{value || '—'}</b>
      </div>
    )
  }
  return (
    <>
      {holder}
      <div className="duo">
        <div className="box">
          <h3>
            <Icon name="net" />
            Сеть
          </h3>
          {pair('Логин', copy(c.login))}
          {pair('MAC', copy(c.macAddress))}
          {pair('Серый IP', copy(c.greyAddress?.address))}
          {pair('Белый IP', copy(c.whiteAddress?.address))}
          {pair('Оборудование', copy(c.hwIpAddress))}
          {pair('Порт', copy(c.hwPort))}
        </div>
        <div className="box">
          <h3>
            <Icon name="users" />
            Абонент
          </h3>
          {pair('Адрес', address)}
          {pair('Телефон', c.phoneNumber)}
          {pair('Тарифы и услуги', c.tariffs?.map((t) => t.name).join(', '))}
          {pair('Подключение', when(events.find((e) => e.kind === 'connect')?.at))}
          {pair('Отключение', when(events.find((e) => e.kind === 'disconnect')?.at))}
        </div>
      </div>
      <div className="credit row">
        <Icon name="clock" />
        <b>Кредит</b>
        <strong>{c.credit > 0 ? money(c.credit) : '—'}</strong>
        <div className="grow" />
        {c.credit > 0 ? when(c.creditValidFrom) + ' — ' + when(c.creditValidTo) : 'Нет действующего кредита'}
      </div>
      {resume && <Alert type="warning" showIcon title={'Временная блокировка до ' + when(resume)} />}
      <div className="quick row">
        <Button icon={<Icon name="copy" />} onClick={copyDiagnostics}>
          Скопировать для диагностики
        </Button>
        <div className="grow" />
        {c.isActive && (
          <Button
            className="warning"
            icon={<Icon name="lock" />}
            disabled={disabled}
            onClick={() => open('pause')}
          >
            Временно заблокировать
          </Button>
        )}
        {resume && (
          <>
            <Button disabled={disabled} onClick={() => open('resume')}>
              Снять блокировку
            </Button>
            <Button disabled={disabled} onClick={() => open('permanent')}>
              Оставить заблокированным
            </Button>
          </>
        )}
        <Button
          type="primary"
          icon={<Icon name="clock" />}
          disabled={disabled}
          onClick={() => open('promise')}
        >
          Обещанный платёж
        </Button>
      </div>
      {disabled && (
        <Typography.Text type="secondary">
          Сначала сохраните изменения или дождитесь загрузки карточки.
        </Typography.Text>
      )}
      <Modal
        centered
        open={!!dialog}
        title={dialog && titles[dialog]}
        onCancel={() => setDialog(undefined)}
        onOk={submit}
        confirmLoading={saving}
        okText="Подтвердить"
        cancelText="Отмена"
        okButtonProps={{
          disabled:
            disabled ||
            (dateNeeded && !until?.isAfter(dayjs())) ||
            (manual && !(amount && amount > 0)) ||
            !!(promise && existing && !replace)
        }}
      >
        <Flex vertical gap={14}>
          {promise && (
            <>
              <Radio.Group
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                options={[
                  { label: 'На сутки', value: 'day', disabled: c.balance >= 0 },
                  { label: 'До конца месяца', value: 'month', disabled: c.balance >= 0 },
                  { label: 'Вручную', value: 'manual' }
                ]}
              />
              {manual ? (
                <InputNumber
                  min={0.01}
                  precision={2}
                  suffix="₽"
                  value={amount}
                  onChange={setAmount}
                  placeholder="Сумма"
                  style={{ width: 190 }}
                />
              ) : (
                <strong>Покрыть долг {money(-c.balance)}</strong>
              )}
              <span>
                Баланс останется прежним. Кредит учитывается при проверке доступа и не снимает ручную
                блокировку.
              </span>
              {existing && (
                <Checkbox checked={replace} onChange={(e) => setReplace(e.target.checked)}>
                  Заменить кредит {money(c.credit)} до {when(c.creditValidTo)}
                </Checkbox>
              )}
            </>
          )}
          {dialog === 'pause' && (
            <span>
              Абонент станет неактивным до выбранного срока. После разблокировки доступ зависит от баланса.
            </span>
          )}
          {dialog === 'permanent' && <span>Автоматическое включение будет отменено.</span>}
          {dialog === 'resume' && <span>Включить абонента сейчас? Доступ зависит от баланса.</span>}
          {dateNeeded && (
            <DatePicker
              showTime
              format="DD.MM.YYYY HH:mm"
              value={until}
              onChange={setUntil}
              placeholder="До какого времени"
            />
          )}
        </Flex>
      </Modal>
    </>
  )
}
