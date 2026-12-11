
'use client'

import { Card, Table, Tag, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table/interface'

const { Text } = Typography

export default function Columns({ data }: { data: Array<any> }) {
  const columns: ColumnsType = [
    {
      title: 'Index',
      dataIndex: 'index',
      key: 'index',
      width: 80,
      fixed: 'left',
      align: 'center',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: 'Data Type',
      dataIndex: 'data_type',
      key: 'data_type',
      width: 120,
      align: 'center',
      render: (type: string) => (
        <Tag
          color={
            type === 'numeric'
              ? 'blue'
              : type === 'categorical'
                ? 'green'
                : 'default'
          }
          style={{ fontSize: '12px', padding: '4px 12px' }}
        >
          {type}
        </Tag>
      ),
    },
    {
      title: 'Missing',
      dataIndex: 'missing',
      key: 'missing',
      width: 120,
      align: 'center',
      render: (missing: string) => (
        <span
          style={{
            color: '#ff4d4f',
            fontSize: '12px',
            fontWeight: '500',
          }}
        >
          {missing}
        </span>
      ),
    },
    {
      title: 'Count',
      dataIndex: ['statistics', 'count'],
      key: 'count',
      width: 80,
      align: 'center',
      render: (count: number) => count.toLocaleString(),
    },
    {
      title: 'Average',
      dataIndex: ['statistics', 'mean'],
      key: 'mean',
      width: 100,
      align: 'center',
      render: (mean: string) => (
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {mean}
        </Text>
      ),
    },
    {
      title: 'Min',
      dataIndex: ['statistics', 'min'],
      key: 'min',
      width: 80,
      align: 'center',
      render: (min: string) => (
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {min}
        </Text>
      ),
    },
    {
      title: 'Max',
      dataIndex: ['statistics', 'max'],
      key: 'max',
      width: 80,
      align: 'center',
      render: (max: string) => (
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {max}
        </Text>
      ),
    },
  ]

  const dataSource: Array<any> = []
  data.forEach((column: any) => {
    dataSource.push({
      key: column.index,
      index: column.index,
      name: column.name,
      data_type: column.data_type,
      missing: `${column.missing_count} (${column.missing_ratio}%)`,
      statistics: column.statistics,
      count: column.statistics.count,
      mean: column.statistics.mean,
      min: column.statistics.min,
      max: column.statistics.max,
    })
  })

  return (
    <div style={{ width: '90%', margin: '20px auto' }}>
      <Card
        title={<Text strong style={{ fontSize: '16px' }}>컬럼 상세 정보</Text>}
        style={{ maxWidth: '100%' }}
      >
        <Table
          columns={columns}
          dataSource={dataSource}
          pagination={{ pageSize: 30 }}
          scroll={{ x: 1200, y: Math.min(dataSource.length * 45, 600) }}
          size="small"
          rowKey="index"
          locale={{
            emptyText: '데이터가 없습니다.',
          }}
        />
      </Card>
    </div>
  )
}