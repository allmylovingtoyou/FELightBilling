import { SaveOutlined, ReloadOutlined } from '@ant-design/icons'
import * as React from 'react'
import {
  Modal,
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
  React.useEffect(() => {
    const item = props.item
    if (!item) return
    form.setFieldsValue({
      ...item,
      house: item.house && {value: item.house.id, label: item.house.address},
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
      ...values,
      houseId: values.house?.value,
      greyAddressId: values.greyAddress?.value,
      whiteAddressId: values.whiteAddress?.value,
      tariffIds: (values.tariffs ?? []).map((t: {value: number}) => t.value),
      creditValidFrom: values.creditDate?.[0],
      creditValidTo: values.creditDate?.[1]
    }))
  }

  return (
    <Modal
      title="Редактирование"
      open={id === 'new' || !!props.item}
      footer={[
        <Button key="submit" type="primary" aria-label="Сохранить" icon={<SaveOutlined />} onClick={() => form.submit()} />,
        <Button key="back" onClick={handleCancel}>
          Закрыть
        </Button>
      ]}
      closable={false}
      width={640}
    >
        <Form {...formItemLayout} form={form} onFinish={save} scrollToFirstError onValuesChange={changed => {
          if ('house' in changed) form.setFieldsValue({greyAddress: undefined, whiteAddress: undefined})
          if ('greyAddress' in changed) form.setFieldsValue({whiteAddress: undefined})
        }}>
          <Form.Item label="ФИО" name="fullName" {...requiredRules}>
            <Input />
          </Form.Item>

          <Form.Item label="Телефон" name="phoneNumber">
            <Input />
          </Form.Item>

          <Form.Item label="Паспорт" name="passportData">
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

          <Form.Item label="MAC адрес" name="macAddress">
            <Input />
          </Form.Item>

          <Form.Item label="Серый IP" name="greyAddress">
            <Select
                showSearch
                onSearch={(value: string) => {
                  // TODO
                }}
                filterOption={() => true}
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
                onSearch={(value: string) => {
                  // TODO
                }}
                filterOption={() => true}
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

          <Form.Item label="Логин" name="login" {...requiredRules}>
            <Input />
          </Form.Item>

          <Form.Item label="Пароль" name="password" {...requiredRules}>
            <Input
                suffix={
                  <ReloadOutlined
                    onClick={() => {
                      genPass()
                    }}
                  />
                }
              />
          </Form.Item>

          <Form.Item label="IP адрес оборудования" name="hwIpAddress">
            <Input />
          </Form.Item>

          <Form.Item label="Порт оборудования" name="hwPort">
            <Input />
          </Form.Item>

          <Form.Item label="Баланс" name="balance">
            <InputNumber disabled />
          </Form.Item>

          <Form.Item label="Кредит" name="credit">
            <InputNumber />
          </Form.Item>

          <Form.Item label="Активность" name="isActive" valuePropName="checked">
            <Checkbox />
          </Form.Item>

          <Form.Item label="Комментарий" name="comment">
            <Input.TextArea />
          </Form.Item>

          <Form.Item label="Кредит" name="creditDate">
            <DatePicker.RangePicker format="DD-MM-YYYY" />
          </Form.Item>
        </Form>
    </Modal>
  )
}

export default connect((state: IStore) => state[pageName])(EditModal)
