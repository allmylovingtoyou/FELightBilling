import { IHousesStore, IHouse } from '../../interfaces'

export const pageName = 'houses'
export const apiUrl = '/api/House/House'
export const actionPrefix: String = 'HOUSES'
export interface IPageStore extends IHousesStore {}
export interface IItem extends IHouse {}
