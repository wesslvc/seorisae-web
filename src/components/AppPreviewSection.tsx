import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownToLine, FileText, Highlighter, Printer, Search } from "lucide-react";
import { releaseConfig } from "../config/release";

interface AppPreviewSectionProps {
  onOpenDownload: () => void;
}

const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AppPreviewSection({ onOpenDownload }: AppPreviewSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);

  const hasCustomScreenshot =
    Boolean(releaseConfig.previewScreenshotUrl?.trim()) && !imageError;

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
          className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-[#E2D2B2]/85">
              Interface Preview
            </p>
            <h2 className="mt-3 text-[1.75rem] font-semibold leading-[1.26] tracking-[-0.03em] text-[#FBF8F4] sm:text-[2.15rem]">
              문서만 남는 차분한 작업 공간
            </h2>
          </div>
          <p className="max-w-sm text-[14.5px] leading-[1.7] text-[#97A7B5]">
            복잡한 리본 메뉴 대신 macOS 감성에 맞춘 단정한 툴바와 종이의
            여백만 남겨두었습니다.
          </p>
        </motion.div>

        {/* macOS Window Mockup — easy to replace via releaseConfig.previewScreenshotUrl */}
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.8, ease: EASE_APPLE }}
          className="overflow-hidden rounded-2xl border hairline-strong bg-[#1A2128] shadow-[0_32px_80px_rgba(6,10,14,0.58)]"
        >
          {/* Window Chrome / Titlebar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline bg-[#212A33]/90 px-4 py-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#6C7C8A]/45" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#6C7C8A]/45" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#6C7C8A]/45" />
              </div>

              {/* Tabs */}
              <div className="flex items-center gap-1.5 text-[12px]">
                <span className="inline-flex items-center gap-1.5 rounded-lg border hairline bg-[#14191E]/80 px-3 py-1 font-medium text-[#FBF8F4]">
                  <FileText className="h-3.5 w-3.5 text-[#E2D2B2]" strokeWidth={1.7} />
                  <span>2026_스튜디오_제안서.pdf</span>
                </span>
                <span className="hidden items-center gap-1.5 rounded-lg px-3 py-1 text-[#6C7C8A] sm:inline-flex">
                  <span>계약서_최종본.pdf</span>
                </span>
              </div>
            </div>

            {/* Quiet Toolbar Indicators */}
            <div className="hidden items-center gap-2 text-[11.5px] text-[#97A7B5] sm:flex">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#14191E]/60 px-2.5 py-1">
                <Highlighter className="h-3.5 w-3.5 text-[#E2D2B2]" strokeWidth={1.7} />
                <span>편집</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#14191E]/60 px-2.5 py-1">
                <Printer className="h-3.5 w-3.5 text-[#9BB4C7]" strokeWidth={1.7} />
                <span>인쇄</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#14191E]/60 px-2.5 py-1">
                <Search className="h-3.5 w-3.5 text-[#97A7B5]" strokeWidth={1.7} />
                <span>100%</span>
              </span>
            </div>
          </div>

          {/* Window Content: Real Screenshot OR Crisp Vector Preview */}
          {hasCustomScreenshot ? (
            <img
              src={releaseConfig.previewScreenshotUrl}
              alt="Preen PDF macOS 앱 화면 미리보기"
              onError={() => setImageError(true)}
              className="block h-auto w-full object-cover"
            />
          ) : (
            <div className="grid min-h-[380px] grid-cols-1 bg-[#14191E] md:grid-cols-[190px_1fr]">
              {/* Sidebar Thumbnails */}
              <aside
                aria-hidden="true"
                className="hidden flex-col gap-3 border-r hairline bg-[#171D23] p-4 md:flex"
              >
                <div className="flex items-center justify-between text-[11px] font-medium text-[#6C7C8A]">
                  <span>썸네일</span>
                  <span>1 / 12</span>
                </div>
                {[1, 2, 3].map((page) => (
                  <div
                    key={page}
                    className={`rounded-lg border p-2 transition-colors ${
                      page === 1
                        ? "border-[#5E7688]/70 bg-[#212A33]/70"
                        : "hairline bg-[#1A2128]/50 opacity-65"
                    }`}
                  >
                    <div className="aspect-[1/1.35] w-full rounded bg-[#FBF8F4]/92 p-2.5">
                      <div className="h-1.5 w-10 rounded-full bg-[#14191E]/75" />
                      <div className="mt-2 space-y-1">
                        <div className="h-1 w-full rounded-full bg-[#6C7C8A]/35" />
                        <div className="h-1 w-4/5 rounded-full bg-[#6C7C8A]/35" />
                        <div className="h-1 w-3/4 rounded-full bg-[#6C7C8A]/35" />
                      </div>
                      {page === 1 && (
                        <div className="mt-2.5 h-2 w-12 rounded-sm bg-[#E2D2B2]/70" />
                      )}
                    </div>
                    <p className="mt-1.5 text-center text-[10px] text-[#6C7C8A]">
                      {page}
                    </p>
                  </div>
                ))}
              </aside>

              {/* Main Paper Canvas */}
              <div className="relative flex flex-col items-center justify-center px-5 py-10 sm:px-10 sm:py-12">
                <div className="w-full max-w-[520px] rounded-xl bg-[#FBF8F4] p-7 text-[#1B2229] shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-10">
                  <div className="flex items-center justify-between border-b border-[#1B2229]/10 pb-4">
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#5E7688]">
                        SEORISAE STUDIO · EDITORIAL SPEC
                      </p>
                      <h3 className="mt-1 text-[17px] font-semibold tracking-[-0.025em] text-[#14191E] sm:text-[19px]">
                        단정한 문서 경험을 위한 설계 원칙
                      </h3>
                    </div>
                    <span className="rounded bg-[#14191E]/6 px-2 py-0.5 text-[10.5px] font-medium text-[#5E7688]">
                      Page 01
                    </span>
                  </div>

                  <div className="mt-5 space-y-3.5 text-[13px] leading-[1.75] text-[#35414D]">
                    <p>
                      문서를 다루는 도구는 사용자보다 먼저 눈에 띄어서는 안
                      됩니다. 페이지를 넘길 때의 즉각적인 반응과 종이 위에
                      인쇄되었을 때의 정직한 비례가 가장 중요합니다.
                    </p>

                    {/* Smart variable-font inline edit cue */}
                    <div className="rounded-lg border border-[#5E7688]/35 bg-[#5E7688]/8 px-3 py-2">
                      <div className="flex items-center justify-between text-[10.5px] font-medium text-[#4B6273]">
                        <span>스마트 텍스트 편집</span>
                        <span className="font-mono">wght 520 · kern -0.02em</span>
                      </div>
                      <p className="mt-1 text-[13px] font-medium text-[#14191E]">
                        원본의 굵기와 자간을 그대로 이어받아 티 나지 않게 수정됩니다.
                      </p>
                    </div>

                    {/* Redaction & Highlight cue */}
                    <p>
                      민감한 계약 번호{" "}
                      <span className="inline-block rounded-sm bg-[#14191E] px-2 py-0.5 align-middle text-[11px] tracking-[0.06em] text-[#14191E] select-none">
                        REDACTED
                      </span>{" "}
                      는{" "}
                      <span className="rounded-sm bg-[#E2D2B2]/65 px-1 text-[#14191E]">
                        영구 가리기(Redaction)
                      </span>
                      로 저장 시 원본 텍스트 스트림까지 안전하게 제거됩니다.
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#1B2229]/10 pt-3.5 text-[11px] text-[#6C7C8A]">
                    <span>Preen PDF · Native Vector Preview</span>
                    <span>A4 · 210 × 297 mm</span>
                  </div>
                </div>

                {/* Floating Subtle Status Pill */}
                <div className="mt-5 inline-flex items-center gap-3 rounded-full border hairline bg-[#1A2128]/90 px-4 py-1.5 text-[12px] text-[#97A7B5]">
                  <span>Rust Metal 렌더링 · 1.4ms</span>
                  <span className="h-3 w-px bg-[rgba(238,242,247,0.12)]" />
                  <span className="text-[#E2D2B2]">베타 프리뷰</span>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Closing Quiet Download Band */}
        <motion.div
          id="download"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.7, ease: EASE_APPLE }}
          className="mt-20 flex flex-col items-center rounded-2xl border hairline bg-gradient-to-b from-[#1A2128] to-[#161C22] px-6 py-12 text-center sm:px-10 sm:py-16"
        >
          {/* Transparent preen-logo-glow.svg without box or border */}
          <img
            src="/branding/preen-logo-glow.svg"
            alt="Preen PDF 시그니처 마크"
            width={64}
            height={64}
            className="mb-5 h-16 w-16 select-none"
          />
          <h3 className="text-[1.45rem] font-semibold tracking-[-0.03em] text-[#FBF8F4] sm:text-[1.85rem]">
            지금 macOS에서 가볍게 시작해보세요.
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
