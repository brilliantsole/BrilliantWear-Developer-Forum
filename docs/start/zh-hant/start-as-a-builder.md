---
title: 如果你要在 BrilliantWear 上開發，從這裡開始
audience: [build, ai]
product: platform
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/start/start-as-a-builder.md
  - docs/start/what-you-need.md
  - docs/developers/register-an-app.md
  - docs/developers/quickstart-web-bluetooth.md
  - docs/privacy/what-apps-can-see.md
---

# 如果你要在 BrilliantWear 上開發，從這裡開始

各步驟的詳細指南目前只有英文版。

建立帳號，在**設定**（Settings）中開啟**開發者模式**（Developer mode），註冊一個 App 以取得 API 金鑰，其餘內容請閱讀開發者頁面。

## 開始之前

- 請先閱讀[使用 BrilliantWear 需要準備什麼](what-you-need.md)。連接裝置需要 Windows 或 Mac 筆電或桌機上的 Chrome。
- 閱讀 API 文件不一定需要裝置。若要讀取真實資料，就需要裝置。

## 步驟

1. [Create a BrilliantWear account](../../guides/portal/create-an-account.md)。
2. 在入口網站中開啟**設定**，並開啟**開發者模式**。它的說明是：「顯示「開發者」分頁：應用程式註冊、API 金鑰、Webhook。」
3. [Set up your first device](../../guides/portal/set-up-a-device.md) 並 [make a recording](../../guides/portal/make-a-recording.md)，這樣你就有真實資料可以透過 API 讀回來。
4. 閱讀 [Get first data over Web Bluetooth](../../developers/quickstart-web-bluetooth.md)，在你自己的頁面看到裝置的資料。
5. [Register an app](../../developers/register-an-app.md) 以取得你的金鑰。
6. 閱讀 App 可以收到什麼，以及 App 提出要求時使用者會看到什麼：[What apps can see](../../privacy/what-apps-can-see.md)。

## 結果

你的帳號有**開發者**分頁、一個已註冊的 App、一筆可讀回的錄製，以及你的 App 會請使用者核准的權限清單。

## 如果無法運作

- **看不到「開發者」分頁：** 請確認**設定**中的**開發者模式**已開啟，然後重新載入入口網站。
- **藍牙無法使用：** [The browser cannot use Bluetooth](../../troubleshooting/bluetooth-unavailable.md)。
- **頁面沒有回答的問題：** 請到本儲存庫的 Discussions 的 Developers 分類提問。請說明你執行了什麼，以及你看到什麼。

## 相關頁面

- [Insoles and Sense at a glance](../../guides/devices/insole-and-sense-at-a-glance.md)
- [Read pressure values](../../guides/devices/read-pressure-values.md)
- [如果你要穿戴 BrilliantWear，從這裡開始](start-as-a-wearer.md)
