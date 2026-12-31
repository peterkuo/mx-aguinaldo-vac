# mx-aguinaldo-vac 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `mx-aguinaldo-vac` 專案專屬知識（純標準 Markdown、隨專案 Git 保存；壓縮後 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 為在墨西哥工作的受薪族與人資／會計提供一款零上傳、離線可用的 **Mexico (`MX`) 法定年終獎金（Aguinaldo）與新制年假（Vacaciones Dignas）試算工具**，一次算清稅前金額、30/15 UMA ISR 免稅額與應稅基數。

### 🏛️ 不可動憲法原則
- **(A) 類墨西哥硬法規限定**：明確標註 `data-region="MX"` 與雙錨點免責三要素；所有金額以整數 centavos 計算、所有日期計算採 `Date.UTC()`。
- **跨年度開放原則（R130）**：`calc.js` 導出標準 `LAW_META`，超過 `reviewDue`（`2027-01-15`，對齊 `docs/LAW-SPEC.md`）時僅顯示低調黃色警示條提醒核對最新 INEGI UMA 公告，仍保持開放試算。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「真人比評審團更貴。減少真人的介入」——出廠前須在 AI 內部完成「硬防線全綠 ⇄ 獨立唯讀評審團 2.1 雙端截圖打分（≥ 90 分且零 P0/P1）」閉環。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- **為何區分「Vacaciones 休假日薪價值」與「總獎金發放額」**：墨西哥勞工法中，休假天數的日薪是員工休假期間照常領取的正常薪資，**只有 25% Prima Vacacional 與 Aguinaldo 是額外現金發放**（離職結算 *finiquito* 除外）。介面特別分開列示，避免員工誤以為休假薪資是額外雙倍發放。
- **為何同時內建 2026 與 2025 UMA**：INEGI 的 UMA 每年 2 月 1 日生效（2026 年為 `$117.31/日`、2025 年為 `$113.14/日`），保留年度切換可兼顧當年度發放與跨年補算核對。
- **為何 Beta 期只含 `[es, en]` 且收折 `#language`**：依 R127 與 `languages.md`，(A) 類 Beta 期豁免雙語，並將 `#language` 放入「？」彈窗頂端以守住手機 `390×844` 頂列單行 `44px`；轉正式版前須補齊 18 語 UI。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-28`｜手機端結果摘要置頂｜評審團 2.1 第一輪指出 `Calculator` 分頁結果卡原本在輸入區下方導致首屏無回饋（P1），故於 `@media (max-width: 959px)` 將 `.right-col` 設為 `display: contents` 並將 `#heroCard` `order: -1` 置頂為緊湊即時總額條（`shRatio` 從 1.57 降至 1.13），完整 4 格 KPI 留於 `Breakdown` 分頁。
- `2026-12-28`｜自訂格加單位提示｜為 `#aguiCustomInput` 與 `#primaCustomInput` 外框加上虛線邊框、隱藏原生 spin-button 並於右側顯示 `d` / `%` 單位，同時維持 R170 `minmax(0, 1fr)` 與 `size="1"`。

### 踩坑與解法（防重踩）
- `2026-12-28`｜`locales.js` 字串出現 `${uma}` 觸發 R149 報錯｜因為把 `$` 寫在 `{uma}` 左側形成 `${uma}`，被 `stability-lint` 判為混用 `${token}` 與 `{token}` 語法；改將貨幣符號 `$` 移至 `app.js` 傳入值組裝後即達 0 error / 0 warn。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- 不串接即時 SAT 稅表或計算全年度月薪 ISR 累進扣繳（專注 Aguinaldo 30 UMA 與 Prima 15 UMA 法定免稅／應稅拆解，避免過度膨脹且失焦）。

## 📥 第四層：近期討論收件區（待壓縮）

- `2027-01-01`｜A 軌 `calculator-kit` 同位取代（`v002`）：`calc.js` 改為極薄單引擎轉接器，所有金額／免稅／年資／日期區間改由 `tools/calculator-kit/descriptor.json` 編譯之 `calc-kit.js` + `calc-descriptor.js` 以 `BigInt HALF_UP` 執行，消除舊版 `Math.round` IEEE-754 半數捨入誤差（例如 `228755 * 33.3`、`178375 * 22.9`）與反轉日期靜默歸零問題。
- `2027-01-01`｜修復 `MX-AGUINALDO-VAC-P2-001`：切換 Monthly → Daily 檢視日薪時保留 `exactMonthly`（存於 `mx-aguinaldo-vac.state.v1` 且驗證一致），切回 Monthly 精準還原不失真，手動編輯／微調／預設鍵會清除。
- `2027-01-01`｜`style.css` R202 列印防護：將 `[hidden] { display: none !important; }` 移出 `@media screen` 並在 `@media print` 頂端保留（僅 `#printHeader` 顯式覆寫），達 `stability-lint --strict` 0 error / 0 warn。
