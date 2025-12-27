# Robot Simulator

Three.js 기반의 실시간 3D 로봇 시뮬레이터입니다. 4륜 구동(4WD) 탐사 로봇과 5자유도(5-DOF) 로봇팔을 웹 브라우저에서 시뮬레이션할 수 있습니다.

![Robot Simulator](https://img.shields.io/badge/Three.js-0.182.0-blue)
![Vite](https://img.shields.io/badge/Vite-7.2.4-purple)
![License](https://img.shields.io/badge/License-MIT-green)

## 주요 기능

- **실시간 3D 렌더링** - Three.js 기반 WebGL 렌더링
- **키보드 제어** - WASD / 방향키로 로봇 조작
- **5-DOF 로봇팔** - 슬라이더로 각 관절 제어
- **센서 시뮬레이션** - 초음파 센서 및 IR 센서 레이캐스팅
- **자율 주행 모드** - 장애물 감지 및 자동 회피
- **음성 명령** - 한국어 음성 인식 + GPT-4V 비전 분석
- **다중 뷰** - 메인 카메라, 로봇 POV, 미니맵

## 스크린샷

```
┌─────────────────────────────────────────────────────────┐
│  [Minimap]                          [Control Panel]     │
│     ◯                               ├─ Base: ────○────  │
│                                     ├─ Shoulder: ──○──  │
│                                     ├─ Elbow: ───○───   │
│              🤖 ← 로봇               ├─ Wrist: ────○──   │
│              ↓                      ├─ Gripper: ──○──   │
│           [장애물들]                 ├─ [Autonomy: OFF]  │
│                                     └─ [Voice Command]  │
│                                                         │
│  [Telemetry]                        [Robot Camera]      │
│   Left ──── Right ────               ┌─────────────┐    │
│                                      │  Robot POV  │    │
└─────────────────────────────────────────────────────────┘
```

## 시작하기

### 사전 요구사항

- Node.js 18.0 이상
- npm 또는 yarn
- 최신 웹 브라우저 (Chrome 권장)

### 설치

```bash
# 저장소 클론
git clone <repository-url>
cd system

# 의존성 설치
npm install
```

### 환경 변수 설정

음성 명령 기능을 사용하려면 OpenAI API 키가 필요합니다.

```bash
# .env.local 파일 생성
echo "VITE_OPENAI_API_KEY=sk-your-api-key-here" > .env.local
```

### 실행

```bash
# 개발 서버 실행
npm run dev

# 브라우저에서 http://localhost:5173 접속
```

### 빌드

```bash
# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

## 조작 방법

### 키보드

| 키 | 동작 |
|---|---|
| `W` / `↑` | 전진 |
| `S` / `↓` | 후진 |
| `A` / `←` | 좌회전 |
| `D` / `→` | 우회전 |

### 마우스

- **좌클릭 드래그**: 카메라 회전
- **우클릭 드래그**: 카메라 이동
- **스크롤**: 줌 인/아웃

### UI 패널

| 패널 | 위치 | 기능 |
|---|---|---|
| Control Panel | 우측 상단 | 로봇팔 조작, 자율주행 토글, 음성 명령 |
| Minimap | 좌측 상단 | 로봇 위치 및 이동 궤적 표시 |
| Telemetry | 좌측 하단 | 좌/우 바퀴 속도 그래프 |
| Robot Camera | 우측 하단 | 로봇 시점 카메라 |

### 음성 명령 (한국어)

1. "Voice Command" 버튼 클릭
2. 한국어로 명령 발화
3. GPT-4V가 명령을 분석하여 로봇 제어

**명령 예시:**
- "앞으로 가"
- "오른쪽으로 돌아"
- "팔을 펴"
- "집게 열어"

## 기술 스택

| 기술 | 용도 |
|---|---|
| [Vite](https://vitejs.dev/) | 빌드 도구 |
| [Three.js](https://threejs.org/) | 3D 그래픽 렌더링 |
| [OpenAI API](https://openai.com/) | GPT-4V 비전-언어 모델 |
| [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) | 음성 인식 |

## 프로젝트 구조

```
src/
├── main.js              # 앱 진입점
├── ai/                  # AI 모듈
│   ├── LLMService.js    # OpenAI GPT-4V 연동
│   └── VLAController.js # 비전-언어-액션 컨트롤러
├── controls/            # 입력 처리
│   ├── InputManager.js  # 키보드 입력
│   └── VoiceManager.js  # 음성 인식
├── renderer/            # 3D 렌더링
│   ├── SceneManager.js  # 씬 관리
│   ├── RobotModel.js    # 로봇 모델
│   ├── RobotArm.js      # 5-DOF 로봇팔
│   └── Environment.js   # 환경 (바닥, 장애물)
├── simulation/          # 시뮬레이션
│   ├── PhysicsEngine.js # 물리 엔진
│   ├── SafetyController.js # 안전 제어
│   └── SensorSimulator.js  # 센서 시뮬레이션
└── ui/                  # UI 컴포넌트
    ├── ControlPanel.js  # 제어 패널
    ├── CameraView.js    # 로봇 카메라
    ├── Minimap.js       # 미니맵
    └── TelemetryPanel.js # 텔레메트리
```

## 로봇 사양

### 본체
- 4륜 구동 (4WD)
- 차동 구동 방식
- 최대 속도: 2.0 m/s
- 최대 회전 속도: 2.0 rad/s

### 로봇팔 (5-DOF)
| 관절 | 범위 | 설명 |
|---|---|---|
| Base | -180° ~ +180° | 베이스 회전 (Yaw) |
| Shoulder | -90° ~ +90° | 어깨 피치 |
| Elbow | -90° ~ +90° | 팔꿈치 피치 |
| Wrist | -90° ~ +90° | 손목 피치 |
| Gripper | 0 ~ 100 | 집게 열림도 |

### 센서
| 센서 | 유형 | 범위 |
|---|---|---|
| Ultrasonic | 거리 측정 | 무제한 |
| IR Left | 장애물 감지 | 0.5m |
| IR Right | 장애물 감지 | 0.5m |

## 브라우저 호환성

| 브라우저 | 3D 렌더링 | 음성 인식 |
|---|---|---|
| Chrome | ✅ | ✅ |
| Edge | ✅ | ✅ |
| Safari | ✅ | ⚠️ 부분 지원 |
| Firefox | ✅ | ❌ 미지원 |

## 상세 문서

프로젝트의 상세 기술 분석은 [PROJECT_ANALYSIS.md](./PROJECT_ANALYSIS.md)를 참조하세요.

## 라이선스

MIT License

## 기여

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
