import { readList } from '../../utils/list'
import { call, put, takeEvery, select, takeLatest } from 'redux-saga/effects'
import { actionNames } from './store'
import { actionNames as globalActionNames } from '../../reducer'
import rest from './rest'
import { IAction, Payload, IStore } from '../../interfaces'
import { pageName } from './constants'

export default {
  *sagas() {
    yield takeLatest([actionNames.getList,actionNames.saveItemSucceed,actionNames.removeItemSucceed,
      actionNames.setPage,actionNames.setPageSize,actionNames.setFilter,actionNames.setSort],getList)
    yield takeEvery(actionNames.saveItem, saveItem)
    yield takeEvery(actionNames.getItem, getItem)
    yield takeEvery(actionNames.removeItem, removeItem)
    yield takeEvery(actionNames.getSubnets, getSubnets)

  }
}

function* getList(action: IAction<Payload>): Generator<unknown, void, any> {
  try {
    const {
      [pageName]: { filter, sort }
    }: IStore = yield select()

    yield put({type:actionNames.listLoading})
    const payload = yield call(readList,rest.getList,filter,sort)
    yield put({type:actionNames.getListSucceed,payload})
  } catch (err) {
    yield put({type:actionNames.listFailed})
    yield put({ type: globalActionNames.showError, payload: err })
  }
}

function* saveItem(action: IAction<Payload>): Generator<unknown, void, any> {
  try {
    const res = yield call(
      action.payload.id ? rest.saveItem : rest.createItem,
      action.payload
    )

    yield put({
      type: actionNames.saveItemSucceed,
      payload: res.data
    })
  } catch (err) {
    yield put({ type: globalActionNames.showError, payload: err })
  }
}

function* getItem(action: IAction<Payload>): Generator<unknown, void, any> {
  try {
    const res = yield call(rest.getItem, action.payload)

    yield put({
      type: actionNames.getItemSucceed,
      payload: res.data
    })
  } catch (err) {
    yield put({ type: actionNames.getItemFailed, payload: err })
    yield put({ type: globalActionNames.showError, payload: err })
  }
}

function* removeItem(action: IAction<Payload>): Generator<unknown, void, any> {
  try {
    const res = yield call(rest.removeItem, action.payload)

    yield put({
      type: actionNames.removeItemSucceed,
      payload: res.data
    })
  } catch (err) {
    yield put({ type: globalActionNames.showError, payload: err })
  }
}

function* getSubnets(action: IAction<Payload>): Generator<unknown, void, any> {
  try {
    const res = yield call(rest.getSubnets, {
      skip: 0,
      limit: 30,
      filter: {
        net: `${action.payload}`
      }
    })

    yield put({
      type: actionNames.getSubnetsSucceed,
      payload: res.data
    })
  } catch (err) {
    yield put({ type: globalActionNames.showError, payload: err })
  }
}
