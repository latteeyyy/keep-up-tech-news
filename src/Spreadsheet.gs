/**
 * スプレッドシートに今日の日付で新規レコードを追加
 *
 * シート構造:
 * | 日付 | 読了 | メモ |
 */
function addTodayRecord() {
  const config = getSpreadsheetConfig();
  const spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);

  let sheet = spreadsheet.getSheetByName(config.sheetName);

  // シートが存在しない場合は作成
  if (!sheet) {
    sheet = spreadsheet.insertSheet(config.sheetName);
    // ヘッダー行を追加
    sheet.appendRow(['日付', '読了', 'メモ']);
    // ヘッダーを太字にする
    const headerRange = sheet.getRange(1, 1, 1, 3);
    headerRange.setFontWeight('bold');
  }

  const today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');

  // 今日のレコードが既に存在するかチェック
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const dateCell = sheet.getRange(lastRow, 1).getValue();
    const lastDate = Utilities.formatDate(new Date(dateCell), 'Asia/Tokyo', 'yyyy-MM-dd');

    // 既に今日のレコードがある場合は何もしない
    if (lastDate === today) {
      Logger.log('今日のレコードは既に存在します');
      return;
    }
  }

  // 新規レコードを追加
  sheet.appendRow([
    today,
    '', // 読了フラグ (手動で入力)
    ''  // メモ (手動で入力)
  ]);

  Logger.log(`${today} のレコードを追加しました`);
}

/**
 * 指定日付の読了フラグを更新
 */
function markAsRead(date) {
  const config = getSpreadsheetConfig();
  const spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  const sheet = spreadsheet.getSheetByName(config.sheetName);

  if (!sheet) {
    Logger.log('シートが見つかりません');
    return false;
  }

  // 指定日付の行を検索
  const lastRow = sheet.getLastRow();
  for (let i = 2; i <= lastRow; i++) {
    const dateCell = sheet.getRange(i, 1).getValue();
    const rowDate = Utilities.formatDate(new Date(dateCell), 'Asia/Tokyo', 'yyyy-MM-dd');

    if (rowDate === date) {
      // 読了列（B列）に✓を記入
      sheet.getRange(i, 2).setValue('✓');
      Logger.log(`${date} の読了フラグを更新しました`);
      return true;
    }
  }

  Logger.log(`${date} のレコードが見つかりませんでした`);
  return false;
}

/**
 * スプレッドシートの初期化（ヘッダー行の作成）
 * 初回セットアップ時に手動で実行する関数
 */
function initializeSpreadsheet() {
  const config = getSpreadsheetConfig();
  const spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);

  let sheet = spreadsheet.getSheetByName(config.sheetName);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(config.sheetName);
    sheet.appendRow(['日付', '読了', 'メモ']);
    const headerRange = sheet.getRange(1, 1, 1, 3);
    headerRange.setFontWeight('bold');
    Logger.log('スプレッドシートを初期化しました');
  } else {
    Logger.log('シートは既に存在します');
  }
}

/**
 * ニュースサイトシートの初期化
 * 初回セットアップ時に手動で実行する関数
 *
 * シート構造:
 * | name | url |
 *
 * 既存のシートがある場合はスキップします（データの削除を防ぐため）
 */
function initializeNewsSitesSheet() {
  const config = getSpreadsheetConfig();
  const spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);

  // 既存のシートがあるかチェック
  let sheet = spreadsheet.getSheetByName('ニュースサイト');
  if (sheet) {
    Logger.log('「ニュースサイト」シートは既に存在します。スキップします。');
    return;
  }

  // 新しいシートを作成
  sheet = spreadsheet.insertSheet('ニュースサイト');

  // ヘッダー行を設定
  sheet.getRange(1, 1, 1, 2).setValues([['name', 'url']]);
  sheet.getRange(1, 1, 1, 2).setFontWeight('bold');

  // デフォルトデータを設定
  const defaultSites = [
    ['TechCrunch', 'https://techcrunch.com/'],
    ['Hacker News', 'https://news.ycombinator.com/'],
    ['The Verge', 'https://www.theverge.com/tech'],
    ['Ars Technica', 'https://arstechnica.com/'],
    ['Zenn', 'https://zenn.dev/'],
    ['Qiita', 'https://qiita.com/']
  ];

  sheet.getRange(2, 1, defaultSites.length, 2).setValues(defaultSites);

  // 列幅を調整
  sheet.setColumnWidth(1, 150); // name列
  sheet.setColumnWidth(2, 300); // url列

  Logger.log('「ニュースサイト」シートを初期化しました');
}
