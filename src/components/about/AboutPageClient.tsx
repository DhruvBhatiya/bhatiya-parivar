'use client';

import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Users,
  Sparkles,
  Calendar,
  Heart,
  Globe,
  Award,
  ArrowRight,
  UserPlus,
  LogIn,
  ShieldCheck,
  Compass,
  Landmark,
} from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { MagicCard } from '@/components/magicui/magic-card';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { PublicYuvaCommitteeMember } from '@/lib/yuva-committee-db';
import { Photo } from '@/types';
import { useLanguage } from '@/i18n/LanguageContext';
import PageSection from '@/components/layout/PageSection';

interface AboutPageClientProps {
  committeeMembers: PublicYuvaCommitteeMember[];
  totalEvents: number;
  totalFamilies: number;
  totalFamilyMembers: number;
  photos: Photo[];
}

const CORE_VALUES = [
  {
    title: 'Connected Families',
    desc: 'Verified household directory linking families across cities.',
    icon: Users,
    tone: 'text-[#142B4A] bg-[#E8EDF3] border-[#E2E8F0]',
  },
  {
    title: 'Community Events',
    desc: 'Sammelans, Navratri Garba, and cultural celebrations.',
    icon: Calendar,
    tone: 'text-[#142B4A] bg-[#FAF8F2] border-[#D4A84F]/40',
  },
  {
    title: 'Family First',
    desc: 'Privacy-respecting profiles built around family unity.',
    icon: Heart,
    tone: 'text-[#142B4A] bg-[#E8EDF3] border-[#E2E8F0]',
  },
  {
    title: 'Cultural Heritage',
    desc: 'Preserving Gujarati traditions, values, and sammelans.',
    icon: Sparkles,
    tone: 'text-[#142B4A] bg-[#FAF8F2] border-[#D4A84F]/40',
  },
  {
    title: 'Digital Community',
    desc: 'Cloud photo albums, member portal, and transparent dues.',
    icon: Globe,
    tone: 'text-[#2E7D5B] bg-[#ECFDF5] border-[#2E7D5B]/20',
  },
];

export default function AboutPageClient({
  committeeMembers,
  totalEvents,
  totalFamilies,
  totalFamilyMembers,
  photos,
}: AboutPageClientProps) {
  const { messages } = useLanguage();
  const totalMembersCount = Math.max(totalFamilyMembers, committeeMembers.length);

  const CORE_VALUES_LOCALIZED = [
    {
      title: messages.about.values.connectedTitle,
      desc: messages.about.values.connectedDesc,
      icon: Users,
      tone: CORE_VALUES[0].tone,
    },
    {
      title: messages.about.values.eventsTitle,
      desc: messages.about.values.eventsDesc,
      icon: Calendar,
      tone: CORE_VALUES[1].tone,
    },
    {
      title: messages.about.values.familyFirstTitle,
      desc: messages.about.values.familyFirstDesc,
      icon: Heart,
      tone: CORE_VALUES[2].tone,
    },
    {
      title: messages.about.values.heritageTitle,
      desc: messages.about.values.heritageDesc,
      icon: Sparkles,
      tone: CORE_VALUES[3].tone,
    },
    {
      title: messages.about.values.digitalTitle,
      desc: messages.about.values.digitalDesc,
      icon: Globe,
      tone: CORE_VALUES[4].tone,
    },
  ];

  const stats = [
    {
      label: messages.about.communityMembers,
      value: totalMembersCount,
      icon: Users,
    },
    ...(totalFamilies > 0
      ? [
          {
            label: messages.about.registeredFamilies,
            value: totalFamilies,
            icon: Landmark,
          },
        ]
      : []),
    ...(totalEvents > 0
      ? [
          {
            label: messages.about.communityEvents,
            value: totalEvents,
            icon: Calendar,
          },
        ]
      : []),
    ...(committeeMembers.length > 0
      ? [
          {
            label: messages.about.yuvaCommittee,
            value: committeeMembers.length,
            icon: Award,
          },
        ]
      : []),
  ];

  const featuredLeadership = committeeMembers.slice(0, 6);
  const galleryPhotos = photos.slice(0, 4);

  return (
    <div className="w-full">
      {/* A. Hero Section */}
      <PageSection index={0}>
      <BlurFade inView>
        <section className="relative overflow-hidden rounded-3xl border border-[#EAEAEA] bg-[#FFFFFF] p-6 sm:p-10 lg:p-12 shadow-xs">
          <BorderBeam
            size={160}
            duration={12}
            colorFrom="#142B4A"
            colorTo="#D4A84F"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#FAF8F2] text-[#142B4A] border border-[#D4A84F]/50">
                <BookOpen className="w-3.5 h-3.5 text-[#D4A84F]" />
                <span>{messages.about.tagline}</span>
              </div>

              <h1
                id="about-hero"
                data-toc={messages.about.title}
                className="scroll-mt-20 font-heading text-3xl sm:text-4xl font-bold text-[#142B4A] tracking-tight"
              >
                {messages.about.title}
              </h1>

              <p className="text-sm sm:text-base font-medium text-[#D4A84F]">
                {messages.about.heroSub}
              </p>

              <p className="text-sm sm:text-base text-[#263238] leading-relaxed sm:leading-loose">
                સમાજ એટલે પરસ્પર સમાન પરંતુ અન્યોથી વિશિષ્ટ સંસ્કૃતિ ધરાવતા, નિશ્ચિત
                ભૌગોલિક વિસ્તારમાં રહેતા, એકતાની લાગણી ધરાવતા અને પોતાને બીજાથી
                અલગ માનતા એક જૂથના લોકો. માનવીની જરૂરિયાતો પૂરી કરવા માટે પાયાની
                તમામ સંસ્થાઓ સમાજ ધરાવતો હોય છે.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-4/3 rounded-2xl overflow-hidden border border-[#EAEAEA] bg-[#FAF8F2] shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80"
                  alt="Bhatiya Parivar community gathering celebrating unity and traditions"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#142B4A]/75 via-[#142B4A]/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4A84F]">
                    {messages.about.unityLine}
                  </span>
                  <div className="text-sm font-bold mt-0.5">
                    {messages.about.heroSub}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </BlurFade>
      </PageSection>

      {/* B. Who We Are */}
      <PageSection index={1}>
      <BlurFade delay={0.05} inView>
        <section className="scroll-mt-20 space-y-5 pt-2">
          <div className="flex items-center gap-2.5">
            <span
              className="w-1 h-6 rounded-full bg-[#D4A84F] shrink-0"
              aria-hidden="true"
            />
            <h2
              id="who-we-are"
              className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] tracking-tight"
            >
              {messages.about.whoWeAreTitle}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-6 sm:p-8 space-y-4 text-sm sm:text-base text-[#263238] leading-relaxed sm:leading-loose">
            <p>
              સમાજની પ્રત્યેક વ્યક્તિઓ સમાજને અસર કરે છે. પરંતુ કેટલીક વિશિષ્ટ
              વ્યક્તિઓની સમાજ ઉપર વિશેષ અસરો હોય છે. આવી વ્યક્તિઓની વિચારસરણીથી
              સમાજને દિશાસૂચન મળે છે. ગાંધીજી, રાજા રામમોહનરાય, ઇશ્વરચંદ્ર
              વિદ્યાસાગર, સ્વામી વિવેકાનંદ વગેરે લોકોએ સમાજમાંથી અંધશ્રદ્ધાઓ,
              કુરિવાજો, વહેમો અને ખોટી માન્યતાઓને દૂર કરવામાં ફાળો આપ્યો છે અને
              સમાજને સુવ્યવસ્થિત બનાવવાનો પ્રયત્ન કર્યો છે. આથી આવી વિશિષ્ટ
              વ્યક્તિઓના વિચારોને સમાજના લોકો સ્વિકારે છે અને અપનાવે છે.
            </p>

            <p>
              સમાજમાં કૌટુંબિક, આર્થિક, સામાજિક, સાંસ્કૃતિક, ધાર્મિક અને રાજકીય —
              એમ કુલ છ પ્રકારનાં જુદાં જુદાં જૂથો અને તેના વિભાગો અનિવાર્ય રીતે
              જોવા મળે છે. તેમજ સમાજમાં સાતત્ય અને પરિવર્તન જેવી પ્રક્રિયાઓ પણ
              અનિવાર્ય રીતે જોવા મળે છે.
            </p>

            <p>
              સમાજ સ્વયં એક એકમ છે. તે બીજા કોઈ સમૂહનો પેટા સમૂહ નથી, એટલે કે
              સમાજ એક વિશાળ અને સમગ્ર એકમ છે કે જે અનેક સમૂહો અને સામાજિક સંબંધોનો
              બનેલો હોય છે. સમાજના સભ્યો ચોક્કસ ભૌગોલિક વિસ્તારમાં સહિયારુ જીવન
              જીવે છે. સભ્યો પરસ્પર કાર્યવિભાજન દ્વારા એકબીજાની જરૂરિયાતોને
              સંતોષે છે. તેથી તેઓ પરસ્પર અવલંબન ધરાવતા હોય છે.
            </p>
          </div>
        </section>
      </BlurFade>
      </PageSection>

      {/* D & E. Our Core Values */}
      <PageSection index={2}>
      <BlurFade delay={0.08} inView>
        <section className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <span
              className="w-1 h-6 rounded-full bg-[#D4A84F] shrink-0"
              aria-hidden="true"
            />
            <h2
              id="core-values"
              className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] tracking-tight"
            >
              {messages.about.coreValuesTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CORE_VALUES_LOCALIZED.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <BlurFade key={feat.title} delay={0.04 * idx} inView>
                  <MagicCard className="p-5 h-full border border-[#EAEAEA] bg-[#FFFFFF]">
                    <div className="space-y-3">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center ${feat.tone}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-bold text-[#142B4A]">
                        {feat.title}
                      </h3>
                      <p className="text-xs text-[#64748B] leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                  </MagicCard>
                </BlurFade>
              );
            })}
          </div>
        </section>
      </BlurFade>
      </PageSection>

      {/* F. Our Culture and Traditions */}
      <PageSection index={3}>
      <BlurFade delay={0.1} inView>
        <section className="scroll-mt-20 space-y-6">
          <div className="flex items-center gap-2.5">
            <span
              className="w-1 h-6 rounded-full bg-[#D4A84F] shrink-0"
              aria-hidden="true"
            />
            <h2
              id="culture-traditions"
              className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] tracking-tight"
            >
              {messages.about.cultureTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {/* વિશિષ્ટ સંસ્કૃતિ */}
            <div className="rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-6 space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D4A84F]" />
                <h3 className="font-heading text-lg sm:text-xl font-bold text-[#142B4A]">
                  વિશિષ્ટ સંસ્કૃતિ
                </h3>
              </div>
              <p className="text-sm sm:text-base text-[#263238] leading-relaxed sm:leading-loose">
                દરેક સમાજને તેની વિશિષ્ટ સંસ્કૃતિ હોય છે, જે અન્ય સમાજની સરખામણીમાં
                અલગ પડતી હોય છે. દરેક સમાજ જે સમયમાંથી પસાર થયો હોય તેના આધારે
                મેળવેલ અનુભવોના આધારે સંસ્કૃતિ ધારવતો હોય છે. આ સંસ્કૃતિના મૂલ્યોના
                આધારે જ તેનું અસ્તિત્વ ટકી રહે છે. કારણ કે સંસ્કૃતિનાં મૂલ્યોની
                સાથે સમાજના લોકોના વર્તન-વ્યવહારને સરખાવવામાં આવે છે. તેથી
                સંસ્કૃતિને એક માપદંડ માનવામાં આવે છે.
              </p>
            </div>

            {/* સર્વગ્રાહિતા */}
            <div className="rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-6 space-y-2">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#D4A84F]" />
                <h3 className="font-heading text-lg sm:text-xl font-bold text-[#142B4A]">
                  સર્વગ્રાહિતા
                </h3>
              </div>
              <p className="text-sm sm:text-base text-[#263238] leading-relaxed sm:leading-loose">
                દરેક સમાજ પોતાની આત્મનિર્ભરતા, અસ્તિત્વ અને વ્યવસ્થા માટે સમાજનાં
                ધોરણો, મૂલ્યો અને રિવાજો રચે છે. જે સમાજના દરેક સભ્યોએ ગ્રાહ્ય કરવા
                પડે છે. આથી સમાજ પાસે એક એવી સત્તા હોય છે કે જેનાથી પોતાના સભ્યોની
                જરીરિયાતો પૂરી કરી શકે છે, તેમજ લોકોનાં વર્તનને અમુક દિશામાં લઈ
                જઈ શકે છે. જેમ કે, દરેક સમાજમાં લોકરીતિઓ હોય છે. ભલે તે અનૌપચારિક
                હોય પરંતુ સમાજના સભ્યોએ તેને અનુરૂપ વર્તન કરવું જ પડે છે. સમાજ
                પોતે જ એક એકમ છે તેથી તેને અન્ય સમાજો ઉપર આધાર રાખવો પડતો નથી કે
                અન્ય સમાજોની અંધાધૂંધી કે અવ્યવસ્થાને સહન કરવી પડતી નથી. આમ દરેક
                સમાજ પોતાની જાતે જ સર્વગ્રાહિતા ધારાવતો હોય છે.
              </p>
            </div>

            {/* સ્વ-સાતત્ય */}
            <div className="rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-6 space-y-2">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#D4A84F]" />
                <h3 className="font-heading text-lg sm:text-xl font-bold text-[#142B4A]">
                  સ્વ-સાતત્ય
                </h3>
              </div>
              <p className="text-sm sm:text-base text-[#263238] leading-relaxed sm:leading-loose">
                સમાજના સાતત્ય માટે સમાજમાં સ્વયં નવા સભ્યોની ભરતી થતી જ રહે છે.
                સમાજમાન્ય લગ્નસંસ્થા દ્વારા, પ્રજોત્પત્તિ દ્વારા નવા સભ્યોના
                સામાજિકરણ દ્વારા સમાજનું વિસ્તરણ થયા કરે છે. તેમજ સમાજમાં અન્ય
                સમાજમાંથી લોકોનું સ્થળાંતર ચાલ્યા જ કરતું હોય છે. તેથી સમાજ પોતાની
                જાતે જ પોતાનું સાતત્ય જાળવી રાખે છે.
              </p>
            </div>
          </div>

          {galleryPhotos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {galleryPhotos.map((photo) => (
                <Link
                  key={photo.id}
                  href="/gallery"
                  className="group relative aspect-4/3 rounded-xl overflow-hidden border border-[#EAEAEA] bg-[#FAF8F2]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={photo.title || 'Bhatiya Parivar community moment'}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>
              ))}
            </div>
          )}
        </section>
      </BlurFade>
      </PageSection>

      {/* G. Community Highlights (Verified Live Stats Only) */}
      {stats.length > 0 && (
        <PageSection index={4}>
        <BlurFade delay={0.12} inView>
          <section className="scroll-mt-20 space-y-5">
            <div className="flex items-center gap-2.5">
              <span
                className="w-1 h-6 rounded-full bg-[#D4A84F] shrink-0"
                aria-hidden="true"
              />
              <h2
                id="community-highlights"
                className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] tracking-tight"
              >
                {messages.about.highlightsTitle}
              </h2>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-4 sm:p-5 flex items-center gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#FAF8F2] border border-[#D4A84F]/40 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#D4A84F]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xl sm:text-2xl font-bold text-[#142B4A]">
                        <NumberTicker value={stat.value} />
                      </div>
                      <div className="text-xs text-[#64748B] truncate">
                        {stat.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </BlurFade>
        </PageSection>
      )}

      {/* H. Community Leadership (Live Yuva Committee Data Only) */}
      {featuredLeadership.length > 0 && (
        <PageSection index={5}>
        <BlurFade delay={0.14} inView>
          <section className="scroll-mt-20 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-1 h-6 rounded-full bg-[#D4A84F] shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="community-leadership"
                  className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] tracking-tight"
                >
                  {messages.about.leadershipTitle}
                </h2>
              </div>

              <Link
                href="/yuva-committee"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#142B4A] hover:text-[#D4A84F] transition-colors"
              >
                <span>{messages.about.viewCommittee}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredLeadership.map((member) => (
                <div
                  key={member.id}
                  className="rounded-2xl border border-[#EAEAEA] bg-[#FFFFFF] p-4 flex items-center gap-3.5"
                >
                  <div className="w-12 h-12 rounded-full border border-[#D4A84F]/50 bg-[#FAF8F2] flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-[#142B4A]">
                      {member.full_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#142B4A] truncate">
                      {member.full_name}
                    </h3>
                    <p className="text-xs text-[#64748B] truncate">
                      {member.designation || 'Yuva Committee Member'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </BlurFade>
        </PageSection>
      )}

      {/* I. Join Our Community CTA */}
      <PageSection index={6} noBorder>
      <BlurFade delay={0.16} inView>
        <section className="scroll-mt-20 rounded-3xl border border-[#EAEAEA] bg-[#FAF8F2] p-6 sm:p-8 lg:p-10 space-y-5">
          <div className="space-y-2 max-w-2xl">
            <h2
              id="join-community"
              className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] tracking-tight"
            >
              {messages.about.joinTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#263238] leading-relaxed">
              {messages.about.joinDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/family/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#142B4A] text-white hover:bg-[#1D3B61] transition-colors"
            >
              <UserPlus className="w-4 h-4 text-[#D4A84F]" />
              <span>{messages.nav.familyRegister}</span>
            </Link>

            <Link
              href="/family/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#FFFFFF] text-[#142B4A] border border-[#D4A84F] hover:bg-[#FFFFFF]/80 transition-colors"
            >
              <LogIn className="w-4 h-4 text-[#D4A84F]" />
              <span>{messages.nav.familyLogin}</span>
            </Link>

            <Link
              href="/yuva-committee"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#FFFFFF] text-[#142B4A] border border-[#EAEAEA] hover:border-[#D4A84F] transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#D4A84F]" />
              <span>{messages.sidebar.yuvaCommittee}</span>
            </Link>
          </div>
        </section>
      </BlurFade>
      </PageSection>
    </div>
  );
}
