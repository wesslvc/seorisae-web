export interface ReleaseConfig {
  appName: string;
  studioNameKo: string;
  studioNameEn: string;
  version: string;
  releaseDate: string;
  requirements: string;
  requirementsShort: string;
  fileFormat: string;
  fileSize: string;
  dmgFileName: string;
  dmgDownloadUrl: string;
  sha256: string;
  contactEmail: string;
  /**
   * 실제 앱 스크린샷 경로를 넣으면(예: "/screenshots/preen-window.png")
   * 인터랙티브 미리보기 대신 정적 스크린샷으로 교체됩니다. 비워두면 실제 앱 UI 체험이 표시됩니다.
   */
  previewScreenshotUrl?: string;
  changelog: string[];
}

export const releaseConfig: ReleaseConfig = {
  appName: "Preen PDF",
  studioNameKo: "서리새",
  studioNameEn: "Seorisae",
  version: "v0.4.5-beta",
  releaseDate: "2026. 11",
  requirements: "macOS 13.0 이상 (Apple Silicon)",
  requirementsShort: "macOS 13.0+ Apple Silicon",
  fileFormat: "macOS 디스크 이미지 (.dmg)",
  fileSize: "20.3 MB",
  dmgFileName: "Preen-PDF-0.4.5.dmg",
  dmgDownloadUrl:
    "https://github.com/wesslvc/seorisae-web/releases/download/v0.4.5-beta/Preen-PDF-0.4.5.dmg",
  sha256: "0735399b515fa47fccd0d2d439c3aaf285dc89e272fd803a652de36ed294c535",
  contactEmail: "hello@seorisae.com",
  previewScreenshotUrl: "",
  changelog: [
    "Rust + Metal(wgpu) 기반 초고속 네이티브 PDF 렌더링 및 타일 메모리 최적화",
    "CoreText 로컬 유사 폰트 Top 3 추천 및 가변 폰트(wght)·자간·장평 스마트 텍스트 편집",
    "주변 2~4px 종이 배경색 자동 매칭 가리기(배경색 덮기·모자이크) 및 하부 텍스트 영구 삭제",
    "B4 검색 자동완성·중철인쇄·모아찍기·수동 양면(밀림 복구)·검정 잉크 흑백 인쇄 & Vision OCR",
  ],
};
