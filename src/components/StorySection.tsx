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
        {/* Centered Studio Emblem (transparent SVG, sculpted soft dawn halo, zero box/border) */}
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.75, ease: EASE_APPLE }}
          className="flex flex-col items-center text-center"
        >
          <div className="relative mb-6 flex items-center justify-center">
            {/* Layered optical halo harmonized with seorisae-logo-glow.svg */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-12 rounded-full blur-[46px]"
              style={{
                background:
                  "radial-gradient(circle at 44% 56%, rgba(94, 118, 136, 0.22) 0%, rgba(94, 118, 136, 0.06) 52%, transparent 74%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-full blur-[28px]"
              style={{
                background:
                  "radial-gradient(circle at 60% 38%, rgba(226, 210, 178, 0.14) 0%, transparent 62%)",
              }}
            />
            <img
              src="/branding/seorisae-logo-glow.svg"
              alt="물까치를 형상화한 서리새 스튜디오 엠블럼"
              width={120}
              height={120}
              className="relative h-[120px] w-[120px] select-none"
            />
          </div>

          <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-[#E2D2B2]/85">
            Our Story
          </p>
          <h2 className="mt-3 text-[1.75rem] font-semibold leading-[1.28] tracking-[-0.03em] text-[#FBF8F4] sm:text-[2.25rem]">
            물까치에서 태어난 이름, 서리새와 Preen
          </h2>

          {/* Quiet palette origin caption */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12.5px] text-[#6C7C8A]">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[#5E7688]"
              />
              <span>물까치 날개의 청회색 (#5E7688)</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[#E2D2B2]"
              />
              <span>가슴 깃털의 웜 베이지 (#E2D2B2)</span>
            </span>
          </div>
        </motion.div>

        {/* Two-column editorial narrative */}
        <div className="mt-14 grid gap-10 border-t hairline pt-12 md:grid-cols-2 md:gap-14">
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
                Seorisae · 물까치에서 빌린 이름
              </span>
            </div>
            <p className="text-[15.5px] leading-[1.82] text-[#97A7B5]">
              &lsquo;서리새&rsquo;는 도감에 실존하는 새 이름이 아닙니다. 서리
              내린 새벽빛을 닮은 청회색 날개와 차분한 베이지빛 깃털을 지닌 새,{" "}
              <strong className="font-medium text-[#FBF8F4]/92">
                물까치(Azure-winged Magpie)
              </strong>
              에서 영감을 받아 지은 스튜디오 이름입니다. 물까치의 절제된 색감과
              군더더기 없는 실루엣처럼, 과장된 소음을 덜어내고 매일 쓰는 도구의
              본질만 단정하게 빚습니다.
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
            <p className="text-[15.5px] leading-[1.82] text-[#97A7B5]">
              물까치가 맑은 물가에서 부리로 흩어진 깃털을 정성스럽게 고르는
              행동(<strong className="font-medium text-[#FBF8F4]/92">Preen</strong>
              )에서 첫 앱의 이름과 마크를 가져왔습니다. 문서를 열고, 틀어진
              글자를 원래 폰트 그대로 다듬고, 민감한 정보를 종이결에 맞춰
              감쪽같이 지워 종이에 담아내는 모든 과정이 방해 없이 매끄러워야
              한다고 믿습니다.
            </p>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
