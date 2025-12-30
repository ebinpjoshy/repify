import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const COLORS = {
  bg: "#020617",
  card: "#020617",
  text: "#F8FAFC",
  muted: "#94A3B8",
};

export default function HomeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Assignment Manager</Text>

      {/* Add Assignment */}
      <Pressable
        onPress={() => router.push("/(tabs)/add-assignment")}
        style={({ pressed }) => [
          styles.mainCard,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardRow}>
          <View style={styles.rowLeft}>
            <Ionicons
              name="add-circle-outline"
              size={22}
              color={COLORS.text}
            />
            <Text style={styles.cardTitle}>Add Assignment</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={COLORS.muted}
          />
        </View>
        <Text style={styles.cardSub}>
          Create a new assignment and due date
        </Text>
      </Pressable>

      {/* Update Assignment */}
      <Pressable
        onPress={() => router.push("/(tabs)/update-assignment")}
        style={({ pressed }) => [
          styles.mainCard,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardRow}>
          <View style={styles.rowLeft}>
            <Ionicons
              name="checkbox-outline"
              size={22}
              color={COLORS.text}
            />
            <Text style={styles.cardTitle}>Update Assignment</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={COLORS.muted}
          />
        </View>
        <Text style={styles.cardSub}>
          Mark student submissions
        </Text>
      </Pressable>

      {/* View Submission Status */}
      <Pressable
        onPress={() => router.push("/(tabs)/status")}
        style={({ pressed }) => [
          styles.mainCard,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardRow}>
          <View style={styles.rowLeft}>
            <Ionicons
              name="bar-chart-outline"
              size={22}
              color={COLORS.text}
            />
            <Text style={styles.cardTitle}>View Submission Status</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={COLORS.muted}
          />
        </View>
        <Text style={styles.cardSub}>
          See submitted & pending students
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bg,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 30,
    flexGrow: 1,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  header: {
    fontSize: 32,
    color: COLORS.text,
    fontWeight: "700",
    marginBottom: 26,
  },
  mainCard: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 22,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  cardPressed: {
    transform: [{ scale: 0.96 }],
    backgroundColor: "#020617",
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 19,
    color: COLORS.text,
    fontWeight: "600",
  },
  cardSub: {
    color: COLORS.muted,
    marginTop: 6,
    fontSize: 13,
  },
});
