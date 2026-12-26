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
  changelog: string[];
}

export const releaseConfig: ReleaseConfig = {
  appName: "Preen PDF",
  studioNameKo: "서리새",
  studioNameEn: "Seorisae",
  version: "v0.5.0-beta",
  releaseDate: "2026. 12",
  requirements: "macOS 13.0 이상 (Apple Silicon)",
  requirementsShort: "macOS 13.0+ Apple Silicon",
  fileFormat: "macOS 디스크 이미지 (.dmg)",
  fileSize: "53.8 MB",
  dmgFileName: "Preen-PDF-0.5.0.dmg",
  dmgDownloadUrl:
    "https://github.com/wesslvc/seorisae-web/releases/download/v0.5.0-beta/Preen-PDF-0.5.0.dmg",
  sha256: "64ccb187ed405b51bb14546f8131ec9c5c22274b206efd143183fefe84cced78",
  contactEmail: "hello@seorisae.com",
  changelog: [
    "도구를 바닥 띠 하나로 모은 새 화면, 어두운 화면과 밝은 화면",
    "고친 글자가 원본의 바닥선에 정확히 앉음",
    "글자 인식이 앱 안에 들어감 (PP-OCRv5), 스캔한 쪽은 띄어쓰기가 달라도 찾음",
    "인쇄 창을 한눈에 보이게 다시 정리",
  ],
};
