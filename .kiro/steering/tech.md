# Technology Stack

## Platform

- **Runtime**: Google Apps Script (V8 runtime)
- **Language**: JavaScript (.gs files)
- **Deployment**: clasp (Command Line Apps Script Projects)

## External Services

- **Slack API**: Bot token authentication, Block Kit UI, Interactive Components
- **Google Spreadsheet API**: Built-in SpreadsheetApp service for data storage

## Dependencies

- `@google/clasp`: Development tool for local GAS development and deployment

## Configuration Management

- **Script Properties**: Sensitive credentials stored in GAS Script Properties
  - `SLACK_BOT_TOKEN`: Bot OAuth token (xoxb-*)
  - `SLACK_CHANNEL_ID`: Target Slack channel ID
  - `SPREADSHEET_ID`: Google Spreadsheet ID for data storage

## Common Commands

```bash
# Deploy code to GAS
npm run push
# or
clasp push

# Open GAS editor in browser
npm run open
# or
clasp open

# Deploy as web app (done via GAS UI)
clasp deploy

# Login to Google account
npm run login
# or
clasp login
```

## Build & Deployment

1. Edit source files in `src/` directory
2. Run `npm run push` to upload to GAS
3. For web app updates, redeploy via GAS editor UI
4. No compilation step required (JavaScript runs directly in GAS)

## Testing

- Manual testing via GAS editor: Run `testSendNews()` function
- Check execution logs in GAS editor for debugging
- Use `Logger.log()` for logging (not `console.log()` in trigger functions)
