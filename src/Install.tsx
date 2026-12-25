import { useEffect, useRef, useState } from "react";
import { releaseConfig as R } from "./config/release";

const CMD = "curl -fsSL https://preenpdf.seorisae.com/install.sh | bash";
const UNLOCK = 'xattr -cr "/Applications/Preen PDF.app" && open "/Applications/Preen PDF.app"';

/** 설치 창 — 터미널 한 줄과 DMG 두 길 */
export function Install({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [dmg, setDmg] = useState(false);
  const [done, setDone] = useState("");
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const copy = async (k: string, text: string) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement("textarea");
      t.value = text; ref.current!.append(t); t.select(); document.execCommand("copy"); t.remove();
    }
    setDone(k);
    window.setTimeout(() => setDone(""), 2400);
  };
  return (
    <dialog className="dl" ref={ref} aria-labelledby="dl-h" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <button className="x" type="button" aria-label="닫기" onClick={onClose}><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3l12 12M15 3L3 15" /></svg></button>
      <h2 id="dl-h">Preen PDF 설치</h2>
      <p>{R.version.replace("v", "").replace("-beta", " 베타")}, {R.fileSize}. macOS 13 이상, Apple Silicon</p>
      <div className={`seg${dmg ? " r" : ""}`} role="tablist">
        <button type="button" role="tab" aria-selected={!dmg} onClick={() => setDmg(false)}>터미널 한 줄</button>
        <button type="button" role="tab" aria-selected={dmg} onClick={() => setDmg(true)}>DMG 파일</button>
      </div>
      {!dmg ? (
        <>
          <ol>
            <li><span>아래 명령을 복사합니다.</span></li>
            <li><span><b>⌘ Space</b>를 누르고 <b>터미널</b>을 엽니다.</span></li>
            <li><span>붙여넣고 <b>Enter</b>를 누르면 설치가 끝나고 앱이 열립니다.</span></li>
          </ol>
          <code>{CMD}</code>
          <button className="s-btn" type="button" onClick={() => copy("cmd", CMD)}>{done === "cmd" ? "복사했습니다" : "명령 복사"}</button>
          <small>받은 파일이 원본과 같은지 스스로 확인하고, 관리자 비밀번호를 묻지 않습니다. <a href="/install.sh" target="_blank" rel="noopener">스크립트 보기</a></small>
        </>
      ) : (
        <>
          <a className="s-btn" style={{ margin: "0 0 20px" }} href={R.dmgDownloadUrl} rel="noopener">{R.dmgFileName} 받기</a>
          <ol>
            <li><span>파일을 열고 <b>Preen PDF</b>를 <b>Applications</b>로 끌어다 놓습니다.</span></li>
            <li><span>아직 Apple 공증을 받지 않은 베타라 처음 열 때 경고가 뜹니다. 아래 명령을 <b>터미널</b>에 붙여넣으면 열립니다.</span></li>
          </ol>
          <code>{UNLOCK}</code>
          <button className="s-btn quiet" type="button" onClick={() => copy("un", UNLOCK)}>{done === "un" ? "복사했습니다" : "명령 복사"}</button>
          <small>터미널 없이 열려면 시스템 설정의 개인정보 보호 및 보안에서 ‘확인 없이 열기’를 누르세요.<br />SHA-256 {R.sha256}</small>
        </>
      )}
    </dialog>
  );
}
