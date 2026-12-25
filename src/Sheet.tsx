import { memo } from "react";

export const HL: [string, string][] = [["노랑", "#ffe06b"], ["초록", "#a6e6b0"], ["파랑", "#a5d5fb"], ["분홍", "#fbb6d0"], ["주황", "#ffc98a"]];
export interface DocState {
  wght: number; track: number; stretch: number;
  hidden: Record<string, boolean>; mosaic: boolean; color: number; marked: boolean;
}

/** 직접 고치는 줄. 다시 그려도 쓰던 글자가 지워지지 않게 내용은 처음 한 번만 넣는다. */
const Line = memo(function Line({ edit, wght, track, stretch }: { edit: boolean; wght: number; track: number; stretch: number }) {
  return (
    <span className={`ed w${edit ? " on" : ""}`} style={{ "--n": 4 } as React.CSSProperties}>
      <span contentEditable={edit} suppressContentEditableWarning spellCheck={false} role={edit ? "textbox" : undefined} aria-label={edit ? "고칠 글자" : undefined}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } e.stopPropagation(); }}
        style={{ fontWeight: wght, letterSpacing: `${track / 100}em`, transform: `scaleX(${stretch / 100})` }}>전시는 11월 7일부터 열흘 동안 엽니다.</span>
    </span>
  );
});

function Body({ mode, s, set }: { mode: string; s: DocState; set?: (p: Partial<DocState>) => void }) {
  const w = (n: number) => ({ className: "w", style: { "--n": n } as React.CSSProperties });
  const secret = (id: string, v: string) => (
    <button type="button" tabIndex={mode === "redact" ? 0 : -1} disabled={mode !== "redact"} aria-label={s.hidden[id] ? "가려진 값, 눌러서 보기" : `${v}, 눌러서 가리기`}
      className={`rd${mode === "redact" ? " on" : ""}${s.mosaic ? " mo" : ""}${s.hidden[id] ? " hid" : ""}`}
      onClick={() => set?.({ hidden: { ...s.hidden, [id]: !s.hidden[id] } })} style={{ color: "inherit" }}>{v}<i /></button>
  );
  return (
    <div className="doc">
      <h3><span {...w(0)}>가을 사진전 대관 계약서</span></h3>
      <div className="by"><span {...w(1)}>물빛 전시관, 2026년 10월 2일</span></div>
      <p><span {...w(2)}>빌리는 곳은 1층 전시실과 앞마당이며, 준비하는 날 이틀을 더해 모두 열이틀 동안 씁니다.</span></p>
      <Line edit={mode === "edit"} wght={s.wght} track={s.track} stretch={s.stretch} />
      <p>
        <span className={`w hl${s.marked ? " on" : ""}${mode === "mark" ? " act" : ""}`} style={{ "--hl": HL[s.color][1], "--n": 5 } as React.CSSProperties} onClick={() => mode === "mark" && set?.({ marked: !s.marked })}>
          액자를 거는 못은 전시관이 정한 자리에만 박고, 전시가 끝나면 벽을 처음처럼 돌려놓습니다.
        </span>
      </p>
      <dl>
        <div><dt>사업자번호</dt><dd {...w(7)}>{secret("biz", "123-45-67890")}</dd></div>
        <div><dt>대관료</dt><dd {...w(8)}>{secret("sum", "1,800,000원")}</dd></div>
        <div><dt>입금 계좌</dt><dd {...w(9)}>{secret("acc", "110-000-123456")}</dd></div>
      </dl>
      <div className="sign"><span {...w(11)}>빌리는 사람 <b>한가을</b></span><br /><span {...w(11)}>빌려주는 곳 <b>물빛 전시관</b></span></div>
    </div>
  );
}

export function Sheet({ mode, s, set }: { mode: string; s: DocState; set: (p: Partial<DocState>) => void }) {
  /* 소개 화면에서는 아무것도 가리지 않은 문서를 보인다 */
  const view = mode === "redact" ? s : { ...s, hidden: {} };
  return (
    <div className={`pp-sheet pp-main${mode === "ocr" ? " is-ocr" : ""}`}>
      <Body mode={mode} s={view} set={set} />
      <div className="scan" />
    </div>
  );
}

export function PrintSheet({ layout, gray, s }: { layout: "one" | "two" | "fold"; gray: boolean; s: DocState }) {
  const first = <div className="mini"><Body mode="print" s={{ ...s, hidden: {} }} /><div className="no">1</div></div>;
  const other = (
    <div className="mini"><div className="doc doc2">
      <h4>{layout === "fold" ? "붙임. 전시실 사진" : "대관 조건"}</h4>
      <p>전시실 벽은 모두 네 면이고, 앞마당 쪽 창은 낮 동안 가림막을 내립니다.</p>
      <div className="pic" />
      <p>조명은 전시관이 맞춥니다. 바꾸고 싶을 때는 하루 전에 이야기합니다.</p>
    </div><div className="no">{layout === "fold" ? 4 : 2}</div></div>
  );
  return (
    <div className={`pr ${layout}${gray ? " gray" : ""}`} aria-hidden="true">
      {layout === "fold" ? <><div className="half">{other}</div><div className="half">{first}</div></> : <><div className="half">{first}</div><div className="half">{layout === "two" && other}</div></>}
    </div>
  );
}
