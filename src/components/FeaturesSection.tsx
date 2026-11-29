import { motion, useReducedMotion } from "framer-motion";
import {
  EyeOff,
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
    description: "수백 페이지 문서도 지연 없이 즉시 렌더링",
    tag: "Rust · Metal GPU",
    icon: Zap,
    colSpan: "md:col-span-3",
    accent: "slate",
  },
  {
    title: "가변 폰트 스마트 텍스트 편집",
    description: "원본의 굵기(wght)·자간·장평을 자동 보정해 티 나지 않는 수정",
    tag: "Variable Font · wght",
    icon: Type,
    colSpan: "md:col-span-3",
    accent: "warm",
  },
  {
    title: "정밀 인쇄 제어",
    description: "양면 인쇄, 용지 맞춤·사용자 배율, 검정 잉크 전용 그레이스케일 지원",
    tag: "Duplex · DeviceGray",
    icon: Printer,
    colSpan: "md:col-span-2",
    accent: "slate",
  },
  {
    title: "멀티 탭 & 좌우 페이지 탐색",
    description: "여러 PDF를 탭으로 열고 트랙패드 스와이프로 한 장씩 쾌적하게 열람",
    tag: "Multi-Tab · Trackpad",
    icon: Layers,
    colSpan: "md:col-span-2",
    accent: "warm",
  },
  {
    title: "영구 가리기(Redaction) & OCR",
    description: "민감한 정보 마스킹과 텍스트 추출",
    tag: "Redaction · Vision OCR",
    icon: EyeOff,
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
            문서를 읽고 고치고 출력하는 핵심 흐름에 집중한 macOS 네이티브 설계.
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
                  <p className="mt-2.5 text-[14.5px] leading-[1.7] text-[#97A7B5]">
                    {feature.description}
                  </p>
                </div>

                {/* Subtle bottom hairline accent on hover */}
                <div
                  aria-hidden="true"
                  className="mt-7 h-px w-full bg-gradient-to-r from-transparent via-[rgba(238,242,247,0.08)] to-transparent transition-opacity duration-300 group-hover:via-[rgba(226,210,178,0.22)]"
                />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
