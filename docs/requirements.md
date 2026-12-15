# TechShare 要件定義メモ

## 1. 概要
技術記事の閲覧・検索・投稿・編集・削除を行えるWebアプリケーション。

## 2. 機能一覧
- **記事一覧（`/`）**：投稿された記事のカード形式での一覧表示
- **記事検索（`/`）**：タイトル・本文を対象としたキーワード検索
- **記事詳細（`/articles/:id`）**：記事全文のMarkdown表示、投稿者・作成日の表示、ログイン時の編集・削除操作
- **記事作成（`/create`）**：ログイン時の新規記事投稿（タイトル・Markdown本文）
- **記事編集（`/edit/:id`）**：ログイン時の既存記事更新
- **ログイン状態切り替え**：ヘッダーからのログイン／ログアウト切り替え（ログイン中のみ投稿・編集・削除が可能）

## 3. データ項目（`articles`）
| 項目名 | 型 | 説明 | 例 |
| :--- | :--- | :--- | :--- |
| `id` | string / number | 記事の一意識別子 | `"1"` |
| `title` | string | 記事タイトル | `"React Hooksを完全に理解する"` |
| `content` | string | 記事本文（Markdown形式） | `"## useStateとは..."` |
| `author` | string | 投稿者名 | `"テック太郎"` |
| `createdAt` | string | 作成日（YYYY-MM-DD） | `"2026-05-14"` |

## 4. APIエンドポイント案（REST / json-server）
- `GET /articles`：記事一覧の取得
- `GET /articles/:id`：指定IDの記事取得
- `POST /articles`：新規記事の作成
- `PUT /articles/:id`：指定IDの記事更新
- `DELETE /articles/:id`：指定IDの記事削除