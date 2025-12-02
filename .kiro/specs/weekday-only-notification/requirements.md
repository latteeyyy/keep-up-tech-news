# Requirements Document

## Introduction

This feature adds weekday-only execution logic to the Tech News Notifier system. The system currently sends daily notifications via Google Apps Script triggers, but GAS triggers cannot filter by day of week. This enhancement ensures news notifications are sent only on weekdays (Monday-Friday) in Japan Standard Time (JST), automatically skipping weekend executions.

## Glossary

- **System**: The Tech News Notifier Google Apps Script application
- **JST**: Japan Standard Time (UTC+9)
- **Trigger Function**: The `sendDailyNews()` function executed by GAS time-based triggers
- **Notification**: A Slack message containing tech news site links
- **Execution**: A single run of the trigger function

## Requirements

### Requirement 1

**User Story:** As a system user, I want news notifications only on weekdays (Monday-Friday in JST), so that I don't receive notifications on weekends when I'm not working.

#### Acceptance Criteria

1. WHEN the Trigger Function executes on a Saturday in JST, THEN the System SHALL skip sending the Notification and log the skip reason
2. WHEN the Trigger Function executes on a Sunday in JST, THEN the System SHALL skip sending the Notification and log the skip reason
3. WHEN the Trigger Function executes on a weekday (Monday through Friday) in JST, THEN the System SHALL proceed with sending the Notification normally
4. WHEN determining the day of week, THEN the System SHALL use JST timezone regardless of the GAS execution environment timezone
5. WHEN skipping weekend execution, THEN the System SHALL NOT create any spreadsheet records or send any Slack messages

### Requirement 2

**User Story:** As a system administrator, I want clear logging of weekend skips, so that I can verify the feature is working correctly and troubleshoot any issues.

#### Acceptance Criteria

1. WHEN the System skips a weekend execution, THEN the System SHALL log a message indicating the skip occurred with the current JST date-time and day of week
2. WHEN the System proceeds with a weekday execution, THEN the System SHALL log a message confirming weekday execution with the current JST date-time and day of week
3. WHEN logging skip or execution messages, THEN the System SHALL use the Logger service for visibility in GAS execution logs
