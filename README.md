# 料理記録 Web アプリ（簡易）

このプロジェクトは、作った人と食べた人の入力画面を分けて記録する簡易的な Web アプリです。

特徴:
- 作った人: 作成日・料理名・食材・コメントを入力
- 食べた人: 評価（1-5）とコメントを複数入力可能
- データは SQLite (Prisma) に保存
- Better Auth を使ったメール/パスワード認証の導入準備

セットアップ手順（Windows PowerShell）:

```powershell
# 依存関係インストール（既に実行済みであれば不要）
npm install

# Prisma クライアント生成
npm run prisma:generate

# Prisma スキーマを DB に反映
npm run prisma:push

# サーバー起動
npm start
```

初回実行時の注意:
- `.env` の `BETTER_AUTH_SECRET` はランダムな値に置き換えてください。
- Better Auth のテーブル作成は `npx @better-auth/cli generate` 等を利用してからマイグレーションを行うとよいです（ドキュメント参照）。

ルート:
- `/` : 料理一覧
- `/maker` : 作った人の入力画面
- `/dish/:id` : 料理詳細 + 食べた人の入力
- `/api/auth/*` : Better Auth ハンドラ（サインアップ/ログインなど）
