/**
 * GAS Web AppとしてSlackからのPOSTリクエストを受信
 * この関数はGASが自動的に呼び出すため、exportは不要
 */
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);

    // Slack URL Verification（初回設定時のみ）
    if (payload.type === 'url_verification') {
      return ContentService.createTextOutput(payload.challenge);
    }

    // インタラクティブコンポーネントのイベント処理
    if (payload.type === 'block_actions') {
      handleBlockAction(payload);
    }

    return ContentService.createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    Logger.log(`doPost エラー: ${error}`);
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * ボタンクリックなどのBlock Actionを処理
 */
function handleBlockAction(payload) {
  const action = payload.actions[0];

  if (action.action_id === 'mark_as_read') {
    const date = action.value; // ボタンに埋め込んだ日付
    const responseUrl = payload.response_url;

    // スプレッドシートを更新
    const success = markAsRead(date);

    if (success) {
      // Slackメッセージを「読了済み」に更新
      updateMessageAsRead(responseUrl, date);
      Logger.log(`${date} の読了処理が完了しました`);
    } else {
      Logger.log(`${date} のレコードが見つからず、読了処理に失敗しました`);
    }
  }
}
