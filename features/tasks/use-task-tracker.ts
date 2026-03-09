import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useState } from "react";

import type { Task, TaskFilter } from "./types";

export const TASKS_STORAGE_KEY = "task-tracker/tasks/v1";

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<Task>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.completed === "boolean" &&
    typeof candidate.createdAt === "string"
  );
}

function parseStoredTasks(storedValue: string | null): Task[] {
  if (!storedValue) {
    return [];
  }

  try {
    const parsed = JSON.parse(storedValue);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isTask);
  } catch {
    return [];
  }
}

function buildTaskId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useTaskTracker() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeFilter, setActiveFilter] = useState<TaskFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadTasks() {
      try {
        const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);

        if (isMounted) {
          setTasks(parseStoredTasks(storedTasks));
        }
      } catch {
        if (isMounted) {
          setTasks([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
          setIsHydrated(true);
        }
      }
    }

    void loadTasks();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    void AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks)).catch(() => {
      // Ignore write failures to keep the app usable if persistence is unavailable.
    });
  }, [isHydrated, tasks]);

  const addTask = useCallback((title: string) => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      return false;
    }

    const nextTask: Task = {
      id: buildTaskId(),
      title: trimmedTitle,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((currentTasks) => [nextTask, ...currentTasks]);

    return true;
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const setFilter = useCallback((nextFilter: TaskFilter) => {
    setActiveFilter(nextFilter);
  }, []);

  const visibleTasks = useMemo(() => {
    if (activeFilter === "active") {
      return tasks.filter((task) => !task.completed);
    }

    if (activeFilter === "completed") {
      return tasks.filter((task) => task.completed);
    }

    return tasks;
  }, [activeFilter, tasks]);

  return {
    tasks,
    visibleTasks,
    filter: activeFilter,
    setFilter,
    addTask,
    toggleTask,
    isLoading,
  };
}
