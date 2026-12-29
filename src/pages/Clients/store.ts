import { IAction, Payload } from '../../interfaces'
import { getActions } from '../../utils/helpers'
import { notification } from 'antd'
import { pageName, actionPrefix, IPageStore, IItem } from './constants'

export interface IActions<T> {
  listLoading: T
  listFailed: T
  getList: T
  getListSucceed: T
  setPage: T
  setPageSize: T
  saveItem: T
  saveItemSucceed: T
  getItem: T
  getItemSucceed: T
  getItemFailed: T
  clearItem: T
  removeItem: T
  removeItemSucceed: T
  setFilter: T
  setSort: T
  reset: T
  getHouses: T
  getHousesSucceed: T
  getTariffs: T
  getTariffsSucceed: T
  clearLinks: T
  addPayment: T
  addPaymentSucceed: T
}

export const actionNames: IActions<string> = {
  listLoading: actionPrefix+".LIST_LOADING",
  listFailed: actionPrefix+".LIST_FAILED",
  getList: `${actionPrefix}.GET_LIST`,
  getListSucceed: `${actionPrefix}.GET_LIST_SUCCEED`,
  setPage: `${actionPrefix}.SET_PAGE`,
  setPageSize: `${actionPrefix}.SET_PAGE_SIZE`,
  saveItem: `${actionPrefix}.SAVE_ITEM`,
  saveItemSucceed: `${actionPrefix}.SAVE_ITEM_SUCCEED`,
  getItem: `${actionPrefix}.GET_ITEM`,
  getItemSucceed: `${actionPrefix}.GET_ITEM_SUCCEED`,
  getItemFailed: `${actionPrefix}.GET_ITEM_FAILED`,
  clearItem: `${actionPrefix}.CLEAR_ITEM`,
  removeItem: `${actionPrefix}.REMOVE_ITEM`,
  removeItemSucceed: `${actionPrefix}.REMOVE_ITEM_SUCCEED`,
  setFilter: `${actionPrefix}.SET_FILTER`,
  setSort: `${actionPrefix}.SET_SORT`,
  reset: `${actionPrefix}.RESET`,
  getHouses: `${actionPrefix}.GET_HOUSES`,
  getHousesSucceed: `${actionPrefix}.GET_HOUSES_SUCCEED`,
  getTariffs: `${actionPrefix}.GET_TARIFFS`,
  getTariffsSucceed: `${actionPrefix}.GET_TARIFFS_SUCCEED`,
  clearLinks: `${actionPrefix}.CLEAR_LINKS`,
  addPayment: `${actionPrefix}.ADD_PAYMENT`,
  addPaymentSucceed: `${actionPrefix}.ADD_PAYMENT_SUCCEED`
}

export const actions = getActions<
  IActions<(payload?: any) => IAction<any>>,
  IActions<string>
>(actionNames)

const defaultData: IItem[] = []

const defaultState: IPageStore = {
  list: defaultData,
  page: 1,
  pageSize: 10,
  total: 0
}

export const reducer: (
  state: IPageStore,
  action: IAction<Payload>
) => IPageStore = (state: IPageStore, action: IAction<Payload>) => {
  switch (action.type) {
    case actionNames.listLoading:
      return {...state,loading:true,loadFailed:false}
    case actionNames.listFailed:
      return {...state,loading:false,loadFailed:true}
    case actionNames.getListSucceed:
      return {
        ...state,
        loading:false,loadFailed:false,list: action.payload.data as IItem[],
        total: action.payload.total
      }

    case actionNames.setPage:
      return {
        ...state,
        page: action.payload
      }

    case actionNames.setPageSize:
      return {
        ...state,
        pageSize: action.payload
      }

    case actionNames.saveItemSucceed:
      notification.success({
        placement: 'bottomRight',
        message: 'Успех',
        description: 'Данные успешно сохранены'
      })
      return {
        ...state,
        item: action.payload
      }

    case actionNames.getItemSucceed:
      return {
        ...state,
        item: action.payload
      }

    case actionNames.getItemFailed:
      queueMicrotask(() => window.location.replace('/' + pageName))
      return {
        ...state,
        item: undefined
      }

    case actionNames.clearItem:
      return {
        ...state,
        item: undefined
      }

    case actionNames.removeItemSucceed:
      notification.success({
        placement: 'bottomRight',
        message: 'Успех',
        description: 'Данные успешно удалены'
      })
      return state

    case actionNames.setFilter:
      return {
        ...state,
        page: 1,
        filter: { ...state.filter, ...action.payload }
      }

    case actionNames.setSort:
      return {
        ...state,
        sort: action.payload
      }

    case actionNames.reset:
      return defaultState

    case actionNames.getHousesSucceed:
      return {
        ...state,
        houses: action.payload
      }

    case actionNames.getTariffsSucceed:
      return {
        ...state,
        tariffs: action.payload
      }

    case actionNames.clearLinks:
      return {
        ...state,
        houses: undefined,
        greyAddress: undefined,
        tariffs: undefined
      }

    case actionNames.addPaymentSucceed:
      notification.success({
        placement: 'bottomRight',
        message: 'Успех',
        description: 'Платеж успешно внесён'
      })
      return state

    default:
      return state || defaultState
  }
}
