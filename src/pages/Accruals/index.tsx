import Report from '../Payments'
import { Button, Popconfirm, notification } from 'antd'
import http from '../../utils/http'

export default function Accruals() {
  return (
    <Report
      action={(refresh) => (
        <Popconfirm
          placement="bottomRight"
          title="Списать месячную абонентскую плату у всех абонентов?"
          okText="Да"
          cancelText="Нет"
          onConfirm={async () => {
            try {
              await http.patch('/api/Payment/WithdrawMonthlyFee')
              notification.success({ placement: 'bottomRight', message: 'Абонентская плата списана' })
              refresh()
            } catch {
              notification.error({ placement: 'bottomRight', message: 'Абонентская плата не списана' })
            }
          }}
        >
          <Button type="primary">Списать абонентскую плату</Button>
        </Popconfirm>
      )}
    />
  )
}
