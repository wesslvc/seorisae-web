import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownToLine,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Highlighter,
  Minus,
  Moon,
  PanelLeft,
  Plus,
  Printer,
  RotateCcw,
  Save,
  ScanText,
  Sun,
  Type,
} from "lucide-react";
import { releaseConfig } from "../config/release";
import { PreenPrintSheet, type PreviewPalette } from "./preview/PreenPrintSheet";

interface AppPreviewSectionProps {
  onOpenDownload: () => void;
}

const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type CanvasMode = "read" | "textEdit" | "highlight" | "redact";
type SidebarTab = "thumbnails" | "outline";
type RedactStyle = "seamless" | "mosaic";

interface HighlightColorDef {
  id: string;
  label: string;
  solid: string;
  fill: string;
}

// Exact 5 highlight colors ported from src/markup.rs
const HIGHLIGHT_COLORS: HighlightColorDef[] = [
  { id: "yellow", label: "노랑", solid: "#FCDD3D", fill: "rgba(252, 221, 61, 0.38)" },
  { id: "green", label: "초록", solid: "#6ED67D", fill: "rgba(110, 214, 125, 0.36)" },
  { id: "blue", label: "파랑", solid: "#5EB8FC", fill: "rgba(94, 184, 252, 0.34)" },
  { id: "pink", label: "분홍", solid: "#FA85B3", fill: "rgba(250, 133, 179, 0.34)" },
  { id: "orange", label: "주황", solid: "#FCA64A", fill: "rgba(252, 166, 74, 0.36)" },
];

// Exact StudioPalette::dark() & StudioPalette::light() ported from src/theme.rs
const DARK_PALETTE: PreviewPalette = {
  isDark: true,
  toolbarBg: "#1C232A",
  toolbarBorder: "#2E353C",
  sidebarBg: "#181E24",
  canvasBg: "#14191E",
  surfaceCard: "#252E37",
  controlTrack: "#161C22",
  separator: "#2E353C",
  segmentSelected: "#34414D",
  controlBorder: "#363D44",
  textPrimary: "#FBF8F4",
  textMuted: "#97A7B5",
  accent: "#5E7688",
  accentHover: "#6F8A9E",
  warm: "#E2D2B2",
  printFg: "#A7C49E",
  printSoft: "rgba(167, 196, 158, 0.14)",
  printStroke: "rgba(167, 196, 158, 0.45)",
};

const LIGHT_PALETTE: PreviewPalette = {
  isDark: false,
  toolbarBg: "#F8F7F4",
  toolbarBorder: "#E1E0DC",
  sidebarBg: "#F3F2EE",
  canvasBg: "#E7E5E0",
  surfaceCard: "#FFFFFF",
  controlTrack: "#EEECE8",
  separator: "#E4E3DF",
  segmentSelected: "#FFFFFF",
  controlBorder: "#D4D7D7",
  textPrimary: "#1E272E",
  textMuted: "#5E6D7A",
  accent: "#4B6273",
  accentHover: "#38505F",
  warm: "#C9AE7E",
  printFg: "#4E6E55",
  printSoft: "rgba(78, 110, 85, 0.12)",
  printStroke: "rgba(78, 110, 85, 0.42)",
};

const TABS = [
  { id: "proposal", title: "서리새_스튜디오_제안서.pdf", pages: 4 },
  { id: "contract", title: "2026_납품_계약서_최종.pdf", pages: 4 },
];

const OUTLINE_ITEMS = [
  { page: 1, title: "01. 단정한 문서 경험의 원칙" },
  { page: 2, title: "02. 물까치의 색채와 여백" },
  { page: 3, title: "03. 스트리밍 인쇄 파이프라인" },
  { page: 4, title: "04. 베타 배포 및 검증 항목" },
];

export function AppPreviewSection({ onOpenDownload }: AppPreviewSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);

  // Interactive real Preen PDF UI state
  const [isDark, setIsDark] = useState(true);
  const [activeTabId, setActiveTabId] = useState(TABS[0].id);
  const [showSidebar, setShowSidebar] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>("thumbnails");
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [mode, setMode] = useState<CanvasMode>("redact");

  // Highlight state
  const [activeHighlight, setActiveHighlight] = useState<HighlightColorDef>(
    HIGHLIGHT_COLORS[0]
  );
  const [phraseHighlight, setPhraseHighlight] = useState<string | null>(
    HIGHLIGHT_COLORS[0].fill
  );

  // Seamless background-matched Redact state (default: seamlessly wiped with sampled paper RGB #FBF8F4)
  const [redactStyle, setRedactStyle] = useState<RedactStyle>("seamless");
  const [mosaicBlockPx, setMosaicBlockPx] = useState<8 | 10 | 12>(10);
  const [redactedIds, setRedactedIds] = useState<Record<string, boolean>>({
    regNo: true,
    amount: true,
  });

  // Inline Variable-Font Text Edit state
  const [editableLine, setEditableLine] = useState(
    "원본의 굵기(wght 520)와 자간을 그대로 이어받아 티 나지 않게 수정됩니다."
  );
  const [isEditingInline, setIsEditingInline] = useState(false);

  // Print Modal, OCR & Save Toast state
  const [printOpen, setPrintOpen] = useState(false);
  const [ocrState, setOcrState] = useState<"idle" | "running" | "done">("idle");
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
  const activeTab = TABS.find((t) => t.id === activeTabId) ?? TABS[0];

  const hasCustomScreenshot =
    Boolean(releaseConfig.previewScreenshotUrl?.trim()) && !imageError;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const toggleMode = (target: CanvasMode) => {
    setIsEditingInline(false);
    setMode((prev) => (prev === target ? "read" : target));
  };

  const handleToggleRedact = (id: string) => {
    setRedactedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    setDirty(true);
  };

  const handleTriggerOcr = () => {
    if (ocrState === "running") return;
    setOcrState("running");
    showToast(`macOS Vision OCR · ${page}페이지 텍스트 인식 중…`);
    window.setTimeout(() => {
      setOcrState("done");
      showToast(`OCR 완료 · ${page}페이지 한국어·영문 텍스트 레이어 추출됨`);
    }, 950);
  };

  const handleSave = () => {
    setDirty(false);
    showToast("저장 완료 · 벡터 패치 적용 및 가려진 하부 텍스트 영구 삭제됨");
  };

  const modeToneStyle = (active: boolean, kind: "accent" | "highlight" | "redact" | "ocr") => {
    if (!active) {
      return {
        backgroundColor: "transparent",
        color: palette.textMuted,
        borderColor: "transparent",
      };
    }
    if (kind === "highlight") {
      return {
        backgroundColor: isDark ? "rgba(226, 210, 178, 0.16)" : "rgba(154, 116, 52, 0.13)",
        color: isDark ? "#E2D2B2" : "#9A7434",
        borderColor: isDark ? "rgba(226, 210, 178, 0.42)" : "rgba(154, 116, 52, 0.42)",
      };
    }
    if (kind === "redact") {
      return {
        backgroundColor: isDark ? "rgba(169, 176, 214, 0.15)" : "rgba(91, 95, 134, 0.12)",
        color: isDark ? "#A9B0D6" : "#5B5F86",
        borderColor: isDark ? "rgba(169, 176, 214, 0.45)" : "rgba(91, 95, 134, 0.42)",
      };
    }
    if (kind === "ocr") {
      return {
        backgroundColor: isDark ? "rgba(143, 193, 190, 0.15)" : "rgba(63, 110, 114, 0.12)",
        color: isDark ? "#8FC1BE" : "#3F6E72",
        borderColor: isDark ? "rgba(143, 193, 190, 0.45)" : "rgba(63, 110, 114, 0.42)",
      };
    }
    return {
      backgroundColor: isDark ? "rgba(111, 138, 158, 0.22)" : "rgba(94, 118, 136, 0.16)",
      color: isDark ? "#FBF8F4" : "#38505F",
      borderColor: isDark ? "rgba(111, 138, 158, 0.55)" : "rgba(75, 98, 115, 0.45)",
    };
  };

  return (
    <section
      id="preview"
      className="border-t hairline px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.7, ease: EASE_APPLE }}
          className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-[#E2D2B2]/85">
              Interactive Preview
            </p>
            <h2 className="mt-3 text-[1.75rem] font-semibold leading-[1.26] tracking-[-0.03em] text-[#FBF8F4] sm:text-[2.15rem]">
              실제 앱의 버튼을 눌러 미리 경험해보세요
            </h2>
          </div>
          <p className="max-w-md text-[14.5px] leading-[1.7] text-[#97A7B5]">
            <strong className="font-medium text-[#FBF8F4]/90">가리기</strong>·
            <strong className="font-medium text-[#FBF8F4]/90">형광펜</strong>·
            <strong className="font-medium text-[#FBF8F4]/90">텍스트 편집</strong>·
            <strong className="font-medium text-[#FBF8F4]/90">인쇄(⌘P)</strong>와
            라이트/다크 테마까지 실제 Preen PDF의 UX를 그대로 옮겨두었습니다.
          </p>
        </motion.div>

        {/* Interactive Authentic Preen PDF macOS Window */}
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.8, ease: EASE_APPLE }}
          className="relative overflow-hidden rounded-2xl border shadow-[0_36px_90px_rgba(5,9,13,0.62)] transition-colors duration-300"
          style={{
            backgroundColor: palette.canvasBg,
            borderColor: palette.toolbarBorder,
            color: palette.textPrimary,
          }}
        >
          {hasCustomScreenshot ? (
            <img
              src={releaseConfig.previewScreenshotUrl}
              alt="Preen PDF macOS 앱 화면 미리보기"
              onError={() => setImageError(true)}
              className="block h-auto w-full object-cover"
            />
          ) : (
            <>
              {/* 1. macOS Window Top + Safari-Style Document Tab Bar (40px, ported from render_tab_bar) */}
              <div
                className="flex h-10 items-center gap-3 border-b px-3.5 transition-colors duration-300"
                style={{
                  backgroundColor: palette.toolbarBg,
                  borderColor: palette.toolbarBorder,
                }}
              >
                <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]/80" />
                </div>

                {/* Recessed tab well */}
                <div
                  className="grid flex-1 grid-cols-2 gap-1 rounded-[9px] p-0.5"
                  style={{ backgroundColor: palette.controlTrack }}
                >
                  {TABS.map((tab) => {
                    const active = tab.id === activeTabId;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTabId(tab.id);
                          setPage(1);
                        }}
                        className="flex h-[26px] cursor-pointer items-center justify-center gap-1.5 truncate rounded-[7px] px-3 text-[12px] font-medium transition-all duration-150"
                        style={{
                          backgroundColor: active
                            ? palette.segmentSelected
                            : "transparent",
                          color: active
                            ? palette.textPrimary
                            : palette.textMuted,
                          boxShadow: active
                            ? "0 1px 3px rgba(0,0,0,0.18)"
                            : "none",
                        }}
                      >
                        {dirty && active && (
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: palette.accent }}
                          />
                        )}
                        <span className="truncate">{tab.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Main Top Toolbar (56px, ported from render_top_toolbar) */}
              <div
                className="flex min-h-[54px] flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2 transition-colors duration-300"
                style={{
                  backgroundColor: palette.toolbarBg,
                  borderColor: palette.toolbarBorder,
                }}
              >
                {/* Left: Preen small mark + Sidebar + Page Nav + Zoom */}
                <div className="flex items-center gap-1.5">
                  <img
                    src="/branding/preen-logo-small.svg"
                    alt="Preen"
                    width={24}
                    height={24}
                    className="mr-1 h-6 w-6 shrink-0 select-none"
                  />

                  <button
                    type="button"
                    onClick={() => setShowSidebar((v) => !v)}
                    title="사이드바 (⌘\\)"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors"
                    style={{
                      backgroundColor: showSidebar
                        ? palette.segmentSelected
                        : "transparent",
                      borderColor: showSidebar
                        ? palette.controlBorder
                        : "transparent",
                      color: showSidebar ? palette.textPrimary : palette.textMuted,
                    }}
                  >
                    <PanelLeft className="h-4 w-4" strokeWidth={1.7} />
                  </button>

                  {/* Page Nav */}
                  <div
                    className="ml-1 flex h-8 items-center rounded-lg px-1 text-[12px]"
                    style={{ backgroundColor: palette.controlTrack }}
                  >
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      aria-label="이전 페이지"
                      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded disabled:cursor-not-allowed disabled:opacity-35"
                      style={{ color: palette.textMuted }}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-1.5 font-mono text-[11.5px]">
                      {page} / {activeTab.pages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= activeTab.pages}
                      onClick={() =>
                        setPage((p) => Math.min(activeTab.pages, p + 1))
                      }
                      aria-label="다음 페이지"
                      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded disabled:cursor-not-allowed disabled:opacity-35"
                      style={{ color: palette.textMuted }}
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Zoom */}
                  <div
                    className="hidden h-8 items-center rounded-lg px-1 text-[11.5px] sm:flex"
                    style={{ backgroundColor: palette.controlTrack }}
                  >
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(85, z - 10))}
                      aria-label="축소"
                      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded"
                      style={{ color: palette.textMuted }}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-10 text-center font-mono">{zoom}%</span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(115, z + 10))}
                      aria-label="확대"
                      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded"
                      style={{ color: palette.textMuted }}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Center: Recessed Mode Track (텍스트 편집 · 형광펜 · 가리기 · OCR) */}
                <div
                  className="flex flex-wrap items-center gap-1 rounded-[9px] p-1"
                  style={{ backgroundColor: palette.controlTrack }}
                >
                  <button
                    type="button"
                    onClick={() => toggleMode("textEdit")}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] border px-2.5 text-[12px] font-medium transition-colors"
                    style={modeToneStyle(mode === "textEdit", "accent")}
                  >
                    <Type className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>텍스트 편집</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleMode("highlight")}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] border px-2.5 text-[12px] font-medium transition-colors"
                    style={modeToneStyle(mode === "highlight", "highlight")}
                  >
                    <Highlighter className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>형광펜</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleMode("redact")}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] border px-2.5 text-[12px] font-medium transition-colors"
                    style={modeToneStyle(mode === "redact", "redact")}
                  >
                    <Eraser className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>가리기</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleTriggerOcr}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] border px-2.5 text-[12px] font-medium transition-colors"
                    style={modeToneStyle(ocrState === "running", "ocr")}
                  >
                    <ScanText className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>{ocrState === "running" ? "인식 중…" : "OCR"}</span>
                  </button>
                </div>

                {/* Right: Theme Toggle · Print (⌘P) · Save */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsDark((d) => !d)}
                    title={isDark ? "라이트(따뜻한 종이) 테마로 전환" : "다크(새벽빛) 테마로 전환"}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors"
                    style={{
                      borderColor: palette.controlBorder,
                      color: palette.textMuted,
                    }}
                  >
                    {isDark ? (
                      <Sun className="h-3.5 w-3.5" strokeWidth={1.8} />
                    ) : (
                      <Moon className="h-3.5 w-3.5" strokeWidth={1.8} />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPrintOpen(true)}
                    title="인쇄 (⌘P)"
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors"
                    style={{
                      backgroundColor: printOpen
                        ? palette.printSoft
                        : "transparent",
                      borderColor: printOpen
                        ? palette.printStroke
                        : palette.controlBorder,
                      color: printOpen ? palette.printFg : palette.textPrimary,
                    }}
                  >
                    <Printer className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>인쇄</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    title="PDF 저장 (⌘S)"
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[12px] font-medium transition-colors"
                    style={{
                      backgroundColor: dirty ? palette.accent : "transparent",
                      borderColor: dirty
                        ? palette.accent
                        : palette.controlBorder,
                      color: dirty ? "#FBF8F4" : palette.textPrimary,
                    }}
                  >
                    <Save className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>저장</span>
                  </button>
                </div>
              </div>

              {/* 3. Dynamic Context Utility Bar (46px, ported from render_context_utility_bar) */}
              <AnimatePresence initial={false}>
                {(mode !== "read" || toast) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
                    className="overflow-hidden border-b"
                    style={{
                      backgroundColor: palette.toolbarBg,
                      borderColor: palette.toolbarBorder,
                    }}
                  >
                    <div className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[12px]">
                      <div className="flex flex-wrap items-center gap-2.5">
                        {mode === "redact" && (
                          <>
                            <span
                              className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11.5px] font-semibold"
                              style={modeToneStyle(true, "redact")}
                            >
                              <Eraser className="h-3 w-3" />
                              가리기
                            </span>

                            {/* SeamlessPatch | Mosaic segmented control */}
                            <div
                              className="inline-grid grid-cols-2 gap-0.5 rounded-lg p-0.5"
                              style={{ backgroundColor: palette.controlTrack }}
                            >
                              {(
                                [
                                  ["seamless", "배경색 덮기"],
                                  ["mosaic", "모자이크"],
                                ] as const
                              ).map(([key, label]) => (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => {
                                    setRedactStyle(key);
                                    setDirty(true);
                                  }}
                                  className="h-6 cursor-pointer rounded-md px-2.5 text-[11.5px] font-medium"
                                  style={{
                                    backgroundColor:
                                      redactStyle === key
                                        ? palette.segmentSelected
                                        : "transparent",
                                    color:
                                      redactStyle === key
                                        ? palette.textPrimary
                                        : palette.textMuted,
                                  }}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>

                            {redactStyle === "seamless" ? (
                              <div className="flex items-center gap-2 text-[11.5px]">
                                <span
                                  className="h-4 w-4 rounded border"
                                  style={{
                                    backgroundColor: "#FBF8F4",
                                    borderColor: palette.controlBorder,
                                  }}
                                  title="주변 2~4px 최빈값+중앙값 자동 추출 배경색"
                                />
                                <span
                                  className="font-mono text-[11px]"
                                  style={{ color: palette.textMuted }}
                                >
                                  자동 추출 R 251 · G 248 · B 244
                                </span>
                                <span
                                  className="hidden text-[11.5px] md:inline"
                                  style={{ color: palette.textMuted }}
                                >
                                  · 아래 점선 영역을 눌러 가리기 전/후를 비교해보세요
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="text-[11px]"
                                  style={{ color: palette.textMuted }}
                                >
                                  블록
                                </span>
                                <div
                                  className="inline-grid grid-cols-3 gap-0.5 rounded-lg p-0.5"
                                  style={{ backgroundColor: palette.controlTrack }}
                                >
                                  {([8, 10, 12] as const).map((px) => (
                                    <button
                                      key={px}
                                      type="button"
                                      onClick={() => setMosaicBlockPx(px)}
                                      className="h-5 cursor-pointer rounded px-2 font-mono text-[10.5px]"
                                      style={{
                                        backgroundColor:
                                          mosaicBlockPx === px
                                            ? palette.segmentSelected
                                            : "transparent",
                                        color:
                                          mosaicBlockPx === px
                                            ? palette.textPrimary
                                            : palette.textMuted,
                                      }}
                                    >
                                      {px}px
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </>
                        )}

                        {mode === "highlight" && (
                          <>
                            <span
                              className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11.5px] font-semibold"
                              style={modeToneStyle(true, "highlight")}
                            >
                              <Highlighter className="h-3 w-3" />
                              형광펜
                            </span>
                            <div
                              className="flex items-center gap-1 rounded-lg p-1"
                              style={{ backgroundColor: palette.controlTrack }}
                            >
                              {HIGHLIGHT_COLORS.map((c) => {
                                const active = activeHighlight.id === c.id;
                                return (
                                  <button
                                    key={c.id}
                                    type="button"
                                    title={c.label}
                                    onClick={() => {
                                      setActiveHighlight(c);
                                      setPhraseHighlight(c.fill);
                                      setDirty(true);
                                    }}
                                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md"
                                    style={{
                                      backgroundColor: active
                                        ? palette.segmentSelected
                                        : "transparent",
                                    }}
                                  >
                                    <span
                                      className="h-3 w-3 rounded-full"
                                      style={{
                                        backgroundColor: c.solid,
                                        boxShadow: active
                                          ? `0 0 0 2px ${palette.textPrimary}`
                                          : "none",
                                      }}
                                    />
                                  </button>
                                );
                              })}
                            </div>
                            <span
                              className="text-[11.5px]"
                              style={{ color: palette.textMuted }}
                            >
                              본문 형광펜 문구를 클릭해 색을 바꾸거나 바로 지울 수 있습니다.
                            </span>
                          </>
                        )}

                        {mode === "textEdit" && (
                          <>
                            <span
                              className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11.5px] font-semibold"
                              style={modeToneStyle(true, "accent")}
                            >
                              <Type className="h-3 w-3" />
                              텍스트 편집
                            </span>
                            <span
                              className="font-mono text-[11.5px]"
                              style={{ color: palette.textMuted }}
                            >
                              Pretendard Variable · 11.5pt · wght 520 · 자간 -0.02 · 장평 100%
                            </span>
                            <span
                              className="hidden text-[11.5px] sm:inline"
                              style={{ color: palette.textMuted }}
                            >
                              — 아래 편집 박스를 클릭해 직접 입력해보세요
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {toast && (
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: isDark
                                ? "rgba(111, 138, 158, 0.2)"
                                : "rgba(75, 98, 115, 0.14)",
                              color: palette.textPrimary,
                            }}
                          >
                            {toast}
                          </span>
                        )}
                        {mode !== "read" && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingInline(false);
                              setMode("read");
                            }}
                            className="h-6 cursor-pointer rounded-md border px-2.5 text-[11.5px] font-medium"
                            style={{
                              borderColor: palette.controlBorder,
                              color: palette.textPrimary,
                            }}
                          >
                            완료
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 4. Workspace Body: Left Sidebar (썸네일/목차) + Paper Canvas */}
              <div className="relative grid min-h-[430px] grid-cols-1 md:grid-cols-[auto_1fr]">
                {/* Collapsible 2-Tab Sidebar */}
                {showSidebar && (
                  <aside
                    className="hidden w-[188px] flex-col border-r p-3 transition-colors duration-300 md:flex"
                    style={{
                      backgroundColor: palette.sidebarBg,
                      borderColor: palette.separator,
                    }}
                  >
                    <div
                      className="mb-3 grid grid-cols-2 gap-1 rounded-lg p-0.5 text-[11.5px]"
                      style={{ backgroundColor: palette.controlTrack }}
                    >
                      {(
                        [
                          ["thumbnails", "썸네일"],
                          ["outline", "목차"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSidebarTab(key)}
                          className="h-6 cursor-pointer rounded-md font-medium"
                          style={{
                            backgroundColor:
                              sidebarTab === key
                                ? palette.segmentSelected
                                : "transparent",
                            color:
                              sidebarTab === key
                                ? palette.textPrimary
                                : palette.textMuted,
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {sidebarTab === "thumbnails" ? (
                      <div className="space-y-2.5 overflow-y-auto pr-0.5">
                        {[1, 2, 3, 4].map((p) => {
                          const active = page === p;
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setPage(p)}
                              className="w-full cursor-pointer rounded-lg border p-2 text-left transition-all"
                              style={{
                                borderColor: active
                                  ? palette.accent
                                  : palette.separator,
                                backgroundColor: active
                                  ? palette.segmentSelected
                                  : "transparent",
                                opacity: active ? 1 : 0.72,
                              }}
                            >
                              <div className="aspect-[1/1.32] w-full rounded-[3px] bg-[#FBF8F4] p-2">
                                <div className="h-1 w-9 rounded-full bg-[#14191E]/75" />
                                <div className="mt-1.5 space-y-1">
                                  <div className="h-1 w-full rounded-full bg-[#6C7C8A]/35" />
                                  <div className="h-1 w-4/5 rounded-full bg-[#6C7C8A]/35" />
                                  {p === 1 && phraseHighlight && (
                                    <div
                                      className="h-1.5 w-11 rounded-[1px]"
                                      style={{ backgroundColor: phraseHighlight }}
                                    />
                                  )}
                                  <div className="h-1 w-3/4 rounded-full bg-[#6C7C8A]/30" />
                                </div>
                              </div>
                              <p
                                className="mt-1 text-center font-mono text-[10px]"
                                style={{ color: palette.textMuted }}
                              >
                                {p}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <nav className="space-y-1 text-[12px]">
                        {OUTLINE_ITEMS.map((item) => {
                          const active = page === item.page;
                          return (
                            <button
                              key={item.page}
                              type="button"
                              onClick={() => setPage(item.page)}
                              className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left transition-colors"
                              style={{
                                backgroundColor: active
                                  ? palette.segmentSelected
                                  : "transparent",
                                color: active
                                  ? palette.textPrimary
                                  : palette.textMuted,
                              }}
                            >
                              <span className="truncate">{item.title}</span>
                              <span className="ml-2 font-mono text-[10.5px] opacity-70">
                                {item.page}
                              </span>
                            </button>
                          );
                        })}
                      </nav>
                    )}
                  </aside>
                )}

                {/* Document Canvas */}
                <div className="relative flex flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-10">
                  <div
                    className="w-full max-w-[540px] rounded-[6px] bg-[#FBF8F4] p-6 text-[#1B2229] shadow-[0_20px_54px_rgba(4,8,12,0.34)] transition-transform duration-200 sm:p-9"
                    style={{
                      transform: `scale(${zoom / 100})`,
                      transformOrigin: "center top",
                    }}
                  >
                    {/* Sheet Header */}
                    <div className="flex items-center justify-between border-b border-[#1E272E]/10 pb-3.5">
                      <div>
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4B6273]">
                          {activeTab.id === "proposal"
                            ? "SEORISAE STUDIO · EDITORIAL SPEC"
                            : "SEORISAE · SERVICE AGREEMENT"}
                        </p>
                        <h3 className="mt-1 text-[17px] font-semibold tracking-[-0.025em] text-[#14191E] sm:text-[18.5px]">
                          {page === 1
                            ? "단정한 문서 경험을 위한 설계 원칙"
                            : page === 2
                              ? "물까치의 색채에서 가져온 종이와 새벽빛"
                              : page === 3
                                ? "스트리밍 인쇄와 중철·수동 양면 파이프라인"
                                : "macOS 네이티브 베타 검증 체크리스트"}
                        </h3>
                      </div>
                      <span className="rounded bg-[#14191E]/[0.06] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[#4B6273]">
                        Page 0{page}
                      </span>
                    </div>

                    {/* Interactive Document Body */}
                    <div className="mt-4 space-y-3.5 text-[13px] leading-[1.78] text-[#35414D]">
                      <p>
                        문서를 다루는 도구는 사용자보다 먼저 눈에 띄어서는 안
                        됩니다.{" "}
                        <button
                          type="button"
                          onClick={() => {
                            if (mode === "highlight") {
                              setPhraseHighlight((prev) =>
                                prev === activeHighlight.fill
                                  ? null
                                  : activeHighlight.fill
                              );
                              setDirty(true);
                            } else {
                              setMode("highlight");
                            }
                          }}
                          title="형광펜 모드에서 클릭하면 칠하거나 지울 수 있습니다"
                          className="cursor-pointer rounded-[2px] px-1 py-0.5 text-left text-[#14191E] transition-colors duration-150"
                          style={{
                            backgroundColor: phraseHighlight ?? "transparent",
                          }}
                        >
                          페이지를 넘길 때의 즉각적인 반응과 종이 위에 인쇄되었을
                          때의 정직한 비례
                        </button>
                        가 가장 중요합니다.
                      </p>

                      {/* Inline Editable Variable-Font Block */}
                      <div
                        onClick={() => {
                          setMode("textEdit");
                          setIsEditingInline(true);
                        }}
                        className={`cursor-text rounded-md px-2.5 py-2 transition-all ${
                          mode === "textEdit" || isEditingInline
                            ? "border border-[#4B6273]/60 bg-[#5E7688]/[0.08]"
                            : "border border-transparent hover:border-[#4B6273]/30"
                        }`}
                      >
                        {mode === "textEdit" && (
                          <div className="mb-1 flex items-center justify-between text-[10px] font-medium text-[#4B6273]">
                            <span>CoreText 유사 폰트 1순위 · Pretendard Variable</span>
                            <span className="font-mono">wght 520 · kern -0.02</span>
                          </div>
                        )}
                        {isEditingInline ? (
                          <input
                            type="text"
                            autoFocus
                            value={editableLine}
                            onChange={(e) => {
                              setEditableLine(e.target.value);
                              setDirty(true);
                            }}
                            onBlur={() => setIsEditingInline(false)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === "Escape") {
                                setIsEditingInline(false);
                              }
                            }}
                            className="w-full bg-transparent text-[13px] font-medium text-[#14191E] outline-none"
                          />
                        ) : (
                          <p className="text-[13px] font-medium text-[#14191E]">
                            {editableLine}
                          </p>
                        )}
                      </div>

                      {/* Seamless Background-Matched Redaction Demo (NO UGLY BLACK BAR!) */}
                      <div className="rounded-lg border border-[#1E272E]/[0.08] bg-[#FBF8F4] px-3.5 py-3">
                        <div className="mb-1.5 flex items-center justify-between text-[10.5px] text-[#5E6D7A]">
                          <span className="font-medium">
                            민감 정보 항목 (클릭해 배경색 가리기 전/후 비교)
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const anyHidden =
                                redactedIds.regNo || redactedIds.amount;
                              setRedactedIds({
                                regNo: !anyHidden,
                                amount: !anyHidden,
                              });
                              setDirty(true);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 text-[#4B6273] hover:underline"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>
                              {redactedIds.regNo || redactedIds.amount
                                ? "원본 보기"
                                : "주변색으로 지우기"}
                            </span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-1.5 text-[12.5px] sm:grid-cols-2">
                          {[
                            {
                              id: "regNo",
                              label: "사업자번호",
                              value: "412-86-09421",
                            },
                            {
                              id: "amount",
                              label: "계약 금액",
                              value: "₩24,500,000",
                            },
                          ].map((field) => {
                            const hidden = redactedIds[field.id];
                            return (
                              <div
                                key={field.id}
                                className="flex items-center gap-2"
                              >
                                <span className="text-[#5E6D7A]">
                                  {field.label}:
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleToggleRedact(field.id)}
                                  title={
                                    hidden
                                      ? "클릭하면 원래 텍스트를 볼 수 있습니다 (저장 시 하부 텍스트 완전 삭제)"
                                      : "클릭하면 주변 배경색(#FBF8F4)으로 감쪽같이 지워집니다"
                                  }
                                  className="relative inline-flex cursor-pointer items-center rounded-[2px] px-1.5 py-0.5 font-mono text-[12px] text-[#14191E] transition-all"
                                  style={{
                                    border:
                                      mode === "redact"
                                        ? "1px dashed rgba(91, 95, 134, 0.52)"
                                        : "1px dashed transparent",
                                  }}
                                >
                                  <span
                                    className={
                                      hidden ? "opacity-0 select-none" : "opacity-100"
                                    }
                                  >
                                    {field.value}
                                  </span>

                                  {/* Seamless paper-colored patch (matches #FBF8F4 with 0px border!) OR pixel mosaic */}
                                  {hidden && redactStyle === "seamless" && (
                                    <span
                                      aria-label="주변 배경색으로 가려짐"
                                      className="pointer-events-none absolute inset-0 rounded-[1px]"
                                      style={{ backgroundColor: "#FBF8F4" }}
                                    />
                                  )}

                                  {hidden && redactStyle === "mosaic" && (
                                    <span
                                      aria-label="모자이크로 가려짐"
                                      className="pointer-events-none absolute inset-0 rounded-[1px]"
                                      style={{
                                        backgroundImage:
                                          "repeating-conic-gradient(#D9D5CE 0% 25%, #ECE9E2 0% 50%)",
                                        backgroundSize: `${mosaicBlockPx}px ${mosaicBlockPx}px`,
                                      }}
                                    />
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Paper Footer */}
                    <div className="mt-5 flex items-center justify-between border-t border-[#1E272E]/10 pt-3 text-[10.5px] text-[#6C7C8A]">
                      <span>
                        {mode === "redact"
                          ? redactStyle === "seamless"
                            ? "주변 2~4px 종이색(#FBF8F4) 자동 매칭 · 테두리 없이 감쪽같이 제거"
                            : `모자이크 ${mosaicBlockPx}px 블록 적용 · 저장 시 하부 텍스트 완전 삭제`
                          : "Preen PDF · Native Rust + Metal"}
                      </span>
                      <span>A4 · 210 × 297 mm</span>
                    </div>
                  </div>
                </div>

                {/* Live Interactive Print Sheet Overlay (Cmd+P) */}
                <PreenPrintSheet
                  open={printOpen}
                  onClose={() => setPrintOpen(false)}
                  palette={palette}
                  documentTitle={activeTab.title}
                  totalPages={activeTab.pages}
                  hasHighlights={Boolean(phraseHighlight)}
                  redactedActive={Boolean(redactedIds.regNo || redactedIds.amount)}
                  onPrintComplete={showToast}
                />
              </div>
            </>
          )}
        </motion.div>

        {/* Closing Quiet Download Band */}
        <motion.div
          id="download"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.7, ease: EASE_APPLE }}
          className="relative mt-20 flex flex-col items-center overflow-hidden rounded-2xl border hairline bg-gradient-to-b from-[#1A2128] to-[#161C22] px-6 py-12 text-center sm:px-10 sm:py-16"
        >
          {/* Delicate layered dawn glow behind Preen signature mark */}
          <div className="relative mb-5 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-8 rounded-full blur-2xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(226, 210, 178, 0.12) 0%, rgba(94, 118, 136, 0.16) 45%, transparent 72%)",
              }}
            />
            <img
              src="/branding/preen-logo-glow.svg"
              alt="Preen PDF 시그니처 마크"
              width={68}
              height={68}
              className="relative h-[68px] w-[68px] select-none"
            />
          </div>

          <h3 className="text-[1.45rem] font-semibold tracking-[-0.03em] text-[#FBF8F4] sm:text-[1.85rem]">
            지금 macOS에서 가볍게 열어보세요.
          </h3>
          <p className="mt-3 max-w-md text-[14.5px] leading-[1.7] text-[#97A7B5]">
            {releaseConfig.requirements} · {releaseConfig.fileSize} ·{" "}
            {releaseConfig.version}
          </p>
          <motion.button
            type="button"
            onClick={onOpenDownload}
            whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            transition={{ duration: 0.2, ease: EASE_APPLE }}
            className="mt-8 inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#5E7688] px-7 py-3.5 text-[15px] font-medium text-[#FBF8F4] shadow-[0_10px_28px_rgba(14,22,29,0.45),inset_0_1px_0_rgba(251,248,244,0.16)] transition-colors duration-200 hover:bg-[#6F8A9E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2D2B2]"
          >
            <ArrowDownToLine className="h-[17px] w-[17px]" strokeWidth={1.8} />
            <span>macOS 베타 다운로드</span>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
