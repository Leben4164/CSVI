'use client'

import { Card, Alert, Typography, Button, Space } from 'antd'
import { ArrowLeft, AlertTriangle, AlertCircle } from 'lucide-react'

const { Title, Text, Paragraph } = Typography

interface ErrorData {
  message: string
  error?: string
  cause?: string
}

export default function Errors({ message, error, cause }: ErrorData) {
  return (
    <div style={{ padding: '40px 20px' }}>
      <Card
        title={
          <Space align="center">
            <AlertTriangle size={24} color="#ff4d4f" />
            <Title level={3} style={{ margin: 0, color: '#ff4d4f' }}>
              분석 실패
            </Title>
          </Space>
        }
        style={{ maxWidth: '100%', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
      >
        <Alert
          message={
            <Text strong style={{ fontSize: '16px', color: '#ff4d4f' }}>
              CSV 분석을 수행할 수 없습니다.
            </Text>
          }
          description={
            <div style={{ fontSize: '14px', color: '#666' }}>
              <Text strong>오류 원인:</Text> {message}
              {error && (
                <div
                  style={{
                    marginTop: '12px',
                    padding: '12px',
                    backgroundColor: '#fff1f0',
                    borderRadius: '4px',
                    fontSize: '12px',
                    color: '#ff4d4f',
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                  }}
                >
                  {error}
                </div>
              )}
            </div>
          }
          type="error"
          showIcon
          style={{
            marginBottom: '20px',
            borderRadius: '8px',
            border: '1px solid #ff4d4f',
          }}
        />

        {cause && (
          <Alert
            message="추정 원인"
            description={
              <Paragraph style={{ fontSize: '13px', color: '#666' }}>
                {cause}
              </Paragraph>
            }
            type="warning"
            showIcon
            style={{
              marginBottom: '20px',
              borderRadius: '8px',
              border: '1px solid #faad14',
            }}
          />
        )}

        <Alert
          message="해결 방법"
          description={
            <div style={{ fontSize: '13px', color: '#333' }}>
              <ul style={{ paddingLeft: '24px', margin: 0 }}>
                <li>CSV 파일 포맷이 올바른지 확인해주세요</li>
                <li>파일 크기가 200MB 를 초과하지 않는지 확인해주세요</li>
                <li>파일 확장자가 .csv 로 끝나는지 확인해주세요</li>
                <li>UTF-8 인코딩으로 저장된 파일을 사용해주세요</li>
              </ul>
            </div>
          }
          type="info"
          showIcon
          style={{
            borderRadius: '8px',
            border: '1px solid #1677ff',
          }}
        />

        <Space style={{ marginTop: '20px' }}>
          <Button
            type="primary"
            icon={<ArrowLeft size={16} />}
            onClick={() => window.location.href = '/'}
          >
            홈으로 돌아가기
          </Button>
        </Space>
      </Card>
    </div>
  )
}
