import { supabase } from "@/lib/supabase";
import { router } from "expo-router";
import { useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput
} from "react-native";

export default function AddAssignment() {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAddAssignment() {
    if (!title || !dueDate) {
      Alert.alert("Error", "Assignment title and due date are required");
      return;
    }

    setLoading(true);

    // 1️⃣ Insert assignment
    const { data: assignment, error: assignmentError } = await supabase
      .from("assignments")
      .insert({
        title,
        subject,
        due_date: dueDate,
        given_date: new Date().toISOString().split("T")[0],
        active: true,
      })
      .select()
      .single();

    if (assignmentError) {
      setLoading(false);
      Alert.alert("Error", assignmentError.message);
      return;
    }

    // 2️⃣ Fetch all students
    const { data: students, error: studentError } = await supabase
      .from("students")
      .select("id");

    if (studentError || !students) {
      setLoading(false);
      Alert.alert("Error", "Failed to fetch students");
      return;
    }

    // 3️⃣ Create submission rows (checkbox logic)
    const submissions = students.map((student) => ({
      student_id: student.id,
      assignment_id: assignment.id,
      submitted: false,
      submission_date: null,
    }));

    const { error: submissionError } = await supabase
      .from("submissions")
      .insert(submissions);

    if (submissionError) {
      setLoading(false);
      Alert.alert("Error", submissionError.message);
      return;
    }

    setLoading(false);
    Alert.alert("Success", "Assignment added successfully");

    router.back(); // go back to home
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Add Assignment</Text>

      <TextInput
        placeholder="Assignment Title"
        placeholderTextColor="#94A3B8"
        value={title}
        onChangeText={setTitle}
        style={styles.input}
      />

      <TextInput
        placeholder="Subject (optional)"
        placeholderTextColor="#94A3B8"
        value={subject}
        onChangeText={setSubject}
        style={styles.input}
      />

      <TextInput
        placeholder="Due Date (YYYY-MM-DD)"
        placeholderTextColor="#94A3B8"
        value={dueDate}
        onChangeText={setDueDate}
        style={styles.input}
      />

      <Pressable
        onPress={handleAddAssignment}
        disabled={loading}
        style={({ pressed }) => [
          styles.button,
          pressed && { opacity: 0.8 },
        ]}
      >
        <Text style={styles.buttonText}>
          {loading ? "Saving..." : "Save Assignment"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#020617",
    padding: 20,
    paddingTop: 60,
  },
  header: {
    fontSize: 28,
    fontWeight: "700",
    color: "#F8FAFC",
    marginBottom: 30,
  },
  input: {
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#1E293B",
    borderRadius: 12,
    padding: 14,
    color: "#F8FAFC",
    marginBottom: 16,
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 14,
    marginTop: 10,
  },
  buttonText: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});
