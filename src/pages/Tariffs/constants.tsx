import { ITariffsStore, ITariff } from '../../interfaces'

export const pageName = 'tariffs'
export const apiUrl = '/api/Tariff/Tariff'
export const actionPrefix: String = 'TARIFFS'
export interface IPageStore extends ITariffsStore {}
export interface IItem extends ITariff {}
