"use client";

import { useState } from "react";
import { InboxOutlined } from "@ant-design/icons";
import type { UploadProps } from "antd";
import { Alert, message, Upload } from "antd";
import type { AnalysisResult } from "@/types/analysis";
import AnalysisResults from "./AnalysisResults";

const { Dragger } = Upload;

export default function CSVInput() {
  const [messageApi, contextHolder] = message.useMessage();
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const props: UploadProps = {
    name: "file", multiple: false, accept: ".csv", maxCount: 1,
    action: "/api/analyze", method: "POST", disabled: busy,
    beforeUpload(file) {
      if (!file.name.toLowerCase().endsWith(".csv")) {
        messageApi.error("CSV 파일만 업로드할 수 있습니다.");
        return Upload.LIST_IGNORE;
      }
      if (file.size > 200 * 1024 * 1024) {
        messageApi.error("파일 크기는 200MB 이하여야 합니다.");
        return Upload.LIST_IGNORE;
      }
      setResult(null); setError(null); setBusy(true);
      return true;
    },
    onChange({ file }) {
      if (file.status === "done") {
        setBusy(false);
        if (file.response?.status === "success") setResult(file.response);
        else setError(file.response?.error?.message ?? "분석 결과를 읽지 못했습니다.");
      } else if (file.status === "error") {
        setBusy(false);
        setError(file.response?.error?.message ?? "업로드에 실패했습니다. 서버 연결을 확인해 주세요.");
      } else if (file.status === "removed") {
        setBusy(false); setResult(null); setError(null);
      }
    },
    showUploadList: { showRemoveIcon: !busy },
  };
  return (
    <div style={{ width: "100%", maxWidth: 1100, margin: "0 auto", padding: "0 16px 48px" }}>
      {contextHolder}
      <div style={{ maxWidth: 500, margin: "0 auto" }}>
        <Dragger {...props}>
          <p className="ant-upload-drag-icon"><InboxOutlined /></p>
          <p className="ant-upload-text">{busy ? "CSV를 분석하고 있습니다…" : "파일을 클릭하거나 드래그해서 업로드 하세요"}</p>
          <p className="ant-upload-hint">UTF-8 .csv · 최대 200MB · 헤더 포함 100만 셀</p>
        </Dragger>
      </div>
      <div aria-live="polite" style={{ marginTop: 16 }}>
        {error && <Alert type="error" showIcon title="분석하지 못했습니다" description={error} />}
        {result && <AnalysisResults result={result} />}
      </div>
    </div>
  );
}
