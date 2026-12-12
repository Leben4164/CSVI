'use client'

import { Typography } from 'antd'
import { Rows3, Columns3, StickyNotes, FileExclamationPoint } from 'lucide-react'

const { Title, Text } = Typography

export default function Summary({
  row_count,
  column_count,
  duplicate_row_count,
  duplicate_row_ratio,
  issue_count,
}: {
  row_count: number
  column_count: number
  duplicate_row_count: number
  duplicate_row_ratio: number | null
  issue_count: number
}) {
  return (
    <div
      style={{
        maxWidth: '90%',
        margin: '20px auto',
        padding: '20px',
        backgroundColor: '#fafafa',
        borderRadius: '8px',
        border: '1px solid #f0f0f0',
      }}
    >
      <div style={{ fontSize: '18px', fontWeight: 'bold', textAlign: 'center', marginBottom: '20px' }}>
        Data Summary
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div
          style={{
            flex: '1 1 220px',
            textAlign: 'center',
            padding: '20px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            border: '1px solid #e8e8e8',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <Rows3 size={32} style={{ color: '#1677ff' }} />
            <Title level={5} style={{ margin: 0, fontSize: '16px' }}>Rows</Title>
          </div>
          <Text type="secondary" style={{ fontSize: '12px', margin: '8px 0 0' }}>
            Total rows
          </Text>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1677ff', marginTop: '8px' }}>
            {row_count.toLocaleString()}
          </div>
        </div>

        <div
          style={{
            flex: '1 1 220px',
            textAlign: 'center',
            padding: '20px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            border: '1px solid #e8e8e8',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <Columns3 size={32} style={{ color: '#1677ff' }} />
            <Title level={5} style={{ margin: 0, fontSize: '16px' }}>Columns</Title>
          </div>
          <Text type="secondary" style={{ fontSize: '12px', margin: '8px 0 0' }}>
            Total columns
          </Text>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1677ff', marginTop: '8px' }}>
            {column_count.toLocaleString()}
          </div>
        </div>

        <div
          style={{
            flex: '1 1 220px',
            textAlign: 'center',
            padding: '20px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            border: '1px solid #e8e8e8',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <StickyNotes size={32} style={{ color: '#faad14' }} />
            <Title level={5} style={{ margin: 0, fontSize: '16px' }}>Duplicate Rows</Title>
          </div>
          <Text type="secondary" style={{ fontSize: '12px', margin: '8px 0 0' }}>
            Duplicate rows
          </Text>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#faad14', marginTop: '8px' }}>
            {duplicate_row_count.toLocaleString()}
          </div>
          <Text style={{ fontSize: '14px', color: '#666' }}>
            {duplicate_row_ratio !== null ? `${(duplicate_row_ratio * 100).toFixed(2)}%` : 'N/A'} of total
          </Text>
        </div>

        <div
          style={{
            flex: '1 1 220px',
            textAlign: 'center',
            padding: '20px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            border: '1px solid #e8e8e8',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <FileExclamationPoint size={32} style={{ color: '#ff4d4f' }} />
            <Title level={5} style={{ margin: 0, fontSize: '16px' }}>Issues</Title>
          </div>
          <Text type="secondary" style={{ fontSize: '12px', margin: '8px 0 0' }}>
            Total issues
          </Text>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ff4d4f', marginTop: '8px' }}>
            {issue_count.toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  )
}