require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const OpenAI = require('openai');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// OpenAI クライアントの初期化
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Multer設定（メモリストレージ）
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB制限
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('画像ファイル（JPEG, PNG, GIF, WEBP）のみアップロード可能です'), false);
    }
  },
});

// ミドルウェア
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// メインページ
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 手紙の画像を処理するAPI
app.post('/api/process-letter', upload.single('letter'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '画像ファイルがアップロードされていません' });
    }

    // 画像をBase64に変換
    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    console.log('画像を処理中...');

    // Step 1: GPT-4 Visionで手紙の文字を読み取る
    const ocrResponse = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `この画像は「5年後の自分への手紙」です。手書きの文字を正確に読み取って、そのまま文字起こししてください。読み取れない部分があれば[判読不能]と記載してください。余計な説明は不要です。手紙の内容のみを出力してください。`,
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_tokens: 2000,
    });

    const letterContent = ocrResponse.choices[0].message.content;
    console.log('手紙の内容を読み取りました');

    // Step 2: 5年後の自分からの返信を生成
    const replyResponse = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `あなたは5年後の自分です。過去の自分から手紙を受け取りました。
温かく、励ましながら、でも現実的で具体的な返信を書いてください。

返信のポイント：
- 5年前の自分の気持ちや悩みに共感する
- 5年間で成長したことを伝える（具体的すぎず、でも希望が持てる内容）
- 当時の不安や心配事について、優しくアドバイスする
- 未来は思っているより良くなることを伝える
- 最後に温かいメッセージで締めくくる

口調は親しみやすく、自分自身に話しかけるような文体で書いてください。
日本語で返信してください。`,
        },
        {
          role: 'user',
          content: `以下は5年前の自分からの手紙です。5年後の自分として返信を書いてください。\n\n---\n${letterContent}\n---`,
        },
      ],
      max_tokens: 2000,
    });

    const futureReply = replyResponse.choices[0].message.content;
    console.log('5年後からの返信を生成しました');

    res.json({
      success: true,
      letterContent: letterContent,
      futureReply: futureReply,
    });
  } catch (error) {
    console.error('エラー:', error);

    if (error.code === 'invalid_api_key') {
      return res.status(500).json({ error: 'OpenAI APIキーが無効です。.envファイルを確認してください。' });
    }

    res.status(500).json({
      error: '処理中にエラーが発生しました: ' + error.message
    });
  }
});

// サーバー起動
app.listen(PORT, () => {
  console.log(`🚀 サーバーが起動しました: http://localhost:${PORT}`);
  console.log('📝 5年後の自分への手紙を送信してみましょう！');
});
