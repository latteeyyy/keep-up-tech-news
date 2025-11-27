/**
 * ニュースサイト一覧をスプレッドシートから取得
 *
 * スプレッドシートの「ニュースサイト」シートから読み込みます
 * 1行目: ヘッダー (name, url)
 * 2行目以降: データ
 */
function getNewsSites() {
  const config = getSpreadsheetConfig();
  const spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  const sheet = spreadsheet.getSheetByName('ニュースサイト');

  if (!sheet) {
    throw new Error('「ニュースサイト」シートが見つかりません。initializeNewsSitesSheet()を実行してシートを作成してください。');
  }

  // 2行目から最終行までのデータを取得（1行目はヘッダー）
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    throw new Error('ニュースサイトのデータがありません。スプレッドシートの「ニュースサイト」シートにデータを追加してください。');
  }

  const data = sheet.getRange(2, 1, lastRow - 1, 2).getValues();

  // 配列を { name, url } オブジェクトの配列に変換
  return data
    .filter(row => row[0] && row[1]) // 空行をスキップ
    .map(row => ({
      name: row[0],
      url: row[1]
    }));
}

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
