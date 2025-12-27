# 3D 로봇 시뮬레이터 프로젝트 분석 문서

## 목차
1. [프로젝트 개요](#1-프로젝트-개요)
2. [기술 스택](#2-기술-스택)
3. [디렉토리 구조](#3-디렉토리-구조)
4. [아키텍처 설계](#4-아키텍처-설계)
5. [핵심 모듈 상세 분석](#5-핵심-모듈-상세-분석)
6. [데이터 흐름](#6-데이터-흐름)
7. [물리 엔진 및 운동학](#7-물리-엔진-및-운동학)
8. [센서 시뮬레이션](#8-센서-시뮬레이션)
9. [AI 통합 (VLA)](#9-ai-통합-vla)
10. [UI 컴포넌트](#10-ui-컴포넌트)
11. [키보드 조작법](#11-키보드-조작법)
12. [보안 고려사항](#12-보안-고려사항)
13. [향후 개선 방향](#13-향후-개선-방향)

---

## 1. 프로젝트 개요

### 1.1 프로젝트명
**Robot Simulator** (듀악셀 개발 프로젝트)

### 1.2 목적
웹 브라우저에서 실행되는 실시간 3D 로봇 시뮬레이터입니다. 4륜 구동(4WD) 탐사 로봇과 5자유도(5-DOF) 로봇팔을 시뮬레이션하며, 다음 기능을 제공합니다:

- **실시간 로봇 제어**: 키보드 입력을 통한 직접 조작
- **자율 주행 모드**: 장애물 감지 및 자동 회피
- **음성 명령**: 한국어 음성 인식 + OpenAI GPT-4V 비전 분석
- **센서 시뮬레이션**: 초음파 센서 및 IR 센서 레이캐스팅
- **다중 카메라 뷰**: 메인 씬, 로봇 POV, 미니맵
- **텔레메트리**: 실시간 바퀴 속도 그래프

### 1.3 주요 특징
| 특징 | 설명 |
|------|------|
| 실시간 3D 렌더링 | Three.js 기반 WebGL 렌더링 |
| 물리 시뮬레이션 | 유니사이클 운동학 모델 |
| AI 제어 | GPT-4V 비전-언어 모델 연동 |
| 모듈형 설계 | 각 기능이 독립 클래스로 분리 |
| 반응형 UI | 글래스모피즘 디자인의 플로팅 패널 |

---

## 2. 기술 스택

### 2.1 핵심 기술

| 기술 | 버전 | 용도 |
|------|------|------|
| **Vite** | ^7.2.4 | 빌드 도구 및 개발 서버 |
| **Three.js** | ^0.182.0 | 3D 그래픽 렌더링 (WebGL) |
| **OpenAI API** | gpt-4o | 비전-언어 모델 (VLA) |
| **Web Speech API** | 브라우저 내장 | 한국어 음성 인식 |
| **JavaScript (ES6+)** | 모듈 방식 | 코어 로직 |

### 2.2 의존성 (package.json)

```json
{
  "name": "system",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "devDependencies": {
    "vite": "^7.2.4"
  },
  "dependencies": {
    "three": "^0.182.0"
  }
}
```

### 2.3 외부 UI 프레임워크
- **없음**: 바닐라 JavaScript + DOM 조작
- CSS 프레임워크 없이 인라인 스타일 사용
- 글래스모피즘(Glass-morphism) 디자인 적용

---

## 3. 디렉토리 구조

```
/system/
├── index.html              # 메인 HTML 엔트리 포인트
├── package.json            # 의존성 및 스크립트 정의
├── package-lock.json       # 잠금 파일
├── .env                    # 환경 변수 (OpenAI API 키)
├── .env.local              # 로컬 환경 변수 오버라이드
├── .gitignore              # Git 제외 파일
│
├── public/                 # 정적 자산
│
└── src/                    # 소스 코드
    ├── main.js             # 앱 진입점 (SimulationApp 클래스)
    ├── style.css           # 전역 스타일 (사용 안 함)
    ├── counter.js          # 유틸리티 (사용 안 함)
    ├── javascript.svg      # 자산
    │
    ├── ai/                 # AI 모듈
    │   ├── LLMService.js   # OpenAI GPT-4V 연동
    │   └── VLAController.js# 비전-언어-액션 컨트롤러
    │
    ├── controls/           # 입력 처리
    │   ├── InputManager.js # 키보드 입력 캡처
    │   └── VoiceManager.js # Web Speech API 연동
    │
    ├── renderer/           # 3D 렌더링
    │   ├── SceneManager.js # Three.js 씬 설정 및 렌더링
    │   ├── RobotModel.js   # 로봇 본체 + 바퀴 시각화
    │   ├── RobotArm.js     # 5-DOF 로봇팔 모델
    │   └── Environment.js  # 바닥, 장애물, 그리드
    │
    ├── simulation/         # 물리 및 제어
    │   ├── PhysicsEngine.js    # 유니사이클 운동학 + 속도 제어
    │   ├── SafetyController.js # 비상 정지 + 자율 주행 FSM
    │   └── SensorSimulator.js  # 초음파 + IR 센서 시뮬레이션
    │
    ├── ui/                 # 사용자 인터페이스 패널
    │   ├── ControlPanel.js # 팔 제어 슬라이더 + 자율 토글 + 음성 버튼
    │   ├── CameraView.js   # PIP 로봇 POV 카메라
    │   ├── Minimap.js      # 상단 2D 궤적 맵
    │   └── TelemetryPanel.js # 바퀴 속도 그래프
    │
    └── styles/
        └── index.css       # CSS (전체 뷰포트)
```

---

## 4. 아키텍처 설계

### 4.1 아키텍처 패턴
**컴포넌트 기반 모듈 패턴**을 사용합니다.

- 각 서브시스템은 명확한 책임을 가진 독립 클래스
- 상속 계층 없이 평면적 조합(Flat Composition)
- 콜백 함수를 통한 모듈 간 통신

### 4.2 시스템 구조도

```
SimulationApp (메인 오케스트레이터)
│
├── SceneManager (3D 렌더링 루프)
│   ├── Three.js Scene
│   ├── PerspectiveCamera
│   ├── WebGLRenderer
│   └── OrbitControls
│
├── InputManager (키보드 입력)
│
├── PhysicsEngine (운동학)
│   ├── Pose (x, z, theta)
│   └── Velocity (v, w)
│
├── SensorSimulator (레이캐스팅)
│   ├── Ultrasonic (전방 거리)
│   └── IR Sensors (좌/우 감지)
│
├── SafetyController (장애물 회피 FSM)
│   ├── IDLE 상태
│   ├── BACKING 상태
│   └── TURNING 상태
│
├── RobotModel (시각적 표현)
│   ├── Chassis (본체)
│   ├── Wheels (4개)
│   └── RobotArm (5-DOF)
│
├── LLMService (OpenAI 연동)
│
├── VLAController (액션 큐 실행)
│
├── VoiceManager (음성 인식)
│
├── ControlPanel (UI 슬라이더)
│
├── CameraView (PIP 카메라)
│
├── Minimap (2D 궤적 추적)
│
└── TelemetryPanel (바퀴 속도 그래프)
```

### 4.3 클래스 의존성 다이어그램

```
┌─────────────────────────────────────────────────────────────────┐
│                        SimulationApp                             │
│                         (main.js)                                │
└────────────────────────────┬────────────────────────────────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│  SceneManager   │  │  InputManager   │  │  PhysicsEngine  │
└────────┬────────┘  └─────────────────┘  └─────────────────┘
         │
         ├──────────────────────────────────────┐
         │                                      │
         ▼                                      ▼
┌─────────────────┐                    ┌─────────────────┐
│   RobotModel    │◄───────────────────│  SensorSimulator│
│  ┌───────────┐  │                    └─────────────────┘
│  │ RobotArm  │  │
│  └───────────┘  │
└─────────────────┘
         │
         ├──────────────────────────────────────┐
         ▼                                      ▼
┌─────────────────┐                    ┌─────────────────┐
│  Environment    │                    │SafetyController │
└─────────────────┘                    └─────────────────┘

┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   LLMService    │──▶│  VLAController  │──▶│   RobotModel    │
└─────────────────┘  └─────────────────┘  └─────────────────┘
         ▲
         │
┌─────────────────┐
│  VoiceManager   │
└─────────────────┘

┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│  ControlPanel   │  │   CameraView    │  │    Minimap      │
└─────────────────┘  └─────────────────┘  └─────────────────┘
         │
         ▼
┌─────────────────┐
│ TelemetryPanel  │
└─────────────────┘
```

---

## 5. 핵심 모듈 상세 분석

### 5.1 SimulationApp (main.js)

**역할**: 애플리케이션 전체를 조율하는 메인 오케스트레이터

**주요 기능**:
- 모든 서브시스템 초기화
- 게임 루프(`animate()`) 관리
- 음성 명령 파이프라인 처리

```javascript
class SimulationApp {
  constructor() {
    // 1. Canvas 및 3D 씬 초기화
    this.canvas = document.getElementById('sim-canvas');
    this.sceneManager = new SceneManager(this.canvas);

    // 2. 입력 및 물리 엔진
    this.inputManager = new InputManager();
    this.physicsEngine = new PhysicsEngine();

    // 3. 월드 구성 (환경 + 로봇)
    this.initWorld();

    // 4. 센서 및 안전 컨트롤러
    this.sensorSimulator = new SensorSimulator(this.sceneManager.scene, this.robot);
    this.safetyController = new SafetyController();

    // 5. UI 컴포넌트 (카메라 뷰, 미니맵, 텔레메트리)
    this.cameraView = new CameraView(this.sceneManager.scene, this.robot);
    this.minimap = new Minimap(this.sceneManager.scene, this.robot);
    this.telemetryPanel = new TelemetryPanel();

    // 6. AI/VLA 시스템
    this.llmService = new LLMService();
    this.vlaController = new VLAController(
      this.inputManager,
      this.robot,
      (armState) => this.controlPanel.setArmState(armState)
    );

    // 7. 음성 관리자
    this.voiceManager = new VoiceManager(
      (transcript) => this.handleVoiceCommand(transcript),
      (isListening, status) => this.controlPanel.updateVoiceStatus(isListening, status)
    );

    // 8. 컨트롤 패널 UI
    this.controlPanel = new ControlPanel(
      (armState) => this.robot.updateArm(armState),
      (enabled) => this.safetyController.toggleAutonomy(enabled),
      () => this.voiceManager.toggle()
    );

    // 9. 애니메이션 루프 시작
    this.animate();
  }
}
```

**게임 루프 (animate)**:
```javascript
animate() {
  requestAnimationFrame(this.animate.bind(this));

  const now = performance.now();
  const dt = Math.min((now - this.lastTime) * 0.001, 0.1); // dt 캡 적용
  this.lastTime = now;

  // 1. 입력 수집
  let cmd = this.inputManager.getCommand();

  // 2. 센서 업데이트
  this.sensorSimulator.update();
  const sensorData = this.sensorSimulator.getReadings();
  this.controlPanel.updateSensorDisplay(sensorData);

  // 3. 안전 및 자율 주행 오버라이드
  cmd = this.safetyController.process(cmd, sensorData, dt);

  // 3.5. VLA 오버라이드 (AI 명령)
  const vlaCmd = this.vlaController.update(dt);
  if (vlaCmd) cmd = vlaCmd;

  // 4. 물리 업데이트
  this.physicsEngine.setTargetVelocity(cmd);
  this.physicsEngine.update(dt);
  const pose = this.physicsEngine.getPose();
  const wheelSpeeds = this.physicsEngine.getWheelSpeeds();

  // 5. 로봇 비주얼 업데이트
  this.robot.updateMovement(pose, wheelSpeeds, dt);

  // 6-9. UI 업데이트 및 렌더링
  this.cameraView.update();
  this.minimap.update();
  this.telemetryPanel.update(wheelSpeeds);
  this.sceneManager.update();
}
```

---

### 5.2 SceneManager (renderer/SceneManager.js)

**역할**: Three.js 3D 씬 관리 및 렌더링

**구성 요소**:
| 요소 | 설명 |
|------|------|
| Scene | Three.js 씬 객체 (배경색: `#1a1a1a`) |
| Camera | PerspectiveCamera (FOV: 60°) |
| Renderer | WebGLRenderer (안티앨리어싱, 그림자 활성화) |
| Controls | OrbitControls (마우스 드래그로 카메라 회전) |
| Lights | AmbientLight + DirectionalLight |

```javascript
export class SceneManager {
  constructor(canvas) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a1a);

    // 카메라 설정 (위치: 5, 5, 5에서 원점을 바라봄)
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(5, 5, 5);
    this.camera.lookAt(0, 0, 0);

    // 렌더러 설정
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;

    // OrbitControls (감쇠 활성화)
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;

    // 조명 설정
    this.setupLights();
  }

  setupLights() {
    // 주변광 (60% 밝기)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    // 방향광 (그림자 생성)
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    this.scene.add(dirLight);
  }
}
```

---

### 5.3 RobotModel (renderer/RobotModel.js)

**역할**: 로봇 본체, 바퀴, 로봇팔의 3D 시각화

**구조**:
```
RobotModel (Group)
├── Chassis (베이스 플레이트) - BoxGeometry(2, 0.2, 3)
├── TopPlate (상단 플레이트) - BoxGeometry(2, 0.2, 3)
├── Pillars (4개 지지대) - CylinderGeometry(0.05, 0.05, 0.8)
├── Wheels (4개 바퀴) - CylinderGeometry(0.4, 0.4, 0.3)
│   ├── Front Left  (-1.2, 0, -1.0)
│   ├── Front Right ( 1.2, 0, -1.0)
│   ├── Rear Left   (-1.2, 0,  1.0)
│   └── Rear Right  ( 1.2, 0,  1.0)
└── RobotArm (5-DOF) - 위치: (0, 1.0, 0)
```

**주요 메서드**:
```javascript
updateMovement(pose, wheelSpeeds, dt) {
  // 위치 및 회전 업데이트
  this.mesh.position.x = pose.position.x;
  this.mesh.position.z = pose.position.z;
  this.mesh.rotation.y = pose.rotation;

  // 바퀴 애니메이션
  const speedFactor = 5.0;
  this.wheels[0].rotation.x += wheelSpeeds.left * dt * speedFactor;  // Front Left
  this.wheels[1].rotation.x += wheelSpeeds.right * dt * speedFactor; // Front Right
  this.wheels[2].rotation.x += wheelSpeeds.left * dt * speedFactor;  // Rear Left
  this.wheels[3].rotation.x += wheelSpeeds.right * dt * speedFactor; // Rear Right
}

updateArm(pose) {
  this.arm.setPose(pose);
}
```

---

### 5.4 RobotArm (renderer/RobotArm.js)

**역할**: 5자유도 로봇팔의 3D 모델링 및 FK(순운동학) 구현

**관절 구조 (계층적 그룹)**:
```
RobotArm (Group)
└── baseGroup (Y축 회전 - Yaw)
    ├── baseMesh (원통형 베이스)
    └── shoulderGroup (X축 회전 - Pitch)
        ├── shoulderServo
        ├── upperArm (상완)
        └── elbowGroup (X축 회전)
            ├── elbowServo
            ├── foreArm (전완)
            └── wristGroup (X축 회전)
                ├── wristServo
                └── gripperGroup
                    ├── palm
                    ├── leftFinger
                    └── rightFinger
```

**관절 사양**:
| 관절 | 축 | 범위 | 설명 |
|------|-----|------|------|
| Base | Y축 | -180° ~ +180° | 베이스 회전 (Yaw) |
| Shoulder | X축 | -90° ~ +90° | 어깨 피치 (Pitch) |
| Elbow | X축 | -90° ~ +90° | 팔꿈치 피치 |
| Wrist | X축 | -90° ~ +90° | 손목 피치 |
| Gripper | 선형 | 0 ~ 100 | 집게 열림 (0=닫힘, 100=열림) |

**setPose 메서드**:
```javascript
setPose(pose) {
  const toRad = (deg) => deg * Math.PI / 180;

  if (pose.base !== undefined) this.joints.base.rotation.y = toRad(pose.base);
  if (pose.shoulder !== undefined) this.joints.shoulder.rotation.x = toRad(pose.shoulder);
  if (pose.elbow !== undefined) this.joints.elbow.rotation.x = toRad(pose.elbow);
  if (pose.wrist !== undefined) this.joints.wrist.rotation.x = toRad(pose.wrist);

  if (pose.gripper !== undefined) {
    const openVal = Math.max(0, Math.min(100, pose.gripper)) / 100;
    const offset = 0.05 + (openVal * 0.1); // 0.05 ~ 0.15
    this.leftFinger.position.x = -offset;
    this.rightFinger.position.x = offset;
  }
}
```

---

### 5.5 Environment (renderer/Environment.js)

**역할**: 시뮬레이션 환경 구성 (바닥, 그리드, 장애물)

**구성 요소**:
| 요소 | 크기 | 설명 |
|------|------|------|
| Ground | 50 x 50 | 바닥면 (어두운 회색) |
| GridHelper | 50 x 50 | 격자 헬퍼 |
| AxesHelper | 길이 2 | XYZ 축 표시 |
| Obstacles | 1 x 1 x 1 | 랜덤 위치의 10개 박스 (중심 2m 반경 제외) |

```javascript
setupObstacles() {
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x888888 });

  for (let i = 0; i < 10; i++) {
    const obstacle = new THREE.Mesh(boxGeo, boxMat);
    const x = (Math.random() - 0.5) * 20; // -10 ~ 10
    const z = (Math.random() - 0.5) * 20;

    // 중심 영역 제외
    if (Math.abs(x) < 2 && Math.abs(z) < 2) continue;

    obstacle.position.set(x, 0.5, z);
    obstacle.castShadow = true;
    obstacle.receiveShadow = true;
    this.mesh.add(obstacle);
  }
}
```

---

## 6. 데이터 흐름

### 6.1 메인 업데이트 루프

```
┌─────────────────────────────────────────────────────────────────┐
│                     requestAnimationFrame                        │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. 입력 수집                                                     │
│    InputManager.getCommand() → { v, w }                         │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. 센서 업데이트                                                 │
│    SensorSimulator.update()                                      │
│    → { ultrasonic: number, ir: { left: bool, right: bool } }    │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. 안전 처리                                                     │
│    SafetyController.process(cmd, sensorData, dt)                │
│    - 비상 정지 (ultrasonic < 0.3m && v > 0)                     │
│    - 자율 주행 FSM (IDLE → BACKING → TURNING)                   │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3.5. VLA 오버라이드                                              │
│    VLAController.update(dt) → { v, w } or null                  │
│    - AI 명령 활성 시 우선권                                      │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. 물리 업데이트                                                 │
│    PhysicsEngine.setTargetVelocity(cmd)                         │
│    PhysicsEngine.update(dt)                                      │
│    → pose: { position: {x,z}, rotation: theta }                 │
│    → wheelSpeeds: { left, right }                               │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. 비주얼 업데이트                                               │
│    RobotModel.updateMovement(pose, wheelSpeeds, dt)             │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6-9. UI 및 렌더링                                                │
│    CameraView.update()                                           │
│    Minimap.update()                                              │
│    TelemetryPanel.update(wheelSpeeds)                           │
│    SceneManager.update() → renderer.render()                    │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 음성 명령 흐름

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ 사용자 음성  │───▶│VoiceManager │───▶│ LLMService  │
│ (한국어)     │    │ (Web Speech)│    │  (GPT-4V)   │
└─────────────┘    └─────────────┘    └──────┬──────┘
                                             │
                         ┌───────────────────┘
                         │ JSON Plan
                         ▼
┌─────────────────────────────────────────────────────┐
│                  VLAController                       │
│  - execute(plan): 명령 큐에 추가                     │
│  - update(dt): 현재 명령 실행                        │
│    - move: 시간 기반 이동                            │
│    - arm: 즉시 팔 위치 변경                          │
│    - sequence: 여러 명령 순차 실행                   │
└──────────────────────────┬──────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────┐
│                   RobotModel                         │
│  - updateMovement(): 위치/회전 반영                  │
│  - updateArm(): 팔 관절 각도 반영                    │
└─────────────────────────────────────────────────────┘
```

---

## 7. 물리 엔진 및 운동학

### 7.1 PhysicsEngine (simulation/PhysicsEngine.js)

**운동학 모델**: 유니사이클(Unicycle) 모델

**상태 변수**:
| 변수 | 설명 | 초기값 |
|------|------|--------|
| `pose.x` | X 위치 (미터) | 0 |
| `pose.z` | Z 위치 (미터) | 0 |
| `pose.theta` | 방향 (라디안) | 0 |
| `velocity.v` | 선속도 (m/s) | 0 |
| `velocity.w` | 각속도 (rad/s) | 0 |

**파라미터**:
| 파라미터 | 값 | 설명 |
|----------|-----|------|
| `maxSpeed` | 2.0 m/s | 최대 선속도 |
| `maxRotSpeed` | 2.0 rad/s | 최대 각속도 |
| `accel` | 5.0 | 가속도 계수 |

**운동학 방정식**:
```
좌표계 정의:
- X축: 오른쪽 (East)
- Z축: 뒤쪽 (South)
- Y축: 위쪽 (Up)
- theta = 0: -Z 방향 (North/Forward)
- 양의 회전(w > 0): 반시계 방향 (Left Turn)

위치 업데이트:
dx = -v × sin(theta) × dt
dz = -v × cos(theta) × dt
dtheta = w × dt
```

**차동 구동 바퀴 속도**:
```javascript
getWheelSpeeds() {
  const L = 0.5; // 바퀴 간 거리의 절반
  return {
    left: this.velocity.v - this.velocity.w * L,
    right: this.velocity.v + this.velocity.w * L
  };
}
```

### 7.2 가속도 스무딩

```javascript
update(dt) {
  // Lerp를 통한 부드러운 가속
  const alpha = Math.min(dt * this.accel, 1.0);
  this.velocity.v += (this.targetV - this.velocity.v) * alpha;
  this.velocity.w += (this.targetW - this.velocity.w) * alpha;

  // 운동학 적분
  this.pose.theta += this.velocity.w * dt;
  const dx = -this.velocity.v * Math.sin(this.pose.theta) * dt;
  const dz = -this.velocity.v * Math.cos(this.pose.theta) * dt;
  this.pose.x += dx;
  this.pose.z = (this.pose.z || 0) + dz;
}
```

---

## 8. 센서 시뮬레이션

### 8.1 SensorSimulator (simulation/SensorSimulator.js)

**역할**: Three.js Raycaster를 사용한 가상 센서 구현

**센서 종류**:

| 센서 | 유형 | 범위 | 위치 |
|------|------|------|------|
| Ultrasonic | 거리 측정 | 무제한 | 로봇 전면 중앙 |
| IR Left | 이진 감지 | 0.5m | 좌측 전면 |
| IR Right | 이진 감지 | 0.5m | 우측 전면 |

### 8.2 초음파 센서 구현

```javascript
update() {
  const robotPos = this.robot.mesh.position.clone();
  robotPos.y += 0.2; // 센서 높이

  // 전방 방향 (-Z 로컬 방향을 월드로 변환)
  const forward = new THREE.Vector3(0, 0, -1);
  forward.applyQuaternion(this.robot.mesh.quaternion);

  // 레이캐스팅
  this.raycaster.set(robotPos, forward);
  const intersects = this.raycaster.intersectObjects(this.scene.children, true);

  let dist = 999;
  for (let hit of intersects) {
    if (this.isRobotPart(hit.object)) continue; // 로봇 자체 제외
    if (hit.object.type === 'LineSegments') continue; // 헬퍼 제외
    if (hit.distance < dist) dist = hit.distance;
  }

  this.ultrasonicDist = dist;

  // 디버그 시각화 (화살표)
  this.rayHelper.setColor(dist < 1.0 ? 0xff0000 : 0x00ff00);
}
```

### 8.3 IR 센서 구현

```javascript
// 왼쪽 IR 센서
const leftOffset = new THREE.Vector3(-0.5, 0, 0.5).applyQuaternion(this.robot.mesh.quaternion);
const realLeftOrigin = this.robot.mesh.position.clone().add(leftOffset);
realLeftOrigin.y += 0.1;

const leftDir = new THREE.Vector3(-0.3, 0, -1).normalize().applyQuaternion(this.robot.mesh.quaternion);

this.raycaster.set(realLeftOrigin, leftDir);
this.raycaster.far = 0.5; // 50cm 범위
const leftHits = this.raycaster.intersectObjects(this.scene.children, true);

this.irLeft = leftHits.some(hit => !this.isRobotPart(hit.object));
```

### 8.4 시각적 피드백

| 거리 | 색상 | 상태 |
|------|------|------|
| > 1.0m | 녹색 `#00ff00` | 안전 |
| 0.5m ~ 1.0m | 노란색 (UI) | 주의 |
| 0.2m ~ 0.5m | 주황색 (UI) | 경고 |
| < 0.2m | 빨간색 `#ff0000` | 위험 |

---

## 9. AI 통합 (VLA)

### 9.1 LLMService (ai/LLMService.js)

**역할**: OpenAI GPT-4V API와의 통신을 담당

**API 설정**:
| 항목 | 값 |
|------|-----|
| 모델 | `gpt-4o` |
| 최대 토큰 | 300 |
| 응답 형식 | `json_object` |

**시스템 프롬프트**:
```
You are the brain of a 4WD exploration robot equipped with a 5-DOF robotic arm.
You receive a user command and optionally a camera view.
Your goal is to output a JSON object to control the robot.

**Capabilities:**
1. **Move**: v (linear velocity in m/s, -1.0 to 1.0), w (angular velocity in rad/s, -2.0 to 2.0), duration (seconds).
2. **Arm**: Joints [base, shoulder, elbow, wrist, gripper]. Angles in degrees.
   - Base: -180 to 180
   - Shoulder: -90 to 90
   - Elbow: -90 to 90
   - Wrist: -90 to 90
   - Gripper: 0 (closed) to 100 (open)
3. **Stop**: Emergency stop.

**Output Format (JSON Only):**
{
  "action": "move" | "arm" | "sequence" | "stop",
  "reason": "Short explanation of why",
  "params": {
    // For move:
    "v": 0.5, "w": 0.0, "duration": 2.0
    // For arm:
    "joints": {"base": 0, "shoulder": -30, "elbow": 45, "wrist": 0, "gripper": 50}
    // For sequence (array of actions)
    "steps": [...]
  }
}
```

**analyze 메서드**:
```javascript
async analyze(text, imageBase64 = null) {
  const messages = [
    { role: "system", content: this.systemPrompt },
    {
      role: "user",
      content: [
        { type: "text", text: text }
      ]
    }
  ];

  // 비전 입력 추가
  if (imageBase64) {
    messages[1].content.push({
      type: "image_url",
      image_url: { url: imageBase64 }
    });
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${this.apiKey}`
    },
    body: JSON.stringify({
      model: "gpt-4o",
      messages: messages,
      max_tokens: 300,
      response_format: { type: "json_object" }
    })
  });

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}
```

### 9.2 VLAController (ai/VLAController.js)

**역할**: LLM 응답을 실제 로봇 명령으로 변환 및 실행

**지원 액션**:
| 액션 | 설명 | 실행 방식 |
|------|------|----------|
| `move` | 로봇 이동 | 시간 기반 (duration) |
| `arm` | 팔 위치 변경 | 즉시 실행 |
| `stop` | 긴급 정지 | 큐 초기화 |
| `sequence` | 연속 동작 | 순차 실행 |

**명령 실행 흐름**:
```javascript
execute(plan) {
  if (plan.action === 'move') {
    this.commandQueue.push({ type: 'move', params: plan.params });
    this.isActive = true;
  } else if (plan.action === 'arm') {
    this.commandQueue.push({ type: 'arm', params: plan.params });
    this.isActive = true;
  } else if (plan.action === 'stop') {
    this.stop();
  } else if (plan.action === 'sequence') {
    plan.params.steps.forEach(step => {
      if (step.action === 'move') {
        this.commandQueue.push({ type: 'move', params: step.params });
      } else if (step.action === 'arm') {
        this.commandQueue.push({ type: 'arm', params: step.params });
      }
    });
    this.isActive = true;
  }
}

update(dt) {
  if (!this.isActive) return null;

  if (!this.currentAction) {
    if (this.commandQueue.length > 0) {
      this.currentAction = this.commandQueue.shift();
      this.actionTimer = 0;
    } else {
      this.isActive = false;
      return null;
    }
  }

  if (this.currentAction.type === 'move') {
    const { v, w, duration } = this.currentAction.params;
    this.overrideCmd = { v, w };

    this.actionTimer += dt;
    if (this.actionTimer >= duration) {
      this.currentAction = null;
      this.overrideCmd = { v: 0, w: 0 };
    }
    return this.overrideCmd;

  } else if (this.currentAction.type === 'arm') {
    const { joints } = this.currentAction.params;
    this.robot.updateArm(joints);
    this.onArmUpdate?.(joints); // UI 동기화
    this.currentAction = null;
    return { v: 0, w: 0 };
  }

  return null;
}
```

### 9.3 음성 명령 예시

| 음성 입력 | LLM 응답 |
|-----------|----------|
| "앞으로 가" | `{"action": "move", "reason": "Moving forward", "params": {"v": 0.5, "w": 0, "duration": 2}}` |
| "오른쪽으로 돌아" | `{"action": "move", "reason": "Turning right", "params": {"v": 0, "w": -1.5, "duration": 1}}` |
| "팔을 펴" | `{"action": "arm", "reason": "Extending arm", "params": {"joints": {"shoulder": -30, "elbow": 45, "wrist": 0}}}` |
| "집게 열어" | `{"action": "arm", "reason": "Opening gripper", "params": {"joints": {"gripper": 100}}}` |

---

## 10. UI 컴포넌트

### 10.1 ControlPanel (ui/ControlPanel.js)

**위치**: 화면 우측 상단

**기능**:
- 5개의 로봇팔 관절 슬라이더
- 자율 주행 모드 토글 버튼
- 음성 명령 버튼
- 센서 데이터 표시

**슬라이더 사양**:
| 슬라이더 | 범위 | 초기값 |
|----------|------|--------|
| Base (Yaw) | -180° ~ 180° | 0° |
| Shoulder (Pitch) | -90° ~ 90° | 0° |
| Elbow (Pitch) | -90° ~ 90° | 0° |
| Wrist (Pitch) | -90° ~ 90° | 0° |
| Gripper | 0 ~ 100 | 50 |

### 10.2 CameraView (ui/CameraView.js)

**위치**: 화면 우측 하단

**크기**: 320 x 240 픽셀

**기능**:
- 로봇 시점(POV) 카메라 뷰
- `preserveDrawingBuffer: true`로 스크린샷 캡처 지원
- `getSnapshot()`: Base64 JPEG 이미지 반환 (LLM 입력용)

**카메라 설정**:
```javascript
// 카메라 위치: 로봇 뒤쪽 위에서 전방 바라봄
const offset = new THREE.Vector3(0, 0.8, -1.0).applyQuaternion(this.robot.mesh.quaternion);
const camPos = this.robot.mesh.position.clone().add(offset);
this.camera.position.copy(camPos);
this.camera.lookAt(/* 로봇 전방 5m 지점 */);
```

### 10.3 Minimap (ui/Minimap.js)

**위치**: 화면 좌측 상단

**크기**: 200 x 200 픽셀 (원형)

**기능**:
- 직교 카메라(Orthographic)를 사용한 탑다운 뷰
- 로봇 궤적 추적 (최대 1000 포인트)
- 0.2초마다 위치 기록
- 로봇 위치를 중심으로 카메라 팔로우

**궤적 시스템**:
```javascript
addTrajectoryPoint(pos) {
  if (this.pointCount >= this.maxPoints) {
    // 배열 시프트 (O(N))
    for (let i = 0; i < (this.maxPoints - 1) * 3; i++) {
      this.positions[i] = this.positions[i + 3];
    }
    this.pointCount--;
  }

  const index = this.pointCount * 3;
  this.positions[index] = pos.x;
  this.positions[index + 1] = 0.05; // 바닥 위 약간
  this.positions[index + 2] = pos.z;

  this.pointCount++;
  this.trajectoryLine.geometry.setDrawRange(0, this.pointCount);
  this.trajectoryLine.geometry.attributes.position.needsUpdate = true;
}
```

### 10.4 TelemetryPanel (ui/TelemetryPanel.js)

**위치**: 화면 좌측 하단

**크기**: 300 x 120 픽셀

**기능**:
- 좌/우 바퀴 속도의 실시간 그래프
- 100개 데이터 포인트 히스토리
- 2D Canvas로 렌더링

**색상**:
| 바퀴 | 색상 |
|------|------|
| Left | 녹색 `#00ff00` |
| Right | 청색 `#00ccff` |

---

## 11. 키보드 조작법

### 11.1 InputManager (controls/InputManager.js)

**지원 키**:

| 키 | 대체 키 | 동작 |
|-----|---------|------|
| `W` | `↑` | 전진 (v = +1.0) |
| `S` | `↓` | 후진 (v = -1.0) |
| `A` | `←` | 좌회전 (w = +1.0) |
| `D` | `→` | 우회전 (w = -1.0) |

**동시 입력**: 지원됨 (예: W + A = 전진 + 좌회전)

```javascript
getCommand() {
  let v = 0; // 선속도
  let w = 0; // 각속도

  if (this.keys.w || this.keys.ArrowUp) v += 1.0;
  if (this.keys.s || this.keys.ArrowDown) v -= 1.0;
  if (this.keys.a || this.keys.ArrowLeft) w += 1.0;  // 좌회전
  if (this.keys.d || this.keys.ArrowRight) w -= 1.0; // 우회전

  return { v, w };
}
```

### 11.2 VoiceManager (controls/VoiceManager.js)

**음성 인식 설정**:
| 항목 | 값 |
|------|-----|
| API | `webkitSpeechRecognition` |
| 언어 | `ko-KR` (한국어) |
| 연속 인식 | `false` (단발성) |
| 중간 결과 | `false` |

**사용법**:
1. UI의 "Voice Command" 버튼 클릭
2. 버튼이 빨간색으로 변하고 "Listening..." 표시
3. 한국어로 명령 발화
4. 인식 결과가 LLM으로 전송

---

## 12. 보안 고려사항

### 12.1 현재 문제점

| 문제 | 심각도 | 설명 |
|------|--------|------|
| API 키 노출 | 높음 | OpenAI API 키가 `.env` 파일에 저장되어 클라이언트에 노출됨 |
| 입력 검증 없음 | 중간 | LLM 응답이 검증 없이 직접 파싱됨 |
| 클라이언트 전용 | 중간 | 모든 로직이 브라우저에서 실행되어 조작 가능 |
| CORS 제한 | 낮음 | 직접 API 호출 시 프로덕션에서 CORS 문제 발생 가능 |

### 12.2 권장 개선사항

1. **백엔드 프록시 사용**
   - API 키를 서버에 저장
   - 클라이언트 → 백엔드 → OpenAI API

2. **입력 검증**
   ```javascript
   // 예시: LLM 응답 검증
   function validatePlan(plan) {
     if (!['move', 'arm', 'stop', 'sequence'].includes(plan.action)) {
       throw new Error('Invalid action');
     }
     if (plan.action === 'move') {
       const { v, w, duration } = plan.params;
       if (v < -1 || v > 1) throw new Error('Invalid velocity');
       if (w < -2 || w > 2) throw new Error('Invalid angular velocity');
       if (duration <= 0 || duration > 10) throw new Error('Invalid duration');
     }
     return true;
   }
   ```

3. **Rate Limiting**
   - API 호출 빈도 제한
   - 비용 관리

---

## 13. 향후 개선 방향

### 13.1 기능 개선

| 항목 | 설명 |
|------|------|
| 물리 엔진 고도화 | 충돌 감지, 마찰력, 관성 시뮬레이션 |
| IK 지원 | 역운동학으로 팔 엔드이펙터 위치 제어 |
| 다중 로봇 | 여러 로봇 동시 시뮬레이션 |
| 환경 편집기 | 장애물 배치 GUI |
| 저장/로드 | 시뮬레이션 상태 저장 및 복원 |

### 13.2 성능 최적화

| 항목 | 현재 상태 | 개선 방향 |
|------|----------|----------|
| 렌더러 | 3개 (메인, 카메라뷰, 미니맵) | WebGL 컨텍스트 공유 검토 |
| 궤적 버퍼 | 배열 시프트 O(N) | 링 버퍼 구현 |
| 레이캐스팅 | 전체 씬 대상 | 장애물만 별도 그룹으로 분리 |

### 13.3 브라우저 호환성

| 기능 | 현재 지원 | 문제점 |
|------|----------|--------|
| Web Speech API | Chrome 계열만 | Firefox 미지원 |
| WebGL | 대부분 지원 | 모바일 성능 저하 |

---

## 부록

### A. 실행 방법

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 프리뷰
npm run preview
```

### B. 환경 변수

`.env` 또는 `.env.local` 파일에 다음 변수 설정:

```
VITE_OPENAI_API_KEY=sk-your-api-key-here
```

### C. 파일 크기 (대략)

| 파일 | 라인 수 |
|------|---------|
| main.js | ~147 |
| SceneManager.js | ~70 |
| RobotModel.js | ~108 |
| RobotArm.js | ~112 |
| Environment.js | ~57 |
| PhysicsEngine.js | ~85 |
| SensorSimulator.js | ~113 |
| SafetyController.js | ~71 |
| LLMService.js | ~97 |
| VLAController.js | ~91 |
| InputManager.js | ~41 |
| VoiceManager.js | ~52 |
| ControlPanel.js | ~235 |
| CameraView.js | ~77 |
| Minimap.js | ~115 |
| TelemetryPanel.js | ~104 |

**총 소스 코드**: 약 1,575줄

---

*이 문서는 프로젝트의 현재 상태를 기준으로 작성되었으며, 개발 진행에 따라 업데이트가 필요합니다.*
