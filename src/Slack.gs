/**
 * ニュースサイト一覧をSlackに送信（Block Kit + ボタン付き）
 */
function sendNewsToSlack(newsSites) {
  const botToken = getSlackBotToken();
  const channelId = getSlackChannelId();
  const today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');

  const blocks = buildSlackBlocks(newsSites, today, false);

  const payload = {
    channel: channelId,
    text: `📰 ${today} の技術ニュース`,
    blocks: blocks,
    unfurl_links: false,
    unfurl_media: false
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'Authorization': `Bearer ${botToken}`
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    const response = UrlFetchApp.fetch('https://slack.com/api/chat.postMessage', options);
    const statusCode = response.getResponseCode();
    const result = JSON.parse(response.getContentText());

    if (statusCode === 200 && result.ok) {
      Logger.log('Slackへの送信に成功しました');
    } else {
      Logger.log(`Slackへの送信に失敗しました。エラー: ${result.error}`);
      Logger.log(`レスポンス: ${response.getContentText()}`);
    }
  } catch (error) {
    Logger.log(`Slackへの送信中にエラーが発生しました: ${error}`);
    throw error;
  }
}

/**
 * Slack Block Kitでメッセージブロックを構築
 */
function buildSlackBlocks(newsSites, date, disabled) {
  // ニュースサイトのリストを箇条書き形式で作成
  const newsListText = newsSites.map(site => `• <${site.url}|*${site.name}*>`).join('\n');

  const buttonElement = {
    type: 'button',
    text: {
      type: 'plain_text',
      text: '読了チェック'
    },
    style: 'primary',
    action_id: 'mark_as_read',
    value: date
  };

  // ボタンを無効化する場合
  if (disabled) {
    buttonElement.style = undefined; // disabledの場合はstyleを削除
    buttonElement.text.text = '読了済み';
  }

  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `📰 今日のニュースをチェックしましょう！\n\n${newsListText}`
      }
    },
    {
      type: 'actions',
      block_id: `news_read_${date}`,
      elements: [buttonElement]
    }
  ];

  return blocks;
}

/**
 * メッセージを「読了済み」に更新（ボタンを無効化してリアクションを追加）
 */
function updateMessageAsRead(responseUrl, date, messageTs, channelId) {
  const botToken = getSlackBotToken();
  const newsSites = getNewsSites();

  // 1. ボタンを無効化したブロックを生成
  const blocks = buildSlackBlocks(newsSites, date, true);

  const updatePayload = {
    replace_original: true,
    blocks: blocks
  };

  const updateOptions = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(updatePayload),
    muteHttpExceptions: true
  };

  try {
    // ボタンを無効化
    UrlFetchApp.fetch(responseUrl, updateOptions);
    console.log('ボタンを無効化しました');

    // 2. リアクションを追加
    const reactionPayload = {
      channel: channelId,
      timestamp: messageTs,
      name: 'white_check_mark'
    };

    const reactionOptions = {
      method: 'post',
      contentType: 'application/json',
      headers: {
        'Authorization': `Bearer ${botToken}`
      },
      payload: JSON.stringify(reactionPayload),
      muteHttpExceptions: true
    };

    const reactionResponse = UrlFetchApp.fetch('https://slack.com/api/reactions.add', reactionOptions);
    const reactionResult = JSON.parse(reactionResponse.getContentText());

    if (reactionResult.ok) {
      console.log('リアクションを追加しました');
    } else {
      console.log(`リアクション追加に失敗: ${reactionResult.error}`);
    }
  } catch (error) {
    console.log(`メッセージ更新中にエラーが発生しました: ${error}`);
    throw error;
  }
}
