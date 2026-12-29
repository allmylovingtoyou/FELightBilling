import { SaveOutlined } from '@ant-design/icons'
import * as React from 'react'
import { Modal, Form, Input, Button, Checkbox, InputNumber } from 'antd'
import { useNavigate, useParams } from 'react-router'
import { connect, DispatchProp } from 'react-redux'
import { IStore } from '../../interfaces'
import { pageName, IPageStore } from './constants'
import { actions } from './store'
import { requiredRules } from '../../utils/helpers'

export type IProps = DispatchProp & IPageStore

const formItemLayout = {
  labelCol: {
    xs: { span: 24 },
    sm: { span: 9 }
  },
  wrapperCol: {
    xs: { span: 24 },
    sm: { span: 15 }
  }
}

function EditModal(props: IProps) {
  const navigate = useNavigate()
  const { id } = useParams()
  const [form] = Form.useForm()
  React.useEffect(() => {
    if (id !== 'new') props.dispatch(actions.getItem(id))
    return () => { props.dispatch(actions.clearItem()) }
  }, [id])

  React.useEffect(() => {
    if (!props.item) return
    if (id === 'new') navigate(`/${pageName}/${props.item.id}`)
    form.setFieldsValue(props.item)
  }, [props.item])

  function handleCancel() { navigate('/' + pageName) }
  function save(values: Record<string, unknown>) {
    props.dispatch(actions.saveItem({ id: props.item?.id, type: 1, ...values }))
  }

  return (
      <Modal
        title="Редактирование"
        open={id === 'new' || !!props.item}
        footer={[
          <Button
            key="submit"
            type="primary"
            aria-label="Сохранить" icon={<SaveOutlined />}
            onClick={() => form.submit()}
          />,
          <Button key="back" onClick={handleCancel}>
            Закрыть
          </Button>
        ]}
        closable={false}
      >
        <Form {...formItemLayout} form={form} onFinish={save} scrollToFirstError>
          <Form.Item label="Название" name="name" {...requiredRules}>
            <Input />
          </Form.Item>

          <Form.Item label="Периодический" name="isPeriodic" valuePropName="checked">
            <Checkbox />
          </Form.Item>

          <Form.Item label="Входящая скорость" name="inputRate" {...requiredRules}>
            <InputNumber />
          </Form.Item>

          <Form.Item label="Исходящая скорость" name="outputRate" {...requiredRules}>
            <InputNumber />
          </Form.Item>

          <Form.Item label="Стоимость" name="cost" {...requiredRules}>
            <InputNumber />
          </Form.Item>

          <Form.Item label="Комментарий" name="comment">
            <Input.TextArea />
          </Form.Item>
        </Form>
      </Modal>
    )
}

export default connect((state: IStore) => state[pageName])(EditModal)
