# 5年後の自分への手紙 📮

手紙の画像をアップロードすると、AI が文字を読み取り、5年後の自分からの返信を生成するウェブアプリケーションです。

## 機能

- 手書きの手紙画像を OCR で読み取り
- GPT-4o による高精度な文字認識
- 5年後の自分からの温かい返信を自動生成
- ドラッグ＆ドロップ対応の直感的な UI

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.example` をコピーして `.env` を作成し、OpenAI API キーを設定します。

```bash
cp .env.example .env
```

`.env` ファイルを編集:

```
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. サーバーの起動

```bash
npm start
```

ブラウザで http://localhost:3000 にアクセスしてください。

## 使い方

1. 「5年後の自分への手紙」を書いた紙を写真に撮る
2. ウェブサイトに画像をアップロード
3. 「5年後の自分に届ける」ボタンをクリック
4. AI が手紙を読み取り、5年後の自分からの返信を生成

## 技術スタック

- **フロントエンド**: HTML, CSS, JavaScript
- **バックエンド**: Node.js, Express
- **AI**: OpenAI GPT-4o (Vision API)

## 対応画像形式

- JPEG
- PNG
- GIF
- WEBP
- 最大ファイルサイズ: 10MB

## ライセンス

MIT
