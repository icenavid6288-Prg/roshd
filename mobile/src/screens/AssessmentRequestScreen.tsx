import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TextInput, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { useTheme } from '../context/ThemeContext';

export function AssessmentRequestScreen() {
    const { colors } = useTheme();
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState<'teen' | 'parent'>('teen');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const handleSubmit = () => {
        setErrorMsg(null);
        setSuccessMsg(null);

        const cleanName = name.trim();
        const cleanPhone = phone.trim();

        if (!cleanName) {
            setErrorMsg('لطفاً نام و نام خانوادگی را وارد کنید.');
            return;
        }
        if (!cleanPhone || cleanPhone.length < 10) {
            setErrorMsg('لطفاً شماره موبایل معتبر (حداقل ۱۰ رقم) وارد کنید.');
            return;
        }

        setSuccessMsg('درخواست جلسهٔ ارزیابی شما با موفقیت ثبت شد. مشاوران عمارت رشد به‌زودی با شما تماس خواهند گرفت.');
        setName('');
        setPhone('');
    };

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <View style={[styles.headerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.badgeRow}>
                        <Ionicons name="sparkles-outline" size={16} color="#C89A54" />
                        <Text style={styles.badgeText}>درخواست جلسهٔ ارزیابی · عمارت رشد</Text>
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>گشودن دروازهٔ ورود به عمارت</Text>
                    <Text style={[styles.subtitle, { color: colors.muted }]}>
                        جلسهٔ ارزیابی اولیه برای بررسی انگیزه، شناخت مسیر مناسب و پاسخ به پرسش‌های شما و والدین برگزار می‌شود.
                    </Text>
                </View>

                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    {errorMsg ? (
                        <View style={styles.errorBox}>
                            <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
                            <Text style={styles.errorText}>{errorMsg}</Text>
                        </View>
                    ) : null}

                    {successMsg ? (
                        <View style={styles.successBox}>
                            <Ionicons name="checkmark-circle-outline" size={16} color="#15803D" />
                            <Text style={styles.successText}>{successMsg}</Text>
                        </View>
                    ) : null}

                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.text }]}>نقش شما در درخواست</Text>
                        <View style={styles.roleRow}>
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => setRole('teen')}
                                style={[styles.roleBtn, role === 'teen' && styles.roleBtnActive]}
                            >
                                <Text style={[styles.roleBtnText, role === 'teen' && styles.roleBtnTextActive]}>
                                    نوجوان (۱۳ تا ۲۰ سال)
                                </Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => setRole('parent')}
                                style={[styles.roleBtn, role === 'parent' && styles.roleBtnActive]}
                            >
                                <Text style={[styles.roleBtnText, role === 'parent' && styles.roleBtnTextActive]}>
                                    والد / سرپرست
                                </Text>
                            </Pressable>
                        </View>
                    </View>

                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.text }]}>نام و نام خانوادگی</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                            value={name}
                            onChangeText={setName}
                            placeholder="مثلاً امیرحسین رضایی"
                            placeholderTextColor={colors.muted}
                        />
                    </View>

                    <View style={styles.field}>
                        <Text style={[styles.label, { color: colors.text }]}>شماره تماس همراه</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.bg, borderColor: colors.border, color: colors.text }]}
                            value={phone}
                            onChangeText={setPhone}
                            placeholder="09123456789"
                            placeholderTextColor={colors.muted}
                            keyboardType="phone-pad"
                        />
                    </View>

                    <Pressable
                        accessibilityRole="button"
                        onPress={handleSubmit}
                        style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]}
                    >
                        <Ionicons name="paper-plane-outline" size={16} color="#072118" />
                        <Text style={styles.submitBtnText}>ثبت درخواست جلسهٔ ارزیابی</Text>
                    </Pressable>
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
    card: { padding: 18, borderRadius: 20, borderWidth: 1, gap: 14 },
    errorBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#FEE2E2', padding: 10, borderRadius: 12 },
    errorText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#DC2626', textAlign: 'right', flex: 1 },
    successBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#DCFCE7', padding: 10, borderRadius: 12 },
    successText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#15803D', textAlign: 'right', flex: 1 },
    field: { gap: 6 },
    label: { fontFamily: 'VazirmatnBold', fontSize: 12, textAlign: 'right' },
    roleRow: { flexDirection: 'row-reverse', gap: 8 },
    roleBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#D8CFC4', alignItems: 'center', backgroundColor: '#FAF8F2' },
    roleBtnActive: { backgroundColor: '#0B2F22', borderColor: '#C89A54' },
    roleBtnText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#526B61' },
    roleBtnTextActive: { color: '#C89A54' },
    input: { height: 46, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontFamily: 'Vazirmatn', fontSize: 13, textAlign: 'right' },
    submitBtn: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#C89A54', height: 48, borderRadius: 14 },
    submitBtnText: { fontFamily: 'VazirmatnBlack', fontSize: 13, color: '#072118' },
    pressed: { opacity: 0.8 },
});
