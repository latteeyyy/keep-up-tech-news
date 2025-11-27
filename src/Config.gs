/**
 * ニュースサイト一覧
 *
 * このリストを編集して、通知したいニュースサイトを追加・変更できます
 */
const NEWS_SITES = [
  {
    name: 'TechCrunch',
    url: 'https://techcrunch.com/'
  },
  {
    name: 'Hacker News',
    url: 'https://news.ycombinator.com/'
  },
  {
    name: 'The Verge',
    url: 'https://www.theverge.com/tech'
  },
  {
    name: 'Ars Technica',
    url: 'https://arstechnica.com/'
  },
  {
    name: 'Zenn',
    url: 'https://zenn.dev/'
  },
  {
    name: 'Qiita',
    url: 'https://qiita.com/'
  }
];

/**
 * スプレッドシート設定を取得
 */
function getSpreadsheetConfig() {
  const spreadsheetId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');

  if (!spreadsheetId) {
    throw new Error('SPREADSHEET_ID が設定されていません。スクリプトプロパティで設定してください。');
  }

  return {
    spreadsheetId,
    sheetName: 'ReadLog'
  };
}

/**
 * Slack Bot Tokenを取得
 */
function getSlackBotToken() {
  const botToken = PropertiesService.getScriptProperties().getProperty('SLACK_BOT_TOKEN');

  if (!botToken) {
    throw new Error('SLACK_BOT_TOKEN が設定されていません。スクリプトプロパティで設定してください。');
  }

  return botToken;
}

/**
 * Slack Channel IDを取得
 */
function getSlackChannelId() {
  const channelId = PropertiesService.getScriptProperties().getProperty('SLACK_CHANNEL_ID');

  if (!channelId) {
    throw new Error('SLACK_CHANNEL_ID が設定されていません。スクリプトプロパティで設定してください。');
  }

  return channelId;
}
