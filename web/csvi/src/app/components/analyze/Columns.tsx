
'use client'

import { Card, Table, Tag, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table/interface'

const { Text } = Typography

type AnalysisColumn = {
  index: number
  name: string
  data_type: string
  missing_count: number
  missing_ratio: number | null
  statistics: { count: number; mean: number | null; min: number | null; max: number | null } | null
}

export default function Columns({ data }: { data: Array<AnalysisColumn> }) {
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
      render: (count: number | null | undefined) =>
        count !== null && count !== undefined ? count.toLocaleString() : '-',
    },
    {
      title: 'Average',
      dataIndex: ['statistics', 'mean'],
      key: 'mean',
      width: 100,
      align: 'center',
      render: (mean: string | number | null | undefined) => (
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {mean !== null && mean !== undefined ? mean : ''}
        </Text>
      ),
    },
    {
      title: 'Min',
      dataIndex: ['statistics', 'min'],
      key: 'min',
      width: 80,
      align: 'center',
      render: (min: string | number | null | undefined) => (
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {min !== null && min !== undefined ? min : ''}
        </Text>
      ),
    },
    {
      title: 'Max',
      dataIndex: ['statistics', 'max'],
      key: 'max',
      width: 80,
      align: 'center',
      render: (max: string | number | null | undefined) => (
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {max !== null && max !== undefined ? max : ''}
        </Text>
      ),
    },
  ]

  const dataSource: Array<any> = []
  data.forEach((column: any) => {
    const stats = column.statistics
    const missingRatioText = column.missing_ratio !== null
      ? `${column.missing_ratio.toFixed(2)}%`
      : 'N/A'

    dataSource.push({
      key: column.index,
      index: column.index,
      name: column.name,
      data_type: column.data_type,
      missing: `${column.missing_count} (${missingRatioText})`,
      statistics: stats,
      count: stats?.count ?? 0,
      mean: stats?.mean ?? null,
      min: stats?.min ?? null,
      max: stats?.max ?? null,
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