import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const API_URL = "http://127.0.0.1:8000";

type User = {
  id: string;
  username: string;
  points: number;
};

type LeaderboardUser = {
  rank: number;
  id: string;
  username: string;
  points: number;
};

function getRankEmoji(rank: number) {
  if (rank === 1) return "👑";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return "🔥";
}

function getFlexTitle(points: number) {
  if (points >= 10000) return "Flex Legend";
  if (points >= 5000) return "Elite Flexer";
  if (points >= 1000) return "Gold Flexer";
  if (points >= 500) return "Silver Flexer";
  if (points >= 100) return "Starter Flexer";
  return "New Flexer";
}

export default function HomeScreen() {
  const [username, setUsername] = useState("");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function loadLeaderboard() {
    try {
      const response = await fetch(`${API_URL}/leaderboard`);
      const data = await response.json();
      setLeaderboard(data);
      setMessage("");
    } catch (error) {
      setMessage("Backend not connected");
    }
  }

  async function createUser() {
    if (!username.trim()) {
      setMessage("Please enter a username");
      return;
    }

    setIsLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Could not create user");
        return;
      }

      setCurrentUser(data);
      await loadLeaderboard();
    } catch (error) {
      setMessage("Could not connect to backend");
    } finally {
      setIsLoading(false);
    }
  }

  async function addPoints() {
    if (!currentUser) return;

    setIsLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/points`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: currentUser.id,
          points: 100,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Could not add points");
        return;
      }

      setCurrentUser(data);
      await loadLeaderboard();
    } catch (error) {
      setMessage("Could not connect to backend");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadLeaderboard();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>FlexRank</Text>
          <Text style={styles.tagline}>Climb the board. Own the status.</Text>
        </View>

        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      {!currentUser ? (
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Enter the flex arena</Text>
          <Text style={styles.heroText}>
            Pick your name and start climbing the global status board.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Your flex name"
            placeholderTextColor="#6B7280"
            value={username}
            onChangeText={setUsername}
          />

          <Pressable style={styles.primaryButton} onPress={createUser}>
            <Text style={styles.primaryButtonText}>Join FlexRank</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.heroCard}>
          <View style={styles.profileTop}>
            <View>
              <Text style={styles.smallLabel}>Logged in as</Text>
              <Text style={styles.profileName}>{currentUser.username}</Text>
            </View>

            <View style={styles.titleBadge}>
              <Text style={styles.titleBadgeText}>
                {getFlexTitle(currentUser.points)}
              </Text>
            </View>
          </View>

          <View style={styles.pointsBox}>
            <Text style={styles.pointsNumber}>{currentUser.points}</Text>
            <Text style={styles.pointsLabel}>Flex Points</Text>
          </View>

          <Pressable style={styles.primaryButton} onPress={addPoints}>
            <Text style={styles.primaryButtonText}>+100 Flex Points</Text>
          </Pressable>
        </View>
      )}

      {isLoading && <ActivityIndicator style={styles.loader} />}

      {message ? (
        <View style={styles.messageBox}>
          <Text style={styles.messageText}>{message}</Text>
        </View>
      ) : null}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Global Leaderboard</Text>
        <Text style={styles.sectionSubtitle}>{leaderboard.length} players</Text>
      </View>

      <FlatList
        data={leaderboard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View
            style={[styles.rankCard, item.rank === 1 && styles.firstPlaceCard]}
          >
            <View style={styles.rankCircle}>
              <Text style={styles.rankEmoji}>{getRankEmoji(item.rank)}</Text>
              <Text style={styles.rankNumber}>#{item.rank}</Text>
            </View>

            <View style={styles.playerInfo}>
              <Text style={styles.playerName}>{item.username}</Text>
              <Text style={styles.playerTitle}>
                {getFlexTitle(item.points)}
              </Text>
            </View>

            <View style={styles.playerPointsBox}>
              <Text style={styles.playerPoints}>{item.points}</Text>
              <Text style={styles.playerPointsLabel}>PTS</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: "#070B18",
  },
  header: {
    marginTop: 24,
    marginBottom: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  appName: {
    fontSize: 42,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -1.5,
  },
  tagline: {
    marginTop: 4,
    fontSize: 15,
    color: "#9CA3AF",
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#263244",
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: "#22C55E",
    marginRight: 6,
  },
  liveText: {
    color: "#D1D5DB",
    fontSize: 12,
    fontWeight: "800",
  },
  heroCard: {
    backgroundColor: "#111827",
    borderRadius: 28,
    padding: 22,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#263244",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    marginBottom: 8,
  },
  heroText: {
    color: "#9CA3AF",
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 18,
  },
  input: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderRadius: 18,
    marginBottom: 14,
    fontSize: 16,
    color: "#111827",
  },
  primaryButton: {
    backgroundColor: "#FBBF24",
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "900",
  },
  profileTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  smallLabel: {
    color: "#9CA3AF",
    fontSize: 14,
    marginBottom: 6,
  },
  profileName: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "900",
  },
  titleBadge: {
    backgroundColor: "#1F2937",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#374151",
  },
  titleBadgeText: {
    color: "#FBBF24",
    fontSize: 12,
    fontWeight: "800",
  },
  pointsBox: {
    backgroundColor: "#0B1020",
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#263244",
  },
  pointsNumber: {
    color: "#FBBF24",
    fontSize: 44,
    fontWeight: "900",
  },
  pointsLabel: {
    color: "#9CA3AF",
    fontSize: 15,
    marginTop: 2,
  },
  loader: {
    marginVertical: 10,
  },
  messageBox: {
    backgroundColor: "#2A1217",
    borderColor: "#7F1D1D",
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  messageText: {
    color: "#FCA5A5",
    fontWeight: "700",
  },
  sectionHeader: {
    marginTop: 4,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "900",
  },
  sectionSubtitle: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "700",
  },
  listContent: {
    paddingBottom: 120,
  },
  rankCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 22,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#263244",
  },
  firstPlaceCard: {
    borderColor: "#FBBF24",
    backgroundColor: "#17140A",
  },
  rankCircle: {
    width: 62,
    height: 62,
    borderRadius: 22,
    backgroundColor: "#0B1020",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    borderWidth: 1,
    borderColor: "#263244",
  },
  rankEmoji: {
    fontSize: 20,
  },
  rankNumber: {
    color: "#FBBF24",
    fontSize: 13,
    fontWeight: "900",
    marginTop: 2,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "900",
  },
  playerTitle: {
    color: "#9CA3AF",
    fontSize: 13,
    marginTop: 3,
  },
  playerPointsBox: {
    alignItems: "flex-end",
  },
  playerPoints: {
    color: "#FBBF24",
    fontSize: 20,
    fontWeight: "900",
  },
  playerPointsLabel: {
    color: "#6B7280",
    fontSize: 11,
    fontWeight: "900",
  },
});
