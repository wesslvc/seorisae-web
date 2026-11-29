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
   * 프리뷰 섹션에 자동으로 표시됩니다. 비워두면 깔끔한 벡터 프리뷰가 표시됩니다.
   */
  previewScreenshotUrl?: string;
  changelog: string[];
}

export const releaseConfig: ReleaseConfig = {
  appName: "Preen PDF",
  studioNameKo: "서리새",
  studioNameEn: "Seorisae",
  version: "v0.1.0-beta",
  releaseDate: "2026. 11",
  requirements: "macOS 13.0 이상 (Apple Silicon & Intel Universal)",
  requirementsShort: "macOS 13.0+ Universal",
  fileFormat: "macOS 디스크 이미지 (.dmg)",
  fileSize: "약 18 MB",
  dmgFileName: "Preen-PDF.dmg",
  dmgDownloadUrl:
    "https://github.com/seorisae/preen-releases/releases/latest/download/Preen-PDF.dmg",
  sha256: "배포 시 체크섬 기입 예정",
  contactEmail: "hello@seorisae.com",
  previewScreenshotUrl: "",
  changelog: [
    "Rust + Metal(wgpu) 기반 초고속 네이티브 PDF 렌더링 엔진 탑재",
    "원본 굵기(wght)·자간·장평을 자동 보정하는 가변 폰트 스마트 텍스트 편집",
    "양면 인쇄·용지 맞춤·배율·검정 잉크 전용 그레이스케일 정밀 인쇄 제어",
    "멀티 탭·트랙패드 좌우 스와이프 탐색 및 영구 가리기(Redaction)·macOS Vision OCR 지원",
  ],
};
