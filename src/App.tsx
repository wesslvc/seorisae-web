import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { releaseConfig as R } from "./config/release";
import { Sheet, PrintSheet, HL, type DocState } from "./Sheet";
import { Install } from "./Install";

type Mode = "intro" | "edit" | "redact" | "mark" | "print" | "ocr";

const MODES: { id: Mode; tab: string; title: string; text: string }[] = [
  { id: "intro", tab: "소개", title: "Preen PDF", text: "맥에서 PDF를 열어 글자를 고치고, 가릴 곳을 가리고, 원하는 모양으로 인쇄합니다." },
  { id: "edit", tab: "고치기", title: "글자 고치기", text: "원본과 가장 비슷한 글꼴을 맥에서 찾아 굵기와 자간까지 맞춥니다. 고친 자리가 티 나지 않습니다." },
  { id: "redact", tab: "가리기", title: "가리기", text: "검은 네모 대신 둘레의 종이색을 읽어 덮습니다. 저장하면 밑에 있던 글자도 완전히 지워집니다." },
  { id: "mark", tab: "형광펜", title: "형광펜", text: "끌어서 칠하고, 한 번 눌러 지웁니다. 색은 다섯 가지입니다." },
  { id: "print", tab: "인쇄", title: "인쇄", text: "모아찍기와 책처럼 접는 중철인쇄, 수동 양면까지. 누르기 전에 종이에 앉은 모습을 먼저 봅니다." },
  { id: "ocr", tab: "글자 인식", title: "글자 인식", text: "스캔한 문서에서 한국어와 영어를 읽어 냅니다. 문서는 맥 밖으로 나가지 않습니다." },
];

export function App() {
  const [mode, setMode] = useState<Mode>("intro");
  const [doc, setDoc] = useState<DocState>({ wght: 420, track: -1, stretch: 100, hidden: { biz: true, sum: true, acc: false }, mosaic: false, color: 0, marked: true });
  const [layout, setLayout] = useState<"one" | "two" | "fold">("fold");
  const [gray, setGray] = useState(false);
  const [run, setRun] = useState(0);
  const [install, setInstall] = useState(false);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme ?? "dark");
  const set = (p: Partial<DocState>) => setDoc((d) => ({ ...d, ...p }));
  const m = MODES.find((x) => x.id === mode)!;

  const pick = (id: Mode) => {
    setMode(id);
    if (id === "ocr") setRun((n) => n + 1);
    /* 고를 때마다 그 기능이 눈앞에서 한 번 일어난다 */
    if (id === "redact") { set({ hidden: { biz: false, sum: false, acc: false } }); window.setTimeout(() => set({ hidden: { biz: true, sum: true, acc: false } }), 650); }
    if (id === "mark") { set({ marked: false }); window.setTimeout(() => set({ marked: true }), 450); }
    if (innerWidth <= 900) scrollTo({ top: 0, behavior: "smooth" });
  };

  /* 종이가 포인터를 따라 살짝 기운다 */
  const rig = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = rig.current!;
    const base = mode === "intro" ? [7, -19, 2] : [2, -5, 0];
    const tilt = (x = 0, y = 0) => { el.style.transform = `rotateX(${base[0] - y * 5}deg) rotateY(${base[1] + x * 9}deg) rotateZ(${base[2]}deg)`; };
    tilt();
    if (matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const move = (e: PointerEvent) => tilt(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, [mode]);
  useLayoutEffect(() => {
    const fit = () => {
      const r = stage.current!.getBoundingClientRect(), small = innerWidth <= 900;
      const k = small ? Math.min((r.width * 0.78) / 470, (r.height * 0.9) / 664) : Math.min((r.height - 190) / 664, (r.width * 0.4) / 470, 1.25);
      rig.current!.style.setProperty("--fit", String(mode === "print" && layout !== "one" ? Math.min(k, ((small ? 0.9 : 0.4) * r.width) / 700) : k));
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [mode, layout]);

  const flip = () => {
    const t = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch { /* 저장하지 못해도 화면은 바뀐다 */ }
    setTheme(t);
  };

  return (
    <div className="s-app">
      <figure ref={stage} className={`s-stage pp-stage${mode !== "intro" ? " pp-flat" : ""}${mode === "print" ? " pp-print" : ""}`}>
        <div className="pp-lamp" />
        <div className="pp-rig" ref={rig}>
          <div className="pp-sheet pp-under b" /><div className="pp-sheet pp-under a" />
          <Sheet key={mode === "ocr" ? `ocr${run}` : "doc"} mode={mode} s={doc} set={set} />
          <PrintSheet layout={layout} gray={gray} s={doc} />
        </div>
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
        {mode === "intro" && (
          <>
            <div className="pp-act"><button className="s-btn" type="button" onClick={() => setInstall(true)}>무료로 내려받기</button></div>
            <p className="pp-req">macOS 13 이상, Apple Silicon</p>
          </>
        )}
      </main>

      <aside className="pp-side in" key={`side-${mode}`}>
        {mode === "intro" && (
          <dl>
            <div><dt>버전</dt><dd>{R.version.replace("v", "").replace("-beta", " 베타")}</dd></div>
            <div><dt>크기</dt><dd>{R.fileSize}</dd></div>
            <div><dt>나온 때</dt><dd>{R.releaseDate.replace(". ", "년 ")}월</dd></div>
          </dl>
        )}
        {mode === "edit" && (
          <>
            <Range label="굵기" min={400} max={900} step={10} value={doc.wght} on={(v) => set({ wght: v })} />
            <Range label="자간" min={-8} max={12} value={doc.track} on={(v) => set({ track: v })} />
            <Range label="장평" min={80} max={110} unit="%" value={doc.stretch} on={(v) => set({ stretch: v })} />
            <p className="pp-tip">종이의 글자를 눌러 직접 고쳐 보세요.</p>
          </>
        )}
        {mode === "redact" && (
          <>
            <h3>가리는 방법</h3>
            <div className="opts">
              <Opt on={!doc.mosaic} pick={() => set({ mosaic: false })}>종이색으로 덮기</Opt>
              <Opt on={doc.mosaic} pick={() => set({ mosaic: true })}>모자이크</Opt>
            </div>
            <p className="pp-tip">종이의 숫자를 누르면 가려지고, 다시 누르면 나타납니다.</p>
          </>
        )}
        {mode === "mark" && (
          <>
            <h3>색</h3>
            <div className="opts">
              {HL.map((c, i) => <Opt key={c[0]} on={doc.color === i} pick={() => set({ color: i, marked: true })}><i style={{ background: c[1] }} />{c[0]}</Opt>)}
            </div>
          </>
        )}
        {mode === "print" && (
          <>
            <h3>종이에 앉히기</h3>
            <div className="opts">
              <Opt on={layout === "one"} pick={() => setLayout("one")}>한 장에 한 쪽</Opt>
              <Opt on={layout === "two"} pick={() => setLayout("two")}>모아찍기</Opt>
              <Opt on={layout === "fold"} pick={() => setLayout("fold")}>중철인쇄</Opt>
              <Opt on={gray} pick={() => setGray(!gray)} toggle>검정 잉크만</Opt>
            </div>
          </>
        )}
        {mode === "ocr" && (
          <>
            <button className="s-btn quiet" type="button" onClick={() => setRun((n) => n + 1)}>다시 읽기</button>
            <p className="pp-tip">macOS에 들어 있는 Vision으로 읽습니다.</p>
          </>
        )}
      </aside>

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

function Opt({ on, pick, toggle, children }: { on: boolean; pick: () => void; toggle?: boolean; children: React.ReactNode }) {
  return <button type="button" className={`opt${on ? " on" : ""}`} aria-pressed={on} onClick={pick}>{toggle && <i style={{ background: on ? "var(--s-ink)" : "transparent", boxShadow: "inset 0 0 0 2px var(--s-ink-3)" }} />}{children}</button>;
}
function Range({ label, value, on, min, max, step = 1, unit = "" }: { label: string; value: number; on: (v: number) => void; min: number; max: number; step?: number; unit?: string }) {
  return (
    <label>{label}<output>{value}{unit}</output>
      <input type="range" min={min} max={max} step={step} value={value} style={{ "--v": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} onChange={(e) => on(+e.target.value)} />
    </label>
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
