# mx-aguinaldo-vac 接手紀錄

## 專案定位與地區標記
- **產品名稱**：MX Aguinaldo & Vacaciones（中文：墨西哥年終獎金與新制年假）
- **Slug / Repo**：`mx-aguinaldo-vac` / `peterkuo/mx-aguinaldo-vac`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`MX`**（`index.html` 標註 `data-region="MX"`，公開清單標記 `data-region="MX"`）。
- **語系政策**：Beta 期產品內文 UI 提供 `es` + `en`（`APP_LANGS = ['es', 'en']`，其餘首選語系回退 `en`）；`#language` 依 R127 收折進「？」彈窗頂端；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附墨西哥地區標示（轉正式版前依 `languages.md` 補齊 18 語系 UI）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 核心功能與法規常數（`calc.js`）
- **`LAW_META`（R130 / R196）**：`region: 'MX'`、`taxYear: '2025-2026'`、`effectiveFrom: '2025-02-01'`、`reviewDue: '2027-02-01'`、`authority: 'STPS (LFT Art. 76, 80, 87) · INEGI (UMA) · SAT (LISR Art. 93 XIV)'`、`officialUrl: 'https://www.inegi.org.mx/temas/uma/'`。超過 `reviewDue` 自動顯示低調黃色警示條 `#lawReviewBanner` 且保持開放試算。
- **Aguinaldo（LFT Art. 87 + LISR Art. 93 XIV）**：法定最低 15 天（支援 20 / 30 / 自訂天數），整數 centavos 精算，免稅上限 **30 UMA**（2026 年 `$117.31/日` → `$3,519.30`；2025 年 `$113.14/日` → `$3,394.20`），超出部分計入 ISR 應稅基數，確保 `exempt + taxable === gross`。
- **Vacaciones Dignas & Prima Vacacional（LFT Art. 76, 78, 80）**：第 1 年 12 天、每年 +2 天至第 5 年 20 天、第 6 年起每 5 年 +2 天（6–10 年 22 天…）；25% 法定最低 Prima Vacacional（支援 50% / 100% / 自訂%），免稅上限 **15 UMA**（2026 年 `$1,759.65`；2025 年 `$1,697.10`）。
- **比例天數（`Date.UTC()`）**：預設收折的「比例日期與例外」區塊（或選 `< 1 yr` 自動展開）支援中途到職／離職（*finiquito*）以 `Date.UTC()` 計算全年實際工作天數比例，免疫 DST ±1 天誤差。
- **雙導流與輸出**：`#moreApps` 只放「？」彈窗底部；`#share` 依 R053 放「？」彈窗頂端；主畫面提供 Copy Summary（含 `execCommand` 回退）、Print A4 PDF（`@media print` + `@media screen` 版 R105）、Sample／Reset（含 `popover="manual"` 3.6s Undo Toast）。

## 獨立唯讀評審團 2.1 驗收紀錄
- **第一輪（87 / 100）**：指出手機 `390×844` `Calculator` 分頁結果卡落於摺線下方（P1），以及自訂天數/百分比格缺單位標記與桌機 4 欄按鈕換行不均（P2）。
- **第二輪複驗（93 / 100，零 P0 / 零 P1，放行出廠）**：已於 `@media (max-width: 959px)` 將 `#heroCard` 置頂為緊湊即時結果條（`mobileCalc shRatio=1.13`）、補齊 `d` / `%` 虛線自訂格與對稱 2×2 操作列，並在最終微調 `.grid-2` `align-items: end` 對齊下拉選單後複跑全套硬防線通過。

## 品質閘門實測紀錄
- `node tools/icons.mjs`：PASS（產出 180 / 192 / 512 自訂行事曆太陽圖示 PNG）
- `node tools/prepare-preview.mjs`：PASS（`v001`，建置 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（涵蓋 `LAW_META`、`reviewDue`、Vacaciones Dignas 級距、30/15 UMA 2025–2026 免稅額、整數 centavos 守恆、`Date.UTC()` 比例天數、`es`+`en` 語系回退、18 語 `directory-names.json`、離線白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs mx-aguinaldo-vac --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs mx-aguinaldo-vac`：PASS（8/8 gates）
- 無頭 Edge 實機量測：`desktop 1280×800` `shRatio=1.09`、`mobile 390×844` `shRatio=1.13`（`headerH=44px`、0 小按鈕、0 水平溢位、0 console/pageerror）。

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機 Git**：已初始化 `main` 分支並完成乾淨本機提交（`v001 · Beta`）。
- **待辦（GH 單線解耦）**：**待 GH 發布員統一建倉（`peterkuo/mx-aguinaldo-vac`，Public）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標註 `data-region="MX"`、`Beta` 標籤）**。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/mx-aguinaldo-vac/`
- **Local 測試清單**：已透過 `catalog.mjs --add mx-aguinaldo-vac "MX Aguinaldo & Vacaciones"` 登記。

## 公開清單 18 語系一句話自然簡介草稿（R040，附 Mexico 地區標示）
- `en`: Calculate Mexico statutory Aguinaldo (min 15 days, 30 UMA exempt), Vacaciones Dignas (12+ days), and 25% Prima Vacacional offline.
- `zh-TW`: 離線試算墨西哥法定年終獎金 Aguinaldo（30 UMA 免稅）、新制年假天數與 25% 休假津貼（僅適用墨西哥）。
- `zh-CN`: 离线试算墨西哥法定年终奖金 Aguinaldo（30 UMA 免税）、新制年假天数与 25% 休假津贴（仅适用墨西哥）。
- `ja`: メキシコ労働法に基づく賞与アギナルド（30 UMA非課税）・新有給休暇・25%休暇手当をオフライン試算。
- `ko`: 멕시코 법정 아기날도(30 UMA 비과세), 신제 유급휴가(12일+) 및 25% 휴가수당을 오프라인으로 계산합니다.
- `es`: Calcula en México el aguinaldo (mín. 15 días, exento 30 UMA), Vacaciones Dignas (12+ días) y prima vacacional del 25% sin conexión.
- `pt`: Calcule offline benefícios trabalhistas do México: Aguinaldo (30 UMA isento), Vacaciones Dignas (12+ dias) e Prima de 25%.
- `fr`: Calculez hors ligne l'aguinaldo (exonéré 30 UMA), les congés Vacaciones Dignas et la prime de 25 % au Mexique.
- `de`: Berechnet offline mexikanisches Aguinaldo (30 UMA steuerfrei), Vacaciones Dignas (ab 12 Tagen) und 25 % Urlaubsgeld.
- `it`: Calcola offline Aguinaldo (esente 30 UMA), ferie Vacaciones Dignas (12+ giorni) e indennità del 25% per il Messico.
- `ru`: Офлайн-расчёт мексиканского агинальдо (льгота 30 UMA), отпуска Vacaciones Dignas (от 12 дней) и 25% отпускной премии.
- `tr`: Meksika yasal Aguinaldo ikramiyesi (30 UMA vergisiz), Vacaciones Dignas yıllık izni ve %25 tatil primini çevrimdışı hesaplayın.
- `ar`: احسب دون اتصال مكافأة نهاية العام (Aguinaldo) وإجازات Vacaciones Dignas وعلاوة 25% وفق قانون العمل المكسيكي.
- `hi`: मेक्सिको के कानूनी Aguinaldo (30 UMA कर-मुक्त), Vacaciones Dignas अवकाश और 25% अवकाश भत्ते की ऑफ़लाइन गणना करें।
- `bn`: মেক্সিকোর আইনি Aguinaldo (30 UMA করমুক্ত), Vacaciones Dignas ছুটি ও ২৫% ছুটি ভাতা অফলাইনে হিসাব করুন।
- `id`: Hitung offline tunjangan Aguinaldo (bebas pajak 30 UMA), cuti Vacaciones Dignas (12+ hari), dan premi 25% khusus Meksiko.
- `vi`: Tính ngoại tuyến thưởng Aguinaldo (miễn thuế 30 UMA), ngày phép Vacaciones Dignas và phụ cấp 25% theo luật Mexico.
- `th`: คำนวณโบนัส Aguinaldo (ยกเว้นภาษี 30 UMA) วันลาพักร้อน Vacaciones Dignas และเงินเพิ่ม 25% ของเม็กซิโกแบบออฟไลน์

## 已知限制與下一步
- 轉正式版（移除 `Beta`）前需補齊全 18 語系 UI（`locales.js`）與 5 角色 Persona QA。
- 待 GH 發布員排隊建倉、推送、啟用 Pages 並投遞 `directory-queue`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-28T01:06:55.471Z
- **GitHub 儲存庫**：https://github.com/peterkuo/mx-aguinaldo-vac（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/mx-aguinaldo-vac/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs mx-aguinaldo-vac --sync --queue` 投遞至 `webApps` 待合批收錄。
