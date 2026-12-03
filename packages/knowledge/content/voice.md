---
id: voice
title: Content and voice
description: How Void DS products write: labels, errors, empty states and confirmations.
rules: [LABEL_VERB_FIRST, ERROR_SAYS_FIX, DESTRUCTIVE_CONFIRM]
---

## Principles

- **Plain.** Use the words your users use. "Delete", not "Purge"; "Sign in", not "Authenticate".
- **Specific.** Name the object: "Delete project", "3 pages have broken links".
- **Brief.** Cut anything the user doesn't need in order to act.
- **Calm.** No exclamation marks in errors, and no blame ("you entered…").

## Capitalisation

Use sentence case everywhere: titles, buttons, menu items, tabs. Proper nouns and product names keep their own capitals.

## Buttons and menu items

Start with a verb and name the object when it's ambiguous: **Save changes**, **Create project**, **Delete workspace**. Avoid **OK**, **Yes**, **Submit** and **Click here**. (Rule `LABEL_VERB_FIRST`.)

## Errors

Say what happened and how to fix it, next to the thing that failed (rule `ERROR_SAYS_FIX`):

| Instead of | Write |
|---|---|
| Invalid input | Use lowercase letters, numbers and dashes. |
| Error 500 | We couldn't save your changes. Try again in a minute. |
| Login failed | Email or password is incorrect. Check both and try again. |

## Empty states

Say what will appear here, why it's useful, and give one next step. For empty search results, say what was searched for and offer to clear the filters.

## Confirmations

A destructive confirmation asks the question with the object's name, says what is lost, and names the action button after the verb (rule `DESTRUCTIVE_CONFIRM`). If an action can be undone, skip the confirmation and offer **Undo**.

## Numbers and dates

Show numbers in figures ("3 pages"), dates unambiguously ("30 Nov 2026"), and times relative to now when recent ("2 hours ago"), with the absolute time in a tooltip or `title`.
