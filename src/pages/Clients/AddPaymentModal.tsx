import { useState } from 'react'
import { Select, Input, InputNumber, Form } from 'antd'
import { Avatar, Editor } from '../../ui'
import { useDispatch, useSelector } from 'react-redux'
import { actions } from '../Payments/store'
import { IStore, IClient } from '../../interfaces'

interface Props {
  client: IClient
  handleOk: (sum: number, comment: string, id: number) => void
  handleCancel: () => void
}
export default function AddPaymentModal({ client, handleOk, handleCancel }: Props) {
  const dispatch = useDispatch()
  const clients = useSelector((s: IStore) => s.payments.clients) || []
  const [form] = Form.useForm()
  const [dirty, setDirty] = useState(false)
  return (
    <Editor
      title="Внести платёж"
      icon="card"
      dirty={dirty}
      close={handleCancel}
      submit={form.submit}
      ok="Внести платёж"
    >
      <Form
        className="fields"
        layout="vertical"
        form={form}
        onValuesChange={() => setDirty(true)}
        onFinish={(v) => handleOk(v.sum, v.comment || '', client.id || v.clientId)}
      >
        {client.id ? (
          <div className="row full">
            <Avatar name={client.fullName} />
            <b>{client.fullName}</b> № {client.id}
          </div>
        ) : (
          <Form.Item
            className="full"
            name="clientId"
            label="Клиент"
            rules={[{ required: true, message: 'Выберите клиента' }]}
          >
            <Select
              showSearch
              onSearch={(v) => dispatch(actions.getClients(v))}
              filterOption={false}
              options={clients.map((c: IClient) => ({ value: c.id, label: c.fullName + ' · № ' + c.id }))}
            />
          </Form.Item>
        )}
        <Form.Item
          className="full"
          name="sum"
          label="Сумма, ₽"
          rules={[{ required: true, message: 'Укажите сумму' }]}
        >
          <InputNumber
            onPressEnter={(e) => {
              e.preventDefault()
              form.submit()
            }}
          />
        </Form.Item>
        <Form.Item className="full" name="comment" label="Комментарий">
          <Input.TextArea />
        </Form.Item>
      </Form>
    </Editor>
  )
}
