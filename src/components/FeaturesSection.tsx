import { motion, useReducedMotion } from "framer-motion";
import {
  Eraser,
  Layers,
  Printer,
  Type,
  Zap,
  type LucideIcon,
} from "lucide-react";

const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FeatureItem {
  title: string;
  description: string;
  tag: string;
  icon: LucideIcon;
  colSpan: string;
  accent: "slate" | "warm";
}

const FEATURES: FeatureItem[] = [
  {
    title: "Rust 네이티브 속도",
    description:
      "Metal(wgpu) 가속과 3계층 타일 캐시로 수백 페이지 문서도 지연 없이 열고, 보이지 않는 원거리 페이지 메모리는 즉시 비워 가볍게 유지합니다.",
    tag: "Rust · Metal GPU",
    icon: Zap,
    colSpan: "md:col-span-3",
    accent: "slate",
  },
  {
    title: "가변 폰트 스마트 텍스트 편집",
    description:
      "macOS CoreText로 로컬 유사 폰트 Top 3를 온디바이스에서 추천하고, 원본의 굵기(wght)·자간·장평·잉크색을 자동 보정해 티 나지 않게 고칩니다.",
    tag: "CoreText · wght",
    icon: Type,
    colSpan: "md:col-span-3",
    accent: "warm",
  },
  {
    title: "정밀 인쇄 & 중철·수동 양면",
    description:
      "B4·직접 치수 자동완성, 자동·수동 양면(밀림 복구), 중철인쇄·모아찍기, 검정 잉크 전용 그레이스케일까지 실시간 용지 미리보기로 제어합니다.",
    tag: "Booklet · DeviceGray",
    icon: Printer,
    colSpan: "md:col-span-2",
    accent: "slate",
  },
  {
    title: "멀티 탭 & 5색 형광펜",
    description:
      "여러 PDF를 탭으로 열어 트랙패드 스와이프로 쾌적하게 넘기고, 5색 형광펜은 드래그로 칠하고 클릭 한 번으로 바로 지웁니다.",
    tag: "Multi-Tab · 5 Colors",
    icon: Layers,
    colSpan: "md:col-span-2",
    accent: "warm",
  },
  {
    title: "주변색 매칭 가리기 & Vision OCR",
    description:
      "투박한 검은 네모 대신 주변 2~4px 종이 배경색을 자동 추출해 감쪽같이 덮거나 모자이크 처리하고, 저장 시 하부 텍스트까지 완전히 삭제합니다. 스캔 문서는 macOS Vision OCR로 추출합니다.",
    tag: "Seamless Redact · OCR",
    icon: Eraser,
    colSpan: "md:col-span-2",
    accent: "slate",
  },
];

export function FeaturesSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="features"
      className="border-t hairline px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.7, ease: EASE_APPLE }}
          className="max-w-2xl"
        >
          <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-[#E2D2B2]/85">
            Capabilities
          </p>
          <h2 className="mt-3 text-[1.75rem] font-semibold leading-[1.26] tracking-[-0.03em] text-[#FBF8F4] sm:text-[2.25rem]">
            덜어낸 자리마다, 본질의 완성도를 채웠습니다.
          </h2>
          <p className="mt-3.5 text-[15.5px] leading-[1.75] text-[#97A7B5]">
            읽기·고치기·가리기·인쇄하기까지, 문서 작업의 핵심 흐름을 macOS
            네이티브 API로 처음부터 다시 빚었습니다.
          </p>
        </motion.div>

        {/* 5-card Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-6">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            const isWarm = feature.accent === "warm";

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.65,
                  delay: prefersReducedMotion ? 0 : idx * 0.06,
                  ease: EASE_APPLE,
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                className={`${feature.colSpan} group relative flex flex-col justify-between rounded-2xl border hairline bg-[#1A2128] p-7 transition-colors duration-300 hover:border-[rgba(238,242,247,0.16)] hover:bg-[#1E262E]`}
              >
                <div>
                  <div className="mb-6 flex items-center justify-between gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border hairline ${
                        isWarm
                          ? "bg-[#E2D2B2]/10 text-[#E2D2B2]"
                          : "bg-[#5E7688]/15 text-[#9BB4C7]"
                      }`}
                    >
                      <Icon className="h-[19px] w-[19px]" strokeWidth={1.7} />
                    </div>
                    <span className="text-[11.5px] font-medium tracking-[0.04em] text-[#6C7C8A]">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="text-[18px] font-semibold leading-[1.35] tracking-[-0.025em] text-[#FBF8F4]">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.72] text-[#97A7B5]">
                    {feature.description}
                  </p>
                </div>

                {/* Subtle bottom hairline accent on hover */}
                <div
                  aria-hidden="true"
                  className="mt-7 h-px w-full bg-gradient-to-r from-transparent via-[rgba(238,242,247,0.08)] to-transparent transition-opacity duration-300 group-hover:via-[rgba(226,210,178,0.24)]"
                />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
