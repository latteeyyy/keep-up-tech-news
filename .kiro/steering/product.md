# Product Overview

Tech News Notifier is a daily automation system that sends curated tech news site links to Slack every morning and tracks reading completion in Google Spreadsheet.

## Core Features

- Automated daily Slack notifications with tech news site links (default: 8 AM)
- Interactive "Mark as Read" button in Slack messages using Block Kit
- Automatic tracking of reading completion in Google Spreadsheet
- Configurable news site list stored in spreadsheet
- Webhook integration for Slack button interactions

## User Flow

1. System sends daily news notification to Slack channel at scheduled time
2. User reviews news sites throughout the day
3. User clicks "読了チェック" (Mark as Read) button in Slack
4. System updates spreadsheet with checkmark and adds reaction to message
5. Button becomes disabled to prevent duplicate clicks

## Key Components

- Google Apps Script (GAS) for automation and backend logic
- Slack Bot API for message posting and interactive components
- Google Spreadsheet for data persistence (news sites list + read log)
- Time-based triggers for daily execution
