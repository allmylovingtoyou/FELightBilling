import * as React from 'react'
import createSagaMiddleware from 'redux-saga'
import Routes from './Routes'
import rootReducer from './reducer'
import sagas from './sagas'
import { applyMiddleware, legacy_createStore as createStore } from 'redux'
import { BrowserRouter } from 'react-router'
import { Provider } from 'react-redux'
import { createRoot } from 'react-dom/client'
import 'dayjs/locale/ru'
import dayjs from 'dayjs'
import { ConfigProvider } from 'antd'
import ruRU from 'antd/locale/ru_RU'
import './style.css'
import Menu from './pages/Menu'

dayjs.locale('ru')
const sagaMiddleware = createSagaMiddleware()
const store = createStore(rootReducer, applyMiddleware(sagaMiddleware))
sagas.forEach(({ sagas }) => sagaMiddleware.run(sagas))

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <BrowserRouter>
      <ConfigProvider
        locale={ruRU}
        theme={{
          token: {
            fontFamily: '"Segoe UI", sans-serif',
            colorPrimary: '#6444e8',
            colorText: '#202036',
            colorBorder: '#dcdcea',
            colorBorderSecondary: '#e7e7f0',
            colorFillAlter: '#f6f6fb',
            colorError: '#ce3954',
            colorSuccess: '#03836a',
            controlHeight: 40,
            borderRadius: 9
          }
        }}
      >
        <div className="wrap">
          <Menu />
          <main>
            <Routes />
          </main>
        </div>
      </ConfigProvider>
    </BrowserRouter>
  </Provider>
)
