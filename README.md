# 704 會考複習（已併入 706《會考衝刺本》，2026-12-22）

**這支 App 已下架。** 老闆決定同一種考試只留一支 App：704 的 2,247 題（105–114 年五科）在 706《會考衝刺本》全部都有（題目 id、官方答案逐題一致），706 另有 115 年、全國答對率、每日題單、觀念闖關、印考卷。新網址：https://cap-sprint.pages.dev/（專案 `D:\App專案\02_其他App\706_會考複習`）。

## 現在這個網址是什麼

兩個網址（https://fullmodel-star.github.io/cap-review/ 與英語合併站 https://ridgeline-english.pages.dev/cap-review/）都換成**搬家頁**（同一份檔，不寫死來源網域）：

1. 讀出這個網址瀏覽器裡的舊紀錄：IndexedDB `capReviewDB`／`progress`（704 從來沒有用 localStorage／sessionStorage 存東西）。沒有舊資料庫時不會建一個空的。
2. 有紀錄 → 顯示「按一下，把你的 N 題紀錄帶過去」（寫過／錯題／已畢業，算法跟 706 一致），按鈕連到 `https://cap-sprint.pages.dev/#import=<資料>`；另有「不帶紀錄，直接前往」。
3. 確定沒紀錄（沒有舊資料庫或 0 筆）→ 說明後 6 秒自動轉到 706。**讀取失敗**（IndexedDB 打不開、被擋、讀取出錯）不當成 0 筆：顯示「這次讀不到…紀錄還在」＋「再讀一次」，不自動轉走（v26）。
4. 資料格式：`z1.`＋base64url(deflate-raw(JSON))，瀏覽器不支援 CompressionStream、或建立壓縮器時出錯（v26 補）都改 `j1.`＋base64url(JSON)。每題只帶 6 欄：`[題目id, 連對 streak, 畢業狀態(0 未畢業／1 mastered 維持期／2 retired), 下次複習日 YYYY-MM-DD, reviewCount, wrongCount]`；`maint`、`lapses`、`leech` 不帶（706 沒有對應欄位）。轉換、合併、重複匯入規則見 706 README「從 704 匯入」。2,000 題實測網址約 13 KB。
5. 搬家頁不改動舊紀錄（IndexedDB 原封不動，按幾次都可以）。

## Service worker

`sw.js` 換成搬家頁版（cache `cap704-v26-moved`）：搬家頁本身（`./`）一定要快取成功才接手、才清舊版，失敗就不安裝、舊版留著下次再試；圖示等其他檔各自盡量快取，缺一個不影響（v26）。裝好直接接手（skipWaiting＋clients.claim），刪掉 `cap704-*` 舊快取、共用 `rl-fresh` 快取只刪本 App 範圍（scope）底下的項目（github.io 與合併站都是多支 App 共用網域，不能刪別支的快取），只快取搬家頁本身、一律先抓網路。已安裝的舊 PWA：舊 sw 的導覽本來就是先抓網路（RL_FRESH），打開就拿到搬家頁，新 sw 隨即接手並重新整理。

## 留下的檔案

`index.html`（搬家頁）、`sw.js`、`manifest.json`（名稱改「會考複習（已升級為會考衝刺本）」）、icon 五檔、`og-cap-review.png`、`ridgeline-ui.css`、`rl-mark-denali-white.png`、`brand.config.json`、本 README、更新記錄.md。

舊程式、題庫 `data/`、題圖 `assets/`、`_pipeline/`、`_tools/`、`vendor/` 已 git rm（2026-12-22）；要查舊版看 git 歷史，下架前最後一版是 commit `db22c38`（`git show db22c38:index.html`、`git checkout db22c38 -- assets`）。本機沒進版控的抽題中間檔 `_pipeline/extracted/`（89 檔）搬到 `706_會考複習/_pipeline/from704/extracted/` 保存。

## 部署

push 到 `main` 即由 GitHub Pages 部署（repo `fullmodel-star/cap-review`）。合併站 ridgeline-english.pages.dev/cap-review/ 由主控統一上傳。品牌檢核：`python 04_管理工具/02_部署前檢查/品牌檢核.py 704_會考複習 --slug cap-review`（在 02_其他App 下執行）0 FAIL。
