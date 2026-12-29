import { SaveOutlined } from '@ant-design/icons'
import * as React from 'react'
import { Modal, Form, Input, Button, Select } from 'antd'
import { useNavigate, useParams } from 'react-router'
import { connect, DispatchProp } from 'react-redux'
import { IStore } from '../../interfaces'
import { pageName, IPageStore } from './constants'
import { actions } from './store'
import { get, map } from 'lodash-es'
import { requiredRules } from '../../utils/helpers'

export type IProps = DispatchProp & IPageStore

const formItemLayout = {
  labelCol: {
    xs: { span: 24 },
    sm: { span: 6 }
  },
  wrapperCol: {
    xs: { span: 24 },
    sm: { span: 18 }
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
      subnet: item.subnet && {value: item.subnet.id, label: item.subnet.net + '/' + item.subnet.mask}
    })
  }, [props.item, form])

  // get links
  React.useEffect(() => {
    props.dispatch(actions.getSubnets())
    return () => {
      props.dispatch(actions.clearSubnets())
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
  }, [props.item])

  function handleCancel() {
    navigate(`/${pageName}`)
  }

  function save(values: any) {
    props.dispatch(actions.saveItem({
      id: props.item?.id,
      ...values,
      subnetId: values.subnet?.value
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
    >
      <Form {...formItemLayout} form={form} onFinish={save} scrollToFirstError>
        <Form.Item label="Улица" name="address" {...requiredRules}>
            <Input />
          </Form.Item>

        <Form.Item label="Номер" name="number" {...requiredRules}>
            <Input />
          </Form.Item>

        <Form.Item label="Корпус" name="additionalNumber">
            <Input />
          </Form.Item>

        <Form.Item label="Подъезд" name="porch">
            <Input />
          </Form.Item>

        <Form.Item label="Подсеть" name="subnet">
            <Select
              showSearch
              onSearch={(value: string) => {
                props.dispatch(actions.getSubnets(value))
              }}
              filterOption={() => true}
              labelInValue
              allowClear
            >
              {map(get(props, 'subnets'), (subnet: any) => (
                <Select.Option key={subnet.id} value={subnet.id}>
                  {`${subnet.net}/${subnet.mask}`}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

        <Form.Item label="Комментарий" name="comment">
            <Input.TextArea />
          </Form.Item>
      </Form>
    </Modal>
  )
}

export default connect((state: IStore) => state[pageName])(EditModal)
