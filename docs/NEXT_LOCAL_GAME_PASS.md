## 2026-12-11 — concise experiment and method instructions

- Applied approved shorter experiment copy and all three operation/result scripts.
- Updated both UI locales and all three spoken languages; regenerated only the
  ten affected cues (30 MP3s). Local production audio hashes match all 30 files.
- Experiment highlights title, place-film, light and principle; the unspoken
  third-step label is excluded. Retained the principle-simulation note.
- Monitoring retains an educational-simulation footer and a visible sensor
  no-oxygenation note. Product features are not repeated in operation narration.
- Typecheck, lint, all 195 tests and production build pass. PC interaction and
  1024 × 768 touch-layout checks use Edge; physical iPad Safari is unavailable.
- User explicitly authorized publication of the updated, previously reviewed game.

## 2026-12-11 — short briefing and spoken headings

- After joining, Dive now gives three spoken sentences: welcome, photograph two
  stations, return and compare photos. The heading and two body lines highlight
  in sequence; the existing skip and start-survey controls remain.
- Experiment and summary narration now begin with their main headings, with
  matching highlight targets before the existing steps/takeaways.
- Product reveal uses “特殊設計有助抑制生物附著”; English UI and all three
  spoken languages match. Other approved UV explanations remain unchanged.
- Regenerated only these four cues in can/pth/eng (12 MP3s).
- Validation: typecheck, lint, 193 tests and production build pass. Browser checks
  observed desktop briefing → dive, experiment heading highlight, and tablet-sized
  summary heading + whole-group skip/unlock. No physical iPad Safari test.

## 2026-12-11 — approved pacing pass

- Before edits, archived and CRC-verified 469 source/test/document/runtime files in
  `backups/before-shortening-20261211-110946.zip`. This captures the dirty working
  version, not merely HEAD; excludes dependencies, secrets and archival art.
- Global hypoxia story now leads directly into Dive. Its existing invitation remains;
  the in-water first-step message and task HUD teach movement, framing and returning.
- Sensor experiment is unchanged. Product reveal removes the repeated three-step
  principle and shows the four existing advantages, with only spoken copy highlighted.
- Summary has three short takeaways, retaining equipment checks and the fact that
  sensors do not add oxygen. Six result variants use one sentence each. Completed
  results allow immediate Continue or retry; replay remains available.
- Regenerated only the ten changed cues in Cantonese, Mandarin and English (30 MP3s).
- Compared common-path changed cues plus removed handoff against the backup using
  ffprobe: Cantonese 134.3 → 55.0 seconds of source audio; Mandarin 100.7 → 42.9;
  English 98.3 → 45.4. At 1.2× these save about 66 / 48 / 44 seconds respectively.
  These are audio-only differences, not a measured full-game completion time.
- Validation: typecheck, lint, 191 tests (36 files), production build passed.
  Desktop reveal and tablet summary layouts checked; global invitation → direct Dive
  transition and first-step prompt verified in Edge. Actual iPad Safari not tested.
- Local preview: http://127.0.0.1:4183/ . No commit, push or deployment performed.

## 2026-12-11 fouling terminology, principle highlights and mission invitation

- Unified remaining Chinese UI and narration wording to 抑制生物附著 / 抑制生物附着. Regenerated six affected cues in all three spoken languages.
- Experiment narration explicitly follows three step labels and the two-line principle note. Product reveal now includes its three principle cards in the narration highlight sequence.
- Global scale retains the two short numerical facts, then invites pupils to join the survey team. The assignment explains how their observations help scientists investigate changes and explore low-oxygen monitoring. The approved OP film itself is unchanged.
- Validation: typecheck, lint, 189 tests (35 files), production build and whitespace check passed. Source/runtime text scan found no remaining abbreviated Chinese suppression phrase. Edge desktop/tablet-size layout and moving experiment-note highlights verified; real iPad Safari not tested. Local changes only.

## 2026-12-10 concise assignment and readable lab bubbles

- Shortened the dive handoff lead and return-to-vessel card; condensed the DO caution and monitoring bridge. Updated English copy and regenerated only `opening-dive-handoff` and `opening-do-cause` in all three voices.
- Fixed near-white text on pale workstation speech bubbles using dark text; shortened both workstations' hints, including locked/completed states. Added a minimum 4.5:1 text-contrast regression check.
- Validation: typecheck, lint, 187 tests (35 files), production build passed. Edge 1280×720: revised DO copy, narration highlights, skip unlock and onward route checked. 1024×768: assignment layout and both workstation bubbles checked, including opening/closing the comparison. No game console errors observed (unrelated Zotero extension errors only). Real iPad Safari not tested. Local-only; no deployment.

## 2026-12-10 approved opening film integration

- Integrated the approved Cantonese, Mandarin and English OP previews into the first-chapter opening, selected by the menu voice setting. Runtime copies live in `public/runtime-public/assets/chapter1/opening-do/`; source films remain unchanged.
- Natural completion and Skip opening lead directly to DO teaching. Autoplay blocking offers a play button; loading errors retain the static research-question fallback. Films retain their approved original timing.
- Validation: typecheck, lint, 186 tests across 35 files, production build and diff whitespace check passed. Edge desktop: Cantonese playback and natural completion verified. 1024×768 landscape: English subtitles, skip button and transition verified. No game errors observed; unrelated Zotero extension errors remain. Real iPad Safari has not been tested.
- Local preview: http://127.0.0.1:4183/ . No commit, push or deployment for this integration.

## 2026-12-10 follow-up: film principle and concise global scale

- New-sensor demo badge now reads「抑制生物附著」.
- Summary cards use deliberate Traditional Chinese line breaks to keep punctuation with its sentence.
- Principle title is「製作新一代溶解氧傳感器」; first step places sensing film, then illuminates it and reads/saves DO. Copy specifies the internal light source, not sunlight.
- Global hypoxia introduction is two short beats: the 2008 area (>245,000 km²), then approximately 34 million football pitches. Source and conversion remain in the footer.
- Regenerated only `lab-experiment-guide` and `opening-global-oxygen` in Cantonese, Mandarin and English.
- Validation: typecheck, lint, all 179 tests (34 files), production build passed (existing chunk-size advisory only). Edge at 1280×720 and 1024×768: summary punctuation, experiment text and three-step interaction, global intro narration/highlights/natural completion checked. No game console errors; unrelated Zotero extension errors observed. Real iPad Safari and a fresh end-to-end three-method replay were not tested in this follow-up.
- Local preview: http://127.0.0.1:4183/ . No commit or deployment in this follow-up.

# Ocean 下一轮本地体验优化交接


## 2026-12-10 流程精簡與傳感器重點

- 按 20 張截圖重整：直接提出 DO 研究問題；保留 DO 五步教學；用歷史全球低氧規模與足球場示意取代獨立死亡區動畫。數據來源與換算見 `DEC10_CONTENT_SOURCES.md`，明示 2008 年研究，非即時總數。
- 移除 OP1/OP2、前置歷史照片頁、取景器歷史縮圖、返船 DO 重複說明、快速問答第 3 題、第二章簡介與產品過場、Final Check 兩題和調查報告。原始影音與退役文案保留，未刪來源素材。
- 潛水任務補充調查地點、拍攝內容及返船比對目的。返船同頁並列兩地的歷史／今日照片，每組確認顯示 ✓，再回答原因判斷題；第一題快速問答返回此比對頁。
- 第二章直接進傳感器實驗，科學家初始位置在中央。實驗名稱與操作改為新一代溶解氧傳感器；固定探頭說明重新斷行。三種方法的畫面字幕獨立使用書面語，口語旁白保持語音語種。
- 總結只介紹持續監測、耐生物污損／減少附著維護問題，以及支援低氧預警與海洋保護；總結直接領取證書。保留高光、兩次點按跳過及既有 1×（實際 1.2 倍）語速。
- 更新 10 組旁白，生成粵語／普通話／英語共 30 個音檔。
- 驗證：typecheck、lint、34 檔 177 項測試與 production build 通過（既有 chunk-size 提示）。Edge 在 1280×720、1024×768 檢查 DO、全球動畫、照片比較、傳感器實驗、工具比較、總結及證書；驗證兩組照片確認、問答返回、總結兩次點按跳過後直達證書。未完成實體 iPad Safari 或全程不使用 debug 的連續通關；瀏覽器背景分頁會延緩場景計時。
- 本輪沒有提交、推送或部署。本地試玩 `http://127.0.0.1:4183/`。

## 2026-12-08 結果語音、完成標記與節奏

- 三種工具的結果、缺少近海床節點的提示及清理後回饋均自動朗讀；結果頁的重聽按鈕重播當前結果，而非重播操作教學。沿用逐句高光、兩次點按跳過及轉頁停止清理。
- 清理後文案改為「生物附著已清理，探頭可以繼續記錄；但之前漏掉的資料不會自動補回來。」未選 C 的固定探頭使用獨立結果，避免朗讀未部署點的缺口。
- 24 小時觀察由 5400ms 縮為 3000ms，附著與低氧結果同步提早；完成的頂部分頁保留 ✓，切換方法及重試不抹掉已完成標記。
- 六段新結果旁白，粵語、普通話、英語共 18 個音檔已生成。保留前段快門聲，潛水任務完成新增輕提示音。
- 驗證：typecheck、lint、33 檔 176 項測試及 production build 通過。瀏覽器確認操作語音逐句高光、兩次點按跳過與采樣仍正常。本輪瀏覽器窗口最小化導致動畫節流，未完成前台三秒實測及全部結果語音目視驗收；實體 iPad 和揚聲器未驗收。
- 未提交、推送或部署。試玩請刷新並保持頁面在前台：`http://127.0.0.1:4182/?debug=1&screen=method-animation`。


## 2026-12-08 三種工具即時操作打磨（取代下方舊版點開資料流程）

- 三種方法點選後立即放置：船隻下放採樣器並留下記錄；固定探頭落到各點；新傳感器部署並連接資料線。放置動畫期間防止重複操作，完成三點自動觀察，也可提前觀察已放置的點。
- 移除額外「打開清晨資料」步驟，結果直接顯示。固定探頭可清理生物附著，但不補回遺失的資料；傳感器漏放近海床仍顯示未知。
- 可點選的部署方塊有金色脈動高光；三張步驟卡改為單一當前任務。加入重聽操作說明、逐句文字高光及原有兩次點按跳過流程。
- 加入輕量合成放置、成功、暫不能操作與發現線索音效，提供音效開關。聲音初始化失敗不阻塞遊戲。未透過實際揚聲器驗聽音量。
- 更新三段操作旁白，重新生成 can/pth/eng 共九個音檔。
- 驗證：typecheck、lint、33 檔 175 項測試及 production build 通過（既有 chunk-size 提示）。Edge 實際完成三種工具操作與結果，檢查 1280×720、1024×768 布局；未見遊戲控制台錯誤，僅 Zotero 擴充錯誤。尚未實體 iPad Safari 或整章至證書連續驗收。
- 本輪未提交、推送或部署。快速試玩：`http://127.0.0.1:4182/?debug=1&screen=method-animation`。

## 2026-12-08 監測互動與證據桌移除

- 修改前已建立本地 Git 備份 commit `7cf1bcc`，分支 `codex/backup-before-monitoring-interactions-20261208`；不包含暫存工具目錄、示範輸出與素材來源封存。不曾推送或部署。
- 移除第二章獨立證據配對頁、工作站熱點及完成鎖；進度改為兩站。開始任務直接進產品過場再到感測膜實驗。舊 evidence 除錯連結轉入產品過場，避免舊書籤失效。
- 船隻：選採樣深度後運行，只在所選深度留下到訪記錄；點開資料確認夜晚和清晨缺口。
- 固定探頭：選 A/B/C 安裝，僅繪製選中的設備；綠點標註生物附著，可點擊或按按鈕清理。C 點清晨缺口只在選中 C 時出現；清理不補回過往資料。保養與故障維修明確區分。
- 新傳感器：部署節點後運行並點開清晨記錄。漏放近海床節點顯示未知，需重新選點；正確部署後才能完成本輪。
- 滑鼠、觸控及鍵盤 1/2/3 選點、Space 運行、I 查看使用同一處理函式。重新選點清空當次部署。每種方法需查看結果後才開啟下一種。
- 已同步中英文介面及四段 can/pth/eng 旁白，重新生成 12 個音檔。保留退役 evidence 旁白資產供歷史版本使用，主流程不再載入或播放。
- 驗證：32 檔、170 項測試通過；typecheck、lint、production build 通過（既有 chunk-size 提示）。Edge 1280×720 驗證船隻選點、查看缺口、固定探頭 A/C 部署與清理後保留缺口；1024×768 檢查節點選擇布局。實體 iPad Safari 尚未測試。
- 補充目視驗證：第二章簡介 → 產品過場 → 感測膜實驗直接接通；新傳感器缺少近海床時顯示未知，重新選點後可記錄清晨低氧。未見遊戲控制台錯誤（有瀏覽器 Zotero 擴充錯誤）。瀏覽器背景分頁會延緩動畫，試玩請保持遊戲分頁在前景。
- 本地入口 `http://127.0.0.1:4182/`；快速互動預覽 `?debug=1&screen=method-animation`。主流程從第二章入口試玩，完整從第一章到證書仍需使用者體驗驗收。

## 2026-12-08 第二章重入修正與遺漏項目核對

- 章節選單明確傳入 entryScreen: lab-intro，避免 Phaser 沿用上次 summary 入口；保留監測動畫返回總結的入口。
- typecheck、lint 通過。全量測試 168/169 通過，唯一失敗為原有 init 簽名字串斷言；已同步斷言並重跑相關兩檔共 9 項通過。尚未瀏覽器實測本次重入修正。
- 確認 P9 證據配對仍在主流程，三種方法仍只有播放／切換，尚未加入選深度、檢查附著、部署節點互動。本輪先提供具體互動方案，未實作這兩項。
- 主卡維修用語已正確區分故障，但 compareFixedNarration、deviceFixedRule、resultFixedGap 等舊字串仍把附著直接連到斷線／維修，需在後續流程改動中一併修正。

## 2026-12-04 已批准方案：本地試玩版

- DO 介紹後新增三幕缺氧區示意動畫，保留「可能」「嚴重而持續」與教育示意提醒，支持重播、語音完成及兩次點按跳過後解鎖。
- 歷史照片的共同結論併入照片旁邊，完成兩處熱點後直接進入原有 OP2 入口，不再另答共同線索題。
- 今日／歷史照片比較與一個原因判斷題放在同頁；查看兩處照片後才可作答，移除「我看完了」中間頁及重複比較題。高光只使用題目及答案文字。
- 完成調查後抵達研究船黃圈停留 0.6 秒自動繼續；返回潛水後必須離開黃圈再進入才會再觸發。拍照仍需玩家操作。
- 固定探頭比較卡使用「生物附著影響；出現故障時，需要維修」並更新三語旁白。
- 證書改為全屏實驗室背景、金色徽章與觀察／調查／分析成果，連結香港海洋科學家的調查方法。報告讀取原有實際進度；重看監測動畫使用睡眠／喚醒保留成果頁。
- 新增 opening-dead-zone，更新 lab-compare-fixed、lab-ending 三語錄音。其餘音檔保持原樣。
- 驗證：31 個測試檔、168 項測試通過；型別檢查、lint、production build 通過（既有 chunk 大小警告）。
- Edge 1280×720 實際驗證：DO → 新缺氧動畫 → 兩張歷史照片熱點 → 同頁共同結論 → OP2 入口，以及今日照片與題目同頁布局。上述轉場未見控制台錯誤。OP2 在此次瀏覽器顯示既有靜態備援，未確認影片實際播放。
- 未完成的目視驗收：最終成果頁、報告／重播返回、實際潛水自動返船、iPad 尺寸及完整連續通關。瀏覽器截圖先逾時，後續回報 GetCursorPos 存取被拒絕；無法恢復或重設視口。
- 本地服務：`http://127.0.0.1:4182/`。如服務已關閉，執行 `npm run dev -- --host 127.0.0.1 --port 4182`。本輪未提交、推送或部署。
- P9 證據拖放刪除、三種監測方法新增互動仍保留在下一輪設計範圍，未混入本次六項確認方案。

## 2026-12-01 操作與畫面修正（文案不變）

- 共用 ResearchButton 的按壓／懸停效果只縮放可見圖形，點擊範圍保持完整，避免點擊邊緣因按下縮小而漏掉放開事件。
- 桌面取景器沿用「拍照」文字，改為可點擊的綠色主按鈕；保留 Space 快捷鍵，沿用取景對準、氣瓶與任務檢查。
- 觸控搖桿「移動」標籤移至搖桿上方，避免與下方氣瓶條重疊。
- 未修改翻譯 JSON、旁白腳本或音檔。朗讀高光本輪只驗證，未更改時間估算方式。
- Edge 驗證：1280×720 開啟取景器、點快門邊緣保存照片並進入下一任務；1024×768 強制觸控模式按取景器／快門完成照片；DO 頁高光覆蓋正文，兩次點按語音狀態條後高光清除、下一步解鎖。控制台沒有錯誤。這不等同實體 iPad 多指觸控驗證或完整連續通關。
- typecheck、lint、29 個測試檔共 160 項測試通過，production build 通過（既有 chunk 警告）。本地預覽仍為 `http://127.0.0.1:4180/`；未提交或部署。

## 2026-11-30 本地完成狀態

- 最新補充：移除潛水時「已找到歷史潛標」通知與自動彈出的舊任務簡介，保留下潛前新版動態任務交接。
- 修正 DO 因果頁把尚未顯示的結論加入朗讀高光造成的空白標記；高光目前仍按旁白進度及文字長度估算，並非逐字時間戳。
- 固定探頭動畫在綠點出現時加入「綠色點點＝生物附著」圖例。切換監測工具時重設播放按鈕為綠色主按鈕及金色高光，下一步恢復次要樣式。
- 第一章返回研究船後新增三幕動畫過場：照片只留下某一刻 → 離開後仍需觀察 → 多地點、多深度、連續記錄。入口為 `DiveScene.enterChapter2()`，預覽路由 `?debug=1&screen=chapter-bridge`；生成 `chapter-monitoring-bridge` 三語音檔，保留感測器不補氧的說明。
- 最新驗證：typecheck、lint、28 個測試檔共 158 項測試、production build 通過。Edge 已實際點擊新過場進入第二章，控制台沒有錯誤；已目視確認播放按鈕高光。最新改動尚未在實體 iPad Safari 驗證，亦未重新完整連續通關。

- 已保留兩段原有影片，在下潛前新增三步任務交接（兩個調查點、拍攝記錄、返回研究船）。共用呈現位於 `src/ui/StoryHandoff.ts`，入口為 `OpeningScene.goToDive()`。
- 證據桌完成後加入產品出場過渡，說明單次採樣的時間缺口、固定探頭的維護需求，再進入原有感測膜實驗。沒有宣稱傳統工具完全無用。
- `MonitoringMethodPrototypeScene` 的產品動畫已加入三個錯落部署的探頭、感測膜閃動、資料送回保存位置和局部 UV 示意；保留實物圖及教育模擬說明。
- 兩道終極題改為看記錄判斷證據缺口、選擇下一步調查。完成後顯示調查報告，再發放學習證書。只有兩題都答對才可領證；報告的現場任務狀態讀取真實進度，預覽不冒充完成。
- 新增／更新六組三語旁白並生成對應 18 個音檔。文案在兩份 i18n JSON；旁白在 narrationCues.json。
- 清除潛水任務簡介殘留的 0/6 目標，統一為兩個固定調查點。修正報告按鈕間距、終極題換行及動畫播放狀態字過長。
- 檢查：typecheck、lint、156 項 Vitest 測試通過；production build 通過（只有原有 chunk 大小警告）。
- 瀏覽器分段試玩：片頭／低氧／兩張歷史照片／下潛交接、證據拖放／產品過渡／感測膜實驗、傳感器演示、終極題／報告／證書。檢查了 1280×720 與 1024×768 橫向尺寸。尚未完成一口氣操作全部潛水移動任務的連續通關，也未在實體 iPad Safari 驗證。瀏覽器最小化時動畫會被節流，需前景視窗完成最後連續試玩。
- 本地預覽：`http://127.0.0.1:4180/`。未提交、推送或部署。下方保留原清單作歷史背景，本節為最新進度。

本轮工作只修改本地版本。不要推送、发布或部署线上版本。当前工作树已有未提交修改，开始前必须检查 `git diff`，理解并保留现有逐句旁白高光等改动，不得回退用户已有内容。

## 1. 旁白状态与两次点按结束

- 所有会等待旁白播放完成才开放选项、下一步或交互的页面，在不遮挡主内容的位置显示小型状态条：`正在语音朗读中…`。
- 为避免误触，不把浏览器原生 `dblclick` 当作唯一机制。鼠标与 iPad 触控都采用两次点按确认：
  1. 第一次点按后显示 `再点一次跳过本页语音`；
  2. 约两秒内第二次点按才结束本页旁白；
  3. 超时恢复原状态。
- 结束旁白时，要结束本页整段或整组介绍，清除当前荧光笔高光，并执行与自然播放完成相同的收尾和解锁逻辑。
- 单次点按不能直接结束旁白。重播旁白时，两次点按状态必须重置。
- 没有播放旁白时不显示状态条。
- 三种工具依次介绍页面如果选择结束旁白，应结束整组介绍并允许继续，不应只停一小句。
- 继续遵守现有高光原则：读到哪一句只亮哪一句；没有朗读的 `选项：` 等标签不要亮；不要让最外层大方框闪烁。

## 2. 强化低 DO 的生态意义

在第一章正式介绍 DO 后、进入第二章监测玩法前，增加一段简短因果说明：

`DO 持续下降 → 水中生物呼吸困难 → 能移动的鱼虾可能离开 → 难以逃离的底栖生物在严重且持续低氧时可能死亡 → 形成缺氧区／俗称死亡区。`

措辞必须保持科学谨慎，使用“可能”“严重且持续”等表述。不能暗示一次偏低读数就一定造成死亡，也不能把照片中的生物变化直接解释为单一原因。

## 3. 三种监测方法与新产品

比较对象固定为：

1. 船只采样；
2. 传统固定探头；
3. 新一代溶解氧传感器。

要求：

- 三张方法卡都预留并使用实物照片。
- 当前已有新产品照片：`public/assets/chapter2/do-sensor-product-v2.png`。
- 如果船只采样和传统探头照片尚未提供，先建立清楚、集中、容易替换的资源位置，不得使用来源或授权不明的网络图片，也不要因此阻塞其它工作。
- 朗读某种方法时，只突出当前卡片：照片和标题增强，其余卡片明显降低存在感。
- 每张卡显示一句大结论：
  - 船只采样：一次采样，容易错过时间变化；
  - 传统固定探头：可以连续，但可能出现附着、讯号中断和维护问题；
  - 新一代传感器：多个地点、多个深度、连续记录。
- 新产品应成为视觉主角。明确展示长期记录、多点监测、紫外光有助抑制附着、感测膜可替换等经过确认的特点。
- 不写未经正式资料确认的绝对性能或真实价格。
- 当前卡片内部继续使用与语音进度同步的逐句荧光笔效果。

## 4. 精简第二章流程

- 删除当前 `STEP 02 / PRINCIPLE LAB` 的拖放互动：拖入感测膜、照光、读取并上传。
- 保留产品揭晓页中的静态三步原理：`水中氧气 → 薄膜光讯号改变 → 转成 DO 数字并保存`。
- 新流程为：`证据缺口 → 新产品揭晓与简短原理 → 三种方法实物图比较 → 部署模拟 → 结果与总结`。
- 清理旧路由、调试入口、旁白、翻译、返回按钮和测试，避免任何入口再次进入已删除页面。

## 5. 节奏与探索长度

- 默认旁白速度从 `1×` 调整为 `1.2×`，仍保留 `0.85×`、`1×`、`1.2×` 三个选项。
- 同时删减重复旁白，不只依赖加速。
- 第一章探索从 6 个线性任务缩减为 5 个。
- 优先方案：把第三站定点照片与海参证据合并为一次完成，但报告页仍保留三站照片和三种代表生物证据。

## 6. 验收标准

- 鼠标与 iPad 触控的两次点按确认都可靠。
- 单次点按不直接结束旁白；第二次点按超时后不能误触发。
- 结束旁白后，选择题、下一步、按钮与连续介绍不会停留在锁定状态。
- 高光立即清除，重播时重新正常工作。
- 16:9 与 iPad 横屏下，状态条不遮挡题目、选项、按钮或图片。
- 三种方法的差异一眼可见，新产品优势明确。
- 玩家在进入监测玩法前已经理解低 DO 的生态后果。
- 更新并运行全部测试与生产构建。
- 完成后启动本地预览服务，汇报修改文件、测试结果和 iPad 访问地址。

当前验证基线：25 个测试文件、145 项测试通过，生产构建可通过。所有工作保持在本地，不推送或部署线上版本。
