import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

// Mocking your COLORS object based on your style snippet
const COLORS = {
  bg: "#020617",
  card: "#0f172a",
  text: "#F8FAFC",
  muted: "#94A3B8",
  link: "#60A5FA",
  accent: "#5EEAD4", // Matches your marksText color
};

type Assignment = {
  id: number;
  title: string;
};

type Submission = {
  id: number;
  submitted: boolean;
  students: {
    name: string;
    roll_no: string;
  } | null;
};

export default function StatusScreen() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [submitted, setSubmitted] = useState<Submission[]>([]);
  const [pending, setPending] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAssignments();
  }, []);

  async function fetchAssignments() {
    const { data } = await supabase.from("assignments").select("id, title");
    setAssignments(data || []);
  }

  async function loadStatus(assignment: Assignment) {
    setLoading(true);
    setSelected(assignment);

    const { data, error } = await supabase
      .from("submissions")
      .select(`id, submitted, students (name, roll_no)`)
      .eq("assignment_id", assignment.id)
      .order("roll_no", { foreignTable: "students", ascending: true });

    if (!error && data) {
      const all = (data as unknown) as Submission[];
      // Alphanumeric sort for Roll Numbers
      all.sort((a, b) =>
        (a.students?.roll_no ?? "").localeCompare(b.students?.roll_no ?? "", undefined, { numeric: true })
      );

      setSubmitted(all.filter((s) => s.submitted));
      setPending(all.filter((s) => !s.submitted));
    }
    setLoading(false);
  }

  // --- COMPONENT: Table Row ---
  const RenderTableRow = ({ item, isHeader = false }: { item?: Submission; isHeader?: boolean }) => (
    <View style={[styles.tableRow, isHeader && styles.tableHeaderRow]}>
      <Text style={[styles.colName, isHeader && styles.headerLabel]}>
        {isHeader ? "NAME" : item?.students?.name}
      </Text>
      <Text style={[styles.colRoll, isHeader && styles.headerLabel]}>
        {isHeader ? "ROLL NO" : item?.students?.roll_no}
      </Text>
    </View>
  );

  if (!selected) {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>Assignments</Text>
        <FlatList
          data={assignments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => loadStatus(item)}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.file}>View Status →</Text>
            </Pressable>
          )}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Pressable style={styles.backBtn} onPress={() => setSelected(null)}>
        <Text style={styles.file}>← Back to List</Text>
      </Pressable>

      <Text style={styles.header}>{selected.title}</Text>

      {loading ? (
        <ActivityIndicator color={COLORS.accent} size="large" />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* SUBMITTED SECTION */}
          <View style={styles.marksBtn}>
            <Text style={styles.marksText}>SUBMITTED ({submitted.length})</Text>
          </View>
          
          <View style={styles.tableContainer}>
            <RenderTableRow isHeader />
            {submitted.map((s) => (
              <RenderTableRow key={s.id} item={s} />
            ))}
          </View>

          {/* PENDING SECTION */}
          <View style={[styles.marksBtn, { backgroundColor: "#451a1a", marginTop: 30 }]}>
            <Text style={[styles.marksText, { color: "#fca5a5" }]}>
              PENDING ({pending.length})
            </Text>
          </View>

          <View style={styles.tableContainer}>
            <RenderTableRow isHeader />
            {pending.map((s) => (
              <RenderTableRow key={s.id} item={s} />
            ))}
          </View>

          <View style={{ height: 50 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bg,
    paddingHorizontal: 20,
    paddingTop: 60,
    flex: 1,
  },
  header: {
    fontSize: 32,
    color: COLORS.text,
    fontWeight: "700",
    marginBottom: 26,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 22,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  title: {
    fontSize: 19,
    color: COLORS.text,
    fontWeight: "600",
  },
  file: {
    color: COLORS.link,
    marginTop: 8,
    fontSize: 14,
    fontWeight: "500",
  },
  marksBtn: {
    backgroundColor: "#134E4A",
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 10,
  },
  marksText: {
    color: "#5EEAD4",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 1,
  },
  // --- Table Styles ---
  tableContainer: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  tableHeaderRow: {
    backgroundColor: "#1e293b50",
  },
  headerLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  colName: {
    flex: 2,
    color: COLORS.text,
    fontSize: 15,
  },
  colRoll: {
    flex: 1,
    color: COLORS.accent,
    fontSize: 15,
    textAlign: "right",
    fontWeight: "600",
  },
  backBtn: {
    marginBottom: 10,
  },
});