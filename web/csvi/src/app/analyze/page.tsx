
import { Suspense } from "react"
import Columns from "../components/analyze/Columns"
import Summary from "../components/analyze/Summary"
import Issues from "../components/analyze/Issues"
import Blank from "../components/blank"

export default function Analyze() {
  //개발 편의를 위한 임시 주석 처리
  //const data: AnalyzeResult = JSON.parse(sessionStorage.getItem('analyze-result')!)
  const data: AnalyzeResult = {
    "status": "success", //엔진에서의 분석 성공 여부
    "file_name": "sample.csv", //분석한 파일 이름

    "summary": { //전체 분석 결과 요약(거시적인 정보)
      "row_count": 100, //행 수
      "column_count": 2, //열 수
      "duplicate_row_count": 5, //중복 열 개수
      "duplicate_row_ratio": 0.05, //중복 열 비율
      "issue_count": 3 //이슈 개수
    },

    "columns": [ //각 컬럼당 분석 결과
      {
        "index": 0, //컬럼의 인덱스
        "name": "age", //컬럼 이름
        "data_type": "integer", //컬럼 타입
        "missing_count": 10, //컬럼 내 결측치 개수
        "missing_ratio": 0.1, //컬럼 전체 대비 결측치 비율
        "statistics": { //기초 통계 수치
          "count": 90, //컬럼내 요소 개수
          "mean": 25.5, //컬럼내 평균
          "min": 18, //컬럼내 최소값
          "max": 60 //컬럼내 최대값
        }
      },
      {
        "index": 1,
        "name": "name",
        "data_type": "string",
        "missing_count": 0,
        "missing_ratio": 0,
        "statistics": {
          "count": 50,
          "mean": 25,
          "min": 0,
          "max": 100
        }
      }
    ],

    "issues": [ //문제 종류, 위험도, 발생 위치 등을 기록
      {
        /*
        *이슈 유형
        *missing_value(빈 셀 또는 결측값),
        *invalid_value(자료형과 맞지 않는 값),
        *duplicate_row(완전히 동일한 행),
        *outlier(통계적으로 극단적인 값),
        */
        "type": "missing_value",
        "severity": "warning", //위험도(error, warning, info)
        "column_index": 0, //컬럼 위치
        "column_name": "age", //컬럼 이름
        "count": 10, //이슈가 확인된 셀 개수
        "row_indices": [3, 7, 12, 18, 25, 31, 42, 56, 78, 91], //이슈가 확인된 셀 위치
        "message": "{컬럼 이름}컬럼이 {이슈가 확인된 셀 개수}개의 {이슈 유형에 해당하는 단어}에 해당하는 수치를 가지고 있습니다."
      },
      {
        "type": "invalid_value",
        "severity": "error",
        "column_index": 0,
        "column_name": "age",
        "count": 1,
        "row_indices": [15],
        "message": "{컬럼 이름}컬럼이 {이슈가 확인된 셀 개수}개의 {이슈 유형에 해당하는 단어}에 해당하는 수치를 가지고 있습니다."
      }
    ],

    "error": null
  }

  return (
    <div>
      <Blank />
      <Suspense fallback={<div></div>}>
        <Summary
          row_count={data.summary.row_count}
          column_count={data.summary.column_count}
          duplicate_row_count={data.summary.duplicate_row_count}
          duplicate_row_ratio={data.summary.duplicate_row_ratio}
          issue_count={data.summary.issue_count}
        />
        <Columns data={data.columns} />
        <Issues issues={data.issues} />
      </Suspense>


    </div >
  )
}
