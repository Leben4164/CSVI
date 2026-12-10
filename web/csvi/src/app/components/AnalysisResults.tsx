import { Alert, Card, Col, Progress, Row, Statistic, Table, Tag, Typography } from "antd";
import type { AnalysisResult } from "@/types/analysis";

const { Title, Paragraph, Text } = Typography;
const display = (value: number | null | undefined) => value == null ? "—" : value.toLocaleString("ko-KR", { maximumFractionDigits: 6 });
const types = { unknown: "판별 불가", string: "문자열", integer: "정수", float: "실수" };
const issues = { missing_value: "결측값", invalid_value: "숫자 형식 오류", duplicate_row: "중복 행" };

export default function AnalysisResults({ result }: { result: AnalysisResult }) {
  const s = result.summary;
  return (
    <section aria-label="분석 결과" style={{ textAlign: "left", marginTop: 32 }}>
      <Title level={2}>분석 결과</Title>
      <Paragraph style={{ overflowWrap: "anywhere" }}>{result.file_name}</Paragraph>
      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}><Card><Statistic title="데이터 행" value={s.row_count} /></Card></Col>
        <Col xs={12} md={6}><Card><Statistic title="열" value={s.column_count} /></Card></Col>
        <Col xs={12} md={6}><Card><Statistic title="중복 행" value={s.duplicate_row_count} /></Card></Col>
        <Col xs={12} md={6}><Card><Statistic title="품질 문제 그룹" value={s.issue_count} /></Card></Col>
      </Row>
      <Paragraph style={{ marginTop: 16 }}>중복 행 비율: {s.duplicate_row_ratio === null ? "—" : `${display(s.duplicate_row_ratio * 100)}%`}</Paragraph>
      {s.row_count === 0 && <Alert type="info" title="헤더만 있는 파일입니다. 데이터 행을 추가하면 통계를 계산할 수 있습니다." />}
      <Title level={3}>열별 타입·결측값·기초 통계</Title>
      <Table rowKey="index" dataSource={result.columns} scroll={{ x: 900 }} pagination={{ pageSize: 10, showSizeChanger: false }} columns={[
        { title: "열", dataIndex: "name", render: (name: string) => <Text style={{ overflowWrap: "anywhere" }}>{name}</Text> },
        { title: "타입", dataIndex: "data_type", render: (type: keyof typeof types) => <Tag>{types[type]}</Tag> },
        { title: "결측값", dataIndex: "missing_count" },
        { title: "결측 비율", width: 170, render: (_, c) => c.missing_ratio === null ? "—" : <Progress percent={Number((c.missing_ratio * 100).toFixed(2))} size="small" aria-label={`${c.name} 결측 비율`} /> },
        { title: "유효 숫자 수", render: (_, c) => display(c.statistics?.count) },
        { title: "평균", render: (_, c) => display(c.statistics?.mean) },
        { title: "최솟값", render: (_, c) => display(c.statistics?.min) },
        { title: "최댓값", render: (_, c) => display(c.statistics?.max) },
      ]} />
      <Title level={3}>품질 문제</Title>
      <Paragraph type="secondary">위치는 헤더를 제외한 데이터 행 순서이며, 화면에서는 1부터 표시합니다. 중복은 첫 행 이후의 반복만 집계합니다.</Paragraph>
      {result.issues.length === 0 ? <Alert type="success" title="검사한 항목에서 결측값·중복 행·숫자 형식 오류가 발견되지 않았습니다." /> :
        <Table rowKey={(issue) => `${issue.type}-${issue.column_index}`} dataSource={result.issues} scroll={{ x: 650 }} pagination={{ pageSize: 10, showSizeChanger: false }} columns={[
          { title: "문제", render: (_, issue) => <Tag color={issue.severity === "error" ? "red" : "orange"}>{issues[issue.type]}</Tag> },
          { title: "열", render: (_, issue) => issue.column_name ?? "전체 행" },
          { title: "개수", dataIndex: "count" },
          { title: "데이터 행 위치", render: (_, issue) => `${issue.row_indices.slice(0, 20).map((i) => i + 1).join(", ")}${issue.count > 20 ? ` 외 ${issue.count - 20}개` : ""}` },
        ]} />}
    </section>
  );
}
