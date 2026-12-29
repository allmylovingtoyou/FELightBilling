import { SaveOutlined, ReloadOutlined } from '@ant-design/icons'
import * as React from 'react'
import {
  Modal, Tabs, Flex, Tag, Alert,
  Form,
  Input,
  Button,
  Select,
  Checkbox,
  InputNumber,
  DatePicker
} from 'antd'
import { useNavigate, useParams } from 'react-router'
import { connect, DispatchProp } from 'react-redux'
import { IStore, ITariff, IHouse, IGreyAddress } from '../../interfaces'
import { pageName, IPageStore } from './constants'
import { actions } from './store'
import { get, map } from 'lodash-es'
import { requiredRules, generatePassword } from '../../utils/helpers'
import rest from './rest'
import dayjs from 'dayjs'
import Overview from './Overview'
import { HistoryData, Payments, Notes, Journal, money } from './History'
import http from '../../utils/http'

export type IProps = DispatchProp & IPageStore

const formItemLayout = {
  labelCol: {
    xs: { span: 24 },
    sm: { span: 8 }
  },
  wrapperCol: {
    xs: { span: 24 },
    sm: { span: 16 }
  }
}

function EditModal(props: IProps) {
  const navigate = useNavigate()
  const { id } = useParams()
  const [form] = Form.useForm()
  const item = props.item
  const creating = id === 'new'
  const [tab,setTab] = React.useState(creating ? 'personal' : 'overview')
  const [datesEdited,setDatesEdited] = React.useState(false)
  const [dirty,setDirty] = React.useState(false)
  const [history,setHistory] = React.useState<HistoryData>()
  const [failed,setFailed] = React.useState(false)
  const [revision,reload] = React.useReducer(n=>n+1, 0)
  const refresh = React.useCallback(() => {
    props.dispatch(actions.getItem(id))
    props.dispatch(actions.getList())
  }, [id, props.dispatch])
  React.useEffect(() => {
    if (!item || creating) return
    let current=true
    setFailed(false)
    http.get('/api/Client/'+item.id+'/history').then(({data})=>{
      if (current) setHistory(data)
    }).catch(()=>{if(current)setFailed(true)})
    return ()=>{current=false}
  }, [item,creating,revision])
  const resume = history?.events.find(e=>e.resumeAt)?.resumeAt
  React.useEffect(()=>{
    if (!resume || dirty) return
    const timer = window.setInterval(()=>{
      if (Date.now()>=Date.parse(resume)) refresh()
    },15000)
    return ()=>window.clearInterval(timer)
  },[resume,dirty,refresh])
  React.useEffect(() => {
    const item = props.item
    if (!item) return
    setDirty(false)
    setDatesEdited(false)
    form.setFieldsValue({
      ...item,
      house: item.house && {value: item.house.id, label: [item.house.address,item.house.number,item.house.additionalNumber,item.house.porch].filter(Boolean).join(" ")},
      greyAddress: item.greyAddress && {value: item.greyAddress.id, label: item.greyAddress.address},
      whiteAddress: item.whiteAddress && {value: item.whiteAddress.id, label: item.whiteAddress.address},
      tariffs: item.tariffs?.map(t => ({value: t.id, label: t.name})),
      creditDate: item.creditValidFrom && item.creditValidTo
        ? [dayjs(item.creditValidFrom), dayjs(item.creditValidTo)] : null
    })
  }, [props.item, form])

  const [greyAddresses, setGreyAddresses] = React.useState<Array<IGreyAddress>>(
    []
  )
  const [whiteAddresses, setWhiteAddresses] = React.useState<
    Array<IGreyAddress>
  >([])

  // get links
  React.useEffect(() => {
    props.dispatch(actions.getHouses())
    props.dispatch(actions.getTariffs())
    return () => {
      props.dispatch(actions.clearLinks())
    }
  }, [])

  // get item if not new
  React.useEffect(() => {
    if (id !== 'new') {
      props.dispatch(actions.getItem(id))
    }

    return () => {
      props.dispatch(actions.clearItem())
    }
  }, [id])

  // new => id in url
  React.useEffect(() => {
    if (props.item && id === 'new') {
      navigate(`/${pageName}/${props.item.id}`)
    }
    if (props.item?.houseId) {
      getGreyAddresses(props.item.houseId)
    }
    if (get(props, 'item.greyAddress')) {
      getWhiteAddresses()
    }
  }, [props.item])

  React.useEffect(() => {
    if (
      id === 'new' &&
      !form.getFieldValue('password')
    ) {
      genPass()
    }
  }, [form])

  function genPass() {
    setDirty(true)
    form.setFieldsValue({
      password: generatePassword()
    })
  }

  function getGreyAddresses(houseId: number) {
    rest.getGreyAddress(houseId).then((res: any) => {
      setGreyAddresses(get(res, 'data', []))
    })
  }

  function getWhiteAddresses() {
    rest.getWhiteAddress().then((res: any) => {
      setWhiteAddresses(get(res, 'data', []))
    })
  }

  function handleCancel() {
    navigate(`/${pageName}`)
  }

  function save(values: any) {
    props.dispatch(actions.saveItem({
      id: props.item?.id,
      version: props.item?.version,
      ...values,
      houseId: values.house?.value,
      greyAddressId: values.greyAddress?.value,
      whiteAddressId: values.whiteAddress?.value,
      tariffIds: (values.tariffs ?? []).map((t: {value: number}) => t.value),
      creditValidFrom: datesEdited ? values.creditDate?.[0]?.format("YYYY-MM-DDTHH:mm:ss.SSS") ?? null : item?.creditValidFrom,
      creditValidTo: datesEdited ? values.creditDate?.[1]?.format("YYYY-MM-DDTHH:mm:ss.SSS") ?? null : item?.creditValidTo
    }))
  }

  const entries = history?.events ?? []
  const status = !item?.isActive ? 'Заблокирован' : item.status === 'NegativeBalance' ? 'Задолженность' : 'Активен'
  const sections = [
    {key:'network',label:'Сеть',forceRender:true,children:<>
          <Form.Item label="Логин" name="login" {...requiredRules}>
            <Input />
          </Form.Item>
          <Form.Item label="MAC адрес" name="macAddress">
            <Input />
          </Form.Item>
          <Form.Item label="Серый IP" name="greyAddress">
            <Select
                showSearch
                optionFilterProp="children"
                labelInValue
                allowClear
                onChange={(value: any) => {
                  if (value && value.value) getWhiteAddresses()
                  else setWhiteAddresses([])
                }}
              >
                {map(greyAddresses, (item: IGreyAddress) => (
                  <Select.Option key={item.id} value={item.id}>
                    {`${item.address}`}
                  </Select.Option>
                ))}
              </Select>
          </Form.Item>
          <Form.Item label="Белый IP" name="whiteAddress">
            <Select
                showSearch
                optionFilterProp="children"
                labelInValue
                allowClear
              >
                {map(whiteAddresses, (item: IGreyAddress) => (
                  <Select.Option key={item.id} value={item.id}>
                    {`${item.address}`}
                  </Select.Option>
                ))}
              </Select>
          </Form.Item>
          <Form.Item label="IP адрес оборудования" name="hwIpAddress">
            <Input />
          </Form.Item>
          <Form.Item label="Порт оборудования" name="hwPort">
            <Input />
          </Form.Item>
    </>},
    {key:'service',label:'Услуги',forceRender:true,children:<>
          <Form.Item label="Тариф" name="tariffs">
            <Select
                showSearch
                onSearch={(value: string) => {
                  props.dispatch(actions.getTariffs(value))
                }}
                filterOption={() => true}
                labelInValue
                allowClear
                mode="multiple"
              >
                {map(get(props, 'tariffs'), (item: ITariff) => (
                  <Select.Option key={item.id} value={item.id}>
                    {`${item.name}`}
                  </Select.Option>
                ))}
              </Select>
          </Form.Item>
          <Form.Item label="Активность" name="isActive" valuePropName="checked">
            <Checkbox />
          </Form.Item>
          <Form.Item label="Баланс" name="balance">
            <InputNumber disabled />
          </Form.Item>
          <Form.Item label="Кредит" name="credit">
            <InputNumber />
          </Form.Item>
          <Form.Item label="Срок кредита" name="creditDate">
            <DatePicker.RangePicker showTime format="DD.MM.YYYY HH:mm" />
          </Form.Item>
          <Form.Item label="Комментарий" name="comment">
            <Input.TextArea />
          </Form.Item>
    </>},
    {key:'personal',label:'Личные данные',forceRender:true,children:<>
          <Form.Item label="ФИО" name="fullName" {...requiredRules}>
            <Input />
          </Form.Item>
          <Form.Item label="Телефон" name="phoneNumber">
            <Input />
          </Form.Item>
          <Form.Item label="Дом" name="house">
            <Select
                showSearch
                onSearch={(value: string) => {
                  props.dispatch(actions.getHouses(value))
                }}
                filterOption={() => true}
                labelInValue
                allowClear
                onChange={(value: any) => {
                  if (value && value.value) getGreyAddresses(value.value)
                  else {
                    setGreyAddresses([])
                    setWhiteAddresses([])
                  }
                }}
              >
                {map(get(props, 'houses'), (house: IHouse) => (
                  <Select.Option key={house.id} value={house.id}>
                    {`${(house.address && house.address + ` `) ||
                      ''}${(house.number && house.number + ` `) ||
                      ''}${(house.additionalNumber &&
                      house.additionalNumber + ` `) ||
                      ''}${house.porch || ''}`}
                  </Select.Option>
                ))}
              </Select>
          </Form.Item>
          <Form.Item label="Квартира" name="apartmentNumber">
            <Input />
          </Form.Item>
          <Form.Item label="Паспорт" name="passportData">
            <Input />
          </Form.Item>
          <Form.Item label="Пароль" name="password" {...requiredRules}>
            <Input.Password
                autoComplete="new-password"
                suffix={
                  <ReloadOutlined
                    onClick={() => {
                      genPass()
                    }}
                  />
                }
              />
          </Form.Item>
    </>}
  ]
  return (
    <Modal
      title={creating ? 'Новый абонент' : <Flex wrap gap={12} align="center">
        <span>№ {item?.id} · {item?.fullName}</span>
        <Tag color={!item?.isActive?'default':item.status==='NegativeBalance'?'red':'green'}>{status}</Tag>
        <span style={{marginLeft:'auto',marginRight:32}}>{money(item?.balance ?? 0)}</span>
      </Flex>}
      open={creating || (!!item && String(item.id)===id)}
      onCancel={handleCancel}
      width={870}
      styles={{body:{maxHeight:'70vh',overflowY:'auto',paddingRight:6}}}
      footer={<Flex justify="end" gap={10}>
        <Button onClick={handleCancel}>Закрыть</Button>
        <Button type="primary" icon={<SaveOutlined />} disabled={!dirty && !creating} onClick={()=>form.submit()}>Сохранить</Button>
      </Flex>}>
      {failed && <Alert showIcon type="error" title="История не загрузилась" action={<Button onClick={reload}>Повторить</Button>}/>}
      <Form {...formItemLayout} form={form} onFinish={save} initialValues={{isActive:true,credit:0}}
        onFinishFailed={({errorFields})=>setTab(errorFields[0]?.name[0]==='login'?'network':'personal')}
        onValuesChange={changed=>{
          setDirty(true)
          if ('creditDate' in changed) setDatesEdited(true)
          if ('house' in changed) form.setFieldsValue({greyAddress: undefined, whiteAddress: undefined})
          if ('greyAddress' in changed) form.setFieldsValue({whiteAddress: undefined})
        }}>
        <Tabs activeKey={tab} onChange={setTab} tabBarGutter={20} items={creating ? [sections[2],sections[0],sections[1]] : [
          {key:'overview',label:'Обзор',children:item && <Overview item={item} events={entries} disabled={dirty || !history || failed} refresh={refresh}/>},
          ...sections.slice(0,2),
          {key:'payments',label:'Платежи',children:<Payments rows={history?.payments ?? []}/>},
          {key:'journal',label:'История',children:<Journal entries={entries}/>},
          {key:'notes',label:'Заметки',children:item && <Notes id={item.id} entries={entries} reload={reload}/>},
          sections[2]
        ]}/>
      </Form>
    </Modal>
  )
}

export default connect((state: IStore) => state[pageName])(EditModal)
