
import { Table, TableColumnsType } from "antd";

type Columns = {
  index: number
  name: string
  data_type: DataType
  missing_count: number
  missing_ratio: number
  statistics: Statistics
}

type Data = {
  data: Array<Columns>
}

function sortIndex(rowA: any, rowB: any) {
  return rowA.index - rowB.index
}

export default async function Columns({ data }: Data) {
  const table_columns: TableColumnsType = [
    {
      title: 'Index',
      dataIndex: 'index',
      key: 'index',
      sorter: true,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
    },
    {
      title: 'Data Type',
      dataIndex: 'data_type',
      key: 'data_type',
      sorter: true,
    },
    {
      title: 'Missing',
      dataIndex: 'missing',
      key: 'missing',
      sorter: true,
    },
    {
      title: 'Statistics',
      dataIndex: 'statistics',
      key: 'statistics'
    }
  ]
  const dataSource: Array<any> = []
  data.map((column => {
    dataSource.push({
      key: column.index,
      index: column.index,
      name: column.name,
      data_type: column.data_type,
      missing: `${column.missing_count} (${column.missing_ratio}%)`,
      statistics: `Count: ${column.statistics.count} | Mean: ${column.statistics.mean} | Max: ${column.statistics.max} | Min: ${column.statistics.min}`
    })
  }))

  return (
    <div style={{ width: '70%', margin: '20px auto' }}>
      <Table
        columns={table_columns}
        dataSource={dataSource}
        pagination={{ pageSize: 30 }}
        scroll={{ y: 30 * 5 }}
        size="medium"
      />
    </div>

  )
}