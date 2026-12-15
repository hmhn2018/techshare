# TechShare

React + Vite と json-server を用いた技術記事共有アプリケーションです。

記事の一覧表示やキーワード検索、Markdown形式での
記事作成・編集・削除、ログイン状態に応じた画面制御を行えます。

## アプリの概要

* 技術記事のカード一覧表示と、タイトル・本文を対象としたキーワード検索（大文字・小文字を区別せず、0件時は「記事が見つかりません」を表示）

* 記事詳細ページでの Markdown 整形表示

* ログイン／ログアウトの切り替えと、投稿者本人への編集・削除ボタン制御（未ログインで `/create` にアクセスした場合はトップページへリダイレクト）

* 記事の新規作成・編集・削除

## 技術スタックと選んだ理由

* **React / Vite**：コンポーネントごとに画面や状態を整理しやすく、開発時の反映が速いため採用しました。

* **React Router (react-router-dom)**：一覧・詳細・作成・編集などの画面遷移を扱うために使用しました。

* **react-markdown**：記事本文やプレビュー画面で Markdown 記法を安全に表示するために導入しました。

* **json-server**：ローカル開発時に手軽に REST API の動作確認を行うために使いました。

* **Vercel / Render**：フロントエンドとバックエンド API をそれぞれ公開し、本番環境での動作を確認するために利用しました。

* **Docker (node:26-slim)**：開発環境をそろえて動かせるようにするために利用しました。

## 工夫した点・難しかった点

* **実行環境やコマンドの切り分け**：普段使っている環境とコマンドを実行する場所の違いによって、思った通りに動かなかったり、npm コマンドが見つからなかったりと、まずは「どこで何を実行しているか」を切り分けるところからつまずく場面がありました。コンテナの中に入って確認したり、ディレクトリ位置を確かめたりしながら一つずつ進めることで落ち着いて対処できるようになりました。

* **公開環境（Vercel・Render）との連携や設定確認**：ローカルで動くことと、外部公開環境でつながり、再読み込みや更新まで問題なく動くことの間には確認すべきポイントが多く、設定や反映状況を見直しながら少しずつ形にしていきました。

* **Markdown プレビューの IME 対応**：記事投稿時のプレビュー表示で日本語入力の変換中に挙動が不安定だったので、変換確定に合わせて反映されるよう調整しました。

* **アクセス制御とルーティング**：未ログイン状態で `/create` を開いたときにトップページへ戻す処理や、Vercel 上で直接 URL にアクセスしたときに 404 にならないようリライト設定を行うのに苦労しました。


## デモURL

* フロントエンド（Vercel）：[https://techshare-five.vercel.app](https://techshare-five.vercel.app)

* バックエンドAPI（Render）：https://techshare-5nsd.onrender.com 

（記事一覧エンドポイント例: [https://techshare-5nsd.onrender.com/articles](https://techshare-5nsd.onrender.com/articles)）

* 要件定義メモ：`docs/requirements.md`

## ローカルでの起動手順

1. リポジトリのクローンと移動

   `git clone https://github.com/hmrhn2018/techshare.git`

   `cd Techshare`

2. バックエンド（json-server）の起動（techshare ディレクトリ）

   `npx json-server --watch db.json --host 0.0.0.0 --port 3000`

3. フロントエンドの起動（別ターミナルで frontend ディレクトリへ移動）

   `cd frontend`

   `npm install`

   `npm run dev`

   ※ .envに `VITE_API_URL=http://localhost:3000` を設定したうえで、ブラウザで表示されるローカル URL（例: `http://localhost:5173`）にアクセスしてください。