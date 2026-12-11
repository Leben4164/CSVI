
import { Rows3, Columns3, StickyNotes, FileExclamationPoint } from "lucide-react"
import style from '../../analyze/analyze.module.css'
import Blank from "../blank"

export default function Summary(props: Summary) {


  return (
    <div>
      <h1 style={{ display: 'flex', justifyContent: 'center' }}>Summary</h1>
      <Blank />
      <div style={{
        display: 'flex',
        justifyContent: 'center'
      }}>
        <div id="rows" className={style.summaryBox}>
          <div className={style.iconTitle}>
            <Rows3 size={50} />
            <p id="summary-title">Rows</p>
          </div>
          <Blank />
          <p id="row-count" className={style.count}>{props.row_count}</p>
        </div>
        <Blank />
        <div id="columns" className={style.summaryBox}>
          <div className={style.iconTitle}>
            <Columns3 size={50} />
            <p id="summary-title">Columns</p>
          </div>
          <Blank />
          <p id="column-count" className={style.count}>{props.column_count}</p>
        </div>
        <Blank />
        <div id="dupe-rows" className={style.summaryBox}>
          <div className={style.iconTitle}>
            <StickyNotes size={50} />
            <p id="summary-title">Duplicate<br></br>Rows</p>
          </div>
          <Blank />
          <p id="dupe-rows-num" className={style.count}>{props.duplicate_row_count} ({props.duplicate_row_ratio}%)</p>
        </div>
        <Blank />
        <div id="issues" className={style.summaryBox}>
          <div className={style.iconTitle}>
            <FileExclamationPoint size={50} />
            <p id="summary-title">Issues</p>
          </div>
          <Blank />
          <p id="issue-count" className={style.count}>{props.issue_count}</p>

        </div>
      </div>
    </div>
  )
}