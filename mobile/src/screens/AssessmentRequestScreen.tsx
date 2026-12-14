import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TextInput, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components';
import { useTheme } from '../context/ThemeContext';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function normalizePhoneDigits(raw: string): string {
    return raw
        .replace(/[۰-۹]/g, (ch) => String(PERSIAN_DIGITS.indexOf(ch)))
        .replace(/[٠-٩]/g, (ch) => String(ARABIC_DIGITS.indexOf(ch)))
        .replace(/[\s-]+/g, '')
        .trim();
}

const DRY_RUN_BEFORE_NOTICE =
    'این فرم در حالت نمایشی و با متن «پیش‌نویس اولیه» حریم خصوصی فعال است؛ اطلاعات شما در هیچ پایگاه‌داده یا فایلی ذخیره نمی‌شود و هنوز درخواستی ثبت نمی‌گردد.';
const DRY_RUN_AFTER_MESSAGE =
    'ارسال آزمایشی شما دریافت و اعتبارسنجی شد، اما به دلیل فعال بودن حالت نمایشی و «پیش‌نویس اولیه»، هیچ اطلاعاتی ذخیره نشده و درخواستی ثبت نگردیده است.';

export function AssessmentRequestScreen() {
    const { colors } = useTheme();
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState<'teen' | 'parent'>('teen');
    const [consent, setConsent] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const handleSubmit = () => {
        setErrorMsg(null);
        setSuccessMsg(null);

        const cleanName = name.trim();
        const normalizedPhone = normalizePhoneDigits(phone);

        if (cleanName.length < 2) {
            setErrorMsg('لطفاً نام و نام خانوادگی (حداقل ۲ حرف) را وارد کنید.');
            return;
        }
        if (!/^09\d{9}$/.test(normalizedPhone)) {
            setErrorMsg('لطفاً شماره موبایل معتبر ۱۱ رقمی (با شروع ۰۹) وارد کنید.');
            return;
        }
        if (!consent) {
            setErrorMsg('تایید رضایت‌نامه و آگاهی از وضعیت پیش‌نویس حریم خصوصی پیش از ارسال الزامی است.');
            return;
        }

        // Dry-run only: do NOT persist personal data or promise real callback
        setSuccessMsg(DRY_RUN_AFTER_MESSAGE);
        setName('');
        setPhone('');
        setConsent(false);
    };

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                {/* Deep Emerald Reception Header */}
                <View style={styles.receptionHeader}>
                    <Text style={styles.eyebrow}>میز پذیرش عمارت رشد · حالت نمایشی</Text>
                    <Text style={styles.title}>درخواست جلسهٔ ارزیابی و طراحی مسیر</Text>
                    <Text style={styles.subtitle}>{DRY_RUN_BEFORE_NOTICE}</Text>
                </View>

                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.gold }]}>
                    {errorMsg ? (
                        <View style={styles.errorBox}>
                            <Ionicons name="alert-circle-outline" size={16} color="#B91C1C" />
                            <Text style={styles.errorText}>{errorMsg}</Text>
                        </View>
                    ) : null}

                    {successMsg ? (
                        <View style={styles.successBox}>
                            <Ionicons name="checkmark-circle-outline" size={16} color="#15543A" />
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
                            placeholder="مثلاً نام نمایشی"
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
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: consent }}
                        onPress={() => setConsent((prev) => !prev)}
                        style={[styles.consentRow, { backgroundColor: colors.bg, borderColor: colors.border }]}
                    >
                        <Ionicons
                            name={consent ? 'checkbox' : 'square-outline'}
                            size={20}
                            color={consent ? '#C9652B' : colors.muted}
                        />
                        <Text style={[styles.consentText, { color: colors.text }]}>
                            آگاهم که متن حریم خصوصی در وضعیت «پیش‌نویس اولیه» است و در حالت نمایشی اطلاعاتی ذخیره نمی‌شود.
                        </Text>
                    </Pressable>

                    <Pressable
                        accessibilityRole="button"
                        onPress={handleSubmit}
                        style={({ pressed }) => [styles.submitBtn, pressed && styles.pressed]}
                    >
                        <Text style={styles.submitBtnText}>ارسال آزمایشی (بدون ذخیره‌سازی)</Text>
                    </Pressable>
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: { padding: 18, paddingBottom: 44, gap: 18, maxWidth: 720, alignSelf: 'center', width: '100%' },
    receptionHeader: {
        borderRadius: 20,
        backgroundColor: '#0B2F22',
        borderWidth: 1.5,
        borderColor: '#C89A54',
        padding: 16,
        gap: 6,
    },
    eyebrow: { fontFamily: 'VazirmatnBold', fontSize: 11, color: '#F5CE85', textAlign: 'right' },
    title: { fontFamily: 'VazirmatnBlack', fontSize: 19, color: '#FAF8F2', textAlign: 'right' },
    subtitle: { fontFamily: 'Vazirmatn', fontSize: 12, color: '#D7E6DF', textAlign: 'right', lineHeight: 20 },
    card: { padding: 16, borderRadius: 18, borderWidth: 1.2, gap: 14 },
    errorBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#FEE2E2', padding: 10, borderRadius: 12 },
    errorText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#B91C1C', textAlign: 'right', flex: 1 },
    successBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#EBF5F0', padding: 12, borderRadius: 12 },
    successText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#15543A', textAlign: 'right', flex: 1, lineHeight: 20 },
    field: { gap: 6 },
    label: { fontFamily: 'VazirmatnBold', fontSize: 12, textAlign: 'right' },
    roleRow: { flexDirection: 'row-reverse', gap: 8 },
    roleBtn: { flex: 1, paddingVertical: 11, borderRadius: 12, borderWidth: 1, borderColor: '#D8C5A0', alignItems: 'center', backgroundColor: '#FAF8F2' },
    roleBtnActive: { backgroundColor: '#0B2F22', borderColor: '#C89A54' },
    roleBtnText: { fontFamily: 'VazirmatnBold', fontSize: 12, color: '#325243' },
    roleBtnTextActive: { color: '#FAF8F2' },
    input: { height: 46, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontFamily: 'Vazirmatn', fontSize: 13, textAlign: 'right' },
    consentRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 8, borderWidth: 1, borderRadius: 12, padding: 12 },
    consentText: { fontFamily: 'Vazirmatn', fontSize: 11, textAlign: 'right', flex: 1, lineHeight: 19 },
    submitBtn: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#C9652B', height: 48, borderRadius: 12 },
    submitBtnText: { fontFamily: 'VazirmatnBlack', fontSize: 13, color: '#FFFFFF' },
    pressed: { opacity: 0.88 },
});
