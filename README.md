# Ocean Breathing Mission | 海洋呼吸任務

An HTML5 2D educational game about marine ecological survey and dissolved-oxygen
(DO) monitoring, built with **Phaser 4 + TypeScript + Vite**.

一款關於海洋生態調查與溶氧（DO）監測的 HTML5 2D 教育遊戲，採用
**Phaser 4 + TypeScript + Vite** 建置。

> The two-chapter flow introduces the research question and DO, illustrates historical
> global hypoxia scale, then leads through a two-site dive, historical/current photo
> comparison, sensor experiment, three monitoring methods, sensor recap and certificate.
>
> 兩章流程：研究問題與 DO → 全球低氧規模示意 → 兩個地點的潛水調查 →
> 歷史／今日照片比較 → 傳感器實驗 → 三種監測方法 → 傳感器總結與證書。
> 舊片頭、前置歷史照片頁、重複說明、最終測驗與調查報告已退出目前流程。

## Requirements | 環境需求

- Node.js 18+ and npm
- A modern browser (desktop, laptop or tablet)

## Getting started | 快速開始

```bash
npm install     # Install dependencies | 安裝相依套件
npm run dev     # Start the dev server | 啟動開發伺服器
```

Then open the URL printed by Vite (default `http://localhost:5173`).
接著開啟 Vite 顯示的網址（預設 `http://localhost:5173`）。

The same web build supports desktop and iPad—there is no separate native app.
On iPad, open the published URL in Safari and rotate to landscape.

桌面版與 iPad 共用同一份網頁版，不需要另外製作原生 App。iPad 使用 Safari
開啟線上網址後，轉為橫向即可遊玩。

### Browser-compatible opening videos | 瀏覽器片頭轉碼

The supplied masters are HEVC/H.265 MP4 files. Most web builds need H.264 video
with AAC audio. After installing FFmpeg, run:

```powershell
powershell -ExecutionPolicy Bypass -File tools/convert-opening-videos.ps1
```

The helper preserves the HEVC masters and writes separate `*.web.mp4` delivery files.
These old opening videos are archived material. The active opening uses the approved
H.264/AAC film in `public/runtime-public/assets/chapter1/opening-do/`, followed by
the narrated teaching screens; a static fallback remains available.

轉碼工具保留原檔並產生獨立的 `*.web.mp4`。舊片頭已退出目前流程；
現行開場使用已確認的新影片介紹研究問題，再接上附旁白的教學畫面；保留靜態備援。

## Open local host | 開啟本機伺服器

如果你已經安裝過依賴，只需要輸入：

```bash
npm run dev
```

如果是第一次打開這個專案，請先執行：

```bash
npm install
npm run dev
```

終端機會顯示本機網址，通常是 `http://localhost:5173`。
如果 5173 被占用，Vite 會改用其他可用埠號。

## GitHub Pages demo | 線上試玩版

Pushes to `main` run the type check, lint, tests and production build before
publishing `dist/` through GitHub Pages. In the repository, choose **Settings →
Pages → Source: GitHub Actions** once; later pushes deploy automatically.

推送到 `main` 後，GitHub 會先執行型別、程式碼、測試與正式建置檢查，再把
`dist/` 發布到 GitHub Pages。第一次只需在倉庫選擇 **Settings → Pages →
Source: GitHub Actions**；之後更新會自動上線。

The production build publishes only browser-ready media: display-sized WebP
art plus the six H.264 opening videos. The menu loads only its cover; each
chapter loads its own art on demand with a visible progress bar. This keeps the
same URL practical on both desktop and iPad without shipping the source-art
archive to every player.

正式版只會發布瀏覽器實際需要的素材：按顯示尺寸處理的 WebP 圖片與六段 H.264
片頭影片。首頁只載入封面，進入章節時才載入該章素材並顯示真實進度；因此電腦與
iPad 可共用同一網址，也不會讓每位玩家下載整個原始素材庫。

## Scripts | 指令

| Command              | Description                   | 說明                 |
| -------------------- | ----------------------------- | -------------------- |
| `npm run dev`        | Start Vite dev server         | 啟動開發伺服器       |
| `npm run build`      | Type-check + production build | 型別檢查並打包正式版 |
| `npm run preview`    | Preview the production build  | 預覽正式版           |
| `npm run typecheck`  | Strict TypeScript check       | 嚴格型別檢查         |
| `npm run test`       | Run unit tests once           | 執行單元測試         |
| `npm run test:watch` | Run tests in watch mode       | 監看模式執行測試     |
| `npm run lint`       | Lint the codebase             | 程式碼檢查           |
| `npm run format`     | Format with Prettier          | 以 Prettier 格式化   |

## Debug mode | 除錯模式

Append `?debug=1` to the URL (e.g. `http://localhost:5173/?debug=1`). In the
Dive scene this shows an FPS readout and lets you cycle oxygen scenarios with the
`O` key.

在網址加上 `?debug=1`（例如 `http://localhost:5173/?debug=1`）。在潛水場景中會顯示
FPS，並可用 `O` 鍵切換溶氧情境。

## Controls | 操作

- **Keyboard | 鍵盤**: WASD or arrow keys to move, E for the fixed-station
  viewfinder, and Space to photograph organisms or return with complete evidence.
- **Mouse | 滑鼠**: click UI buttons.
- **Touch | 觸控**: use the visible left joystick to move or aim; use the
  right button for actions and the shutter. Chapter 2 workstations can be tapped
  directly. 使用左側可見搖杆移動／瞄準，右側按鈕操作／拍照；第二章可直接點按工作站。

For desktop QA of the tablet layout, append `?controls=touch` to the URL. Use
`?controls=keyboard` to force keyboard prompts on a touch-capable device.

要在電腦上檢查 iPad 介面，可在網址後加 `?controls=touch`；若觸控裝置需要強制
顯示鍵盤說明，則使用 `?controls=keyboard`。

## Project structure | 專案結構

See [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) for the architecture overview and
[docs/DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md) for the data schemas.

架構總覽見 [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md)，資料結構見
[docs/DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md)。

```
src/
  config/       Game config + constants (responsive 16:9)
  scenes/       Boot / Preload / Menu / Dive orchestration
  entities/     Diver, survey subjects, camera stations and map view
  systems/      Gameplay systems (oxygen and future monitoring systems)
  simulation/   Scientific models (OxygenModel)
  state/        Central GameState
  services/     DataLoader, SaveService
  events/       Typed EventBus
  input/        Keyboard + touch input adapters
  ui/           HUD, overlays and layout helpers
  i18n/         Bilingual strings (en / zh-Hant)
  debug/        Debug overlay (FPS + scenario switch)
  data/         JSON data (species, locations, missions, equipment, sensors, oxygen)
  types/        TypeScript interfaces
  validation/   Runtime JSON validation
tests/          Unit tests (Vitest)
docs/           Design & science documentation
```

## Documentation | 文件

- [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) — architecture & gameplay design
- [docs/SCIENCE_RULES.md](docs/SCIENCE_RULES.md) — scientific accuracy rules
- [docs/DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md) — data schemas
- [docs/MVP_CHECKLIST.md](docs/MVP_CHECKLIST.md) — milestone checklist
- [docs/TODO.md](docs/TODO.md) — current todo list
- [docs/EXPERIMENT_LOG.md](docs/EXPERIMENT_LOG.md) — current experiment log

## Notes | 備註

- No external CDN dependencies; Phaser is bundled from npm.
- Scientific data is never hard-coded inside scenes — it lives in `src/data/`.
- All in-game locations are fictional composites (see SCIENCE_RULES.md).
