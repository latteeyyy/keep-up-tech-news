# Implementation Plan

- [ ] 1. Implement JST timezone helper functions in Code.gs
  - Create `getJSTDateTimeString()` function to get current JST date-time as formatted string
  - Create `isWeekdayInJST()` function to check if current day is weekday in JST
  - Use `Intl.DateTimeFormat` with `timeZone: 'Asia/Tokyo'` for reliable timezone conversion
  - Return formatted string like "2024-01-15 08:00:00 Monday" from `getJSTDateTimeString()`
  - Return boolean from `isWeekdayInJST()` (true for Mon-Fri, false for Sat-Sun)
  - _Requirements: 1.4_

- [ ] 2. Add weekday check logic to sendDailyNews() function
  - Add early-return guard clause at the beginning of `sendDailyNews()`
  - Call `isWeekdayInJST()` to determine if execution should proceed
  - If weekend (Saturday or Sunday), log skip message with JST date-time and return early
  - If weekday, log execution message with JST date-time and continue to existing logic
  - Ensure no Slack messages or spreadsheet records are created on weekend skip
  - _Requirements: 1.1, 1.2, 1.3, 1.5, 2.1, 2.2, 2.3_

- [ ] 3. Create test file and test helper functions
  - Create new file `src/Tests.gs` for all test code
  - Implement test helper function to mock current date for testing
  - Implement test helper function to capture and verify log output
  - _Requirements: All (test infrastructure)_

- [ ]* 3.1 Write unit tests for weekend skip scenarios
  - Test Saturday skip: mock date to Saturday, verify early return and no function calls
  - Test Sunday skip: mock date to Sunday, verify early return and no function calls
  - Verify log messages contain JST date-time and day of week
  - Verify Logger.log is used (not console.log)
  - **Validates: Requirements 1.1, 1.2, 1.5, 2.1, 2.3**

- [ ]* 3.2 Write unit tests for weekday execution
  - Test weekday execution: mock date to a weekday, verify function proceeds normally
  - Verify log messages contain JST date-time and day of week
  - Verify Logger.log is used
  - **Validates: Requirements 2.2, 2.3**

- [ ]* 3.3 Write property test for weekday execution
  - **Property 1: Weekday execution proceeds normally**
  - Generate multiple random weekday dates (Monday-Friday) in JST
  - For each date, verify `isWeekdayInJST()` returns true
  - Run at least 100 iterations to ensure comprehensive coverage
  - **Validates: Requirements 1.3**

- [ ]* 3.4 Write property test for JST timezone consistency
  - **Property 2: JST timezone is used consistently**
  - Generate date-times that cross day boundaries between JST and UTC
  - For each date-time, verify day-of-week is calculated using JST not UTC
  - Test cases like: 2024-01-06 01:00 UTC (Friday) = 2024-01-06 10:00 JST (Saturday)
  - Run at least 100 iterations with various timezone boundary cases
  - **Validates: Requirements 1.4**

- [ ] 4. Manual testing and verification
  - Run test functions from GAS editor and verify all tests pass
  - Check execution logs to confirm correct behavior
  - Test with actual trigger by temporarily changing trigger time
  - Verify weekend skip works correctly in production environment
  - _Requirements: All_
