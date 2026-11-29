import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownToLine, ChevronRight } from "lucide-react";
import { releaseConfig } from "../config/release";

interface HeroProps {
  onOpenDownload: () => void;
}

const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Hero({ onOpenDownload }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.1,
        delayChildren: prefersReducedMotion ? 0 : 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 18,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0.01 : 0.72,
        ease: EASE_APPLE,
      },
    },
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28"
    >
      {/* Subtle radial ambient dawn light behind the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <motion.div
          className="absolute left-1/2 top-16 h-[440px] w-[620px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse at 45% 40%, rgba(94, 118, 136, 0.24) 0%, rgba(226, 210, 178, 0.09) 48%, rgba(20, 25, 30, 0) 74%)",
          }}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  opacity: [0.72, 1, 0.72],
                  scale: [0.98, 1.04, 0.98],
                }
          }
          transition={{
            duration: 9.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto flex max-w-3xl flex-col items-center text-center"
      >
        {/* App Icon with quiet breathing halo */}
        <motion.div variants={itemVariants} className="relative mb-9">
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-7 rounded-full blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(226, 210, 178, 0.16) 0%, rgba(94, 118, 136, 0.22) 45%, transparent 72%)",
            }}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    opacity: [0.6, 0.95, 0.6],
                    scale: [0.95, 1.05, 0.95],
                  }
            }
            transition={{
              duration: 7.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <img
            src="/branding/preen-app-icon.svg"
            alt="Preen PDF macOS 앱 아이콘"
            width={104}
            height={104}
            className="relative h-[104px] w-[104px] select-none drop-shadow-[0_18px_36px_rgba(6,10,14,0.55)]"
          />
        </motion.div>

        {/* Subtle product signature eyebrow using transparent preen-logo-glow.svg */}
        <motion.div
          variants={itemVariants}
          className="mb-5 flex items-center gap-2 text-[13px] font-medium tracking-[0.02em] text-[#E2D2B2]/90"
        >
          <img
            src="/branding/preen-logo-glow.svg"
            alt=""
            aria-hidden="true"
            width={26}
            height={26}
            className="h-[26px] w-[26px] shrink-0 select-none"
          />
          <span>서리새의 첫 macOS 네이티브 PDF 도구</span>
        </motion.div>

        {/* Main Copy */}
        <motion.h1
          variants={itemVariants}
          className="max-w-2xl text-[2.25rem] font-semibold leading-[1.18] tracking-[-0.03em] text-[#FBF8F4] sm:text-[3.35rem]"
        >
          깃털을 고르듯,
          <br className="sm:hidden" /> 문서를 단정하게.
        </motion.h1>

        {/* Sub Copy */}
        <motion.p
          variants={itemVariants}
          className="mt-6 max-w-xl text-[15.5px] leading-[1.75] text-[#97A7B5] sm:text-[17px]"
        >
          서리새가 만든 첫 번째 macOS 네이티브 도구,{" "}
          <span className="text-[#FBF8F4]/90">Preen PDF</span>. 무거운 플러그인
          없이 Rust의 속도로 PDF를 읽고, 다듬고, 인쇄하세요.
        </motion.p>

        {/* Actions */}
        <motion.div
          variants={itemVariants}
          className="mt-10 flex flex-col items-center gap-3.5 sm:flex-row"
        >
          <motion.button
            type="button"
            onClick={onOpenDownload}
            whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            transition={{ duration: 0.2, ease: EASE_APPLE }}
            className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#5E7688] px-7 py-3.5 text-[15px] font-medium text-[#FBF8F4] shadow-[0_10px_28px_rgba(14,22,29,0.45),inset_0_1px_0_rgba(251,248,244,0.16)] transition-colors duration-200 hover:bg-[#6F8A9E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2D2B2]"
          >
            <ArrowDownToLine className="h-[17px] w-[17px]" strokeWidth={1.8} />
            <span>macOS 베타 다운로드</span>
          </motion.button>

          <a
            href="#preview"
            className="inline-flex items-center gap-1 rounded-full px-5 py-3 text-[14.5px] font-medium text-[#97A7B5] transition-colors duration-200 hover:text-[#FBF8F4]"
          >
            <span>앱 화면 미리보기</span>
            <ChevronRight className="h-4 w-4 text-[#6C7C8A]" strokeWidth={1.8} />
          </a>
        </motion.div>

        {/* Bottom Meta */}
        <motion.p
          variants={itemVariants}
          className="mt-6 text-[13px] tracking-[0.01em] text-[#6C7C8A]"
        >
          {releaseConfig.version} · macOS 13.0+ · 무료 베타
        </motion.p>
      </motion.div>
    </section>
  );
}
