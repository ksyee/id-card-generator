# ID Card Generator (ID 카드 생성기)

이 프로젝트는 ID 카드를 생성하고 관리하기 위한 애플리케이션입니다. Figma 디자인을 기반으로 구현되었으며, 웹 및 데스크톱(Electron) 환경을 모두 지원합니다.

원본 디자인: [Figma Link](https://www.figma.com/design/Mk0GXTJT3kHKafuZPblOMt/ID-Card-Generator)

## 주요 기능

*   **ID 카드 디자인 및 미리보기**: 실시간으로 ID 카드 디자인을 확인하고 수정할 수 있습니다.
*   **대량 업로드 (Bulk Upload)**: 엑셀(XLSX) 파일을 업로드하여 여러 명의 ID 카드를 한 번에 생성할 수 있습니다.
*   **내보내기**: 생성된 ID 카드를 이미지나 PDF로 저장할 수 있습니다.
*   **QR 코드 생성**: ID 카드에 필요한 QR 코드를 자동으로 생성합니다.

## 기술 스택

*   **Frontend**: React, TypeScript, Vite
*   **Styling**: Tailwind CSS, Radix UI (shadcn/ui)
*   **Desktop**: Electron
*   **Libraries**:
    *   `html2canvas-pro`: 이미지 캡처
    *   `jspdf`: PDF 생성
    *   `xlsx`: 엑셀 파일 처리
    *   `qrcode.react`: QR 코드 생성

## 시작하기

### 필수 조건

*   Node.js (LTS 버전 권장)
*   npm 또는 pnpm

### 설치

의존성 패키지를 설치합니다.

```bash
npm install
# 또는
pnpm install
```

### 실행 방법

#### 웹 개발 모드

브라우저에서 개발 서버를 실행합니다.

```bash
npm run dev
# 또는
pnpm dev
```

#### Electron 개발 모드

Electron 데스크톱 애플리케이션으로 실행합니다.

```bash
npm run electron:dev
# 또는
pnpm electron:dev
```

### 빌드

#### 웹 빌드

정적 웹사이트로 빌드합니다.

```bash
npm run build
```

#### Electron 앱 빌드

운영체제에 맞는 설치 파일을 생성합니다.

```bash
npm run electron:build
```

Windows용 설치 파일만 빌드하려면:

```bash
npm run electron:build:win
```

빌드된 파일은 `release` 디렉토리(Electron) 또는 `dist` 디렉토리(Web)에 생성됩니다.