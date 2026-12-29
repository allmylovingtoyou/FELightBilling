import { ITariffsStore, ITariff } from '../../interfaces'

export const pageName = 'services'
export const apiUrl = '/api/Tariff/Tariff'
export const actionPrefix: String = 'SERVICES'
export interface IPageStore extends ITariffsStore {}
export interface IItem extends ITariff {}
