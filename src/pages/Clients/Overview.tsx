import { CopyOutlined } from '@ant-design/icons'
import { diagnostics, subscriberAddress } from './diagnostics'
import { useState } from 'react'
import { Alert, Button, Checkbox, DatePicker, Descriptions, Flex, InputNumber, Modal, Radio, Typography, message } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { IClient } from '../../interfaces'
import http from '../../utils/http'
import { Entry, money, when } from './History'

function copy(value?:string) {
  return value ? <Typography.Text copyable={{text:value.trim()}}>{value}</Typography.Text> : '—'
}

type Props = {item:IClient; events:Entry[]; disabled:boolean; refresh:()=>void}
const titles = {promise:'Обещанный платёж',pause:'Временная блокировка',resume:'Снять блокировку',permanent:'Оставить заблокированным'}
type Action = keyof typeof titles

export default function Overview({item:c,events,disabled,refresh}:Props) {
  const [dialog,setDialog]=useState<Action>()
  const [mode,setMode]=useState('day')
  const [until,setUntil]=useState<Dayjs|null>(null)
  const [amount,setAmount]=useState<number|null>(null)
  const [replace,setReplace]=useState(false)
  const [saving,setSaving]=useState(false)
  const [toast,holder]=message.useMessage()
  const resume = events.find(e=>e.resumeAt)?.resumeAt
  const existing = c.credit>0 && c.creditValidTo && dayjs(c.creditValidTo).isAfter(dayjs())
  const promise = dialog==='promise'
  const manual = promise && mode==='manual'
  const dateNeeded = dialog==='pause' || manual
  const address = subscriberAddress(c)
  async function copyDiagnostics() {
    const text = diagnostics(c, window.location.origin)
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Данные для диагностики скопированы')
    } catch {
      Modal.info({
        title: 'Скопируйте данные вручную',
        content: <div style={{whiteSpace:'pre-wrap', userSelect:'all'}}>{text}</div>
      })
    }
  }
  function open(action:Action) {
    setDialog(action)
    setMode(c.balance<0?'day':'manual')
    setAmount(c.balance<0?-c.balance:null)
    setUntil(dayjs().add(1,'day').startOf('minute'))
    setReplace(false)
  }
  async function submit(){
    setSaving(true)
    try {
      await http.post('/api/Client/'+c.id+'/access', {
        action:promise?mode:dialog, version:c.version, until:dateNeeded?until?.toISOString():undefined,
        amount:manual?amount:undefined, replace
      })
      setDialog(undefined)
      refresh()
      toast.success('Изменения сохранены')
    } catch(e) { toast.error(e instanceof Error?e.message:'Ошибка сохранения') }
    finally { setSaving(false) }
  }
  return <Flex vertical gap={16}>
    {holder}
    <Descriptions bordered size="small" column={2} items={[
      {label:'Логин',children:copy(c.login)}, {label:'MAC',children:copy(c.macAddress)},
      {label:'Серый IP',children:copy(c.greyAddress?.address)}, {label:'Белый IP',children:copy(c.whiteAddress?.address)},
      {label:'Оборудование',children:copy(c.hwIpAddress)}, {label:'Порт',children:copy(c.hwPort)},
      {label:'Адрес',children:address || '—'}, {label:'Телефон',children:c.phoneNumber || '—'},
      {label:'Тарифы и услуги',span:2,children:c.tariffs?.map(t=>t.name).join(', ') || '—'},
      {label:'Подключение',children:when(events.find(e=>e.kind==='connect')?.at)},
      {label:'Отключение',children:when(events.find(e=>e.kind==='disconnect')?.at)},
      {label:'Кредит',span:2,children:c.credit>0 ? money(c.credit)+' · '+when(c.creditValidFrom)+' — '+when(c.creditValidTo) : '—'}
    ]}/>
    {resume && <Alert type="warning" showIcon title={'Временная блокировка до '+when(resume)}/>}
    <Flex wrap gap={10}>
      <Button icon={<CopyOutlined />} onClick={copyDiagnostics}>Скопировать для диагностики</Button>
      <Button type="primary" disabled={disabled} onClick={()=>open('promise')}>Обещанный платёж</Button>
      {c.isActive && <Button disabled={disabled} onClick={()=>open('pause')}>Временно заблокировать</Button>}
      {resume && <>
        <Button disabled={disabled} onClick={()=>open('resume')}>Снять блокировку</Button>
        <Button disabled={disabled} onClick={()=>open('permanent')}>Оставить заблокированным</Button>
      </>}
    </Flex>
    {disabled && <Typography.Text type="secondary">Сначала сохраните изменения или дождитесь загрузки карточки.</Typography.Text>}
    <Modal open={!!dialog} title={dialog && titles[dialog]} onCancel={()=>setDialog(undefined)}
      onOk={submit} confirmLoading={saving} okText="Подтвердить" cancelText="Отмена"
      okButtonProps={{disabled: disabled || (dateNeeded && !until?.isAfter(dayjs())) ||
        (manual && !(amount && amount>0)) || !!(promise && existing && !replace)}}>
      <Flex vertical gap={14}>
        {promise && <>
          <Radio.Group value={mode} onChange={e=>setMode(e.target.value)} options={[
            {label:'На сутки',value:'day',disabled:c.balance>=0},
            {label:'До конца месяца',value:'month',disabled:c.balance>=0},
            {label:'Вручную',value:'manual'}
          ]}/>
          {manual ? <InputNumber min={0.01} precision={2} suffix="₽" value={amount} onChange={setAmount}
            placeholder="Сумма" style={{width:190}}/> : <strong>Покрыть долг {money(-c.balance)}</strong>}
          <span>Баланс останется прежним. Кредит учитывается при проверке доступа и не снимает ручную блокировку.</span>
          {existing && <Checkbox checked={replace} onChange={e=>setReplace(e.target.checked)}>
            Заменить кредит {money(c.credit)} до {when(c.creditValidTo)}
          </Checkbox>}
        </>}
        {dialog==='pause' && <span>Абонент станет неактивным до выбранного срока. После разблокировки доступ зависит от баланса.</span>}
        {dialog==='permanent' && <span>Автоматическое включение будет отменено.</span>}
        {dialog==='resume' && <span>Включить абонента сейчас? Доступ зависит от баланса.</span>}
        {dateNeeded && <DatePicker showTime format="DD.MM.YYYY HH:mm" value={until} onChange={setUntil} placeholder="До какого времени"/>}
      </Flex>
    </Modal>
  </Flex>
}
