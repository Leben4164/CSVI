# Ant Design (antd) 사용 가이드

antd v6 의 주요 컴포넌트와 사용법을 문서화했습니다.

## 📋 주요 컴포넌트

### 1. **Card** - 정보 카드 (Summary 컴포넌트용)

```tsx
import { Card, Statistic, Typography } from 'antd'
import { Rows3, Columns3, StickyNotes, FileExclamationPoint } from 'lucide-react'

const { Title, Text } = Typography

export default function Summary({ row_count, column_count, duplicate_row_count, duplicate_row_ratio, issue_count }) {
  return (
    <div>
      <Card style={{ maxWidth: '100%', margin: '0 auto' }}>
        <Card.Grid style={{ flex: 1, textAlign: 'center' }} hoverable>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
            <Rows3 size={48} />
            <Title level={5}>Rows</Title>
          </div>
          <Text type="secondary">총 행 수</Text>
          <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '8px' }}>{row_count}</div>
        </Card.Grid>
        
        <Card.Grid style={{ flex: 1, textAlign: 'center' }} hoverable>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
            <Columns3 size={48} />
            <Title level={5}>Columns</Title>
          </div>
          <Text type="secondary">총 열 수</Text>
          <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '8px' }}>{column_count}</div>
        </Card.Grid>
        
        <Card.Grid style={{ flex: 1, textAlign: 'center' }} hoverable>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
            <StickyNotes size={48} />
            <Title level={5}>Duplicate Rows</Title>
          </div>
          <Text type="secondary">중복 행</Text>
          <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '8px' }}>
            {duplicate_row_count} ({duplicate_row_ratio}%)
          </div>
        </Card.Grid>
        
        <Card.Grid style={{ flex: 1, textAlign: 'center' }} hoverable>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
            <FileExclamationPoint size={48} />
            <Title level={5}>Issues</Title>
          </div>
          <Text type="secondary">发现问题</Text>
          <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '8px' }}>{issue_count}</div>
        </Card.Grid>
      </Card>
    </div>
  )
}
```

**Card Grid 레이아웃**
- `Card.Grid`: Grid 셀로 사용 (flex 기반 레이아웃)
- `hoverable`: 호버 효과 추가

---

### 2. **Table** - 데이터 테이블 (Columns 컴포넌트용)

```tsx
import { Table, Tag, Typography } from 'antd'
import type { TableColumnsType, TableRowSelection } from 'antd/es/table/interface'

const { Title } = Typography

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

export default async function Columns({ data }: Data) {
  const table_columns: TableColumnsType = [
    {
      title: 'Index',
      dataIndex: 'index',
      key: 'index',
      sorter: (a: any, b: any) => a.index - b.index,
      fixed: 'left',
      width: 80,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      ellipsis: true,
    },
    {
      title: 'Data Type',
      dataIndex: 'data_type',
      key: 'data_type',
      sorter: true,
      render: (type: string) => (
        <Tag color={type === 'numeric' ? 'blue' : type === 'categorical' ? 'green' : 'default'}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Missing',
      dataIndex: 'missing',
      key: 'missing',
      sorter: (a: any, b: any) => a.missing_count - b.missing_count,
      render: (missing: string) => (
        <span style={{ color: '#ff4d4f' }}>{missing}</span>
      ),
    },
    {
      title: 'Statistics',
      dataIndex: 'statistics',
      key: 'statistics',
      render: (stats: string) => (
        <div style={{ fontSize: '12px', wordBreak: 'break-all' }}>
          {stats}
        </div>
      ),
    },
  ]

  const dataSource: Array<any> = []
  data.map((column) => {
    dataSource.push({
      key: column.index,
      index: column.index,
      name: column.name,
      data_type: column.data_type,
      missing: `${column.missing_count} (${column.missing_ratio}%)`,
      statistics: `Count: ${column.statistics.count} | Mean: ${column.statistics.mean} | Max: ${column.statistics.max} | Min: ${column.statistics.min}`,
    })
  })

  return (
    <div style={{ width: '70%', margin: '20px auto' }}>
      <Card title="Column Details" style={{ maxWidth: '100%', margin: '0 auto' }}>
        <Table
          columns={table_columns}
          dataSource={dataSource}
          pagination={{ pageSize: 30 }}
          scroll={{ x: 1000 }}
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
```

**Table 주요 속성**
- `columns`: 열 정의 ( sorter: 정렬 가능, render: 커스텀 렌더링)
- `dataSource`: 데이터 소스
- `pagination`: 페이지네이션
- `scroll`: 스크롤 설정
- `size`: 'small' | 'default' | 'large'
- `rowKey`: 고유 키 (row selection 시 필요)

---

### 3. **Alert** / **List** / **Empty** - 이슈 목록 (Issues 컴포넌트용)

#### **Alert** - 경고/이슈 표시

```tsx
import { Alert, Typography } from 'antd'
import { WarningOutlined, CloseCircleOutlined, InfoCircleOutlined } from '@ant-design/icons'

const { Title, Text } = Typography

const getSeverityConfig = (severity: string) => {
  const configs = {
    warning: {
      icon: <WarningOutlined />,
      type: 'warning',
      color: '#ff4d4f',
    },
    error: {
      icon: <CloseCircleOutlined />,
      type: 'error',
      color: '#faad14',
    },
    info: {
      icon: <InfoCircleOutlined />,
      type: 'info',
      color: '#1677ff',
    },
  }
  return configs[severity] || configs.info
}

export default function Issues({ issues }: Data) {
  return (
    <div style={{ width: '70%', margin: '20px auto' }}>
      <Card title="Detected Issues" style={{ maxWidth: '100%', margin: '0 auto' }}>
        <List
          dataSource={issues}
          renderItem={(issue) => {
            const config = getSeverityConfig(issue.severity)
            
            return (
              <List.Item>
                <Alert
                  message={
                    <span style={{ fontSize: '14px', fontWeight: 'bold', color: config.color }}>
                      {config.icon}
                      {issue.type === 'missing_value' && '결측값'}
                      {issue.type === 'invalid_value' && '유효치 않은 값'}
                      {issue.type === 'duplicate_row' && '중복 행'}
                      {issue.type === 'outlier' && '이상치'}
                    </span>
                  }
                  description={
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {issue.message.replace(/{([^}]+)}/g, (match: string, p1: string) => {
                        if (p1 === '컬럼 이름') return issue.column_name
                        if (p1 === '이슈가 확인된 셀 개수') return issue.count.toString()
                        return match
                      })}
                    </Text>
                  }
                  type={config.type}
                  showIcon
                  style={{ borderRadius: '8px', marginBottom: '12px' }}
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
```

**Alert 타입**
- `success`: 성공
- `info`: 정보 (기본)
- `warning`: 경고
- `error`: 오류

**List 컴포넌트**
- `dataSource`: 데이터 배열
- `renderItem`: 각 항목 렌더링

#### **Empty** - 빈 상태 표시

```tsx
import { Empty, Typography } from 'antd'
import { InboxOutlined } from '@ant-design/icons'

const { Text } = Typography

if (issues.length === 0) {
  return (
    <div style={{ width: '70%', margin: '20px auto' }}>
      <Card>
        <Empty
          description={
            <Text type="secondary">
              아직 발견된 이슈가 없습니다.
            </Text>
          }
          image={InboxOutlined}
          imageStyle={{ fontSize: 100 }}
        />
      </Card>
    </div>
  )
}
```

---

### 4. **Badge** / **Tag** - 상태 표시

```tsx
import { Badge, Tag } from 'antd'

// Badge: 상태 표시
const statusBadge = (status: string) => (
  <Badge color={status === 'active' ? 'green' : 'red'} text={status} />
)

// Tag: 라벨 표시
const typeTag = (type: string) => (
  <Tag color={type === 'numeric' ? 'blue' : 'green'}>
    {type}
  </Tag>
)
```

---

### 5. **Progress** - 진행도 표시 (Summary 확장용)

```tsx
import { Progress, Card, Typography } from 'antd'

const { Text } = Typography

export default function Summary({ row_count, duplicate_row_count, duplicate_row_ratio }) {
  return (
    <Card style={{ maxWidth: '100%', margin: '0 auto' }}>
      <Card.Grid style={{ flex: 1, textAlign: 'center' }}>
        <Title level={5}>Rows</Title>
        <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{row_count}</div>
      </Card.Grid>
      
      <Card.Grid style={{ flex: 1, textAlign: 'center' }}>
        <Title level={5}>Columns</Title>
        <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{column_count}</div>
      </Card.Grid>
      
      <Card.Grid style={{ flex: 1, textAlign: 'center' }}>
        <Title level={5}>Duplicate Rows</Title>
        <div style={{ fontSize: '28px', fontWeight: 'bold' }}>
          {duplicate_row_count} ({duplicate_row_ratio}%)
        </div>
        <Progress
          percent={parseFloat(duplicate_row_ratio)}
          strokeColor={parseFloat(duplicate_row_ratio) > 10 ? 'red' : '#1677ff'}
          showInfo={false}
          style={{ marginTop: '12px' }}
        />
      </Card.Grid>
      
      <Card.Grid style={{ flex: 1, textAlign: 'center' }}>
        <Title level={5}>Issues</Title>
        <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{issue_count}</div>
      </Card.Grid>
    </Card>
  )
}
```

---

### 6. **Statistic** - 통계 정보

```tsx
import { Card, Statistic, Typography } from 'antd'

const { Title } = Typography

export default function Summary({ ... }) {
  return (
    <Card style={{ maxWidth: '100%', margin: '0 auto' }}>
      <Statistic
        title="Total Rows"
        value={row_count}
        precision={0}
        suffix=""
        valueStyle={{ fontSize: '28px', fontWeight: 'bold' }}
        showIcon={false}
      />
      
      <Statistic
        title="Duplicate Row Ratio"
        value={duplicate_row_ratio}
        precision={2}
        suffix="%"
        valueStyle={{ color: parseFloat(duplicate_row_ratio) > 10 ? '#ff4d4f' : '#1677ff' }}
        showIcon={false}
      />
    </Card>
  )
}
```

---

## 🎨 스타일 가이드

### **Card 스타일**
```tsx
<Card
  style={{ 
    maxWidth: '100%', 
    margin: '0 auto',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  }}
>
  {/* 내용 */}
</Card>
```

### **Color Token** (antd v6)
```tsx
import { ConfigProvider } from 'antd'
import type { Token } from 'antd/es/config-provider'

// Custom theme
const configProviderProps = {
  token: {
    colorPrimary: '#1677ff',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#ff4d4f',
  },
}

<ConfigProvider {...configProviderProps}>
  {/* 앱 내용 */}
</ConfigProvider>
```

### **Layout Grid**
```tsx
<Card.Grid style={{ flex: 1, textAlign: 'center', padding: '24px' }}>
  {/* 내용 */}
</Card.Grid>
```

---

## 📦 설치 및 기본 설정

```bash
# 설치
npm install antd

# antd v6 의 ConfigProvider 사용 (권장)
import { ConfigProvider } from 'antd'
import type { ConfigProviderProps } from 'antd'

// _app.tsx
export default function App({ Component, pageProps }: AppProps) {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1677ff',
        },
      }}
    >
      <Component {...pageProps} />
    </ConfigProvider>
  )
}
```

---

## 🔗 유틸리티 컴포넌트

### **Space** - 간격 관리
```tsx
import { Space, Space.Separator } from 'antd'

<Space direction="vertical" size="middle">
  <Card />
  <Card />
  <Separator />
  <Card />
</Space>
```

### **Divider** - 구분선
```tsx
import { Divider } from 'antd'

<Card>
  내용
  <Divider> 구분 </Divider>
  내용
</Card>
```

### **Button** - 버튼
```tsx
import { Button } from 'antd'

<Button type="primary">확인</Button>
<Button type="default">취소</Button>
<Button danger>삭제</Button>
```

---

## ✅ 요약

| 컴포넌트 | 용도 | Summary | Columns | Issues |
|---------|------|---------|---------|--------|
| **Card** | 정보 카드 | ✅ | ✅ | ✅ |
| **Grid** | 레이아웃 | ✅ | - | - |
| **Table** | 데이터 테이블 | - | ✅ | - |
| **Alert** | 경고 표시 | - | - | ✅ |
| **List** | 목록 | - | - | ✅ |
| **Empty** | 빈 상태 | - | - | ✅ |
| **Tag** | 라벨 | - | ✅ | ✅ |
| **Badge** | 상태 | - | ✅ | ✅ |
| **Progress** | 진행도 | ✅ | - | - |
| **Statistic** | 통계 | ✅ | - | - |
