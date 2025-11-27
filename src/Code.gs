/**
 * 毎朝実行されるメイン関数
 *
 * 以下の処理を実行します:
 * 1. ニュースサイト一覧をSlackに送信
 * 2. スプレッドシートに今日の日付でレコードを追加
 *
 * この関数をGASのトリガーで毎朝8時に実行するように設定してください
 */
function sendDailyNews() {
  try {
    Logger.log('=== 毎朝のニュース配信を開始します ===');

    // 1. Slackに通知
    Logger.log('Slackにニュースを送信中...');
    sendNewsToSlack(getNewsSites());

    // 2. スプレッドシートに今日のレコードを追加
    Logger.log('スプレッドシートにレコードを追加中...');
    addTodayRecord();

    Logger.log('=== 処理が正常に完了しました ===');
  } catch (error) {
    Logger.log(`エラーが発生しました: ${error}`);
    // エラーが発生した場合もログに記録して、次回の実行に影響しないようにする
    throw error;
  }
}

/**
 * 手動テスト用の関数
 *
 * GASエディタから直接実行してテストできます
 */
function testSendNews() {
  Logger.log('=== テスト実行を開始します ===');
  sendDailyNews();
  Logger.log('=== テスト実行が完了しました ===');
}
