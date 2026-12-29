import { SearchOutlined } from '@ant-design/icons'
import * as React from 'react'
import { transform } from 'lodash-es'
import { Input, Button } from 'antd'
import { PaginationProps } from 'antd'
import dayjs from 'dayjs'

export const getActions = <T, A>(actionNames: A) =>
  transform<any, any>(actionNames, (result: any, value, key) => {
    result[key] = (payload?: any) => ({
      type: value,
      payload
    })
  }) as T

interface IPaginationParams {
  defaultPageSize?: number
  pageSizeOptions?: Array<string>
}

export const getPaginationOptions = ({
  defaultPageSize,
  pageSizeOptions
}: IPaginationParams) => ({
  showTotal: (total: number, range: number[]) =>
    `${range[0]}-${range[1]} из ${total}`,
  showSizeChanger: true,
  defaultPageSize: defaultPageSize || 10,
  pageSizeOptions: pageSizeOptions || ['10', '50', '100']
})

export const getColumnSearchProps = (dataIndex: any, handleSearch: any) => {
  //   let searchInput
  return {
    filterDropdown: ({
      setSelectedKeys,
      selectedKeys,
      confirm,
      clearFilters
    }: any) => (
      <div style={{ padding: 8 }}>
        <Input
          ref={node => {
            // searchInput = node
          }}
          placeholder={`Введите запрос..`}
          value={selectedKeys[0] ?? ''}
          onChange={e => setSelectedKeys([e.target.value])}
          onPressEnter={() => handleSearch(dataIndex, selectedKeys[0], confirm)}
          style={{ width: 188, marginBottom: 8, display: 'block' }}
        />
        <Button
          type="primary"
          onClick={() => handleSearch(dataIndex, selectedKeys[0], confirm)}
          aria-label="Найти" icon={<SearchOutlined />}
          size="small"
          style={{ width: 90, marginRight: 8 }}
        >
          Найти
        </Button>
        <Button
          onClick={() => {
            setSelectedKeys([])
            handleSearch(dataIndex, undefined, confirm)
          }}
          size="small"
          style={{ width: 90 }}
        >
          Сброс
        </Button>
      </div>
    ),
    filterIcon: (filtered: any) => (
      <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />
    )
  }
}

export const getTableHandlers = (
  props: any,
  actions: any,
  pageName: string,
  navigate: (url: string) => void
) => ({
  handleSearch: (dataIndex: string, value: any, confirm: any) => {
    confirm()
    props.dispatch(actions.setFilter({ [dataIndex]: value }))
  },

  handleRemove: (record: any) => {
    props.dispatch(actions.removeItem(record))
  },

  handleCreate: () => {
    navigate(`/${pageName}/new`)
  },

  handleRowDoubleClick: (record: { id: number }) => {
    return {
      onDoubleClick: () => {
        navigate(`/${pageName}/${record.id}`)
      }
    }
  },

  handleTableChange: (
    pagination: PaginationProps,
    __: any,
    { field: fieldName, order }: any
  ) => {
    pagination.current && pagination.current !== props.page &&
      props.dispatch(actions.setPage(pagination.current))

    //debugger
    fieldName &&
      order &&
      props.dispatch(
        actions.setSort({
          fieldName,
          order:
            order === 'ascend'
              ? 'asc'
              : order === 'descend'
              ? 'desc'
              : undefined
        })
      )
  },

  handlePaginationChange: (page: number) => {
    // page !== props.page && props.dispatch(actions.setPage(page))
  },

  handlePaginationShowSizeChange: (current: number, size: number) => {
    props.dispatch(actions.setPageSize(size))
  }
})

export const requiredRules = {
  rules: [
    {
      required: true,
      message: 'Обязательно к заполнению!'
    }
  ]
}

export const title = (value: string) => (
  <div
    style={{
      wordWrap: 'break-word',
      wordBreak: 'break-all'
    }}
  >
    {value}
  </div>
)

export const render = (text: string) => (
  <div style={{ wordWrap: 'break-word', wordBreak: 'break-all' }}>{text}</div>
)

export const renderDate = (text: string) => (
  <div style={{ wordWrap: 'break-word', wordBreak: 'break-all' }}>
    {dayjs(text).format('DD-MM-YYYY HH:mm')}
  </div>
)

export const generatePassword = () => {
  const length = 6,
    charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
  let retVal = ''
  for (let i = 0, n = charset.length; i < length; ++i) {
    retVal += charset.charAt(Math.floor(Math.random() * n))
  }
  return retVal
}
