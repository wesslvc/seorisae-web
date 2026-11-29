import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownToLine,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Terminal,
  X,
} from "lucide-react";
import { releaseConfig } from "../config/release";

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type InstallTab = "dmg" | "oneline";

const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const UNLOCK_CMD = `xattr -cr "/Applications/Preen PDF.app" && open "/Applications/Preen PDF.app"`;
const ONE_LINE_INSTALL_CMD = `curl -fsSL https://seorisae.com/install.sh | bash`;

async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }
}

function KeyCap({ children }: { children: string }) {
  return (
    <kbd className="inline-flex items-center rounded-md border border-[rgba(238,242,247,0.16)] bg-[#14191E] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#FBF8F4] shadow-[0_1px_0_rgba(0,0,0,0.45)]">
      {children}
    </kbd>
  );
}

export function DownloadModal({ isOpen, onClose }: DownloadModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [tab, setTab] = useState<InstallTab>("oneline");
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [changelogOpen, setChangelogOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setDownloadStarted(false);
      setCopiedKey(null);
    }
  }, [isOpen]);

  const handleStartDownload = () => {
    const link = document.createElement("a");
    link.href = releaseConfig.dmgDownloadUrl;
    link.download = releaseConfig.dmgFileName;
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadStarted(true);
    window.setTimeout(() => {
      setDownloadStarted(false);
    }, 3600);
  };

  const handleCopy = async (key: string, value: string) => {
    await copyText(value);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2400);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="download-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0A0E12]/72 backdrop-blur-md"
          />

          {/* macOS Sheet Card */}
          <motion.div
            initial={{
              opacity: 0,
              scale: prefersReducedMotion ? 1 : 0.96,
              y: prefersReducedMotion ? 0 : 12,
            }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: prefersReducedMotion ? 1 : 0.97,
              y: prefersReducedMotion ? 0 : 8,
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { type: "spring", stiffness: 360, damping: 30, mass: 0.9 }
            }
            className="relative z-10 max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-2xl border hairline-strong bg-[#1A2128] p-6 shadow-[0_32px_90px_rgba(4,7,10,0.72),inset_0_1px_0_rgba(251,248,244,0.06)] sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src="/branding/preen-app-icon.svg"
                  alt="Preen PDF 앱 아이콘"
                  width={46}
                  height={46}
                  className="h-[46px] w-[46px] shrink-0 select-none"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="download-modal-title"
                      className="text-[19px] font-semibold tracking-[-0.025em] text-[#FBF8F4]"
                    >
                      {releaseConfig.appName} 다운로드
                    </h2>
                    <span className="rounded-full bg-[#E2D2B2]/14 px-2.5 py-0.5 text-[11px] font-medium text-[#E2D2B2]">
                      {releaseConfig.version}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12.5px] text-[#97A7B5]">
                    {releaseConfig.requirementsShort} · {releaseConfig.fileSize} ·{" "}
                    {releaseConfig.releaseDate}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="다운로드 창 닫기"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6C7C8A] transition-colors duration-150 hover:bg-[#212A33] hover:text-[#FBF8F4]"
              >
                <X className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>

            {/* 2-Tab Install Switcher (Default: One-Line Auto Install) */}
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border hairline bg-[#14191E] p-1">
              <button
                type="button"
                onClick={() => setTab("oneline")}
                className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium transition-all ${
                  tab === "oneline"
                    ? "bg-[#26313B] text-[#FBF8F4] shadow-[0_1px_4px_rgba(0,0,0,0.3)]"
                    : "text-[#97A7B5] hover:text-[#FBF8F4]"
                }`}
              >
                <Terminal className="h-3.5 w-3.5 text-[#E2D2B2]" strokeWidth={1.8} />
                <span>한 줄 자동 설치</span>
                <span className="rounded bg-[#E2D2B2]/16 px-1.5 py-0.2 text-[10px] font-medium text-[#E2D2B2]">
                  추천
                </span>
              </button>
              <button
                type="button"
                onClick={() => setTab("dmg")}
                className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium transition-all ${
                  tab === "dmg"
                    ? "bg-[#26313B] text-[#FBF8F4] shadow-[0_1px_4px_rgba(0,0,0,0.3)]"
                    : "text-[#97A7B5] hover:text-[#FBF8F4]"
                }`}
              >
                <ArrowDownToLine className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>DMG 직접 설치</span>
              </button>
            </div>

            {/* Tab 1: Direct DMG + Ultra-Short Unlock */}
            {tab === "dmg" ? (
              <div className="mt-5 space-y-4">
                <motion.button
                  type="button"
                  onClick={handleStartDownload}
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                  transition={{ duration: 0.18, ease: EASE_APPLE }}
                  className={`flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 text-[15px] font-medium text-[#FBF8F4] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2D2B2] ${
                    downloadStarted
                      ? "bg-[#4A685C] shadow-[inset_0_1px_0_rgba(251,248,244,0.16)]"
                      : "bg-[#5E7688] shadow-[0_10px_26px_rgba(10,16,22,0.42),inset_0_1px_0_rgba(251,248,244,0.16)] hover:bg-[#6F8A9E]"
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {downloadStarted ? (
                      <motion.span
                        key="started"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Check className="h-[17px] w-[17px]" strokeWidth={2} />
                        <span>다운로드를 시작했습니다</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="idle"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="inline-flex items-center gap-2"
                      >
                        <ArrowDownToLine
                          className="h-[17px] w-[17px]"
                          strokeWidth={1.8}
                        />
                        <span>{releaseConfig.dmgFileName} 내려받기</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>

                {/* Ultra-Simple 2-Step Beta First Run */}
                <div className="rounded-xl border border-[#E2D2B2]/18 bg-[#212A33]/72 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#E2D2B2]">
                      설치 후 10초 첫 실행 (공증 전 베타)
                    </span>
                    <button
                      type="button"
                      onClick={() => setTab("oneline")}
                      className="cursor-pointer text-[11.5px] text-[#97A7B5] underline decoration-[#6C7C8A]/60 underline-offset-2 hover:text-[#FBF8F4]"
                    >
                      드래그 없이 한 줄로 설치 →
                    </button>
                  </div>

                  <div className="mt-3 space-y-2.5 text-[13px] text-[#FBF8F4]/92">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E2D2B2]/15 text-[10.5px] font-semibold text-[#E2D2B2]">
                        1
                      </span>
                      <span>
                        DMG 열고 <strong className="font-semibold">Preen PDF</strong>를{" "}
                        <strong className="font-semibold">Applications</strong>로 드래그
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E2D2B2]/15 text-[10.5px] font-semibold text-[#E2D2B2]">
                        2
                      </span>
                      <span>경고 뜨면 아래 복사 후</span>
                      <KeyCap>⌘ Space</KeyCap>
                      <span className="text-[#97A7B5]">터미널</span>
                      <span className="text-[#6C7C8A]">→</span>
                      <KeyCap>⌘ V</KeyCap>
                      <span className="text-[#6C7C8A]">→</span>
                      <KeyCap>Enter</KeyCap>
                    </div>
                  </div>

                  {/* One-click Copy Unlock & Launch Command */}
                  <div className="mt-3 flex items-center gap-2 rounded-lg border hairline bg-[#14191E]/90 px-3 py-2">
                    <code className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-[#E2D2B2]/95">
                      {UNLOCK_CMD}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy("unlock", UNLOCK_CMD)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#5E7688] px-2.5 py-1 text-[11.5px] font-medium text-[#FBF8F4] transition-colors hover:bg-[#6F8A9E]"
                    >
                      {copiedKey === "unlock" ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                          <span>복사됨</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" strokeWidth={1.8} />
                          <span>복사</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="mt-2.5 text-[11.5px] text-[#97A7B5]">
                    터미널 없이 열기:{" "}
                    <span className="text-[#FBF8F4]/80">
                      시스템 설정 → 개인정보 보호 및 보안 → 확인 없이 열기
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              /* Tab 2: One-Line Automatic Installer (Download + Verify + Install + Unlock + Launch) */
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-[#E2D2B2]/22 bg-[#212A33]/75 p-4">
                  <p className="text-[13.5px] font-medium text-[#FBF8F4]">
                    다운로드 · Applications 설치 · 경고 해제 · 앱 실행까지 한 번에 끝납니다.
                  </p>

                  {/* Command Display */}
                  <div className="mt-3 rounded-lg border hairline bg-[#14191E] px-3.5 py-3">
                    <code className="block break-all font-mono text-[12.5px] text-[#E2D2B2]">
                      {ONE_LINE_INSTALL_CMD}
                    </code>
                  </div>

                  {/* Primary Big Copy Button */}
                  <motion.button
                    type="button"
                    onClick={() => handleCopy("oneline", ONE_LINE_INSTALL_CMD)}
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                    className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-[14.5px] font-medium text-[#FBF8F4] transition-colors ${
                      copiedKey === "oneline"
                        ? "bg-[#4A685C]"
                        : "bg-[#5E7688] hover:bg-[#6F8A9E]"
                    }`}
                  >
                    {copiedKey === "oneline" ? (
                      <>
                        <Check className="h-4 w-4" strokeWidth={2.2} />
                        <span>복사됨 — 터미널에 붙여넣고 Enter를 누르세요</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" strokeWidth={1.8} />
                        <span>한 줄 설치 명령어 복사</span>
                      </>
                    )}
                  </motion.button>

                  {/* 3-Keycap Visual Flow — highlights cleanly right after Copy */}
                  <div
                    className={`mt-3.5 flex flex-wrap items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-[12px] transition-colors duration-200 ${
                      copiedKey === "oneline"
                        ? "border-[#E2D2B2]/40 bg-[#E2D2B2]/10 text-[#FBF8F4]"
                        : "border-transparent bg-[#14191E]/55 text-[#97A7B5]"
                    }`}
                  >
                    <KeyCap>⌘ Space</KeyCap>
                    <span>터미널</span>
                    <span className="text-[#6C7C8A]">→</span>
                    <KeyCap>⌘ V</KeyCap>
                    <span>붙여넣기</span>
                    <span className="text-[#6C7C8A]">→</span>
                    <KeyCap>Enter</KeyCap>
                    <span className="font-medium text-[#E2D2B2]">바로 실행</span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t hairline pt-2.5 text-[11.5px] text-[#6C7C8A]">
                    <span>SHA-256 자동 검증 포함 · 관리자 비밀번호 불필요</span>
                    <a
                      href="/install.sh"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#97A7B5] hover:text-[#FBF8F4]"
                    >
                      <span>스크립트 보기</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Compact SHA-256 Copy Row */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border hairline bg-[#14191E]/65 px-3.5 py-2">
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#6C7C8A]">
                  SHA-256
                </p>
                <p className="truncate font-mono text-[11.5px] text-[#97A7B5]">
                  {releaseConfig.sha256}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("sha", releaseConfig.sha256)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border hairline bg-[#212A33] px-2.5 py-1 text-[11.5px] font-medium text-[#FBF8F4] transition-colors duration-150 hover:border-[rgba(238,242,247,0.18)]"
              >
                {copiedKey === "sha" ? (
                  <>
                    <Check className="h-3 w-3 text-[#E2D2B2]" strokeWidth={2} />
                    <span className="text-[#E2D2B2]">복사됨</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-[#97A7B5]" strokeWidth={1.7} />
                    <span>복사</span>
                  </>
                )}
              </button>
            </div>

            {/* Collapsible Changelog */}
            <div className="mt-4 border-t hairline pt-3.5">
              <button
                type="button"
                onClick={() => setChangelogOpen((prev) => !prev)}
                aria-expanded={changelogOpen}
                className="flex w-full cursor-pointer items-center justify-between text-left text-[13px] font-medium text-[#97A7B5] transition-colors duration-150 hover:text-[#FBF8F4]"
              >
                <span>이번 베타 변경 사항 ({releaseConfig.version})</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#6C7C8A] transition-transform duration-200 ${
                    changelogOpen ? "rotate-180" : ""
                  }`}
                  strokeWidth={1.8}
                />
              </button>

              <AnimatePresence initial={false}>
                {changelogOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.01 : 0.26,
                      ease: EASE_APPLE,
                    }}
                    className="overflow-hidden"
                  >
                    <ul className="mt-3 space-y-2 pb-1 text-[13px] leading-[1.65] text-[#97A7B5]">
                      {releaseConfig.changelog.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#E2D2B2]/80"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
