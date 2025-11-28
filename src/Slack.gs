/**
 * ニュースサイト一覧をSlackに送信（Block Kit + ボタン付き）
 */
function sendNewsToSlack(newsSites) {
  const botToken = getSlackBotToken();
  const channelId = getSlackChannelId();
  const today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');

  const blocks = buildSlackBlocks(newsSites, today);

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
function buildSlackBlocks(newsSites, date) {
  // ニュースサイトのリストを箇条書き形式で作成
  const newsListText = newsSites.map(site => `• <${site.url}|*${site.name}*>`).join('\n');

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
      elements: [
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: '読了チェック'
          },
          style: 'primary',
          action_id: 'mark_as_read',
          value: date
        }
      ]
    }
  ];

  return blocks;
}

/**
 * メッセージを「読了済み」に更新
 */
function updateMessageAsRead(responseUrl, date) {
  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: '📰 *読了済み*\n\nお疲れ様でした！'
      }
    }
  ];

  const payload = {
    replace_original: true,
    blocks: blocks
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    UrlFetchApp.fetch(responseUrl, options);
    Logger.log('メッセージを読了済みに更新しました');
  } catch (error) {
    Logger.log(`メッセージ更新中にエラーが発生しました: ${error}`);
    throw error;
  }
}
