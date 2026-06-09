import { useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useVanity } from "../src/contexts/VanityContext";
import { colors, radii, shadows, spacing, typography } from "../src/theme";

const PENDING_KEY = "lumi_pending_vanity_image";
const NUM_COLUMNS = 3;
const CELL_GAP = spacing.sm;
const SCREEN_W = Dimensions.get("window").width;
const CELL_SIZE = (SCREEN_W - spacing.xl * 2 - CELL_GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

const CATEGORY_COLORS: Record<string, string> = {
  top: colors.primary,
  bottom: colors.textMuted,
  dress: "#C97FAB",
  outerwear: "#6B8F71",
  shoes: "#C09473",
  bag: "#A67B5B",
  accessory: "#756B61",
  beauty: "#E08FA0",
  other: colors.textMuted,
};

export default function Vanity() {
  const { items, loading, refresh, removeItem } = useVanity();
  const [pickingImage, setPickingImage] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const pickAndNavigate = async (fromCamera: boolean) => {
    setPickingImage(true);
    try {
      let result: ImagePicker.ImagePickerResult;
      if (fromCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission required", "Camera access is needed to photograph your items.");
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
          base64: true,
          allowsEditing: true,
          aspect: [3, 4],
        });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission required", "Photo library access is needed.");
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
          base64: true,
          allowsEditing: true,
          aspect: [3, 4],
        });
      }

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        // Store base64 in AsyncStorage (can be large)
        if (asset.base64) {
          await AsyncStorage.setItem(PENDING_KEY, asset.base64);
        }
        router.push({ pathname: "/vanity-confirm", params: { imageUri: asset.uri } });
      }
    } finally {
      setPickingImage(false);
    }
  };

  const handleFAB = () => {
    Alert.alert("Add item", "Choose source", [
      { text: "Take photo", onPress: () => pickAndNavigate(true) },
      { text: "Choose from library", onPress: () => pickAndNavigate(false) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const handleLongPress = (id: string, name: string) => {
    Alert.alert(
      "Remove item",
      `Remove "${name}" from your vanity?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeItem(id);
            } catch {
              Alert.alert("Error", "Could not remove item. Please try again.");
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={22} color={colors.textMain} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>My Vanity</Text>
          <Text style={styles.headerSub}>What you own</Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      {loading && items.length === 0 ? (
        <View style={styles.loadingState}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : items.length === 0 ? (
        // Empty state
        <View style={styles.emptyState}>
          <Ionicons name="color-palette-outline" size={56} color={colors.border} />
          <Text style={styles.emptyTitle}>Photograph your collection</Text>
          <Text style={styles.emptyBody}>
            Add products from your beauty shelf and LumiBeauty will suggest looks using what you already own.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
          {items.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.cell}
              onLongPress={() => handleLongPress(item.id, item.product_name)}
              activeOpacity={0.85}
              delayLongPress={400}
            >
              {item.image_url || item.image_base64 ? (
                <Image
                  source={{
                    uri: item.image_url
                      ? item.image_url
                      : `data:image/jpeg;base64,${item.image_base64}`,
                  }}
                  style={styles.cellImage}
                />
              ) : (
                <View style={[styles.cellImage, styles.cellImagePlaceholder]}>
                  <Ionicons name="image-outline" size={24} color={colors.border} />
                </View>
              )}
              <View style={styles.cellInfo}>
                <Text style={styles.cellName} numberOfLines={1}>{item.product_name}</Text>
                {item.brand ? (
                  <Text style={styles.cellBrand} numberOfLines={1}>{item.brand}</Text>
                ) : null}
                <View
                  style={[
                    styles.categoryBadge,
                    { backgroundColor: `${CATEGORY_COLORS[item.category] ?? colors.textMuted}1A` },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryBadgeText,
                      { color: CATEGORY_COLORS[item.category] ?? colors.textMuted },
                    ]}
                    numberOfLines={1}
                  >
                    {item.category}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* FAB */}
      {pickingImage ? (
        <View style={[styles.fab, { opacity: 0.6 }]}>
          <ActivityIndicator color="#fff" size="small" />
        </View>
      ) : (
        <TouchableOpacity style={styles.fab} onPress={handleFAB} activeOpacity={0.85}>
          <Ionicons name="camera" size={24} color="#fff" />
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: { ...typography.h3, fontSize: 17 },
  headerSub: { ...typography.small, marginTop: 1 },
  loadingState: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    gap: spacing.md,
  },
  emptyTitle: { ...typography.h3, textAlign: "center", marginTop: spacing.sm },
  emptyBody: { ...typography.body, textAlign: "center" },
  grid: {
    padding: spacing.xl,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: CELL_GAP,
  },
  cell: {
    width: CELL_SIZE,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    overflow: "hidden",
    ...shadows.card,
  },
  cellImage: {
    width: CELL_SIZE,
    height: CELL_SIZE * 1.2,
    backgroundColor: colors.surfaceSecondary,
  },
  cellImagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  cellInfo: {
    padding: spacing.xs + 2,
    gap: 2,
  },
  cellName: { fontSize: 11, fontWeight: "600", color: colors.textMain },
  cellBrand: { fontSize: 10, color: colors.textMuted },
  categoryBadge: {
    alignSelf: "flex-start",
    borderRadius: radii.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 2,
  },
  categoryBadgeText: { fontSize: 9, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.4 },
  fab: {
    position: "absolute",
    bottom: 32,
    right: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.ctaBg,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.cta,
  },
});
