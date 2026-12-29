import * as React from "react";
import createSagaMiddleware from "redux-saga";
import Routes from "./Routes";
import rootReducer from "./reducer";
import sagas from "./sagas";
import { applyMiddleware, legacy_createStore as createStore } from "redux";
import { BrowserRouter } from "react-router";
import { Provider } from "react-redux";
import { createRoot } from "react-dom/client";
import "dayjs/locale/ru";
import dayjs from "dayjs";
import { ConfigProvider, Layout } from "antd";
import ruRU from "antd/locale/ru_RU";
import "./style.css";
import Menu from "./pages/Menu";

dayjs.locale("ru");
const sagaMiddleware = createSagaMiddleware();
const store = createStore(rootReducer, applyMiddleware(sagaMiddleware));
sagas.forEach(({ sagas }) => sagaMiddleware.run(sagas));

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <BrowserRouter>
      <ConfigProvider locale={ruRU}>
        <Layout>
          <Layout.Header>
            <div className="logo">Light Billing v{import.meta.env.VITE_APP_VERSION}</div>
          </Layout.Header>
          <Layout>
            <Layout.Sider>
              <Menu />
            </Layout.Sider>

            <Layout.Content
              style={{
                height: "calc(100vh - 133px)",
                backgroundColor: "white",
                borderBottom: "1px solid #e8e8e8",
              }}
            >
              <Routes />
            </Layout.Content>
          </Layout>

          <Layout.Footer
            style={{ textAlign: "center", backgroundColor: "white" }}
          >
            {`🐕 & 🦊©${new Date().getFullYear()}`}
          </Layout.Footer>
        </Layout>
      </ConfigProvider>
    </BrowserRouter>
  </Provider>
);
