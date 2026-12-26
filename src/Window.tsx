import { useEffect, useRef, useState } from "react";

export type Theme = "dark" | "light";
/** 폰에서는 창이 화면보다 넓다. 기능마다 보여 줄 가로 자리(0 왼쪽 끝, 1 오른쪽 끝). */
const FOCUS: Record<string, number> = { intro: 0.62, edit: 0.9, "edit-done": 0.62, scan: 0.62, ocr: 1, print: 0.5, "print-nup": 0.12, "print-book": 0.12 };

/** 예시 문서를 연 실제 앱 화면. 장면이 바뀌면 앞 장면 위로 번지듯 나타난다. */
export function Window({ shot, theme, alt }: { shot: string; theme: Theme; alt: string }) {
  const src = `/screens/${shot}-${theme}.webp`;
  const [layers, setLayers] = useState([src]);
  const want = useRef(src);
  useEffect(() => {
    want.current = src;
    const img = new Image();
    img.src = src;
    /* 다 읽은 뒤에 얹어야 빈 화면이 비치지 않는다 */
    const put = () => want.current === src && setLayers((l) => (l.at(-1) === src ? l : [...l.filter((x) => x !== src).slice(-1), src]));
    img.decode().then(put, put);
  }, [src]);
  return (
    <div className="win" style={{ "--fx": FOCUS[shot] ?? 0.6 } as React.CSSProperties} role="img" aria-label={alt}>
      <div className="win-bar"><i /><i /><i /></div>
      <div className="win-view">{layers.map((l) => <img key={l} src={l} alt="" width={2000} height={1333} draggable={false} />)}</div>
    </div>
  );
}

/** 그 기능의 다른 장면을 미리 받아 둔다. */
export function preload(shots: string[], theme: Theme) {
  shots.forEach((s) => { new Image().src = `/screens/${s}-${theme}.webp`; });
}
