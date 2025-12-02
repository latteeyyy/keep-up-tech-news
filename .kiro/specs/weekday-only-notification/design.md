# Design Document

## Overview

This design implements weekday-only execution logic for the Tech News Notifier system. The solution adds a timezone-aware day-of-week check at the beginning of the `sendDailyNews()` trigger function. When executed on a weekend (Saturday or Sunday) in Japan Standard Time (JST), the function will log the skip and return early without sending notifications or creating spreadsheet records.

The design prioritizes simplicity and maintainability by:
- Adding minimal code to the existing trigger function
- Using JavaScript's built-in Date and Intl APIs for timezone handling
- Providing clear logging for operational visibility
- Avoiding changes to the GAS trigger configuration

## Architecture

The weekday check will be implemented as an early-return guard clause in the `sendDailyNews()` function in `Code.gs`. This approach ensures:
- Zero impact on existing functionality when executed on weekdays
- Clean separation of concerns (day-of-week logic vs. notification logic)
- Easy testing and verification through execution logs

### Component Interaction

```
GAS Trigger (daily 8 AM)
    ↓
sendDailyNews()
    ↓
[NEW] Check if weekday in JST
    ↓
    ├─ Weekend → Log skip → Return early
    └─ Weekday → Log execution → Continue to existing logic
            ↓
        sendNewsToSlack()
            ↓
        addTodayRecord()
```

## Components and Interfaces

### Modified Component: `sendDailyNews()` in Code.gs

The function will be enhanced with:

1. **JST Date Calculation**
   - Get current date in JST timezone using `Intl.DateTimeFormat`
   - Extract day of week (0=Sunday, 6=Saturday)

2. **Weekend Detection**
   - Check if day is 0 (Sunday) or 6 (Saturday)
   - Return early if weekend detected

3. **Enhanced Logging**
   - Log JST date-time and day of week for all executions
   - Distinguish between skip and proceed scenarios

### New Helper Function: `isWeekdayInJST()`

```javascript
/**
 * 現在がJSTで平日（月～金）かどうかを判定
 * @returns {boolean} 平日の場合true、週末の場合false
 */
function isWeekdayInJST() {
  // Implementation details in implementation plan
}
```

### New Helper Function: `getJSTDateTimeString()`

```javascript
/**
 * 現在のJST日時を文字列で取得
 * @returns {string} JST日時文字列（例: "2024-01-15 08:00:00 Monday"）
 */
function getJSTDateTimeString() {
  // Implementation details in implementation plan
}
```

## Data Models

No new data models are required. The feature uses:
- JavaScript `Date` object for time calculations
- `Intl.DateTimeFormat` for timezone conversion
- Primitive types (boolean, string, number) for day-of-week logic

## Cor
rectness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Property 1: Weekday execution proceeds normally
*For any* weekday date (Monday through Friday) in JST, when the trigger function executes, the system should proceed to send notifications and create spreadsheet records
**Validates: Requirements 1.3**

Property 2: JST timezone is used consistently
*For any* date-time that crosses a day boundary between JST and other timezones, the system should determine the day of week based on JST, not the execution environment timezone
**Validates: Requirements 1.4**

## Error Handling

The weekday check logic is designed to fail safely:

1. **Timezone Conversion Errors**: If `Intl.DateTimeFormat` fails, the function should log the error and proceed with execution (fail-open approach to avoid missing weekday notifications)

2. **Date Calculation Errors**: If date manipulation fails, log the error and proceed with execution

3. **Logging Errors**: If logging fails, continue with execution (logging should never block the main workflow)

The existing error handling in `sendDailyNews()` will catch any errors from the new logic and log them appropriately.

## Testing Strategy

### Unit Tests

Unit tests will verify specific scenarios:

1. **Saturday Skip Example**: Mock current date to Saturday in JST, verify function returns early without calling Slack/Spreadsheet functions
   - **Validates: Requirements 1.1, 1.5**

2. **Sunday Skip Example**: Mock current date to Sunday in JST, verify function returns early without calling Slack/Spreadsheet functions
   - **Validates: Requirements 1.2, 1.5**

3. **Weekend Skip Logging**: Verify log messages during weekend skip contain JST date-time and day of week, and use Logger service
   - **Validates: Requirements 2.1, 2.3**

4. **Weekday Execution Logging**: Verify log messages during weekday execution contain JST date-time and day of week, and use Logger service
   - **Validates: Requirements 2.2, 2.3**

### Property-Based Tests

Property-based tests will verify universal behaviors across many inputs using a JavaScript PBT library such as `fast-check`:

1. **Property 1: Weekday execution proceeds normally**
   - Generate random weekday dates (Monday-Friday) in JST
   - For each date, verify the weekday check returns true
   - Verify the function proceeds to call notification logic
   - **Validates: Requirements 1.3**

2. **Property 2: JST timezone is used consistently**
   - Generate random date-times that are different days in JST vs UTC
   - For each date-time, verify day-of-week is calculated using JST
   - Example: 2024-01-06 01:00 UTC (Friday) = 2024-01-06 10:00 JST (Saturday)
   - **Validates: Requirements 1.4**

### Testing Approach

Since this is a Google Apps Script project without a traditional test framework setup, testing will be done through:

1. **Manual Testing**: Create test functions that simulate different days and verify behavior through execution logs
2. **Test Helper Functions**: Create helper functions that can mock the current date for testing purposes
3. **Execution Log Verification**: Verify correct behavior by examining GAS execution logs

The property-based testing approach will be adapted to GAS constraints by creating test functions that iterate over multiple test cases and log results.

**Test File Organization**: All test functions will be placed in a separate file `src/Tests.gs` to clearly distinguish test code from production code. This file will contain:
- Unit test functions for specific scenarios (Saturday skip, Sunday skip, etc.)
- Property-based test functions that iterate over multiple test cases
- Test helper functions for mocking dates and capturing logs

## Implementation Notes

1. **Timezone Handling**: Use `Intl.DateTimeFormat` with `timeZone: 'Asia/Tokyo'` option for reliable JST conversion
2. **Day of Week Mapping**: JavaScript Date.getDay() returns 0-6 (Sunday-Saturday), so weekends are 0 and 6
3. **Logging Format**: Use consistent format for date-time logging: "YYYY-MM-DD HH:MM:SS DayName"
4. **Backward Compatibility**: The change is fully backward compatible - existing weekday executions are unaffected
5. **Performance**: The weekday check adds negligible overhead (< 1ms) to the trigger function
