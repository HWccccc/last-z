# Last Z 聯盟對決積分計算器

由原始 Excel V1 轉為可在手機與電腦使用的純前端網頁，保留週一至週六活動項目、預設加成，以及週五秒產訓練公式。

## 本機開啟

直接使用瀏覽器開啟 `index.html` 即可，不需要 Python 或其他後端服務。

## 部署 GitHub Pages

1. 在 GitHub 建立 `LastZ-Calculator` 公開儲存庫。
2. 將 `index.html`、`style.css`、`data.js`、`calculator.js`、`script.js` 上傳至儲存庫根目錄。
3. 在 `Settings` → `Pages` → `Build and deployment` 選擇 `Deploy from a branch`、`main`、`/(root)`，儲存。
4. 使用網址 `https://你的帳號.github.io/LastZ-Calculator/` 分享。

## 資料與計分

- 純 JavaScript 計分，無後端、無帳號與資料庫。
- 輸入數值存放於目前瀏覽器的 localStorage，不會同步到其他裝置。
- 有「重設全部資料」「清除此日輸入」「匯出目前日期 CSV」功能。
- 總分與單價保留 Excel 的 FLOOR 規則；每 1000、每 10 戰力、時間加速和週五秒產訓練依 Excel 公式處理。
- 若瀏覽器使用無痕模式或清除網站資料，先前輸入可能消失。

## 週六截圖版（2026-10-14）

週六有 33 個計分項目，預設所有積分 +335%、殺敵積分 +100%。截圖只列出加成後的實際分數，缺乏遊戲內未加成原始基分，因此網頁以截圖預設數字為精確基準；變更加成時按比例推算並取整。對決聯盟額外積分才套用殺敵加成；其他項目套用所有積分加成。
