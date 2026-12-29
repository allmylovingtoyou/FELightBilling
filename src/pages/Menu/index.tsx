import { Menu } from 'antd'
import { useLocation, useNavigate } from 'react-router'

const items = [
  { type: 'group' as const, label: 'Справочники', children: [
    {key: '/houses', label: 'Дома'},
    {key: '/tariffs', label: 'Тарифы'},
    {key: '/services', label: 'Услуги'},
    {key: '/clients', label: 'Клиенты'}
  ]},
  { type: 'group' as const, label: 'Отчёты', children: [{key: '/payments', label: 'Платежи'}] },
  { type: 'group' as const, label: 'Администрирование', children: [
    {key: '/accruals', label: 'Начисления'},
    {key: '/ip-addresses', label: 'IP-адреса'}
  ] }
]

export default function Navigation() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return <Menu mode="inline" selectedKeys={['/' + pathname.split('/')[1]]}
    style={{ height: '100%' }} items={items} onClick={({key}) => navigate(key)} />
}
