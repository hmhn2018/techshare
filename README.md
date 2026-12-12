# TechShare

React + Vite と `json-server` を用いた技術記事共有アプリケーションです。

## 公開URL
- フロントエンド（Vercel）：`https://xxxx.vercel.app`（※デプロイ後に更新）
- バックエンドAPI（Render）：`https://xxxx.onrender.com`（※デプロイ後に更新）
- 要件定義メモ：`docs/requirements.md`

## 使用技術
- フロントエンド：React, Vite, React Router (`react-router-dom`), `react-markdown`
- バックエンド（モックAPI）：`json-server`
- 開発環境：Docker (`node:26-slim`)

## ローカル起動手順
1. バックエンド（`json-server`）の起動（`Techshare` ディレクトリ）
   ```bash
   npx json-server --watch db.json --host 0.0.0.0 --port 3000
   