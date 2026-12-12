'use client'

import { Card, Alert, List, Typography, Badge } from 'antd'

const { Text } = Typography

type Issue = {
  type: 'missing_value' | 'invalid_value' | 'duplicate_row' | 'outlier'
  severity: 'warning' | 'error' | 'info'
  column_index: number | null
  column_name: string | null
  count: number
  row_indices: Array<number>
  message: string
}

type Data = {
  issues: Array<Issue>
}

const getSeverityConfig = (severity: string) => ({
  type: severity as 'error' | 'success' | 'warning' | 'info',
  color: severity === 'warning' ? '#faad14' : severity === 'error' ? '#ff4d4f' : '#1677ff',
  icon: severity === 'warning' ? <WarningOutlined /> : severity === 'error' ? <CloseOutlined /> : <InfoOutlined />,
})

import { WarningOutlined, CloseOutlined, InfoOutlined } from '@ant-design/icons'

const getTypeWord = (type: string): string => {
  switch (type) {
    case 'missing_value':
      return '결측값'
    case 'invalid_value':
      return '유효치 않은 값'
    case 'duplicate_row':
      return '중복 행'
    case 'outlier':
      return '이상치'
    default:
      return type
  }
}

const getMessageReplacements = (issueType: string): Record<string, string> => {
  switch (issueType) {
    case 'missing_value':
      return {
        '이슈 유형에 해당하는 단어': '결측값',
        'missing value': '결측값',
      }
    case 'invalid_value':
      return {
        '이슈 유형에 해당하는 단어': '유효치 않은 값',
        'invalid value': '유효치 않은 값',
      }
    case 'duplicate_row':
      return {
        '이슈 유형에 해당하는 단어': '중복 행',
        'duplicate row': '중복 행',
      }
    case 'outlier':
      return {
        '이슈 유형에 해당하는 단어': '이상치',
        'outlier': '이상치',
      }
    default:
      return {}
  }
}

export default function Issues({ issues }: Data) {
  const formattedIssues = issues.map((issue) => ({
    ...issue,
    severityConfig: getSeverityConfig(issue.severity),
    typeWord: getTypeWord(issue.type),
    typeReplacements: getMessageReplacements(issue.type),
  }))

  return (
    <div style={{ width: '90%', margin: '20px auto' }}>
      <Card
        title={<Text strong style={{ fontSize: '16px' }}>Detected Issues</Text>}
        style={{ maxWidth: '100%' }}
      >
        <List
          dataSource={formattedIssues}
          renderItem={(issue) => {
            const config = issue.severityConfig

            return (
              <List.Item>
                <Alert
                  title={
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: 'bold',
                        color: config.color,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span>{config.icon}</span>
                      <span>{issue.typeWord}</span>
                    </div>
                  }
                  description={
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#666',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '12px',
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        strong
                        style={{
                          color: config.color,
                          fontSize: '12px',
                        }}
                      >
                        {issue.message.replace(
                          /{([^}]+)}/g,
                          (match: string, p1: string) => {
                            const replacements = issue.typeReplacements
                            if (p1 === '컬럼 이름') return issue.column_name
                            if (p1 === '이슈가 확인된 셀 개수') return issue.count.toString()
                            if (replacements[p1]) return replacements[p1]
                            return match
                          },
                        )}
                      </Text>
                      <Text
                        type="secondary"
                        style={{ fontSize: '11px', color: '#999' }}
                      >
                        {issue.column_name !== null ? `컬럼: ${issue.column_name}` : `컬럼: 인덱스 ${issue.column_index}`}
                      </Text>
                      <Badge
                        color={config.color === '#faad14' ? 'orange' : config.color === '#ff4d4f' ? 'red' : 'blue'}
                        text={issue.count}
                        style={{ fontSize: '11px' }}
                      />
                    </div>
                  }
                  type={config.type}
                  style={{
                    borderRadius: '8px',
                    marginBottom: '12px',
                    border: `1px solid ${config.color}`
                  }}
                />
              </List.Item>
            )
          }}
          style={{ padding: 0 }}
        />
      </Card>
    </div>
  )
}
