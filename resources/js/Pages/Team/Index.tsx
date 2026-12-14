import { Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowDown,
    BriefcaseBusiness,
    Check,
    GraduationCap,
    HeartHandshake,
    UsersRound,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { MansionImageOrPlaceholder } from '@/Components/Mansion/MansionBrandPlaceholder';
import { MentorshipArchIcon } from '@/Components/ui/StudioIcons';
import PublicLayout from '@/Layouts/PublicLayout';
import type { PageProps } from '@/types';

interface TeamProfile {
    id: number;
    name: string;
    avatar?: string | null;
    specialty?: string | null;
    bio?: string | null;
    experience_years?: number | null;
    rating?: number | null;
    is_featured?: boolean;
    role?: string | null;
    profile_id?: number | null;
}

interface TeamMemberData {
    id: number;
    name: string;
    title?: string | null;
    avatar?: string | null;
    bio?: string | null;
    specialties?: string[] | null;
    is_featured?: boolean;
    role?: string | null;
}

function Avatar({ src, name, large = false }: { src?: string | null; name: string; large?: boolean }) {
    const size = large ? 'size-20 md:size-24' : 'size-14';
    return src ? (
        <img src={src} alt={name} loading="lazy" decoding="async" className={`${size} shrink-0 rounded-2xl object-cover shadow-md`} />
    ) : (
        <span
            className={`flex ${size} shrink-0 items-center justify-center rounded-2xl bg-[var(--site-primary)] text-[var(--site-primary-contrast)] ${large ? 'text-3xl' : 'text-lg'} font-black shadow-md`}
        >
            {name.slice(0, 1)}
        </span>
    );
}

type PageFieldMap = Record<string, { value?: string }>;

function TeamHero({
    fields,
    instructors,
    coaches,
    team,
}: {
    fields: PageFieldMap;
    instructors: TeamProfile[];
    coaches: TeamProfile[];
    team: TeamMemberData[];
}) {
    const value = (key: string, fallback: string) => {
        const raw = fields[key]?.value;
        return raw && raw.trim() ? raw.trim() : fallback;
    };
    const heroImage = value('hero_image', '');
    const stats = [
        { id: 'instructors', label: 'مدرس و مربی', count: instructors.length, icon: GraduationCap },
        { id: 'coaches', label: 'کوچ همراه', count: coaches.length, icon: HeartHandshake },
        { id: 'team', label: 'همکار مجموعه', count: team.length, icon: UsersRound },
    ];

    return (
        <section className="relative isolate overflow-hidden bg-[var(--site-bg)] border-b border-[var(--site-border)] pb-12 pt-28 text-[var(--site-text)] md:pb-16 md:pt-36">
            <div className="container-site relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
                <div className="order-2 lg:order-1">
                    <div className="inline-flex items-center gap-2 text-xs font-black text-[var(--site-accent-ink)]">
                        <UsersRound className="size-4" aria-hidden />
                        <span>{value('hero_eyebrow', 'تیم ما')}</span>
                    </div>
                    <h1 className="mt-4 max-w-3xl text-4xl font-black leading-[1.35] md:text-6xl md:leading-[1.25] text-[var(--site-text)]">
                        {value('hero_title', 'مدرس‌ها، کوچ‌ها و همکارانی که مسیر را می‌سازند')}
                    </h1>
                    <p className="mt-5 max-w-2xl text-sm leading-8 text-[var(--site-text-muted)] md:text-base md:leading-9">
                        {value(
                            'hero_subtitle',
                            'هر عضو این تیم، بخشی از مسیر رشد فرزند شماست؛ از مدرس‌های مهارت‌های آینده تا کوچ‌های اختصاصی و کارشناسان پشتیبان.'
                        )}
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <Link
                            href="/contact"
                            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[var(--site-primary)] px-6 py-3 text-sm font-black text-[var(--site-primary-contrast)] shadow-md transition-all hover:opacity-90"
                        >
                            <MentorshipArchIcon className="size-4" />
                            <span>گفتگو با تیم ما</span>
                        </Link>
                        <a
                            href="#instructors"
                            className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] px-5 py-3 text-sm font-bold text-[var(--site-text)] transition-colors hover:border-[var(--site-primary)]"
                        >
                            <ArrowDown className="size-4" aria-hidden />
                            <span>اعضای تیم</span>
                        </a>
                    </div>
                    <div className="mt-9 grid max-w-2xl grid-cols-3 divide-x divide-x-reverse divide-[var(--site-border)] rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-1 shadow-[var(--site-shadow-card)]">
                        {stats.map((stat) => {
                            const Icon = stat.icon;
                            return (
                                <a
                                    key={stat.id}
                                    href={`#${stat.id}`}
                                    className="group rounded-xl px-3 py-4 text-center transition-colors hover:bg-[var(--site-card)] sm:px-5"
                                >
                                    <Icon
                                        className="mx-auto size-4 text-[var(--site-primary-ink)] transition-transform group-hover:-translate-y-0.5"
                                        aria-hidden
                                    />
                                    <strong className="mt-1 block text-xl font-black text-[var(--site-text)] md:text-2xl">
                                        {stat.count}
                                    </strong>
                                    <span className="block text-[0.62rem] font-bold text-[var(--site-text-muted)] md:text-xs">
                                        {stat.label}
                                    </span>
                                </a>
                            );
                        })}
                    </div>
                </div>
                <div className="order-1 mx-auto w-full max-w-xl lg:order-2">
                    <div className="relative rounded-[2rem] border border-[var(--site-border)] bg-[var(--site-surface)] p-2 shadow-[var(--site-shadow-card)] md:p-3">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.45rem] bg-[#0B2F22]">
                            <MansionImageOrPlaceholder
                                src={heroImage}
                                alt="اعضای تیم مرکز رشد و کارآفرینی دکتر بیدی"
                                title="تیم مرکز رشد و کارآفرینی دکتر بیدی"
                                subtitle="مدرس‌ها، کوچ‌ها و همکاران مسیر"
                                imgClassName="size-full object-cover"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                            <div className="absolute bottom-4 right-4 left-4 flex items-end justify-between gap-3">
                                <div>
                                    <span className="text-[0.62rem] font-black text-white/80">یک تیم، یک مسیر</span>
                                    <strong className="mt-1 block text-base font-black text-white md:text-lg">
                                        کنار خانواده‌ها تا رسیدن به آینده
                                    </strong>
                                </div>
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-black/50 text-[var(--site-accent)] backdrop-blur-md">
                                    <Check className="size-5" aria-hidden />
                                </span>
                            </div>
                        </div>
                        <div className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] px-4 py-3 text-[var(--site-text)] shadow-xl sm:flex">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-[var(--site-card)] text-[var(--site-primary-ink)]">
                                <HeartHandshake className="size-5" aria-hidden />
                            </span>
                            <span>
                                <strong className="block text-xs font-black">همراهی واقعی</strong>
                                <small className="block text-[0.62rem] font-bold text-[var(--site-text-muted)]">
                                    تخصص + تجربه + همدلی
                                </small>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function ProfileCard({
    member,
    kind,
    href,
}: {
    member: TeamProfile;
    kind: 'instructor' | 'coach';
    href?: string;
}) {
    const Icon = kind === 'instructor' ? GraduationCap : BriefcaseBusiness;
    const card = (
        <article className="h-full rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 shadow-[var(--site-shadow-card)] transition hover:border-[var(--site-primary)]">
            <div className="flex items-start gap-4">
                <Avatar src={member.avatar} name={member.name} />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-black text-[var(--site-text)]">{member.name}</h3>
                        {member.is_featured && (
                            <span className="rounded-lg bg-[var(--site-card)] border border-[var(--site-border)] px-2 py-0.5 text-[0.62rem] font-black text-[var(--site-accent-ink)]">
                                منتخب مجموعه
                            </span>
                        )}
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[var(--site-primary-ink)]">
                        <Icon className="size-3.5" aria-hidden />
                        {member.specialty || member.role}
                    </p>
                </div>
            </div>
            {member.bio && <p className="mt-4 line-clamp-2 text-sm leading-6 text-[var(--site-text-muted)]">{member.bio}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--site-border)] pt-3 text-xs font-bold text-[var(--site-text-muted)]">
                {href && (
                    <span className="mr-auto inline-flex items-center gap-1 text-[var(--site-primary-ink)] transition-opacity hover:opacity-80">
                        {kind === 'instructor' ? 'صفحه مدرس' : 'صفحه کوچ'} <ArrowLeft className="size-3.5" aria-hidden />
                    </span>
                )}
            </div>
        </article>
    );

    return href ? (
        <Link href={href} className="block h-full">
            {card}
        </Link>
    ) : (
        card
    );
}

function TeamCard({ member }: { member: TeamMemberData }) {
    return (
        <article className="rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 shadow-[var(--site-shadow-card)]">
            <div className="flex items-start gap-4">
                <Avatar src={member.avatar} name={member.name} />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-black text-[var(--site-text)]">{member.name}</h3>
                        {member.is_featured && (
                            <span className="rounded-lg bg-[var(--site-card)] border border-[var(--site-border)] px-2 py-0.5 text-[0.62rem] font-black text-[var(--site-accent-ink)]">
                                منتخب مجموعه
                            </span>
                        )}
                    </div>
                    {member.role && (
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[var(--site-primary-ink)]">
                            <HeartHandshake className="size-3.5" aria-hidden /> {member.role}
                        </p>
                    )}
                </div>
            </div>
            {member.bio && <p className="mt-4 line-clamp-2 text-sm leading-6 text-[var(--site-text-muted)]">{member.bio}</p>}
            {member.specialties && member.specialties.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                    {member.specialties.map((item) => (
                        <span
                            key={item}
                            className="rounded-lg bg-[var(--site-card)] border border-[var(--site-border)] px-2.5 py-1 text-[0.65rem] font-black text-[var(--site-primary-ink)]"
                        >
                            {item}
                        </span>
                    ))}
                </div>
            )}
        </article>
    );
}

function EmptyGroup({ label }: { label: string }) {
    return (
        <div className="rounded-2xl border border-dashed border-[var(--site-border)] bg-[var(--site-surface)] p-10 text-center">
            <UsersRound className="mx-auto size-8 text-[var(--site-text-muted)]" aria-hidden />
            <p className="mt-3 text-sm font-bold text-[var(--site-text-muted)]">{label} به‌زودی معرفی می‌شوند.</p>
        </div>
    );
}

export default function TeamIndex() {
    const { instructors, coaches, team, pageContent } = usePage<
        PageProps & {
            instructors: TeamProfile[];
            coaches: TeamProfile[];
            team: TeamMemberData[];
        }
    >().props;
    const fields = pageContent?.fields ?? {};

    return (
        <div className="bg-[var(--site-bg)] text-[var(--site-text)]">
            <TeamHero fields={fields} instructors={instructors} coaches={coaches} team={team} />

            {instructors.length > 0 && (
                <section id="instructors" className="py-12 md:py-16">
                    <div className="container-site">
                        <span className="text-xs font-black text-[var(--site-accent-ink)]">مدرس‌های مهارت‌های آینده</span>
                        <h2 className="mt-2 text-2xl font-black text-[var(--site-text)] md:text-3xl">مدرس‌ها و مربی‌ها</h2>
                        <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--site-text-muted)]">
                            یادگیری از جایی شروع می‌شود که یک مدرسِ خوب کنار نوجوان می‌ایستد؛ این‌ها کسانی هستند که دوره‌ها را می‌سازند و همراهی می‌کنند.
                        </p>
                        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {instructors.map((member) => (
                                <ProfileCard
                                    key={`instructor-${member.profile_id ?? 'team-' + member.id}`}
                                    member={member}
                                    kind="instructor"
                                    href={member.profile_id ? `/instructors/${member.profile_id}` : undefined}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {coaches.length > 0 && (
                <section id="coaches" className="border-y border-[var(--site-border)] bg-[var(--site-surface)] py-12 md:py-16">
                    <div className="container-site">
                        <span className="text-xs font-black text-[var(--site-accent-ink)]">کوچ‌های مسیر آینده</span>
                        <h2 className="mt-2 text-2xl font-black text-[var(--site-text)] md:text-3xl">کوچ‌های اختصاصی</h2>
                        <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--site-text-muted)]">
                            در جلسات یک‌به‌یک کوچینگ، کوچ‌های ما نوجوان را قدم‌به‌قدم در کشف استعداد، ساخت مهارت و طراحی مسیر همراهی می‌کنند.
                        </p>
                        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {coaches.map((member) => (
                                <ProfileCard
                                    key={`coach-${member.profile_id ?? 'team-' + member.id}`}
                                    member={member}
                                    kind="coach"
                                    href={member.profile_id ? `/coaches/${member.profile_id}` : undefined}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {team.length > 0 && (
                <section id="team" className="py-12 md:py-16">
                    <div className="container-site">
                        <span className="text-xs font-black text-[var(--site-accent-ink)]">بقیه تیم</span>
                        <h2 className="mt-2 text-2xl font-black text-[var(--site-text)] md:text-3xl">پشتیبانان و همکاران مجموعه</h2>
                        <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--site-text-muted)]">
                            کارشناسان پذیرش، پشتیبانی آموزشی و همکارانی که پشت صحنه‌ی این مسیر ایستاده‌اند تا هر خانواده‌ای بهترین تجربه را داشته باشد.
                        </p>
                        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {team.map((member) => (
                                <TeamCard key={member.id} member={member} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {instructors.length === 0 && coaches.length === 0 && team.length === 0 && (
                <section className="py-12 md:py-16">
                    <div className="container-site">
                        <EmptyGroup label="اعضای تیم" />
                    </div>
                </section>
            )}

            <section className="border-t border-[var(--site-border)] bg-[var(--site-surface)] py-12 text-[var(--site-text)] md:py-16">
                <div className="container-site flex flex-col items-center text-center">
                    <h2 className="text-2xl font-black md:text-3xl">می‌خواهید با ما همراه شوید؟</h2>
                    <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--site-text-muted)]">
                        اگر مدرس، کوچ یا کارشناس حوزه‌ی رشد نوجوان هستید و دوست دارید به این تیم بپیوندید، به ما پیام بدهید.
                    </p>
                    <Link
                        href="/contact"
                        className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[var(--site-primary)] px-6 py-3 text-sm font-black text-[var(--site-primary-contrast)] transition-all hover:opacity-90"
                    >
                        عضویت در تیم <ArrowLeft className="size-4" aria-hidden />
                    </Link>
                </div>
            </section>
        </div>
    );
}

TeamIndex.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
