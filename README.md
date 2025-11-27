# Tech News Notifier

毎朝指定した時刻に、技術ニュースサイトの一覧をSlackに通知し、読了状況をGoogleスプレッドシートで管理するシステムです。

## 機能

- 📰 指定したニュースサイト一覧を毎朝Slackに通知
- ✅ Slack上のボタンクリックで読了チェック（インタラクティブ対応）
- 📊 読了状況を自動的にスプレッドシートに記録
- 🔧 ニュースサイト一覧は簡単に差し替え可能
- ⏰ 通知時刻はトリガーで設定可能（デフォルト: 毎朝8時）

## プロジェクト構成

```
keep-up-tech-news/
├── src/
│   ├── main.ts          # メイン処理（トリガー関数）
│   ├── config.ts        # 設定（ニュースサイト一覧など）
│   ├── slack.ts         # Slack通知処理（Block Kit対応）
│   ├── spreadsheet.ts   # スプレッドシート操作
│   ├── webhook.ts       # Slackイベント受信処理
│   └── types.ts         # TypeScript型定義
├── .clasp.json          # claspプロジェクト設定（要作成）
├── appsscript.json      # GASマニフェスト
└── package.json         # npm依存関係
```

## 事前準備

### 1. Slackアプリの作成と設定

#### 1-1. Slackアプリの作成

1. [Slack API](https://api.slack.com/apps) にアクセス
2. 「Create New App」→「From scratch」を選択
3. App Name: `Tech News Notifier`（任意）
4. ワークスペースを選択して作成

#### 1-2. Bot Token Scopesの設定

1. 「OAuth & Permissions」メニューを開く
2. 「Scopes」→「Bot Token Scopes」で以下を追加:
   - `chat:write` - メッセージ送信権限
   - `chat:write.public` - パブリックチャンネルへの投稿権限
3. 「Install to Workspace」でアプリをインストール
4. **Bot User OAuth Token**（`xoxb-` で始まる）をコピーして控えておく

#### 1-3. 通知先チャンネルIDの取得

1. Slackで通知先チャンネルを開く
2. チャンネル名をクリック→「その他」→「チャンネルの詳細を表示」
3. 一番下の「チャンネルID」をコピーして控えておく

#### 1-4. Interactive Componentsの設定（後で行う）

後述のGAS Web AppデプロイでURLを取得後、以下を設定します:
1. 「Interactivity & Shortcuts」メニューを開く
2. 「Interactivity」をオンにする
3. Request URL: GASのWeb App URLを設定（後で取得）

### 2. Google Apps Script APIの有効化

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. プロジェクトを選択または新規作成
3. 「APIとサービス」→「ライブラリ」から「Google Apps Script API」を検索して有効化

### 3. Googleスプレッドシートの作成

1. [Google Spreadsheet](https://docs.google.com/spreadsheets/) で新規スプレッドシートを作成
2. スプレッドシートのIDをURLから取得（例: `https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit` の `{SPREADSHEET_ID}` 部分）

### 4. claspのインストールとログイン

```bash
# claspをグローバルインストール
npm install -g @google/clasp

# Googleアカウントでログイン
clasp login
```

## セットアップ手順

### 1. 依存関係のインストール

```bash
npm install
```

### 2. claspプロジェクトの作成

```bash
# 新規GASプロジェクトを作成
clasp create --type standalone --title "Tech News Notifier"

# .clasp.jsonが自動生成されます
```

### 3. スクリプトプロパティの設定

```bash
# GASエディタを開く
clasp open
```

GASエディタで:
1. 「プロジェクトの設定」→「スクリプトプロパティ」を開く
2. 以下のプロパティを追加:
   - `SLACK_BOT_TOKEN`: Slack Bot User OAuth Token（`xoxb-` で始まる）
   - `SLACK_CHANNEL_ID`: 通知先チャンネルID
   - `SPREADSHEET_ID`: スプレッドシートID

### 4. コードのデプロイ

```bash
# コードをGASにプッシュ
npm run push
```

### 5. Web Appとしてデプロイ

GASエディタで:
1. 「デプロイ」→「新しいデプロイ」をクリック
2. 種類: 「ウェブアプリ」を選択
3. 設定:
   - 説明: 任意（例: `v1.0`）
   - 次のユーザーとして実行: 「自分」
   - アクセスできるユーザー: 「全員」
4. 「デプロイ」をクリック
5. **Web App URL**をコピーして控えておく

### 6. Slack Interactive ComponentsのRequest URL設定

1. [Slack API](https://api.slack.com/apps) の該当アプリを開く
2. 「Interactivity & Shortcuts」メニューを開く
3. 「Interactivity」をオンにする
4. Request URL: 手順5で取得したWeb App URLを設定
5. 「Save Changes」をクリック

### 7. スプレッドシートの初期化（初回のみ）

GASエディタで `initializeSpreadsheet` 関数を実行して、スプレッドシートにヘッダー行を作成します。

### 8. トリガーの設定

GASエディタで:
1. 「トリガー」→「トリガーを追加」をクリック
2. 以下の設定を行う:
   - 実行する関数: `sendDailyNews`
   - イベントのソース: `時間主導型`
   - 時間ベースのトリガーのタイプ: `日付ベースのタイマー`
   - 時刻: `午前8時～9時`

### 9. 動作テスト

GASエディタで `testSendNews` 関数を実行して、正しく動作するか確認します。

## ニュースサイト一覧のカスタマイズ

`src/config.ts` の `NEWS_SITES` 配列を編集することで、通知するニュースサイトを変更できます:

```typescript
export const NEWS_SITES: NewsSite[] = [
  {
    name: 'TechCrunch',
    url: 'https://techcrunch.com/'
  },
  {
    name: 'Hacker News',
    url: 'https://news.ycombinator.com/'
  },
  // 追加したいサイトをここに記述
];
```

変更後は `npm run push` でデプロイしてください。

## スプレッドシートの構造

| 日付 | 読了 | メモ |
|------|------|------|
| 2025-01-15 | ✓ | 面白い記事があった |
| 2025-01-16 |  |  |

- **日付**: 自動記録（毎朝トリガー実行時）
- **読了**: Slackのボタンクリックで自動記録（✓）
- **メモ**: 任意のメモを手動記入可能

## 使い方

1. 毎朝8時にSlackに通知が届きます
2. ニュースサイトをチェック
3. 全部読み終わったら「✅ 読了をチェック」ボタンをクリック
4. スプレッドシートに自動的に読了フラグ（✓）が記録されます

## トラブルシューティング

### Slackに通知が届かない

- Bot Tokenが正しく設定されているか確認（`xoxb-` で始まる）
- スクリプトプロパティの `SLACK_BOT_TOKEN` と `SLACK_CHANNEL_ID` を再確認
- Slackアプリがワークスペースにインストールされているか確認
- Bot Token Scopesで `chat:write` と `chat:write.public` が追加されているか確認

### スプレッドシートにレコードが追加されない

- スプレッドシートIDが正しく設定されているか確認
- スプレッドシートの権限を確認（GASからアクセス可能か）

### ボタンを押しても読了チェックがつかない

- Web Appが正しくデプロイされているか確認
- SlackのInteractive ComponentsのRequest URLが正しく設定されているか確認
- GASの実行ログ（`Logger.log`）でエラーを確認

### トリガーが実行されない

- GASエディタの「実行数」から実行履歴を確認
- エラーログを確認して原因を特定

## ライセンス

MIT
