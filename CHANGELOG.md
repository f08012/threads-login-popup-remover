# Changelog

格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/)。

## [4.3.3]

第一個公開發布的版本。4.2.x～4.3.2 的細部修改沒有留下紀錄，以下是相對於 4.1.0 的整體變化。

### Added
- 移除仍然攔截滑鼠的全螢幕透明遮罩（在畫面中央取樣偵測）
- 移除 `#scrollview` 外層的 `inert`、`aria-hidden` 屬性，恢復點擊
- 恢復右側捲動條
- 支援 threads.com 與 threads.net 兩個網域

### Changed
- 不再自己接管滾輪與鍵盤事件，改為恢復網頁原生的捲動
- 登入彈窗改為比對彈窗文字辨識，並連同全螢幕外層容器一起隱藏
- 頁面變化以 `requestAnimationFrame` 合併處理；沒偵測到登入彈窗時不做任何修改

### Known Issues
- 首頁動態未登入時會一直停在讀取（伺服器端限制）
- 搜尋結果能否無限捲動尚未確認

## [4.1.0]

### Added
- 背景遮罩透明化：辨識全螢幕固定定位的遮罩元素，將背景色設為透明，恢復畫面亮度

## [4.0.0]

### Changed
- 捲動目標由 `window` 改為 Threads 實際的捲動容器 `div#scrollview`

### Fixed
- 滑鼠滾輪與鍵盤上下方向鍵恢復正常捲動

### Known Issues
- 彈窗消失後背景仍然變暗

## [3.0.0]

### Changed
- 主動接管滑鼠滾輪與鍵盤方向鍵事件，以 `window.scrollBy` 捲動

### Known Issues
- `window.scrollBy` 無效，只有 Page Down 可以捲動

## [2.0.0]

### Changed
- 嘗試解除 CSS 捲動鎖定與事件攔截

### Known Issues
- 仍然無法正常捲動

## [1.0.0]

### Added
- 自動隱藏「透過 Threads 暢所欲言」登入彈窗

### Known Issues
- 彈窗隱藏後頁面無法捲動
