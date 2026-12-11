import React from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { useTheme } from '../context/ThemeContext';
import { faNum } from '../theme';
import type { RootStackNavigation } from '../navigation/types';

const ROOMS_DATA = [
    { number: 1, title: 'من کی هستم؟', goal: 'کشف ارزش‌ها، علایق و استعدادهای پایه', deliverable: 'پروفایل خودشناسی' },
    { number: 2, title: 'من می‌توانم', goal: 'پرورش ذهنیت رشد و عزت‌نفس عملی', deliverable: 'دفترچه شواهد موفقیت' },
    { number: 3, title: 'من خودم را مدیریت می‌کنم', goal: 'نظم شخصی، مدیریت زمان و عادت ۲۱ روزه', deliverable: 'تقویم هفتگی و برنامه عادت' },
    { number: 4, title: 'ارتباط با دیگران', goal: 'گوش دادن فعال، مرزبندی سالم و گفتگو', deliverable: 'ساختار ارتباطی و فن بیان' },
    { number: 5, title: 'صدای من و ارائه', goal: 'ساختاردهی پیام و ارائه ۳ دقیقه‌ای', deliverable: 'ارائه ۳ دقیقه‌ای ضبط‌شده' },
    { number: 6, title: 'حل مسئله و کار تیمی', goal: 'تفکر تحلیلی و تقسیم نقش در تیم', deliverable: 'بوم تحلیل مسئله تیمی' },
    { number: 7, title: 'دنیای دیجیتال و هوش مصنوعی', goal: 'سواد رسانه و کار مسئولانه با AI', deliverable: 'راهنمای استفاده امن از AI' },
    { number: 8, title: 'کشف مسیر تحصیلی و شغلی', goal: 'پیوند استعدادها با آینده و نمونه‌کار', deliverable: 'پورتفولیوی اولیه مسیر' },
    { number: 9, title: 'کشف مسئله واقعی', goal: 'مصاحبه با مخاطب و صورت‌بندی نیاز', deliverable: 'پرونده تعریف مسئله' },
    { number: 10, title: 'ساخت راه‌حل و MVP', goal: 'ساخت نمونه‌کار یا خدمت آزمایشی', deliverable: 'محصول یا خدمت کوچک آزمایشی' },
    { number: 11, title: 'تست، اصلاح و یادگیری', goal: 'دریافت بازخورد و اصلاح بر اساس داده', deliverable: 'گزارش تست و بازنگری' },
    { number: 12, title: 'ارائه نهایی به هیئت داوران', deliverable: 'ارائه نهایی و پرونده آینده', goal: 'دفاع از دست‌ساخته و دریافت گواهی' },
];

export function RoadmapScreen() {
    const navigation = useNavigation<RootStackNavigation>();
    const { colors } = useTheme();

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <View style={[styles.headerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.badgeRow}>
                        <Ionicons name="map-outline" size={16} color="#C89A54" />
                        <Text style={styles.badgeText}>راهروی ۱۲ در · نقشهٔ مهارت‌ها</Text>
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>طراحی آینده نوجوان</Text>
                    <Text style={[styles.subtitle, { color: colors.muted }]}>
                        هر در در عمارت رشد، گامی ساختاریافته برای کشف استعداد و ساخت خروجی واقعی است.
                    </Text>
                </View>

                <View style={styles.grid}>
                    {ROOMS_DATA.map((room) => (
                        <View
                            key={room.number}
                            style={[styles.doorCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                        >
                            <View style={styles.doorTop}>
                                <View style={styles.doorNumBox}>
                                    <Text style={styles.doorNumText}>در {faNum(room.number)}</Text>
                                </View>
                                <Ionicons name="lock-open-outline" size={16} color="#C89A54" />
                            </View>
                            <Text style={[styles.doorTitle, { color: colors.text }]} numberOfLines={1}>
                                {room.title}
                            </Text>
                            <Text style={[styles.doorGoal, { color: colors.muted }]} numberOfLines={2}>
                                {room.goal}
                            </Text>
                            <View style={styles.deliverablePill}>
                                <Ionicons name="document-text-outline" size={12} color="#C89A54" />
                                <Text style={styles.deliverableText} numberOfLines={1}>
                                    خروجی: {room.deliverable}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: { padding: 16, gap: 16, maxWidth: 800, alignSelf: 'center', width: '100%' },
    headerCard: {
        padding: 20,
        borderRadius: 20,
        borderWidth: 1,
        gap: 8,
    },
    badgeRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
    badgeText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#C89A54' },
    title: { fontFamily: 'VazirmatnBlack', fontSize: 20, textAlign: 'right' },
    subtitle: { fontFamily: 'Vazirmatn', fontSize: 13, textAlign: 'right', lineHeight: 22 },
    grid: { gap: 12 },
    doorCard: {
        padding: 16,
        borderRadius: 18,
        borderWidth: 1,
        gap: 8,
    },
    doorTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
    doorNumBox: {
        backgroundColor: '#C89A54',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 10,
    },
    doorNumText: { fontFamily: 'VazirmatnBlack', fontSize: 11, color: '#072118' },
    doorTitle: { fontFamily: 'VazirmatnBold', fontSize: 15, textAlign: 'right' },
    doorGoal: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 20 },
    deliverablePill: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(200, 154, 84, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        marginTop: 4,
    },
    deliverableText: { fontFamily: 'VazirmatnBold', fontSize: 11, color: '#C89A54', flex: 1, textAlign: 'right' },
});
