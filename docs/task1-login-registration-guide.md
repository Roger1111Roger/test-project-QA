# Task 1: Manual and Automated UI Tests for DemoQA Registration & Login

This document describes Task 1 requirements, test cases, and manual steps for registration/login flows on demoqa.com.

## Manual Step Required

DemoQA's registration page uses a CAPTCHA, so full automation is not possible.  
**During the test, Playwright will pause and you must solve the CAPTCHA and complete registration manually.**  
After solving the captcha and registering, resume the test run.

## Automated Tests

- Registration UI elements presence
- Login validation (invalid data, empty fields, short password)

See test files in `/tests/` for code samples and more info.
