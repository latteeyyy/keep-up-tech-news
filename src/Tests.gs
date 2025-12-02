/**
 * テストヘルパー関数とテストケース
 * 
 * このファイルには平日チェック機能のテストが含まれています。
 * GASエディタから各テスト関数を直接実行してテストできます。
 */

// ========================================
// テストヘルパー関数
// ========================================

/**
 * 日付をモックするためのグローバル変数
 * テスト中にこの変数を設定すると、Date コンストラクタがモックされた日付を返します
 */
var MOCK_DATE = null;

/**
 * 元の Date コンストラクタを保存
 */
var OriginalDate = Date;

/**
 * テスト用に現在の日付をモックする
 * 
 * @param {Date} mockDate - モックする日付オブジェクト
 * 
 * 使用例:
 *   mockCurrentDate(new Date('2024-01-06T00:00:00Z')); // 土曜日にモック
 *   // テストコードを実行
 *   restoreCurrentDate(); // モックを解除
 */
function mockCurrentDate(mockDate) {
  MOCK_DATE = mockDate;

  // Date コンストラクタをオーバーライド
  Date = function () {
    if (MOCK_DATE) {
      return new OriginalDate(MOCK_DATE.getTime());
    }
    return new OriginalDate();
  };

  // Date の静的メソッドを保持
  Date.now = function () {
    if (MOCK_DATE) {
      return MOCK_DATE.getTime();
    }
    return OriginalDate.now();
  };

  Date.parse = OriginalDate.parse;
  Date.UTC = OriginalDate.UTC;
}

/**
 * モックされた日付を元に戻す
 */
function restoreCurrentDate() {
  MOCK_DATE = null;
  Date = OriginalDate;
}

/**
 * ログ出力をキャプチャするためのヘルパー
 * 
 * Logger.log の呼び出しをキャプチャして配列に保存します
 */
var LogCapture = {
  logs: [],
  originalLog: null,

  /**
   * ログキャプチャを開始
   */
  start: function () {
    this.logs = [];
    this.originalLog = Logger.log;
    var self = this;

    Logger.log = function (message) {
      self.logs.push(message);
      self.originalLog.call(Logger, message);
    };
  },

  /**
   * ログキャプチャを停止して元に戻す
   */
  stop: function () {
    if (this.originalLog) {
      Logger.log = this.originalLog;
      this.originalLog = null;
    }
  },

  /**
   * キャプチャされたログを取得
   * @returns {Array<string>} ログメッセージの配列
   */
  getLogs: function () {
    return this.logs;
  },

  /**
   * ログをクリア
   */
  clear: function () {
    this.logs = [];
  },

  /**
   * 特定のパターンを含むログが存在するか確認
   * @param {string|RegExp} pattern - 検索するパターン
   * @returns {boolean}
   */
  hasLog: function (pattern) {
    if (typeof pattern === 'string') {
      return this.logs.some(function (log) {
        return log.indexOf(pattern) !== -1;
      });
    } else if (pattern instanceof RegExp) {
      return this.logs.some(function (log) {
        return pattern.test(log);
      });
    }
    return false;
  }
};

/**
 * アサーション関数: 値が true であることを確認
 */
function assertTrue(condition, message) {
  if (!condition) {
    throw new Error('Assertion failed: ' + (message || 'Expected true but got false'));
  }
}

/**
 * アサーション関数: 値が false であることを確認
 */
function assertFalse(condition, message) {
  if (condition) {
    throw new Error('Assertion failed: ' + (message || 'Expected false but got true'));
  }
}

/**
 * アサーション関数: 2つの値が等しいことを確認
 */
function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error('Assertion failed: ' + (message || '') +
      ' Expected: ' + expected + ', Actual: ' + actual);
  }
}

/**
 * アサーション関数: 文字列が特定のパターンを含むことを確認
 */
function assertContains(str, substring, message) {
  if (str.indexOf(substring) === -1) {
    throw new Error('Assertion failed: ' + (message || '') +
      ' Expected "' + str + '" to contain "' + substring + '"');
  }
}

// ========================================
// テストユーティリティ関数
// ========================================

/**
 * 指定されたUTC日時からJSTでの曜日を取得
 * @param {string} utcDateString - UTC日時文字列（例: '2024-01-06T00:00:00Z'）
 * @returns {string} 曜日（例: 'Saturday'）
 */
function getJSTWeekdayFromUTC(utcDateString) {
  var date = new Date(utcDateString);
  var formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo',
    weekday: 'long'
  });
  return formatter.format(date);
}

/**
 * すべてのテストを実行するマスター関数
 */
function runAllTests() {
  Logger.log('========================================');
  Logger.log('すべてのテストを実行します');
  Logger.log('========================================');

  var tests = [
    testSaturdaySkip,
    testSundaySkip,
    testWeekdayExecution,
    testPropertyWeekdayExecution,
  ];

  var passed = 0;
  var failed = 0;

  tests.forEach(function (testFunc) {
    try {
      Logger.log('\n--- ' + testFunc.name + ' を実行中 ---');
      testFunc();
      Logger.log('✓ ' + testFunc.name + ' 成功');
      passed++;
    } catch (error) {
      Logger.log('✗ ' + testFunc.name + ' 失敗: ' + error.message);
      failed++;
    }
  });

  Logger.log('\n========================================');
  Logger.log('テスト結果: ' + passed + ' 成功, ' + failed + ' 失敗');
  Logger.log('========================================');
}

/**
 * テストヘルパー関数の動作確認テスト
 */
function testHelperFunctions() {
  Logger.log('=== テストヘルパー関数の動作確認 ===');

  // 1. 日付モックのテスト
  Logger.log('\n1. 日付モックのテスト');
  var testDate = new Date('2024-01-06T00:00:00Z'); // 土曜日 (UTC)
  mockCurrentDate(testDate);

  var mockedDate = new Date();
  Logger.log('モックされた日付: ' + mockedDate.toISOString());
  assertEqual(mockedDate.getTime(), testDate.getTime(), '日付が正しくモックされていません');

  restoreCurrentDate();
  Logger.log('✓ 日付モックが正常に動作しています');

  // 2. ログキャプチャのテスト
  Logger.log('\n2. ログキャプチャのテスト');
  LogCapture.start();
  Logger.log('テストログメッセージ1');
  Logger.log('テストログメッセージ2');

  var logs = LogCapture.getLogs();
  assertEqual(logs.length, 2, 'ログが正しくキャプチャされていません');
  assertTrue(LogCapture.hasLog('テストログメッセージ1'), 'ログ検索が動作していません');

  LogCapture.stop();
  Logger.log('✓ ログキャプチャが正常に動作しています');

  // 3. JSTタイムゾーン変換のテスト
  Logger.log('\n3. JSTタイムゾーン変換のテスト');
  var weekday = getJSTWeekdayFromUTC('2024-01-05T15:00:00Z'); // UTC金曜日15時 = JST土曜日0時
  Logger.log('UTC 2024-01-05 15:00 は JST で ' + weekday);
  assertEqual(weekday, 'Saturday', 'JSTタイムゾーン変換が正しくありません');
  Logger.log('✓ JSTタイムゾーン変換が正常に動作しています');

  Logger.log('\n=== すべてのヘルパー関数が正常に動作しています ===');
}

// ========================================
// 週末スキップシナリオのユニットテスト
// ========================================

/**
 * 土曜日スキップのテスト
 * 
 * **検証対象: 要件 1.1, 1.2, 1.5, 2.1, 2.3**
 * 
 * このテストは以下を検証します:
 * - 土曜日に実行された場合、sendDailyNews()が早期リターンすること
 * - Slackメッセージやスプレッドシートレコードが作成されないこと
 * - ログメッセージにJST日時と曜日が含まれること
 * - Logger.logが使用されていること（console.logではない）
 */
function testSaturdaySkip() {
  Logger.log('=== 土曜日スキップのテスト ===');

  // UTC金曜日の15:00 = JST土曜日の00:00
  var saturdayInJST = new Date('2024-01-05T15:00:00Z');
  Logger.log('テスト日時（UTC）: ' + saturdayInJST.toISOString());
  Logger.log('テスト日時（JST）: ' + getJSTWeekdayFromUTC('2024-01-05T15:00:00Z'));

  // 日付をモック
  mockCurrentDate(saturdayInJST);

  // ログキャプチャを開始
  LogCapture.start();

  try {
    // sendDailyNews()を実行
    sendDailyNews();

    // ログを取得
    var logs = LogCapture.getLogs();
    Logger.log('\nキャプチャされたログ:');
    logs.forEach(function (log) {
      Logger.log('  - ' + log);
    });

    // 検証1: 週末スキップのログメッセージが含まれていること
    assertTrue(
      LogCapture.hasLog('[週末スキップ]'),
      '週末スキップのログメッセージが見つかりません'
    );

    // 検証2: ログメッセージにJST日時が含まれていること
    assertTrue(
      LogCapture.hasLog('2024-01-06'),
      'ログメッセージにJST日付が含まれていません'
    );

    // 検証3: ログメッセージに曜日が含まれていること
    assertTrue(
      LogCapture.hasLog('Saturday'),
      'ログメッセージに曜日が含まれていません'
    );

    // 検証4: 週末のため処理をスキップするメッセージが含まれていること
    assertTrue(
      LogCapture.hasLog('週末のため処理をスキップします'),
      'スキップメッセージが見つかりません'
    );

    // 検証5: 平日実行のログが含まれていないこと（早期リターンの確認）
    assertFalse(
      LogCapture.hasLog('[平日実行]'),
      '平日実行のログが含まれています（早期リターンしていません）'
    );

    // 検証6: Slack送信のログが含まれていないこと
    assertFalse(
      LogCapture.hasLog('Slackにニュースを送信中'),
      'Slack送信のログが含まれています（早期リターンしていません）'
    );

    // 検証7: スプレッドシート追加のログが含まれていないこと
    assertFalse(
      LogCapture.hasLog('スプレッドシートにレコードを追加中'),
      'スプレッドシート追加のログが含まれています（早期リターンしていません）'
    );

    Logger.log('\n✓ すべての検証に合格しました');

  } finally {
    // クリーンアップ
    LogCapture.stop();
    restoreCurrentDate();
  }

  Logger.log('=== 土曜日スキップのテスト完了 ===');
}

/**
 * 日曜日スキップのテスト
 * 
 * **検証対象: 要件 1.1, 1.2, 1.5, 2.1, 2.3**
 * 
 * このテストは以下を検証します:
 * - 日曜日に実行された場合、sendDailyNews()が早期リターンすること
 * - Slackメッセージやスプレッドシートレコードが作成されないこと
 * - ログメッセージにJST日時と曜日が含まれること
 * - Logger.logが使用されていること（console.logではない）
 */
function testSundaySkip() {
  Logger.log('=== 日曜日スキップのテスト ===');

  // UTC土曜日の15:00 = JST日曜日の00:00
  var sundayInJST = new Date('2024-01-06T15:00:00Z');
  Logger.log('テスト日時（UTC）: ' + sundayInJST.toISOString());
  Logger.log('テスト日時（JST）: ' + getJSTWeekdayFromUTC('2024-01-06T15:00:00Z'));

  // 日付をモック
  mockCurrentDate(sundayInJST);

  // ログキャプチャを開始
  LogCapture.start();

  try {
    // sendDailyNews()を実行
    sendDailyNews();

    // ログを取得
    var logs = LogCapture.getLogs();
    Logger.log('\nキャプチャされたログ:');
    logs.forEach(function (log) {
      Logger.log('  - ' + log);
    });

    // 検証1: 週末スキップのログメッセージが含まれていること
    assertTrue(
      LogCapture.hasLog('[週末スキップ]'),
      '週末スキップのログメッセージが見つかりません'
    );

    // 検証2: ログメッセージにJST日時が含まれていること
    assertTrue(
      LogCapture.hasLog('2024-01-07'),
      'ログメッセージにJST日付が含まれていません'
    );

    // 検証3: ログメッセージに曜日が含まれていること
    assertTrue(
      LogCapture.hasLog('Sunday'),
      'ログメッセージに曜日が含まれていません'
    );

    // 検証4: 週末のため処理をスキップするメッセージが含まれていること
    assertTrue(
      LogCapture.hasLog('週末のため処理をスキップします'),
      'スキップメッセージが見つかりません'
    );

    // 検証5: 平日実行のログが含まれていないこと（早期リターンの確認）
    assertFalse(
      LogCapture.hasLog('[平日実行]'),
      '平日実行のログが含まれています（早期リターンしていません）'
    );

    // 検証6: Slack送信のログが含まれていないこと
    assertFalse(
      LogCapture.hasLog('Slackにニュースを送信中'),
      'Slack送信のログが含まれています（早期リターンしていません）'
    );

    // 検証7: スプレッドシート追加のログが含まれていないこと
    assertFalse(
      LogCapture.hasLog('スプレッドシートにレコードを追加中'),
      'スプレッドシート追加のログが含まれています（早期リターンしていません）'
    );

    Logger.log('\n✓ すべての検証に合格しました');

  } finally {
    // クリーンアップ
    LogCapture.stop();
    restoreCurrentDate();
  }

  Logger.log('=== 日曜日スキップのテスト完了 ===');
}

// ========================================
// 平日実行のユニットテスト
// ========================================

/**
 * 平日実行のテスト
 * 
 * **検証対象: 要件 2.2, 2.3**
 * 
 * このテストは以下を検証します:
 * - 平日に実行された場合、sendDailyNews()が正常に続行すること
 * - ログメッセージにJST日時と曜日が含まれること
 * - Logger.logが使用されていること（console.logではない）
 */
function testWeekdayExecution() {
  Logger.log('=== 平日実行のテスト ===');

  // UTC月曜日の00:00 = JST月曜日の09:00（平日）
  var mondayInJST = new Date('2024-01-08T00:00:00Z');
  Logger.log('テスト日時（UTC）: ' + mondayInJST.toISOString());
  Logger.log('テスト日時（JST）: ' + getJSTWeekdayFromUTC('2024-01-08T00:00:00Z'));

  // 日付をモック
  mockCurrentDate(mondayInJST);

  // ログキャプチャを開始
  LogCapture.start();

  try {
    // sendDailyNews()を実行
    // 注意: このテストは実際のSlack送信とスプレッドシート操作を試みます
    // テスト環境では設定が不足している可能性があるため、エラーが発生する可能性があります
    // ここでは平日チェックとログ出力のみを検証します
    try {
      sendDailyNews();
    } catch (error) {
      // Slack送信やスプレッドシート操作のエラーは無視
      // 平日チェックのログは既に出力されているはず
      Logger.log('注意: 実行中にエラーが発生しましたが、平日チェックのログは検証できます');
      Logger.log('エラー内容: ' + error.message);
    }

    // ログを取得
    var logs = LogCapture.getLogs();
    Logger.log('\nキャプチャされたログ:');
    logs.forEach(function (log) {
      Logger.log('  - ' + log);
    });

    // 検証1: 平日実行のログメッセージが含まれていること
    assertTrue(
      LogCapture.hasLog('[平日実行]'),
      '平日実行のログメッセージが見つかりません'
    );

    // 検証2: ログメッセージにJST日時が含まれていること
    assertTrue(
      LogCapture.hasLog('2024-01-08'),
      'ログメッセージにJST日付が含まれていません'
    );

    // 検証3: ログメッセージに曜日が含まれていること
    assertTrue(
      LogCapture.hasLog('Monday'),
      'ログメッセージに曜日が含まれていません'
    );

    // 検証4: 処理を開始するメッセージが含まれていること
    assertTrue(
      LogCapture.hasLog('処理を開始します'),
      '処理開始メッセージが見つかりません'
    );

    // 検証5: 週末スキップのログが含まれていないこと
    assertFalse(
      LogCapture.hasLog('[週末スキップ]'),
      '週末スキップのログが含まれています（平日なのにスキップされています）'
    );

    // 検証6: Logger.logが使用されていることを確認（ログがキャプチャされていることで確認）
    assertTrue(
      logs.length > 0,
      'Logger.logが使用されていません'
    );

    Logger.log('\n✓ すべての検証に合格しました');

  } finally {
    // クリーンアップ
    LogCapture.stop();
    restoreCurrentDate();
  }

  Logger.log('=== 平日実行のテスト完了 ===');
}

// ========================================
// 平日実行のプロパティテスト
// ========================================

/**
 * プロパティテスト用のランダムな平日日付を生成
 * 
 * @param {number} year - 年
 * @param {number} month - 月（1-12）
 * @param {number} day - 日（1-31）
 * @param {number} hour - 時（0-23）
 * @returns {Date|null} 生成された日付、または無効な日付の場合null
 */
function generateWeekdayDate(year, month, day, hour) {
  // 月は0-11なので1を引く
  var date = new Date(Date.UTC(year, month - 1, day, hour, 0, 0));

  // 無効な日付をチェック
  if (isNaN(date.getTime())) {
    return null;
  }

  // JSTでの曜日を取得
  var formatter = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    weekday: 'short'
  });
  var weekdayStr = formatter.format(date);

  // 平日（月～金）のみを返す
  if (weekdayStr !== '土' && weekdayStr !== '日') {
    return date;
  }

  return null;
}

/**
 * ランダムな整数を生成
 * @param {number} min - 最小値（含む）
 * @param {number} max - 最大値（含む）
 * @returns {number} ランダムな整数
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 平日実行のプロパティテスト
 * 
 * **Feature: weekday-only-notification, Property 1: 平日の実行は正常に進行する**
 * **検証対象: 要件 1.3**
 * 
 * このプロパティテストは以下を検証します:
 * - JSTの複数のランダムな平日の日付（月曜日～金曜日）を生成
 * - 各日付について、isWeekdayInJST()がtrueを返すことを検証
 * - 包括的なカバレッジを確保するために少なくとも100回の反復を実行
 */
function testPropertyWeekdayExecution() {
  Logger.log('=== プロパティテスト: 平日実行 ===');
  Logger.log('**Feature: weekday-only-notification, Property 1: 平日の実行は正常に進行する**');
  Logger.log('**検証対象: 要件 1.3**');

  var iterations = 100;
  var successCount = 0;
  var failureCount = 0;
  var generatedCount = 0;
  var failures = [];

  Logger.log('\n' + iterations + '回の反復でランダムな平日日付をテストします...\n');

  // 最大試行回数（平日を見つけるまで）
  var maxAttempts = iterations * 10;
  var attempts = 0;

  while (generatedCount < iterations && attempts < maxAttempts) {
    attempts++;

    // ランダムな日付を生成（2024-2025年の範囲）
    var year = randomInt(2024, 2025);
    var month = randomInt(1, 12);
    var day = randomInt(1, 28); // 28日までに制限して無効な日付を避ける
    var hour = randomInt(0, 23);

    // 平日の日付を生成
    var weekdayDate = generateWeekdayDate(year, month, day, hour);

    if (weekdayDate === null) {
      // 週末または無効な日付の場合はスキップ
      continue;
    }

    generatedCount++;

    // 日付をモック
    mockCurrentDate(weekdayDate);

    try {
      // isWeekdayInJST()を呼び出して検証
      var result = isWeekdayInJST();

      // JSTでの曜日を取得（検証用）
      var formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Tokyo',
        weekday: 'long',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
      var jstDateStr = formatter.format(weekdayDate);

      // 平日の場合、isWeekdayInJST()はtrueを返すべき
      if (result === true) {
        successCount++;
        if (generatedCount <= 5 || generatedCount % 20 === 0) {
          Logger.log('✓ テスト #' + generatedCount + ': ' + jstDateStr + ' → isWeekdayInJST() = true');
        }
      } else {
        failureCount++;
        var failureMsg = '✗ テスト #' + generatedCount + ': ' + jstDateStr + ' → isWeekdayInJST() = false（期待値: true）';
        Logger.log(failureMsg);
        failures.push(failureMsg);
      }

    } catch (error) {
      failureCount++;
      var errorMsg = '✗ テスト #' + generatedCount + ': エラー - ' + error.message;
      Logger.log(errorMsg);
      failures.push(errorMsg);
    } finally {
      restoreCurrentDate();
    }
  }

  // 結果サマリー
  Logger.log('\n========================================');
  Logger.log('プロパティテスト結果:');
  Logger.log('  総反復回数: ' + generatedCount);
  Logger.log('  成功: ' + successCount);
  Logger.log('  失敗: ' + failureCount);
  Logger.log('  成功率: ' + (successCount / generatedCount * 100).toFixed(2) + '%');
  Logger.log('========================================');

  // 失敗がある場合は詳細を表示
  if (failures.length > 0) {
    Logger.log('\n失敗した テストケース:');
    failures.forEach(function (failure) {
      Logger.log('  ' + failure);
    });
    throw new Error('プロパティテストが失敗しました: ' + failureCount + '/' + generatedCount + ' ケースが失敗');
  }

  // すべて成功した場合
  Logger.log('\n✓ すべてのテストケースが合格しました');
  Logger.log('=== プロパティテスト: 平日実行 完了 ===');
}
