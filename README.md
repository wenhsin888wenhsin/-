# 會議室與簡報室預約系統 (Meeting & Briefing Room Reservation System)

這是一個為組織內部設計的空間預約系統，供同仁在單一且直覺的介面中，預約並管理「會議室」與「簡報室」。

## 核心特色 (Core Features)

1. **雙空間視覺識別**：
   - **會議室 (Meeting Room)**：主題色為**靛紫色 (Indigo)**，提供穩定、專注的商務會議氛圍。
   - **簡報室 (Briefing Room)**：主題色為**翡翠綠 (Emerald)**，提供開放、創意、高互動的簡報與教育訓練氛圍。
   - 切換空間時，系統背景、按鈕及行事曆主題將自動平滑過渡。

2. **直覺的行事曆整合 (FullCalendar v6)**：
   - 支援「日/週/月」三種檢視視角。
   - 直觀顯示已佔用時段與預約單位（例如：「14:00 - 15:30 研發部」）。
   - 點擊空白時段可直接觸發預約彈窗並預填時間。

3. **智慧衝突防制 (Conflict Prevention)**：
   - 即時檢查預約時段是否與現有預約重疊。若有衝突，將發出清晰的錯誤提示並阻止提交。
   - 限制預約日期不得為過去時間。

4. **PIN 碼安全機制**：
   - 預約時會產生一組 4 位數 PIN 碼（亦可自行修改）。
   - 非管理員（一般模式）修改或取消預約時，必須輸入該筆預約的 PIN 碼進行驗證。
   - 頂部導覽提供「管理員模式」開關，切換後可免 PIN 碼管理所有預約。

5. **即時通知模擬器 (Slack & Email Simulator)**：
   - 位於側邊欄，即時展示當前預約的新增、修改與取消所產生的通知 Log，模擬整合流程。

6. **深淺色主題切換 (Dark/Light Mode)**：
   - 支援一鍵切換深色與淺色模式，符合現代系統設計美學。

---

## 技術架構 (Tech Stack)

- **前端核心**：HTML5, CSS3, ES6 JavaScript (Vanilla)
- **外部套件**：
  - **FullCalendar v6** (經由 CDN 載入，用於呈現行事曆看板)
  - **Lucide Icons** (經由 CDN 載入，用於精緻圖示呈現)
- **資料儲存**：瀏覽器 `localStorage`
- **資料庫欄位設計 (`reservations`)**：
  - `id`: 唯一識別碼 (時間戳記或自增)
  - `room_type`: 空間類型 (`meeting_room` 或 `briefing_room`)
  - `department`: 預約單位 (如: 財務部)
  - `reserve_date`: 預約日期 (YYYY-MM-DD)
  - `start_time`: 開始時間 (HH:MM)
  - `end_time`: 結束時間 (HH:MM)
  - `purpose`: 預約事由 / 備註 (選填)
  - `pin`: 安全密碼 (4 位數)
  - `created_at`: 建立時間戳記

---

## 啟動與測試方式 (How to Run)

由於本系統為純前端單頁應用程式 (SPA)，可以直接雙擊打開 `index.html` 進行預覽，或者在專案根目錄下使用任何靜態伺服器開啟以獲得更好的模組載入體驗：

```bash
# 使用 npx 啟動靜態伺服器 (推薦)
npx -y http-server . -p 8080
```
瀏覽網址：[http://localhost:8080](http://localhost:8080)
