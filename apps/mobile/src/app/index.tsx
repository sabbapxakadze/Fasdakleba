import { healthResponseSchema } from "@fasdakleba/contracts";
import { StyleSheet, Text, View } from "react-native";

// Slice 2.1 proof: the phone runs Zod from the shared contracts package. The sample below is
// parsed on the device; nothing is fetched yet (the network test is slice 2.3).
const sample = healthResponseSchema.safeParse({
  status: "ok",
  service: "fasdakleba-api",
  timestamp: "2030-01-01T00:00:00.000Z",
});
const bad = healthResponseSchema.safeParse({ status: "nope" });

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fasdakleba</Text>
      <Text>Hello from the iPhone</Text>
      <Text>Zod accepts a valid sample: {String(sample.success)}</Text>
      <Text>Zod rejects a bad sample: {String(!bad.success)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  title: { fontSize: 28, fontWeight: "600" },
});
