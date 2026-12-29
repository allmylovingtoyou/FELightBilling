import { Editor } from '../../ui'
import * as React from 'react'
import { Form, Input, Switch, InputNumber } from 'antd'
import { useNavigate, useParams } from 'react-router'
import { connect, DispatchProp } from 'react-redux'
import { IStore } from '../../interfaces'
import { pageName, IPageStore } from './constants'
import { actions } from './store'
import { requiredRules } from '../../utils/helpers'

export type IProps = DispatchProp & IPageStore

function EditModal(props: IProps) {
  const navigate = useNavigate()
  const { id } = useParams()
  const [form] = Form.useForm()
  React.useEffect(() => {
    if (id !== 'new') props.dispatch(actions.getItem(id))
    return () => {
      props.dispatch(actions.clearItem())
    }
  }, [id])

  React.useEffect(() => {
    if (!props.item) return
    if (id === 'new') navigate(`/${pageName}/${props.item.id}`)
    form.setFieldsValue(props.item)
  }, [props.item])

  function handleCancel() {
    navigate('/' + pageName)
  }
  function save(values: Record<string, unknown>) {
    props.dispatch(actions.saveItem({ id: props.item?.id, type: 1, ...values }))
  }

  const [dirty, setDirty] = React.useState(false)
  React.useEffect(() => setDirty(false), [props.item])
  return (
    <Editor
      title={id === 'new' ? 'Новый тариф' : 'Редактирование тарифа'}
      icon="layers"
      dirty={dirty}
      open={id === 'new' || !!props.item}
      close={handleCancel}
      submit={form.submit}
    >
      <Form
        className="fields"
        layout="vertical"
        onValuesChange={() => setDirty(true)}
        form={form}
        onFinish={save}
        scrollToFirstError
      >
        <Form.Item className="full" label="Название" name="name" {...requiredRules}>
          <Input />
        </Form.Item>

        <Form.Item className="full toggle" label="Периодический" name="isPeriodic" valuePropName="checked">
          <Switch />
        </Form.Item>

        <Form.Item label="Входящая скорость, Мбит/с" name="inputRate" {...requiredRules}>
          <InputNumber />
        </Form.Item>

        <Form.Item label="Исходящая скорость, Мбит/с" name="outputRate" {...requiredRules}>
          <InputNumber />
        </Form.Item>

        <Form.Item className="full" label="Стоимость, ₽" name="cost" {...requiredRules}>
          <InputNumber />
        </Form.Item>

        <Form.Item className="full" label="Комментарий" name="comment">
          <Input.TextArea placeholder="Добавьте комментарий" />
        </Form.Item>
      </Form>
    </Editor>
  )
}

export default connect((state: IStore) => state[pageName])(EditModal)
