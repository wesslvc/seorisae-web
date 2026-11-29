import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownToLine,
  Check,
  ChevronDown,
  Copy,
  ShieldAlert,
  X,
} from "lucide-react";
import { releaseConfig } from "../config/release";

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function DownloadModal({ isOpen, onClose }: DownloadModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [copiedSha, setCopiedSha] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);

  // Close on Escape & lock background scrolling
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Reset transient feedback when closed
  useEffect(() => {
    if (!isOpen) {
      setDownloadStarted(false);
      setCopiedSha(false);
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

  const handleCopySha = async () => {
    try {
      await navigator.clipboard.writeText(releaseConfig.sha256);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = releaseConfig.sha256;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedSha(true);
    window.setTimeout(() => {
      setCopiedSha(false);
    }, 2200);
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
                  <p className="mt-0.5 text-[13px] text-[#97A7B5]">
                    {releaseConfig.requirements}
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

            {/* Metadata Summary Grid */}
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border hairline bg-[#14191E]/75 px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#6C7C8A]">지원 환경</p>
                <p className="mt-0.5 text-[13.5px] font-medium text-[#FBF8F4]">
                  {releaseConfig.requirementsShort}
                </p>
              </div>
              <div className="rounded-xl border hairline bg-[#14191E]/75 px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#6C7C8A]">파일 형식</p>
                <p className="mt-0.5 text-[13.5px] font-medium text-[#FBF8F4]">
                  .dmg
                </p>
              </div>
              <div className="rounded-xl border hairline bg-[#14191E]/75 px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#6C7C8A]">용량</p>
                <p className="mt-0.5 text-[13.5px] font-medium text-[#FBF8F4]">
                  {releaseConfig.fileSize}
                </p>
              </div>
              <div className="rounded-xl border hairline bg-[#14191E]/75 px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#6C7C8A]">출시일</p>
                <p className="mt-0.5 text-[13.5px] font-medium text-[#FBF8F4]">
                  {releaseConfig.releaseDate}
                </p>
              </div>
            </div>

            {/* Primary Download Action */}
            <div className="mt-5">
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
            </div>

            {/* SHA-256 Checksum Copy Row */}
            <div className="mt-3.5 flex items-center justify-between gap-3 rounded-xl border hairline bg-[#14191E]/65 px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#6C7C8A]">
                  SHA-256
                </p>
                <p className="truncate font-mono text-[12px] text-[#97A7B5]">
                  {releaseConfig.sha256}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySha}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border hairline bg-[#212A33] px-2.5 py-1.5 text-[12px] font-medium text-[#FBF8F4] transition-colors duration-150 hover:border-[rgba(238,242,247,0.18)] hover:bg-[#27323D]"
              >
                {copiedSha ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#E2D2B2]" strokeWidth={2} />
                    <span className="text-[#E2D2B2]">복사됨</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#97A7B5]" strokeWidth={1.7} />
                    <span>복사</span>
                  </>
                )}
              </button>
            </div>

            {/* Beta First-Run Gatekeeper Guide Card */}
            <div className="mt-5 rounded-xl border border-[#E2D2B2]/18 bg-[#212A33]/70 p-4">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#E2D2B2]">
                <ShieldAlert className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                <span>확인되지 않은 개발자 경고가 뜨면?</span>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-[1.65] text-[#97A7B5]">
                Apple 공증 전 공개 베타 빌드이므로 첫 실행 시 macOS 보안 안내가
                표시될 수 있습니다. 아래 방법 중 하나로 열어주세요.
              </p>
              <ol className="mt-3 space-y-2 text-[13px] leading-[1.6] text-[#FBF8F4]/92">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E2D2B2]/15 text-[10.5px] font-semibold text-[#E2D2B2]">
                    1
                  </span>
                  <span>
                    <code className="rounded bg-[#14191E]/85 px-1.5 py-0.5 text-[12px] text-[#E2D2B2]">
                      Preen PDF.app
                    </code>{" "}
                    우클릭 → <strong className="font-semibold text-[#FBF8F4]">열기</strong>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E2D2B2]/15 text-[10.5px] font-semibold text-[#E2D2B2]">
                    2
                  </span>
                  <span>
                    <strong className="font-semibold text-[#FBF8F4]">
                      시스템 설정 → 개인정보 보호 및 보안 → 확인 없이 열기
                    </strong>
                  </span>
                </li>
              </ol>
            </div>

            {/* Collapsible Changelog */}
            <div className="mt-4 border-t hairline pt-4">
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
