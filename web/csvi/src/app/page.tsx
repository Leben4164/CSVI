import { Suspense } from "react";
import CSVInput from "./components/main/CSVInput";
import Image from "next/image"
import logoImage from "../../assets/logo.png"
import Blank from "./components/blank";

export default function Home() {
  return (
    <div>
      <center>
        <p>　</p>
        <p>　</p>
        <Image
          src={logoImage}
          alt="logo image"
          loading="eager"
          width={400}
          height={300}
        />
        <p>데이터를 이해하는 가장 빠른 방법</p>
        <p>CSV파일을 업로드해 구조, 통계, 품질을 확인해보세요.</p>
        <Blank />
        <Suspense fallback={<div></div>}>
          <CSVInput />
        </Suspense>
      </center>
    </div>
  );
}
