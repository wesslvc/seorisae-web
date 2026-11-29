import { releaseConfig } from "../config/release";

export function Footer() {
  return (
    <footer className="border-t hairline px-5 py-12 sm:px-8">
      <div className="mx-auto flex max-w-5xl flex-col justify-between gap-6 sm:flex-row sm:items-end">
        {/* Left: Transparent seorisae-logo-small.svg (18px) + Studio name + Slogan */}
        <div>
          <div className="flex items-center gap-2 text-[14px] font-medium text-[#FBF8F4]">
            <img
              src="/branding/seorisae-logo-small.svg"
              alt="서리새 스튜디오 로고"
              width={18}
              height={18}
              className="h-[18px] w-[18px] shrink-0 select-none"
            />
            <span>
              {releaseConfig.studioNameKo} · {releaseConfig.studioNameEn}
            </span>
          </div>
          <p className="mt-2 text-[13px] text-[#6C7C8A]">
            물까치의 새벽빛처럼, 매일 쓰는 도구의 본질을 단정하게 빚습니다.
          </p>
        </div>

        {/* Right: Copyright & Contact Email */}
        <div className="flex flex-col items-start gap-1 text-[13px] text-[#6C7C8A] sm:items-end">
          <a
            href={`mailto:${releaseConfig.contactEmail}`}
            className="text-[#97A7B5] transition-colors duration-150 hover:text-[#E2D2B2]"
          >
            {releaseConfig.contactEmail}
          </a>
          <p>© 2026 {releaseConfig.studioNameEn}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
