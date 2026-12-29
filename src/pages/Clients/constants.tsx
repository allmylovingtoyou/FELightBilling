import { IHousesStore, IHouse, IClientsStore, IClient } from '../../interfaces'

export const pageName = 'clients'
export const apiUrl = '/api/Client/Client'
export const actionPrefix: String = 'CLIENTS'
export interface IPageStore extends IClientsStore {}
export interface IItem extends IClient {}
