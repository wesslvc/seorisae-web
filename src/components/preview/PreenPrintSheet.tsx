import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Printer,
  X,
} from "lucide-react";

export interface PreviewPalette {
  isDark: boolean;
  toolbarBg: string;
  toolbarBorder: string;
  sidebarBg: string;
  canvasBg: string;
  surfaceCard: string;
  controlTrack: string;
  separator: string;
  segmentSelected: string;
  controlBorder: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  warm: string;
  printFg: string;
  printSoft: string;
  printStroke: string;
}

interface PreenPrintSheetProps {
  open: boolean;
  onClose: () => void;
  palette: PreviewPalette;
  documentTitle: string;
  totalPages: number;
  hasHighlights: boolean;
  redactedActive: boolean;
  onPrintComplete: (message: string) => void;
}

type DuplexOption = "simplex" | "long" | "short";
type ScaleOption = "fit" | "actual" | "nup" | "booklet";
type NUpOption = 2 | 4;
type ColorOption = "color" | "gray";

interface PaperCandidate {
  id: string;
  label: string;
  aspect: number; // width / height portrait
}

const PAPER_CANDIDATES: PaperCandidate[] = [
  { id: "a4", label: "A4 — 210×297mm", aspect: 210 / 297 },
  { id: "b4-jis", label: "B4 (JIS) — 257×364mm", aspect: 257 / 364 },
  { id: "b4-iso", label: "B4 (ISO) — 250×353mm", aspect: 250 / 353 },
  { id: "b5-jis", label: "B5 (JIS) — 182×257mm", aspect: 182 / 257 },
  { id: "a3", label: "A3 — 297×420mm", aspect: 297 / 420 },
  { id: "letter", label: "Letter — 216×279mm", aspect: 216 / 279 },
];

const PRINTERS = [
  "Canon PIXMA G6090 (기본)",
  "HP LaserJet Pro M404dn",
  "시스템 기본 프린터",
];

function MiniDocumentPage({
  pageNumber,
  grayscale,
  includeHighlights,
  redactedActive,
  compact,
}: {
  pageNumber: number | null;
  grayscale: boolean;
  includeHighlights: boolean;
  redactedActive: boolean;
  compact?: boolean;
}) {
  if (pageNumber === null) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-[2px] border border-dashed border-[#6C7C8A]/35 bg-[#FBF8F4]/70 text-[9px] text-[#6C7C8A]">
        빈 면
      </div>
    );
  }

  return (
    <div
      className="flex h-full w-full flex-col justify-between overflow-hidden rounded-[2px] bg-[#FBF8F4] text-[#1B2229] shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-[filter] duration-200"
      style={{
        padding: compact ? "6px 7px" : "14px 16px",
        filter: grayscale ? "grayscale(100%) contrast(1.08)" : "none",
      }}
    >
      <div>
        <div className="flex items-center justify-between border-b border-[#1E272E]/10 pb-1">
          <span
            className="font-semibold tracking-[0.06em] text-[#4B6273]"
            style={{ fontSize: compact ? "6px" : "8px" }}
          >
            SEORISAE · P.{String(pageNumber).padStart(2, "0")}
          </span>
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: grayscale ? "#333333" : "#5E7688" }}
          />
        </div>

        <div
          className="mt-1.5 font-semibold leading-tight text-[#14191E]"
          style={{ fontSize: compact ? "7px" : "11px" }}
        >
          {pageNumber === 1
            ? "단정한 문서 경험의 기준"
            : pageNumber === 2
              ? "물까치의 색채와 여백"
              : pageNumber === 3
                ? "정밀 인쇄 파이프라인"
                : "베타 배포 체크리스트"}
        </div>

        <div className="mt-1.5 space-y-1">
          <div className="h-[3px] w-full rounded-full bg-[#35414D]/25" />
          <div className="flex items-center gap-1">
            <div
              className="h-[4px] w-3/5 rounded-[1px]"
              style={{
                backgroundColor: includeHighlights
                  ? grayscale
                    ? "rgba(80, 80, 80, 0.24)"
                    : "rgba(252, 221, 61, 0.52)"
                  : "rgba(53, 65, 77, 0.22)",
              }}
            />
            <div className="h-[3px] w-1/3 rounded-full bg-[#35414D]/22" />
          </div>
          <div className="h-[3px] w-5/6 rounded-full bg-[#35414D]/22" />

          {/* Background-matched redaction stays invisible on paper, never a black bar */}
          <div className="flex items-center gap-1 pt-0.5">
            <div className="h-[3px] w-1/4 rounded-full bg-[#35414D]/25" />
            <div
              className="h-[4px] w-1/3 rounded-[1px] transition-colors duration-200"
              style={{
                backgroundColor: redactedActive
                  ? "#FBF8F4"
                  : "rgba(75, 98, 115, 0.32)",
              }}
            />
            <div className="h-[3px] w-1/4 rounded-full bg-[#35414D]/22" />
          </div>
          <div className="h-[3px] w-4/5 rounded-full bg-[#35414D]/20" />
        </div>
      </div>

      <div
        className="flex items-center justify-between border-t border-[#1E272E]/10 pt-1 text-[#6C7C8A]"
        style={{ fontSize: compact ? "5.5px" : "7.5px" }}
      >
        <span>Preen PDF</span>
        <span>{pageNumber}</span>
      </div>
    </div>
  );
}

export function PreenPrintSheet({
  open,
  onClose,
  palette,
  documentTitle,
  totalPages,
  hasHighlights,
  redactedActive,
  onPrintComplete,
}: PreenPrintSheetProps) {
  const prefersReducedMotion = useReducedMotion();
  const [printer, setPrinter] = useState(PRINTERS[0]);
  const [paper, setPaper] = useState<PaperCandidate>(PAPER_CANDIDATES[0]);
  const [paperQuery, setPaperQuery] = useState(PAPER_CANDIDATES[0].label);
  const [paperMenuOpen, setPaperMenuOpen] = useState(false);

  const [duplex, setDuplex] = useState<DuplexOption>("long");
  const [manualDuplex, setManualDuplex] = useState(false);
  const [scaleMode, setScaleMode] = useState<ScaleOption>("fit");
  const [nupCount, setNupCount] = useState<NUpOption>(2);
  const [colorMode, setColorMode] = useState<ColorOption>("color");
  const [includeHighlights, setIncludeHighlights] = useState(true);

  const [sheetIdx, setSheetIdx] = useState(0);
  const [streamingProgress, setStreamingProgress] = useState<{
    done: number;
    total: number;
    label: string;
  } | null>(null);

  const filteredPapers = useMemo(() => {
    const q = paperQuery.trim().toLowerCase();
    if (!q || q === paper.label.toLowerCase()) return PAPER_CANDIDATES;
    const matched = PAPER_CANDIDATES.filter((p) =>
      p.label.toLowerCase().includes(q)
    );
    return matched.length > 0 ? matched : PAPER_CANDIDATES;
  }, [paperQuery, paper.label]);

  const sheets = useMemo<(number | null)[][]>(() => {
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    if (scaleMode === "booklet") {
      // Saddle-stitch booklet imposition: [4, 1], [2, 3]
      const padded = [...pages];
      while (padded.length % 4 !== 0) padded.push(0);
      const out: (number | null)[][] = [];
      let left = 0;
      let right = padded.length - 1;
      let front = true;
      while (left < right) {
        const a = padded[right] === 0 ? null : padded[right];
        const b = padded[left] === 0 ? null : padded[left];
        out.push(front ? [a, b] : [b, a]);
        left += 1;
        right -= 1;
        front = !front;
      }
      return out;
    }
    if (scaleMode === "nup") {
      const out: (number | null)[][] = [];
      for (let i = 0; i < pages.length; i += nupCount) {
        const chunk: (number | null)[] = pages.slice(i, i + nupCount);
        while (chunk.length < nupCount) chunk.push(null);
        out.push(chunk);
      }
      return out;
    }
    return pages.map((p) => [p]);
  }, [totalPages, scaleMode, nupCount]);

  useEffect(() => {
    setSheetIdx((idx) => Math.min(idx, Math.max(0, sheets.length - 1)));
  }, [sheets.length]);

  useEffect(() => {
    if (!open) {
      setPaperMenuOpen(false);
      setStreamingProgress(null);
    }
  }, [open]);

  const handleChooseScale = (next: ScaleOption) => {
    setScaleMode(next);
    if (next === "booklet") {
      setDuplex("short");
    }
  };

  const handleRunPrint = (actionLabel: string) => {
    if (streamingProgress) return;
    const total = sheets.length;
    setStreamingProgress({ done: 0, total, label: actionLabel });
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      if (current >= total) {
        window.clearInterval(timer);
        setStreamingProgress({ done: total, total, label: actionLabel });
        window.setTimeout(() => {
          setStreamingProgress(null);
          onPrintComplete(
            `${actionLabel} 완료 · ${total}면 (${colorMode === "gray" ? "검정 잉크 흑백" : "컬러"} · ${paper.label.split(" — ")[0]})`
          );
          onClose();
        }, 420);
      } else {
        setStreamingProgress({ done: current, total, label: actionLabel });
      }
    }, 240);
  };

  const duplexBadge = manualDuplex
    ? "수동 양면"
    : duplex === "simplex"
      ? "단면"
      : duplex === "long"
        ? "양면·긴 쪽"
        : "양면·짧은 쪽";

  const currentSheet = sheets[sheetIdx] ?? [1];
  const isLandscapeSheet =
    scaleMode === "booklet" || (scaleMode === "nup" && nupCount === 2);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#090D11]/65 p-3 backdrop-blur-[3px] sm:p-5"
          onClick={onClose}
        >
          <motion.div
            initial={{
              opacity: 0,
              scale: prefersReducedMotion ? 1 : 0.97,
              y: prefersReducedMotion ? 0 : 8,
            }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: prefersReducedMotion ? 1 : 0.98,
              y: prefersReducedMotion ? 0 : 6,
            }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-full w-full max-w-[780px] flex-col overflow-hidden rounded-xl border shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
            style={{
              backgroundColor: palette.toolbarBg,
              borderColor: palette.controlBorder,
              color: palette.textPrimary,
            }}
          >
            {/* Modal Titlebar */}
            <div
              className="flex items-center justify-between border-b px-4 py-2.5"
              style={{ borderColor: palette.separator }}
            >
              <div className="flex items-center gap-2 text-[13px] font-semibold">
                <Printer
                  className="h-4 w-4"
                  style={{ color: palette.printFg }}
                  strokeWidth={1.8}
                />
                <span>인쇄 · {documentTitle}</span>
                <span
                  className="hidden rounded-full px-2 py-0.5 text-[10.5px] font-medium sm:inline-block"
                  style={{
                    backgroundColor: palette.printSoft,
                    color: palette.printFg,
                    border: `1px solid ${palette.printStroke}`,
                  }}
                >
                  {totalPages}p → {sheets.length}면 · {duplexBadge} ·{" "}
                  {colorMode === "gray" ? "흑백" : "컬러"}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="인쇄 미리보기 닫기"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-opacity hover:opacity-80"
                style={{ color: palette.textMuted }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 2-Column Body: Live Preview (Left) + Controls (Right) */}
            <div className="grid grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[270px_1fr]">
              {/* Left: Live Sheet Preview */}
              <div className="flex flex-col">
                <div className="mb-2 flex items-center justify-between text-[12px]">
                  <span className="font-semibold">미리보기</span>
                  <span style={{ color: palette.textMuted }}>
                    {paper.label.split(" — ")[0]}
                  </span>
                </div>

                <div
                  className="flex flex-1 flex-col items-center justify-center rounded-xl border p-4"
                  style={{
                    backgroundColor: palette.canvasBg,
                    borderColor: palette.separator,
                    minHeight: "260px",
                  }}
                >
                  <div
                    className="relative flex overflow-hidden rounded-[3px] bg-white p-2 shadow-[0_10px_28px_rgba(0,0,0,0.32)] transition-all duration-200"
                    style={{
                      width: isLandscapeSheet ? "226px" : "162px",
                      aspectRatio: isLandscapeSheet
                        ? `${1 / paper.aspect}`
                        : `${paper.aspect}`,
                      transform:
                        scaleMode === "actual" ? "scale(1.04)" : "scale(1)",
                    }}
                  >
                    {scaleMode === "booklet" ? (
                      <div className="relative grid h-full w-full grid-cols-2 gap-1.5">
                        {currentSheet.map((p, i) => (
                          <MiniDocumentPage
                            key={i}
                            pageNumber={p}
                            grayscale={colorMode === "gray"}
                            includeHighlights={hasHighlights && includeHighlights}
                            redactedActive={redactedActive}
                            compact
                          />
                        ))}
                        {/* Booklet saddle-stitch fold line */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 border-l border-dashed border-[#5E7688]/70"
                        />
                      </div>
                    ) : scaleMode === "nup" ? (
                      <div
                        className={`grid h-full w-full gap-1.5 ${
                          nupCount === 2 ? "grid-cols-2" : "grid-cols-2 grid-rows-2"
                        }`}
                      >
                        {currentSheet.map((p, i) => (
                          <MiniDocumentPage
                            key={i}
                            pageNumber={p}
                            grayscale={colorMode === "gray"}
                            includeHighlights={hasHighlights && includeHighlights}
                            redactedActive={redactedActive}
                            compact
                          />
                        ))}
                      </div>
                    ) : (
                      <MiniDocumentPage
                        pageNumber={currentSheet[0]}
                        grayscale={colorMode === "gray"}
                        includeHighlights={hasHighlights && includeHighlights}
                        redactedActive={redactedActive}
                      />
                    )}
                  </div>
                </div>

                {/* Sheet Pager */}
                <div className="mt-2.5 flex items-center justify-between text-[11.5px]">
                  <button
                    type="button"
                    disabled={sheetIdx === 0}
                    onClick={() => setSheetIdx((i) => Math.max(0, i - 1))}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border disabled:cursor-not-allowed disabled:opacity-35"
                    style={{
                      borderColor: palette.controlBorder,
                      color: palette.textPrimary,
                    }}
                    aria-label="이전 인쇄 면"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <div className="text-center">
                    <span className="font-mono font-medium">
                      {sheetIdx + 1} / {sheets.length}면
                    </span>
                    <span
                      className="ml-2 text-[11px]"
                      style={{ color: palette.textMuted }}
                    >
                      {currentSheet
                        .map((p) => (p === null ? "빈 면" : `${p}p`))
                        .join(" · ")}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={sheetIdx + 1 >= sheets.length}
                    onClick={() =>
                      setSheetIdx((i) => Math.min(sheets.length - 1, i + 1))
                    }
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border disabled:cursor-not-allowed disabled:opacity-35"
                    style={{
                      borderColor: palette.controlBorder,
                      color: palette.textPrimary,
                    }}
                    aria-label="다음 인쇄 면"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Right: Real Preen PDF Controls */}
              <div className="flex flex-col justify-between gap-3 text-[12px]">
                <div className="space-y-3">
                  {/* Printer */}
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-semibold">프린터</span>
                      <span
                        className="text-[10.5px]"
                        style={{ color: palette.textMuted }}
                      >
                        즉시 인쇄 · 대화상자 생략 지원
                      </span>
                    </div>
                    <select
                      value={printer}
                      onChange={(e) => setPrinter(e.target.value)}
                      className="h-7 w-full rounded-md border px-2 text-[12px] outline-none"
                      style={{
                        backgroundColor: palette.controlTrack,
                        borderColor: palette.controlBorder,
                        color: palette.textPrimary,
                      }}
                    >
                      {PRINTERS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Paper Size Searchable Autocomplete */}
                  <div className="relative">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-semibold">용지</span>
                      <span
                        className="text-[10.5px]"
                        style={{ color: palette.textMuted }}
                      >
                        B4·A4 검색 자동완성
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={paperQuery}
                        onFocus={() => {
                          setPaperMenuOpen(true);
                          if (paperQuery === paper.label) setPaperQuery("");
                        }}
                        onChange={(e) => {
                          setPaperQuery(e.target.value);
                          setPaperMenuOpen(true);
                        }}
                        placeholder="예: B4, A4, Letter 입력..."
                        className="h-7 flex-1 rounded-md border px-2.5 text-[12px] outline-none"
                        style={{
                          backgroundColor: palette.controlTrack,
                          borderColor: palette.controlBorder,
                          color: palette.textPrimary,
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setPaperMenuOpen((v) => !v)}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border"
                        style={{
                          borderColor: palette.controlBorder,
                          color: palette.textMuted,
                        }}
                        aria-label="용지 목록 열기"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {paperMenuOpen && (
                      <div
                        className="absolute left-0 right-0 top-[54px] z-20 max-h-36 overflow-y-auto rounded-lg border p-1 shadow-xl"
                        style={{
                          backgroundColor: palette.surfaceCard,
                          borderColor: palette.controlBorder,
                        }}
                      >
                        {filteredPapers.map((item) => {
                          const active = item.id === paper.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setPaper(item);
                                setPaperQuery(item.label);
                                setPaperMenuOpen(false);
                              }}
                              className="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[11.5px] transition-colors"
                              style={{
                                backgroundColor: active
                                  ? palette.segmentSelected
                                  : "transparent",
                                color: palette.textPrimary,
                              }}
                            >
                              <span>{item.label}</span>
                              {active && (
                                <Check
                                  className="h-3 w-3"
                                  style={{ color: palette.warm }}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Duplex */}
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-semibold">양면</span>
                      <button
                        type="button"
                        onClick={() => setManualDuplex((v) => !v)}
                        className="cursor-pointer rounded px-1.5 py-0.5 text-[10.5px] font-medium transition-colors"
                        style={{
                          backgroundColor: manualDuplex
                            ? palette.printSoft
                            : "transparent",
                          color: manualDuplex
                            ? palette.printFg
                            : palette.textMuted,
                        }}
                      >
                        {manualDuplex
                          ? "수동 양면·밀림 복구 켜짐 ✓"
                          : "수동 양면 가이드 켜기"}
                      </button>
                    </div>
                    <div
                      className="grid grid-cols-3 gap-1 rounded-lg p-0.5"
                      style={{
                        backgroundColor: palette.controlTrack,
                        opacity: manualDuplex ? 0.5 : 1,
                      }}
                    >
                      {(
                        [
                          ["simplex", "단면"],
                          ["long", "양면 · 긴 쪽"],
                          ["short", "양면 · 짧은 쪽"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          disabled={manualDuplex}
                          onClick={() => setDuplex(key)}
                          className="h-6 cursor-pointer rounded-md text-[11.5px] font-medium transition-colors disabled:cursor-not-allowed"
                          style={{
                            backgroundColor:
                              duplex === key
                                ? palette.segmentSelected
                                : "transparent",
                            color:
                              duplex === key
                                ? palette.textPrimary
                                : palette.textMuted,
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Imposition: Fit / Actual / N-up / Booklet */}
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-semibold">배치</span>
                      <span
                        className="text-[10.5px]"
                        style={{ color: palette.textMuted }}
                      >
                        맞춤 · 모아찍기 · 중철인쇄
                      </span>
                    </div>
                    <div
                      className="grid grid-cols-4 gap-1 rounded-lg p-0.5"
                      style={{ backgroundColor: palette.controlTrack }}
                    >
                      {(
                        [
                          ["fit", "용지 맞춤"],
                          ["actual", "실제 크기"],
                          ["nup", "모아찍기"],
                          ["booklet", "중철인쇄"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleChooseScale(key)}
                          className="h-6 cursor-pointer rounded-md text-[11px] font-medium transition-colors"
                          style={{
                            backgroundColor:
                              scaleMode === key
                                ? palette.segmentSelected
                                : "transparent",
                            color:
                              scaleMode === key
                                ? palette.textPrimary
                                : palette.textMuted,
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {scaleMode === "nup" && (
                      <div className="mt-1.5 flex items-center gap-2">
                        <span
                          className="text-[11px]"
                          style={{ color: palette.textMuted }}
                        >
                          면수
                        </span>
                        <div
                          className="inline-grid grid-cols-2 gap-1 rounded-lg p-0.5"
                          style={{ backgroundColor: palette.controlTrack }}
                        >
                          {([2, 4] as const).map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setNupCount(n)}
                              className="h-5 cursor-pointer rounded px-3 text-[11px] font-medium"
                              style={{
                                backgroundColor:
                                  nupCount === n
                                    ? palette.segmentSelected
                                    : "transparent",
                                color:
                                  nupCount === n
                                    ? palette.textPrimary
                                    : palette.textMuted,
                              }}
                            >
                              {n}면
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Color & Highlights */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      className="inline-grid grid-cols-2 gap-1 rounded-lg p-0.5"
                      style={{ backgroundColor: palette.controlTrack }}
                    >
                      {(
                        [
                          ["color", "컬러"],
                          ["gray", "흑백 (검정 잉크)"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setColorMode(key)}
                          className="h-6 cursor-pointer rounded-md px-2.5 text-[11px] font-medium"
                          style={{
                            backgroundColor:
                              colorMode === key
                                ? palette.segmentSelected
                                : "transparent",
                            color:
                              colorMode === key
                                ? palette.textPrimary
                                : palette.textMuted,
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11.5px]">
                      <input
                        type="checkbox"
                        checked={includeHighlights}
                        onChange={(e) => setIncludeHighlights(e.target.checked)}
                        className="accent-[#5E7688]"
                      />
                      <span>형광펜 포함 인쇄</span>
                    </label>
                  </div>
                </div>

                {/* Action Bar: Direct Print | Native Dialog | Export PDF */}
                <div
                  className="rounded-xl border p-2.5"
                  style={{
                    backgroundColor: palette.sidebarBg,
                    borderColor: palette.separator,
                  }}
                >
                  {streamingProgress ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span>
                          병렬 스트리밍 {streamingProgress.label} ·{" "}
                          {streamingProgress.done} / {streamingProgress.total}면
                        </span>
                        <span className="font-mono text-[#E2D2B2]">
                          {Math.round(
                            (streamingProgress.done /
                              Math.max(1, streamingProgress.total)) *
                              100
                          )}
                          %
                        </span>
                      </div>
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: palette.controlTrack }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-200"
                          style={{
                            width: `${(streamingProgress.done / Math.max(1, streamingProgress.total)) * 100}%`,
                            backgroundColor: palette.accent,
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleRunPrint(
                            manualDuplex ? "수동 양면 1차 인쇄" : "바로 인쇄"
                          )
                        }
                        className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-[12px] font-semibold text-[#FBF8F4] transition-opacity hover:opacity-95"
                        style={{ backgroundColor: palette.accent }}
                      >
                        <Printer className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <span>
                          {manualDuplex ? "수동 양면 1차 인쇄" : "바로 인쇄"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRunPrint("시스템 인쇄 대화상자")}
                        className="h-8 cursor-pointer rounded-lg border px-2.5 text-[11.5px] font-medium transition-opacity hover:opacity-85"
                        style={{
                          borderColor: palette.controlBorder,
                          color: palette.textPrimary,
                        }}
                      >
                        시스템 대화상자…
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRunPrint("PDF로 저장")}
                        className="h-8 cursor-pointer rounded-lg border px-2.5 text-[11.5px] font-medium transition-opacity hover:opacity-85"
                        style={{
                          borderColor: palette.controlBorder,
                          color: palette.textPrimary,
                        }}
                      >
                        PDF로 저장
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
