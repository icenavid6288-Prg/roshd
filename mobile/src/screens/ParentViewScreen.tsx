import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { useTheme } from '../context/ThemeContext';
import { faNum } from '../theme';

export function ParentViewScreen() {
    const { colors } = useTheme();

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <View style={[styles.headerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.badgeRow}>
                        <Ionicons name="shield-checkmark-outline" size={16} color="#C89A54" />
                        <Text style={styles.badgeText}>نمای والد · همراهی و حمایت بدون رقابت</Text>
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>گزارش پیشرفت و حمایت سازنده</Text>
                    <Text style={[styles.subtitle, { color: colors.muted }]}>
                        در عمارت رشد، والدین نقش تماشاگر نگران یا کنترل‌گر را ندارند؛ بلکه نخستین پایگاه حمایتیِ مسیر استقلال نوجوان هستند.
                    </Text>
                </View>

                {/* Status Box */}
                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.row}>
                        <Ionicons name="sparkles-outline" size={20} color="#C89A54" />
                        <Text style={[styles.cardTitle, { color: colors.text }]}>وضعیت کلی مسیر نوجوان</Text>
                    </View>
                    <View style={styles.metricsGrid}>
                        <View style={[styles.metricBox, { backgroundColor: colors.bg }]}>
                            <Text style={[styles.metricNum, { color: colors.text }]}>{faNum('۴')} از {faNum('۱۲')}</Text>
                            <Text style={[styles.metricLabel, { color: colors.muted }]}>درهای عبورکرده</Text>
                        </View>
                        <View style={[styles.metricBox, { backgroundColor: colors.bg }]}>
                            <Text style={[styles.metricNum, { color: colors.text }]}>فعال</Text>
                            <Text style={[styles.metricLabel, { color: colors.muted }]}>وضعیت استمرار</Text>
                        </View>
                    </View>
                </View>

                {/* Recent Deliverables & Coach Feedback */}
                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>خروجی‌های اخیر و خلاصهٔ بازخورد کوچ</Text>
                    <View style={[styles.deliverableRow, { backgroundColor: colors.bg }]}>
                        <View style={styles.delHead}>
                            <Text style={[styles.delTitle, { color: colors.text }]}>ساختار ارائه ۳ دقیقه‌ای (در ۵)</Text>
                            <Text style={styles.delStatus}>تأییدشده</Text>
                        </View>
                        <Text style={[styles.delFeedback, { color: colors.muted }]}>
                            بازخورد کوچ: تسلط بر لحن و شروع طوفانی بهبود یافته است. والدین عزیز می‌توانند با گوش دادن به تمرین ارائه، فضای حمایتی ایجاد کنند.
                        </Text>
                    </View>
                </View>

                {/* Parent Posture Guide */}
                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>راهنمای والدِ حامی (به‌جای کنترل‌گر)</Text>
                    <View style={styles.guideList}>
                        {[
                            'پرهیز از مقایسهٔ نوجوان با دیگران یا نمره‌محوری',
                            'شنیدن فعالِ ایده‌ها بدون قضاوت زودهنگام در تمرین‌های خانه',
                            'واگذاری مسئولیت ساخت خروجی‌ها مستقیماً به خود نوجوان',
                        ].map((tip, idx) => (
                            <View key={idx} style={styles.guideItem}>
                                <Ionicons name="checkmark-circle" size={16} color="#C89A54" />
                                <Text style={[styles.guideText, { color: colors.text }]}>{tip}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: { padding: 16, gap: 16, maxWidth: 800, alignSelf: 'center', width: '100%' },
    headerCard: { padding: 20, borderRadius: 20, borderWidth: 1, gap: 8 },
    badgeRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
    badgeText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#C89A54' },
    title: { fontFamily: 'VazirmatnBlack', fontSize: 20, textAlign: 'right' },
    subtitle: { fontFamily: 'Vazirmatn', fontSize: 13, textAlign: 'right', lineHeight: 22 },
    card: { padding: 18, borderRadius: 20, borderWidth: 1, gap: 12 },
    row: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
    cardTitle: { fontFamily: 'VazirmatnBold', fontSize: 15, textAlign: 'right' },
    metricsGrid: { flexDirection: 'row-reverse', gap: 10, marginTop: 4 },
    metricBox: { flex: 1, padding: 14, borderRadius: 14, alignItems: 'center', gap: 4 },
    metricNum: { fontFamily: 'VazirmatnBlack', fontSize: 18 },
    metricLabel: { fontFamily: 'Vazirmatn', fontSize: 11 },
    deliverableRow: { padding: 14, borderRadius: 14, gap: 6 },
    delHead: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
    delTitle: { fontFamily: 'VazirmatnBold', fontSize: 13 },
    delStatus: { fontFamily: 'VazirmatnBold', fontSize: 11, color: '#15803D' },
    delFeedback: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', lineHeight: 20 },
    guideList: { gap: 10, marginTop: 4 },
    guideItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
    guideText: { fontFamily: 'Vazirmatn', fontSize: 12, textAlign: 'right', flex: 1 },
});
