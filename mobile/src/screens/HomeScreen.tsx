import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import type { RootStackNavigation } from '../navigation/types';

export function HomeScreen() {
    const navigation = useNavigation<RootStackNavigation>();
    const { colors, isDark, toggleTheme } = useTheme();
    const { user } = useAuth();
    const [refreshing, setRefreshing] = useState(false);
    const [execSpecs, setExecSpecs] = useState<any>(null);

    const loadSpecs = useCallback(async () => {
        try {
            const res = await api<any>('/api/v1/mansion/executive-specs');
            setExecSpecs(res);
        } catch {
            setExecSpecs(null);
        } finally {
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        void loadSpecs();
    }, [loadSpecs]);

    const tuition = execSpecs?.tuition || 'به‌زودی اعلام می‌شود';
    const capacity = execSpecs?.capacity || 'به‌زودی اعلام می‌شود';
    const duration = execSpecs?.duration || 'به‌زودی اعلام می‌شود';

    return (
        <Screen>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.container}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => {
                            setRefreshing(true);
                            void loadSpecs();
                        }}
                        tintColor="#C89A54"
                    />
                }
            >
                {/* Topbar */}
                <View style={styles.topbar}>
                    <View style={styles.brand}>
                        <View style={styles.logoBadge}>
                            <Ionicons name="business-outline" size={20} color="#C89A54" />
                        </View>
                        <View>
                            <Text style={[styles.greeting, { color: colors.text }]}>عمارت رشد</Text>
                            <Text style={[styles.brandCaption, { color: colors.muted }]}>
                                {user?.name ? `${user.name} · خوش آمدید` : 'حالت نمایشی'}
                            </Text>
                        </View>
                    </View>
                    <Pressable
                        accessibilityRole="button"
                        onPress={toggleTheme}
                        style={[styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                    >
                        <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={18} color={colors.text} />
                    </Pressable>
                </View>

                {/* Hero Mansion Card */}
                <View style={styles.heroCard}>
                    <View style={styles.pillRow}>
                        <View style={styles.pill}>
                            <Ionicons name="sparkles" size={12} color="#072118" />
                            <Text style={styles.pillText}>طراحی آینده نوجوان</Text>
                        </View>
                        <View style={styles.demoChip}>
                            <Text style={styles.demoChipText}>حالت نمایشی</Text>
                        </View>
                    </View>

                    <Text style={styles.heroQuote}>«استعداد یافتنی نیست؛ ساختنی است.»</Text>
                    <Text style={styles.heroSub}>
                        سامانه جامع استعدادیابی، راهروی ۱۲ در و پروندهٔ آینده برای نوجوانان ۱۳ تا ۲۰ سال.
                    </Text>

                    {/* Executive Specs Preview */}
                    <View style={styles.specsGrid}>
                        <View style={styles.specBox}>
                            <Text style={styles.specLabel}>شهریه دوره</Text>
                            <Text style={styles.specVal}>{tuition}</Text>
                        </View>
                        <View style={styles.specBox}>
                            <Text style={styles.specLabel}>ظرفیت پذیرش</Text>
                            <Text style={styles.specVal}>{capacity}</Text>
                        </View>
                        <View style={styles.specBox}>
                            <Text style={styles.specLabel}>مدت دوره</Text>
                            <Text style={styles.specVal}>{duration}</Text>
                        </View>
                    </View>
                </View>

                {/* Quick Navigation Grid */}
                <View style={styles.grid}>
                    {[
                        { title: 'راهروی ۱۲ در', subtitle: 'نقشهٔ مهارت‌ها و مراحل', icon: 'map-outline' as const, onPress: () => navigation.navigate('Roadmap') },
                        { title: 'پروندهٔ آینده', subtitle: 'بارگذاری خروجی و تکلیف', icon: 'folder-open-outline' as const, onPress: () => navigation.navigate('FutureFile') },
                        { title: 'نمای والد', subtitle: 'حمایت بدون مقایسه و رتبه', icon: 'shield-checkmark-outline' as const, onPress: () => navigation.navigate('ParentView') },
                        { title: 'صف کوچ', subtitle: 'بررسی خروجی‌ها و بازخورد', icon: 'people-outline' as const, onPress: () => navigation.navigate('CoachQueue') },
                        { title: 'درخواست ارزیابی', subtitle: 'فرم ورود به عمارت', icon: 'paper-plane-outline' as const, onPress: () => navigation.navigate('AssessmentRequest') },
                    ].map((item, idx) => (
                        <Pressable
                            key={idx}
                            onPress={item.onPress}
                            style={({ pressed }) => [
                                styles.tile,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                                pressed && styles.pressed,
                            ]}
                        >
                            <View style={styles.tileIconBox}>
                                <Ionicons name={item.icon} size={22} color="#C89A54" />
                            </View>
                            <View style={styles.tileCopy}>
                                <Text style={[styles.tileTitle, { color: colors.text }]}>{item.title}</Text>
                                <Text style={[styles.tileSub, { color: colors.muted }]} numberOfLines={1}>
                                    {item.subtitle}
                                </Text>
                            </View>
                            <Ionicons name="chevron-back" size={16} color={colors.muted} />
                        </Pressable>
                    ))}
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: { padding: 16, gap: 16, maxWidth: 800, alignSelf: 'center', width: '100%' },
    topbar: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
    brand: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
    logoBadge: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#0B2F22', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#C89A54' },
    greeting: { fontFamily: 'VazirmatnBlack', fontSize: 16, textAlign: 'right' },
    brandCaption: { fontFamily: 'Vazirmatn', fontSize: 11, textAlign: 'right' },
    iconButton: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    heroCard: { backgroundColor: '#072118', borderRadius: 24, padding: 20, gap: 12, borderWidth: 1, borderColor: 'rgba(200, 154, 84, 0.35)' },
    pillRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
    pill: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, backgroundColor: '#C89A54', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
    pillText: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#072118' },
    demoChip: { backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    demoChipText: { fontFamily: 'VazirmatnBold', fontSize: 10, color: '#C89A54' },
    heroQuote: { fontFamily: 'VazirmatnBlack', fontSize: 20, color: '#FAF8F2', textAlign: 'right', lineHeight: 32 },
    heroSub: { fontFamily: 'Vazirmatn', fontSize: 13, color: '#FAF8F2', opacity: 0.8, textAlign: 'right', lineHeight: 22 },
    specsGrid: { flexDirection: 'row-reverse', gap: 8, marginTop: 4 },
    specBox: { flex: 1, backgroundColor: '#0B2F22', padding: 10, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(200, 154, 84, 0.2)', alignItems: 'center', gap: 2 },
    specLabel: { fontFamily: 'Vazirmatn', fontSize: 10, color: '#FAF8F2', opacity: 0.7 },
    specVal: { fontFamily: 'VazirmatnBold', fontSize: 11, color: '#C89A54', textAlign: 'center' },
    grid: { gap: 10 },
    tile: { flexDirection: 'row-reverse', alignItems: 'center', padding: 16, borderRadius: 18, borderWidth: 1, gap: 12 },
    tileIconBox: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#0B2F22', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(200, 154, 84, 0.3)' },
    tileCopy: { flex: 1, alignItems: 'flex-end', gap: 2 },
    tileTitle: { fontFamily: 'VazirmatnBold', fontSize: 15, textAlign: 'right' },
    tileSub: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right' },
    pressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
});
