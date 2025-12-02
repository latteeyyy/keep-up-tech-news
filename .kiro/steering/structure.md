# Project Structure

## Directory Layout

```
keep-up-tech-news/
├── src/                    # Source code (deployed to GAS)
│   ├── Code.gs            # Main entry point and trigger functions
│   ├── Config.gs          # Configuration and data retrieval
│   ├── Slack.gs           # Slack API integration and Block Kit
│   ├── Spreadsheet.gs     # Spreadsheet operations
│   └── Webhook.gs         # Slack webhook handler (doPost)
├── .clasp.json            # clasp configuration (gitignored, use .clasp.json.example)
├── .clasp.json.example    # Template for clasp config
├── .claspignore           # Files to exclude from GAS deployment
├── appsscript.json        # GAS manifest (timezone, runtime settings)
├── package.json           # npm scripts and dependencies
└── README.md              # Setup and usage documentation
```

## File Responsibilities

### Code.gs
- Main entry point with `sendDailyNews()` trigger function
- Orchestrates daily workflow: send Slack message → add spreadsheet record
- Contains `testSendNews()` for manual testing

### Config.gs
- Retrieves configuration from Script Properties
- Fetches news sites list from "ニュースサイト" spreadsheet sheet
- Provides getter functions for tokens and IDs

### Slack.gs
- Sends messages using Slack Bot API
- Builds Block Kit UI with interactive buttons
- Updates messages to "read" state (disabled button + reaction)

### Spreadsheet.gs
- Manages "ReadLog" sheet (date, read status, memo columns)
- Adds daily records and marks as read
- Initialization functions for first-time setup

### Webhook.gs
- Implements `doPost()` for GAS Web App
- Handles Slack Interactive Components callbacks
- Processes "mark_as_read" button clicks

## Naming Conventions

- **Functions**: camelCase (e.g., `sendDailyNews`, `getNewsSites`)
- **Constants**: UPPER_SNAKE_CASE in Script Properties (e.g., `SLACK_BOT_TOKEN`)
- **Files**: PascalCase.gs (e.g., `Code.gs`, `Slack.gs`)
- **Comments**: Japanese for user-facing documentation, English acceptable for code comments

## Code Style

- Use JSDoc comments for function documentation (Japanese)
- Include error handling with try-catch blocks
- Log operations using `Logger.log()` for trigger functions
- Use `console.log()` for webhook functions (doPost)
- Validate required configuration before operations
- Throw descriptive errors when configuration is missing
