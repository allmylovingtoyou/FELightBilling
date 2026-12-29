import Directory from '../Directory'
import { actions } from './store'
import { pageName } from './constants'
import EditModal from './EditModal'
export default function Page(){
  return <Directory name={pageName} actions={actions} Editor={EditModal}/>
}
