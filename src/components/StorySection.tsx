import { motion, useReducedMotion } from "framer-motion";

const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function StorySection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="story"
      className="relative border-t hairline px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-4xl">
        {/* Centered Studio Emblem (transparent SVG, no box or border) */}
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.75, ease: EASE_APPLE }}
          className="flex flex-col items-center text-center"
        >
          <div className="relative mb-6 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-10 rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(94, 118, 136, 0.16) 0%, rgba(226, 210, 178, 0.08) 50%, transparent 72%)",
              }}
            />
            <img
              src="/branding/seorisae-logo-glow.svg"
              alt="서리새 스튜디오 엠블럼"
              width={116}
              height={116}
              className="relative h-[116px] w-[116px] select-none"
            />
          </div>

          <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-[#E2D2B2]/85">
            Our Story
          </p>
          <h2 className="mt-3 text-[1.75rem] font-semibold leading-[1.28] tracking-[-0.03em] text-[#FBF8F4] sm:text-[2.25rem]">
            서리새와 Preen
          </h2>
          <p className="mt-3 text-[15px] text-[#6C7C8A]">
            고요한 새벽빛 아래, 매일 손이 가는 도구의 본질을 다듬습니다.
          </p>
        </motion.div>

        {/* Two-column editorial narrative */}
        <div className="mt-16 grid gap-10 border-t hairline pt-12 md:grid-cols-2 md:gap-14">
          <motion.article
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.7,
              delay: prefersReducedMotion ? 0 : 0.06,
              ease: EASE_APPLE,
            }}
            className="space-y-3.5"
          >
            <div className="flex items-baseline gap-2.5">
              <h3 className="text-[18px] font-semibold tracking-[-0.025em] text-[#FBF8F4]">
                서리새
              </h3>
              <span className="text-[13px] font-medium text-[#6C7C8A]">
                Seorisae
              </span>
            </div>
            <p className="text-[15.5px] leading-[1.8] text-[#97A7B5]">
              서리가 내리는 고요한 새벽, 불필요한 소음과 과장된 기능을 덜어내고
              매일 쓰는 도구의 본질만 단정하게 빚는 소프트웨어 스튜디오입니다.
            </p>
          </motion.article>

          <motion.article
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.7,
              delay: prefersReducedMotion ? 0 : 0.14,
              ease: EASE_APPLE,
            }}
            className="space-y-3.5"
          >
            <div className="flex items-baseline gap-2.5">
              <h3 className="text-[18px] font-semibold tracking-[-0.025em] text-[#FBF8F4]">
                왜 &lsquo;Preen&rsquo;인가요
              </h3>
              <span className="text-[13px] font-medium text-[#E2D2B2]/80">
                깃털을 고르다
              </span>
            </div>
            <p className="text-[15.5px] leading-[1.8] text-[#97A7B5]">
              새가 부리로 흩어진 깃털을 정성스럽게 고르는 행동(Preen)에서 이름을
              가져왔습니다. 문서를 열고, 틀어진 글자를 자연스럽게 고치고, 종이에
              정확히 담아내는 모든 과정이 방해 없이 매끄러워야 한다고 믿습니다.
            </p>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
