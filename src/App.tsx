import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { releaseConfig as R } from "./config/release";
import { Window, preload, type Theme } from "./Window";
import { Install } from "./Install";

type Mode = "intro" | "edit" | "redact" | "mark" | "print" | "ocr";
interface Item { id: Mode; tab: string; title: string; text: string; alt: string; shots: [string, string][] }

/* shots: [화면 이름, 고르는 단추 이름]. 고르면 첫 장면에서 둘째 장면으로 한 번 넘어간다. */
const MODES: Item[] = [
  { id: "intro", tab: "소개", title: "Preen PDF", text: "맥에서 PDF를 열어 글자를 고치고, 가릴 곳을 가리고, 원하는 모양으로 인쇄합니다.", alt: "Preen PDF로 여덟 쪽짜리 전시 계약서를 연 화면", shots: [["intro", ""]] },
  { id: "edit", tab: "고치기", title: "글자 고치기", text: "원본과 가장 비슷한 글꼴을 찾아 굵기와 자간까지 맞춥니다. 고친 자리가 거의 티 나지 않습니다.", alt: "계약서의 전시 날짜를 고치는 화면", shots: [["intro", "원본"], ["edit", "고치는 중"], ["edit-done", "고친 뒤"]] },
  { id: "redact", tab: "가리기", title: "가리기", text: "검은 네모 대신 둘레의 종이색을 읽어 덮습니다. 저장하면 밑에 있던 글자도 완전히 지워집니다.", alt: "사업자번호와 대관료를 가린 화면", shots: [["intro", "원본"], ["redact", "종이색"], ["redact-mosaic", "모자이크"]] },
  { id: "mark", tab: "형광펜", title: "형광펜", text: "끌어서 칠하고, 한 번 눌러 지웁니다. 색은 다섯 가지입니다.", alt: "두 줄에 형광펜을 칠한 화면", shots: [["intro", "원본"], ["mark", "칠한 뒤"]] },
  { id: "print", tab: "인쇄", title: "인쇄", text: "모아찍기와 책처럼 접는 소책자, 수동 양면까지. 누르기 전에 종이에 앉은 모습을 먼저 봅니다.", alt: "인쇄 창에서 미리보기를 보는 화면", shots: [["print", "한 쪽씩"], ["print-book", "소책자"], ["print-nup", "모아찍기"]] },
  { id: "ocr", tab: "글자 인식", title: "글자 인식", text: "스캔한 종이에서 한국어와 영어를 읽어, 찾고 복사할 수 있게 합니다. 문서는 맥 밖으로 나가지 않습니다.", alt: "스캔한 편지에서 읽은 글을 찾은 화면", shots: [["scan", "스캔한 종이"], ["ocr", "읽은 뒤"]] },
];

export function App() {
  const [mode, setMode] = useState<Mode>("intro");
  const [at, setAt] = useState(0);
  const [install, setInstall] = useState(false);
  const [theme, setTheme] = useState<Theme>(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  const m = MODES.find((x) => x.id === mode)!;
  const timer = useRef(0);

  const pick = (id: Mode) => {
    const next = MODES.find((x) => x.id === id)!;
    setMode(id);
    setAt(0);
    clearTimeout(timer.current);
    preload(next.shots.map((x) => x[0]), theme);
    /* 고를 때마다 그 기능이 눈앞에서 한 번 일어난다 */
    if (next.shots.length > 1) timer.current = window.setTimeout(() => setAt(1), 1100);
    if (innerWidth <= 900) scrollTo({ top: 0, behavior: "smooth" });
  };
  const show = (i: number) => { clearTimeout(timer.current); setAt(i); };
  useEffect(() => () => clearTimeout(timer.current), []);

  /* 창이 포인터를 따라 살짝 기운다 */
  const rig = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rig.current!;
    const base = mode === "intro" ? [3, -9] : [0, 0], k = mode === "intro" ? 1 : 0.35;
    const tilt = (x = 0, y = 0) => { el.style.transform = `rotateX(${base[0] - y * 4 * k}deg) rotateY(${base[1] + x * 7 * k}deg)`; };
    if (matchMedia("(max-width: 900px)").matches) { el.style.transform = ""; return; }
    tilt();
    if (matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const move = (e: PointerEvent) => tilt(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, [mode]);

  const flip = () => {
    const t = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch { /* 저장하지 못해도 화면은 바뀐다 */ }
    setTheme(t);
  };

  return (
    <div className="s-app">
      <figure className="s-stage pp-stage">
        <div className="pp-lamp" />
        <div className="pp-rig" ref={rig}><Window shot={m.shots[at][0]} theme={theme} alt={m.alt} /></div>
      </figure>

      <header className="s-head">
        <a className="s-logo" href="/"><img src="/branding/preenpdf.svg" alt="" />Preen PDF</a>
        <nav className="s-nav" aria-label="주 메뉴">
          <button className="s-btn" type="button" onClick={() => setInstall(true)}>내려받기</button>
        </nav>
      </header>

      <main className="s-pane in" key={mode} id="pane" role="tabpanel" aria-labelledby={`t-${mode}`}>
        {mode === "intro" && <img className="pp-icon" src="/branding/preenpdf.svg" alt="" />}
        {mode === "intro" ? <h1 className="pp-h">{m.title}</h1> : <h2>{m.title}</h2>}
        <p>{m.text}</p>
        {mode === "intro" ? (
          <>
            <div className="pp-act"><button className="s-btn" type="button" onClick={() => setInstall(true)}>무료로 내려받기</button></div>
            <p className="pp-req">{R.version.replace("v", "").replace("-beta", " 베타")}, {R.fileSize}<br />macOS 13 이상, Apple Silicon</p>
          </>
        ) : (
          <div className="pp-seg" role="group" aria-label="장면">
            <i style={{ width: `calc((100% - 10px) / ${m.shots.length})`, transform: `translateX(${at * 100}%)` }} />
            {m.shots.map(([id, name], i) => <button key={id} type="button" aria-pressed={at === i} onClick={() => show(i)}>{name}</button>)}
          </div>
        )}
      </main>

      <footer className="s-foot">
        <span className="pp-foot-l">
          <a href={`mailto:${R.contactEmail}`}>문의</a>
          <button className="pp-theme" type="button" onClick={flip}>{theme === "light" ? "어두운 화면" : "밝은 화면"}</button>
          <a href="https://seorisae.com">서리새</a>
        </span>
        <Dock value={mode} onPick={pick} />
        <span className="s-ver">SEORISAE UI 1.0</span>
      </footer>
      <Install open={install} onClose={() => setInstall(false)} />
    </div>
  );
}

function Dock({ value, onPick }: { value: Mode; onPick: (m: Mode) => void }) {
  const nav = useRef<HTMLElement>(null);
  const mark = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const place = (jump: boolean) => {
      const on = nav.current!.querySelector<HTMLElement>(".on")!, i = mark.current!;
      if (jump) i.style.transition = "none";
      i.style.width = `${on.offsetWidth}px`; i.style.transform = `translateX(${on.offsetLeft}px)`;
      if (jump) { void i.offsetWidth; i.style.transition = ""; }
      nav.current!.scrollTo({ left: on.offsetLeft - (nav.current!.clientWidth - on.offsetWidth) / 2, behavior: jump ? "instant" : "smooth" });
    };
    place(!mark.current!.style.width);
    const re = () => place(true);
    addEventListener("resize", re);
    document.fonts?.ready.then(re);
    return () => removeEventListener("resize", re);
  }, [value]);
  const key = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const n = MODES[(MODES.findIndex((x) => x.id === value) + d + MODES.length) % MODES.length].id;
    onPick(n);
    document.getElementById(`t-${n}`)?.focus();
  };
  return (
    <nav className="s-dock" role="tablist" aria-label="기능" ref={nav} onKeyDown={key}>
      <i className="s-dock-m" ref={mark} />
      {MODES.map((x) => (
        <button key={x.id} id={`t-${x.id}`} type="button" role="tab" aria-selected={x.id === value} aria-controls="pane" tabIndex={x.id === value ? 0 : -1} className={x.id === value ? "on" : ""} data-n={x.id === "ocr" ? "인식" : undefined} onClick={() => onPick(x.id)}>{x.tab}</button>
      ))}
    </nav>
  );
}
