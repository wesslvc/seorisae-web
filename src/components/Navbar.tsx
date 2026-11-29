import type { MouseEvent } from "react";
import { releaseConfig } from "../config/release";

interface NavbarProps {
  onOpenDownload: () => void;
}

export function Navbar({ onOpenDownload }: NavbarProps) {
  const handleDownloadNavClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById("download");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    onOpenDownload();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b hairline bg-[#14191E]/78 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
        {/* Left: Preen App Icon + Brand + Warm Beige BETA */}
        <a
          href="#top"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="Preen PDF 홈으로 이동"
        >
          <img
            src="/branding/preen-app-icon.svg"
            alt="Preen PDF 앱 아이콘"
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 select-none transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#FBF8F4]">
            {releaseConfig.appName}
          </span>
          <span className="rounded-full bg-[#E2D2B2]/12 px-2 py-0.5 text-[10px] font-medium tracking-[0.08em] text-[#E2D2B2]">
            BETA
          </span>
        </a>

        {/* Center/Right: Anchor links + Studio credit */}
        <div className="flex items-center gap-5 sm:gap-7">
          <nav
            aria-label="주요 섹션 이동"
            className="hidden items-center gap-6 text-[13.5px] font-medium text-[#97A7B5] md:flex"
          >
            <a
              href="#story"
              className="transition-colors duration-200 hover:text-[#FBF8F4]"
            >
              브랜드 이야기
            </a>
            <a
              href="#features"
              className="transition-colors duration-200 hover:text-[#FBF8F4]"
            >
              주요 기능
            </a>
            <a
              href="#download"
              onClick={handleDownloadNavClick}
              className="transition-colors duration-200 hover:text-[#E2D2B2]"
            >
              다운로드
            </a>
          </nav>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-[rgba(238,242,247,0.1)] md:block"
          />

          {/* Rightmost Studio Credit: transparent SVG directly without any box or border */}
          <a
            href="#story"
            className="flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.01em] text-[#97A7B5] transition-colors duration-200 hover:text-[#FBF8F4]"
            aria-label="서리새 스튜디오 소개"
          >
            <img
              src="/branding/seorisae-logo-small.svg"
              alt="서리새 로고"
              width={20}
              height={20}
              className="h-5 w-5 shrink-0 select-none"
            />
            <span>{releaseConfig.studioNameKo}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
