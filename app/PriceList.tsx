import React, { useState, useEffect, useCallback, memo } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { CryptoCurrency, useFetchPriceList } from "./useInterviewHook";

// Constants for item & separator heights to let FlatList skip measurement
const ITEM_HEIGHT = 70; // must match styles.itemContainer height
const SEPARATOR_HEIGHT = 1; // must match styles.separator height

// Memoized row component so re-renders are only when item props change
const PriceRow = memo(({ item }: { item: CryptoCurrency }) => {
  const formatPrice = (price: number): string => {
    if (price >= 1) return price.toFixed(2);
    if (price >= 0.01) return price.toFixed(2);
    return price.toFixed(5);
  };
  return (
    <View style={styles.itemContainer}>
      <View style={styles.headerRow}>
        <Text style={styles.nameText}>{item.name}</Text>
        {item.tags && item.tags.length > 0 && (
          <View style={styles.tagsRow}>
            {item.tags.map((tag) => (
              <View
                key={tag}
                style={[
                  styles.tagChip,
                  tag === "deposit"
                    ? styles.tagDeposit
                    : tag === "withdrawal"
                    ? styles.tagWithdrawal
                    : null,
                ]}
              >
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      <Text style={styles.priceText}>
        USD: {formatPrice(item.usd)}
        {typeof item.eur === "number" ? `  EUR: ${formatPrice(item.eur)}` : ""}
      </Text>
    </View>
  );
});
PriceRow.displayName = "PriceRow";

const PriceList: React.FC = () => {
  const { priceList, loading, error, refetch } = useFetchPriceList();
  const [filteredData, setFilteredData] = useState<CryptoCurrency[]>([]);

  useEffect(() => {
    // Set filtered data directly; add search/filter logic later if needed
    setFilteredData(priceList);
  }, [priceList]);

  // Stable callbacks & helpers for FlatList
  const keyExtractor = useCallback(
    (item: CryptoCurrency) => item.id.toString(),
    []
  );
  const renderItem = useCallback(
    ({ item }: { item: CryptoCurrency }) => <PriceRow item={item} />,
    []
  );
  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);
  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: ITEM_HEIGHT + SEPARATOR_HEIGHT,
      offset: (ITEM_HEIGHT + SEPARATOR_HEIGHT) * index,
      index,
    }),
    []
  );
  const ListEmptyComponent = useCallback(
    () =>
      !loading && !error ? (
        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>No data available</Text>
        </View>
      ) : null,
    [loading, error]
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {loading && (
        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>Loading prices...</Text>
        </View>
      )}
      {!!error && !loading && (
        <View style={styles.statusContainer}>
          <Text style={[styles.statusText, { color: "#B00020" }]}>
            Error: {error}
          </Text>
          <TouchableOpacity onPress={refetch} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
      <FlatList
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={onRefresh}
        getItemLayout={getItemLayout}
        removeClippedSubviews
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        updateCellsBatchingPeriod={50}
        windowSize={10}
        contentContainerStyle={
          priceList.length === 0 && !loading
            ? { flexGrow: 1, justifyContent: "center" }
            : undefined
        }
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={ListEmptyComponent}
      />
    </SafeAreaView>
  );
};

// Extracted separator to avoid re-creating inline component
const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  searchContainer: {
    padding: 10,
    backgroundColor: "#F5F5F5",
  },
  searchInput: {
    height: 40,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
  },
  list: {
    flex: 1,
  },
  itemContainer: {
    paddingHorizontal: 16,
    height: 70,
    justifyContent: "center",
  },
  nameText: {
    fontSize: 18,
    color: "#000000",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 4,
  },
  tagsRow: {
    flexDirection: "row",
    marginLeft: 4,
    flexShrink: 1,
    gap: 6,
  },
  tagChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#EEE",
  },
  tagDeposit: {
    backgroundColor: "rgba(0,160,60,0.15)",
  },
  tagWithdrawal: {
    backgroundColor: "rgba(200,0,40,0.15)",
  },
  tagText: {
    fontSize: 11,
    fontWeight: "500",
    textTransform: "capitalize",
    color: "#222",
  },
  priceText: {
    fontSize: 14,
    marginTop: 2,
    color: "#333333",
  },
  separator: {
    height: 1,
    backgroundColor: "#E5E5E5",
  },
  statusContainer: {
    padding: 16,
    alignItems: "center",
  },
  statusText: {
    fontSize: 14,
    color: "#555",
  },
  retryBtn: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#0A84FF",
    borderRadius: 6,
  },
  retryText: {
    color: "#fff",
    fontSize: 14,
  },
});

export default PriceList;
