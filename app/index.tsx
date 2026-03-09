import { useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTaskTracker } from "@/features/tasks/use-task-tracker";
import type { Task, TaskFilter } from "@/features/tasks/types";

const FILTER_OPTIONS: { label: string; value: TaskFilter }[] = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
];

export default function Index() {
  const [taskInput, setTaskInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const { tasks, visibleTasks, filter, setFilter, addTask, toggleTask, isLoading } =
    useTaskTracker();

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks]
  );

  const emptyMessage = useMemo(() => {
    if (tasks.length === 0) {
      return "No tasks yet. Add your first task.";
    }

    if (filter === "active") {
      return "No active tasks.";
    }

    if (filter === "completed") {
      return "No completed tasks.";
    }

    return "No tasks to show.";
  }, [filter, tasks.length]);

  function handleTaskInputChange(value: string) {
    setTaskInput(value);

    if (validationError && value.trim().length > 0) {
      setValidationError(null);
    }
  }

  function handleAddTask() {
    const didCreateTask = addTask(taskInput);

    if (!didCreateTask) {
      setValidationError("Task title cannot be empty.");
      return;
    }

    setTaskInput("");
    setValidationError(null);
  }

  function renderTaskItem({ item }: { item: Task }) {
    return (
      <Pressable
        style={styles.taskRow}
        onPress={() => toggleTask(item.id)}
        accessibilityRole="button"
        accessibilityLabel={`Mark task ${item.title} as ${
          item.completed ? "incomplete" : "complete"
        }`}
      >
        <View
          style={[
            styles.taskIndicator,
            item.completed ? styles.taskIndicatorComplete : null,
          ]}
        >
          {item.completed ? <Text style={styles.taskIndicatorText}>OK</Text> : null}
        </View>
        <Text style={[styles.taskTitle, item.completed ? styles.taskTitleDone : null]}>
          {item.title}
        </Text>
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Text style={styles.screenTitle}>Task Tracker</Text>
        <Text style={styles.summaryText}>
          {completedCount} of {tasks.length} completed
        </Text>

        <View style={styles.addTaskRow}>
          <TextInput
            value={taskInput}
            onChangeText={handleTaskInputChange}
            placeholder="Add a task"
            style={styles.input}
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleAddTask}
          />
          <Pressable style={styles.addButton} onPress={handleAddTask}>
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        </View>

        {validationError ? (
          <Text style={styles.validationError}>{validationError}</Text>
        ) : null}

        <View style={styles.filtersRow}>
          {FILTER_OPTIONS.map((option) => {
            const isSelected = filter === option.value;

            return (
              <Pressable
                key={option.value}
                onPress={() => setFilter(option.value)}
                style={[styles.filterButton, isSelected ? styles.filterButtonActive : null]}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    isSelected ? styles.filterButtonTextActive : null,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {isLoading ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyMessage}>Loading tasks...</Text>
          </View>
        ) : (
          <FlatList
            data={visibleTasks}
            keyExtractor={(item) => item.id}
            renderItem={renderTaskItem}
            contentContainerStyle={
              visibleTasks.length === 0 ? styles.emptyListContent : styles.listContent
            }
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyMessage}>{emptyMessage}</Text>
              </View>
            }
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f2f4f8",
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1a2433",
    marginBottom: 4,
  },
  summaryText: {
    color: "#516176",
    marginBottom: 18,
  },
  addTaskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#ced6e0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: "#0f62fe",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  addButtonText: {
    color: "#ffffff",
    fontWeight: "600",
  },
  validationError: {
    color: "#d02626",
    marginTop: 8,
    marginBottom: 4,
  },
  filtersRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    marginBottom: 14,
  },
  filterButton: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ced6e0",
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: "#ffffff",
  },
  filterButtonActive: {
    backgroundColor: "#1a2433",
    borderColor: "#1a2433",
  },
  filterButtonText: {
    color: "#405167",
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: "#ffffff",
  },
  listContent: {
    paddingBottom: 16,
    gap: 10,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 10,
  },
  taskIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#97a6ba",
    alignItems: "center",
    justifyContent: "center",
  },
  taskIndicatorComplete: {
    backgroundColor: "#25a56a",
    borderColor: "#25a56a",
  },
  taskIndicatorText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "700",
  },
  taskTitle: {
    flex: 1,
    color: "#1a2433",
    fontSize: 16,
  },
  taskTitleDone: {
    textDecorationLine: "line-through",
    color: "#7a8798",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  emptyMessage: {
    color: "#66788d",
    fontSize: 16,
    textAlign: "center",
  },
});
