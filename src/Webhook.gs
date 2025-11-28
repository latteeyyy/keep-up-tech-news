/**
 * GAS Web AppとしてSlackからのPOSTリクエストを受信
 * この関数はGASが自動的に呼び出すため、exportは不要
 */
function doPost(e) {
  try {
    console.log('=== doPost開始 ===');

    // SlackのInteractive Componentsは payload パラメータで送られてくる
    const payload = JSON.parse(e.parameter.payload);
    console.log('payload.type: ' + payload.type);

    // Slack URL Verification（初回設定時のみ）
    if (payload.type === 'url_verification') {
      console.log('URL verification実行');
      return ContentService.createTextOutput(payload.challenge);
    }

    // インタラクティブコンポーネントのイベント処理
    if (payload.type === 'block_actions') {
      console.log('block_actions処理開始');
      handleBlockAction(payload);
      console.log('block_actions処理完了');
    }

    console.log('=== doPost正常終了 ===');
    return ContentService.createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    console.log('=== doPostエラー発生 ===');
    console.log('エラー詳細: ' + error);
    console.log('スタックトレース: ' + error.stack);
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * ボタンクリックなどのBlock Actionを処理
 */
function handleBlockAction(payload) {
  console.log('=== handleBlockAction開始 ===');
  const action = payload.actions[0];
  console.log('action.action_id: ' + action.action_id);

  if (action.action_id === 'mark_as_read') {
    const date = action.value; // ボタンに埋め込んだ日付
    const responseUrl = payload.response_url;
    const messageTs = payload.message.ts; // メッセージのタイムスタンプ
    const channelId = payload.channel.id; // チャンネルID
    console.log('日付: ' + date);
    console.log('responseUrl: ' + responseUrl);
    console.log('messageTs: ' + messageTs);
    console.log('channelId: ' + channelId);

    // スプレッドシートを更新
    console.log('markAsRead実行開始');
    const success = markAsRead(date);
    console.log('markAsRead結果: ' + success);

    if (success) {
      // Slackメッセージを「読了済み」に更新（ボタン無効化 + リアクション追加）
      console.log('updateMessageAsRead実行開始');
      updateMessageAsRead(responseUrl, date, messageTs, channelId);
      console.log(`${date} の読了処理が完了しました`);
    } else {
      console.log(`${date} のレコードが見つからず、読了処理に失敗しました`);
    }
  }
  console.log('=== handleBlockAction完了 ===');
}
