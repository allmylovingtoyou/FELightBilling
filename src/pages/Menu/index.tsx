import { NavLink } from 'react-router'
import { Icon } from '../../ui'
import logo from '../../assets/LightBilling-Bird.svg?no-inline'
import mark from '../../assets/hybrid.svg?no-inline'

const pages = [
  ['clients', 'users', 'Клиенты', 'Справочники'],
  ['houses', 'home', 'Дома'],
  ['tariffs', 'layers', 'Тарифы'],
  ['services', 'grid', 'Услуги'],
  ['payments', 'card', 'Платежи', 'Отчёты'],
  ['accruals', 'chart', 'Начисления', 'Управление'],
  ['ip-addresses', 'net', 'IP-адреса']
]
export default function Menu() {
  return (
    <nav aria-label="Разделы">
      <div className="logo">
        <picture>
          <source media="(max-width: 1000px)" srcSet={mark} />
          <img src={logo} alt="Light Billing" />
        </picture>
        <span>Быстро считает. Мало весит.</span>
      </div>
      {pages.map(([path, icon, title, section]) => (
        <div key={path}>
          {section && <small>{section}</small>}
          <NavLink className="item" to={'/' + path}>
            <Icon name={icon} />
            {title}
          </NavLink>
        </div>
      ))}
      <div className="grow" />
      <div className="mut version">Light Billing v{import.meta.env.VITE_APP_VERSION}</div>
    </nav>
  )
}
