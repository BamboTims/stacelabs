# Task Tracker

Task Tracker is a small mobile app built with React Native, Expo, and TypeScript.

## Features

- View a list of tasks
- Create a new task
- Mark tasks as complete or incomplete
- Filter tasks by `All`, `Active`, and `Completed`
- Persist tasks locally between app restarts
- Validate task input and block empty task creation

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start Expo:

```bash
npm run start
```

3. Run on a platform:

```bash
npm run android
npm run ios
npm run web
```

## Libraries Used

- `expo` / `react-native`: core app platform and runtime.
- `expo-router`: project already uses file-based routing; app remains in this setup.
- `@react-native-async-storage/async-storage`: persistent local storage for task data.

## Architecture Notes

- Task domain types are in `features/tasks/types.ts`.
- Task state logic (add/toggle/filter/persistence) is in `features/tasks/use-task-tracker.ts`.
- UI screen is in `app/index.tsx`.

## What I Would Improve With More Time

- Add unit tests for filtering and persistence edge cases.
- Add task delete/edit support and optional due dates.
- Improve accessibility labels and screen reader announcements.
- Add a lightweight design system for reusable UI components.
- Add optimistic migration handling for future storage schema versions.
