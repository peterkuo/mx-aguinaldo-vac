# mx-aguinaldo-vac 專案規則

此為獨立的 GitHub Pages Web App。先讀相鄰的 `../webapp-kit/NEW-APP-PLAYBOOK.md`、`../webapp-kit/languages.md`、`../webapp-kit/docs/KNOWLEDGE-CALC-FINANCE.md` 與本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`。無法存取共用庫時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。用繁體中文溝通。

## 本專案特有需求與類別歸屬

- **地區分類**：**(A) 類硬法規地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`MX`**（`index.html` 標註 `data-region="MX"`，公開清單標記 `data-region="MX"`）。
- **版本狀態**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。
- **語系政策（R127 / Beta 豁免）**：
  - Beta 期產品內文 UI 提供西班牙文（`es`）與英文（`en`），`locales.js` 明確宣告 `APP_LANGS = ['es', 'en']`；首選語系不支援時一律回退 `en`。
  - `#language` 收折於「？」說明彈窗頂端，不置於 `<header>`（維持手機頂列單行 ≤ 56px）。
  - `tools/directory-names.json` 已填齊全 18 語系簡短名稱並附墨西哥地區標示；摘除 `Beta` 轉正式版前必補齊全 18 語系 UI 與 5 角色 Persona QA。
- **法規常數與免責（R130 / R196）**：
  - `calc.js` 導出標準 `LAW_META`（`region: 'MX'`、`taxYear: '2025-2026'`、`effectiveFrom: '2025-02-01'`、`reviewDue: '2027-01-15'`、`authority`、`officialUrl`、`timeZone: 'America/Mexico_City'`）與 `isLawReviewDue()`；跨過 `reviewDue` 顯示低調黃色警示條 `#lawReviewBanner`，同時保持試算開放。
  - 所有金額運算一律以整數 centavos（1 MXN = 100 centavos）計算，日期天數一律採用 `Date.UTC()` 避免 DST ±1 天誤差。
  - 結果區旁與「？」說明彈窗皆齊備免責三要素（僅供本機試算參考／非正式法律或稅務意見／法規年度與主管機關來源）。
- **雙導流規則（R110 / R053）**：
  - `#moreApps`（`https://peterkuo.github.io/webApps/`）只放「？」彈窗底部；`#share` 收進「？」彈窗頂端（純個人薪資試算）。
- **驗證與發版命令**：
  - `node tools/icons.mjs`、`node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs . --strict`
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs .`
