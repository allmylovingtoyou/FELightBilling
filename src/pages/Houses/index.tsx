import { PlusOutlined } from '@ant-design/icons'
import * as React from 'react'
import { connect, DispatchProp } from 'react-redux'
import { useNavigate, useParams } from 'react-router'
import { Table, Button } from 'antd'
import { IStore } from '../../interfaces'
import { actions } from './store'
import { getColumns, pageName, IPageStore } from './constants'
import EditModal from './EditModal'
import { getTableHandlers, getPaginationOptions } from '../../utils/helpers'

function Page(props: IPageStore & DispatchProp) {
  const navigate = useNavigate()
  const { id } = useParams()
  const handlers = getTableHandlers(props, actions, pageName, navigate)

  React.useEffect(() => {
    props.dispatch(actions.getList())

    return () => {
      props.dispatch(actions.reset())
    }
  }, [])

  return (
    <React.Fragment>
      <Button
        onClick={handlers.handleCreate}
        style={{ margin: 16 }}
        aria-label="Добавить" icon={<PlusOutlined />}
      />

      <Table
        rowKey="id"
        bordered
        scroll={{ x: true, y: 'calc(100vh - 315px)' }}
        dataSource={props.list}
        columns={getColumns({
          handleSearch: handlers.handleSearch,
          handleRemove: handlers.handleRemove
        })}
        pagination={{
          ...getPaginationOptions({}),
          onChange: handlers.handlePaginationChange,
          onShowSizeChange: handlers.handlePaginationShowSizeChange,
          pageSize: props.pageSize,
          total: props.total,
          current: props.page
        }}
        onRow={handlers.handleRowDoubleClick}
        onChange={handlers.handleTableChange}
      />

      {id && <EditModal />}
    </React.Fragment>
  )
}

const mapState2Props = (state: IStore) => ({ ...state[pageName] })

export default connect(mapState2Props)(Page)
