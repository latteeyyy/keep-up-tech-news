/**
 * 現在のJST日時をフォーマットされた文字列として取得
 * @returns {string} JST日時文字列（例: "2024-01-15 08:00:00 Monday"）
 */
function getJSTDateTimeString() {
  const now = new Date();

  // JSTでの日時情報を取得
  const formatter = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'long',
    hour12: false
  });

  const parts = formatter.formatToParts(now);
  const partsMap = {};
  parts.forEach(part => {
    partsMap[part.type] = part.value;
  });

  // 曜日を英語に変換
  const weekdayMap = {
    '月曜日': 'Monday',
    '火曜日': 'Tuesday',
    '水曜日': 'Wednesday',
    '木曜日': 'Thursday',
    '金曜日': 'Friday',
    '土曜日': 'Saturday',
    '日曜日': 'Sunday'
  };

  const weekdayEn = weekdayMap[partsMap.weekday] || partsMap.weekday;

  // "YYYY-MM-DD HH:MM:SS DayName" 形式で返す
  return `${partsMap.year}-${partsMap.month}-${partsMap.day} ${partsMap.hour}:${partsMap.minute}:${partsMap.second} ${weekdayEn}`;
}

/**
 * 現在の日が平日かどうかをJSTで判定
 * @returns {boolean} 平日（月～金）の場合true、週末（土日）の場合false
 */
function isWeekdayInJST() {
  const now = new Date();

  // JSTでの曜日を取得（0=日曜日, 6=土曜日）
  const formatter = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    weekday: 'short'
  });

  const weekdayStr = formatter.format(now);

  // 土曜日または日曜日の場合はfalse
  if (weekdayStr === '土' || weekdayStr === '日') {
    return false;
  }

  // 月～金の場合はtrue
  return true;
}

/**
 * 毎朝実行されるメイン関数
 *
 * 以下の処理を実行します:
 * 1. 平日（月～金）かどうかをJSTで判定
 * 2. 平日の場合のみ、ニュースサイト一覧をSlackに送信
 * 3. 平日の場合のみ、スプレッドシートに今日の日付でレコードを追加
 *
 * この関数をGASのトリガーで毎朝8時に実行するように設定してください
 */
function sendDailyNews() {
  try {
    // 現在のJST日時を取得
    const jstDateTime = getJSTDateTimeString();

    // 平日チェック（早期リターンガード節）
    if (!isWeekdayInJST()) {
      Logger.log(`[週末スキップ] ${jstDateTime} - 週末のため処理をスキップします`);
      return;
    }

    // 平日の場合は実行を続行
    Logger.log(`[平日実行] ${jstDateTime} - 処理を開始します`);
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
