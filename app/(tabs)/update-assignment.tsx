import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

// Premium Color Palette
const COLORS = {
  bg: "#020617",
  card: "#0f172a",
  border: "#1E293B",
  text: "#F8FAFC",
  muted: "#94A3B8",
  primary: "#38bdf8", // Sky blue
  success: "#10b981", // Emerald
  successBg: "#064e3b",
  pending: "#64748b",
  pendingBg: "#1e293b",
};

type Assignment = { id: number; title: string };
type Student = { name: string | null; roll_no: string | null };
type Submission = { id: number; submitted: boolean; students: Student | null };

export default function UpdateAssignment() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadAssignments(); }, []);

  async function loadAssignments() {
    const { data, error } = await supabase.from("assignments").select("id, title").eq("active", true);
    if (error) { Alert.alert("Error", error.message); return; }
    setAssignments(data ?? []);
  }

  async function loadSubmissions(assignment: Assignment) {
    setLoading(true);
    setSelectedAssignment(assignment);
    const { data, error } = await supabase
      .from("submissions")
      .select(`id, submitted, students (name, roll_no)`)
      .eq("assignment_id", assignment.id);

    if (error) {
      Alert.alert("Error", error.message);
      setLoading(false);
      return;
    }

    let all = (data as unknown) as Submission[] ?? [];
    all.sort((a, b) => (a.students?.roll_no ?? "").localeCompare(b.students?.roll_no ?? "", undefined, { numeric: true }));
    setSubmissions(all);
    setLoading(false);
  }

  async function toggleSubmission(id: number, currentStatus: boolean) {
    const newStatus = !currentStatus;
    // Optimistic Update
    setSubmissions(prev => prev.map(item => item.id === id ? { ...item, submitted: newStatus } : item));

    const { error } = await supabase
      .from("submissions")
      .update({ 
        submitted: newStatus, 
        submission_date: newStatus ? new Date().toISOString() : null 
      })
      .eq("id", id);

    if (error) {
      Alert.alert("Error", "Sync failed");
      setSubmissions(prev => prev.map(item => item.id === id ? { ...item, submitted: currentStatus } : item));
    }
  }

  if (!selectedAssignment) {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>Assignments</Text>
        <FlatList
          data={assignments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => loadSubmissions(item)}>
              <Text style={styles.cardText}>{item.title}</Text>
              <Text style={styles.cardArrow}>→</Text>
            </Pressable>
          )}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Pressable onPress={() => setSelectedAssignment(null)} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <Text style={styles.headerSmall} numberOfLines={1}>{selectedAssignment.title}</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={submissions}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={styles.studentInfo}>
                <Text style={styles.name}>{item.students?.name ?? "Unknown"}</Text>
                <View style={styles.rollBadge}>
                  <Text style={styles.rollText}>ROLL {item.students?.roll_no ?? "—"}</Text>
                </View>
              </View>

              <Pressable 
                onPress={() => toggleSubmission(item.id, item.submitted)}
                style={[
                  styles.statusBadge, 
                  item.submitted ? styles.submittedBadge : styles.pendingBadge
                ]}
              >
                <Text style={[
                  styles.statusText, 
                  item.submitted ? styles.submittedText : styles.pendingText
                ]}>
                  {item.submitted ? "DONE" : "MARK"}
                </Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 24, paddingTop: 60 },
  header: { fontSize: 34, fontWeight: "800", color: COLORS.text, marginBottom: 24, letterSpacing: -0.5 },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 30, gap: 16 },
  backBtn: { backgroundColor: COLORS.card, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
  backText: { color: COLORS.primary, fontSize: 18, fontWeight: "700" },
  headerSmall: { fontSize: 22, fontWeight: "700", color: COLORS.text, flex: 1 },
  
  card: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    padding: 20, 
    backgroundColor: COLORS.card, 
    borderRadius: 20, 
    marginBottom: 16, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    // Soft glow effect
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  cardText: { color: COLORS.text, fontSize: 18, fontWeight: "600" },
  cardArrow: { color: COLORS.primary, fontSize: 18, fontWeight: "700" },

  row: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    paddingVertical: 18, 
    borderBottomWidth: 1, 
    borderColor: COLORS.border 
  },
  studentInfo: { flex: 1, gap: 6 },
  name: { color: COLORS.text, fontSize: 17, fontWeight: "600", letterSpacing: 0.2 },
  rollBadge: { 
    backgroundColor: "#1e293b", 
    alignSelf: 'flex-start', 
    paddingHorizontal: 8, 
    paddingVertical: 2, 
    borderRadius: 6 
  },
  rollText: { color: COLORS.muted, fontSize: 11, fontWeight: "800" },

  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  submittedBadge: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.success,
  },
  pendingBadge: {
    backgroundColor: 'transparent',
    borderColor: COLORS.border,
  },
  statusText: { fontSize: 13, fontWeight: "800", letterSpacing: 1 },
  submittedText: { color: COLORS.success },
  pendingText: { color: COLORS.muted },
});