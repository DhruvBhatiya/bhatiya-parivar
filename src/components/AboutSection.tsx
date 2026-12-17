'use client';

import React from 'react';
import { BookOpen, Users, Sparkles, Calendar, Heart, Globe } from 'lucide-react';
import { AnimatedGridPattern } from '@/components/magicui/animated-grid-pattern';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { MagicCard } from '@/components/magicui/magic-card';

export default function AboutSection() {
  return (
    <section
      id="about"
      className="py-20 lg:py-28 border-t border-border bg-[#FAF8F2] dark:bg-background relative overflow-hidden"
    >
      <AnimatedGridPattern
        numSquares={24}
        maxOpacity={0.07}
        duration={4}
        className="[mask-image:radial-gradient(800px_circle_at_center,white,transparent)] inset-x-0 inset-y-[-10%] h-[120%] -z-10"
      />
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-[#D4A84F]/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-[#142B4A]/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12 relative z-10">
        {/* Two-Column Header + Community Imagery */}
        <BlurFade inView>
          <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-surface/95 backdrop-blur-md p-8 sm:p-10 lg:p-12 shadow-sm">
            <BorderBeam size={160} duration={12} colorFrom="#142B4A" colorTo="#D4A84F" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>About Bhatiya Parivar</span>
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-text-primary tracking-tight">
                  About Us
                </h2>

                <p className="text-base sm:text-lg text-text-secondary leading-relaxed sm:leading-loose">
                  સમાજ એટલે પરસ્પર સમાન પરંતુ અન્યોથી વિશિષ્ટ સંસ્કૃતિ ધરાવતા, નિશ્ચિત ભૌગોલિક વિસ્તારમાં રહેતા, એકતાની લાગણી ધરાવતા અને પોતાને બીજાથી અલગ માનતા એક જૂથના લોકો. માનવીની જરૂરિયાતો પૂરી કરવા માટે પાયાની તમામ સંસ્થાઓ સમાજ ધરાવતો હોય છે.
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-4/3 rounded-2xl overflow-hidden border border-border bg-surface-subtle shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80"
                    alt="Bhatiya Parivar community gathering"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Ekta • Sanskruti • Gaurav
                    </span>
                    <div className="text-sm font-bold mt-0.5">
                      Connecting Bhatiya Parivar Households & Traditions
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </BlurFade>

        {/* 5 Feature Cards Inspired by Community Portal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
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
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <BlurFade key={feat.title} delay={0.04 * idx} inView>
                <MagicCard className="p-5 h-full">
                  <div className="space-y-3">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${feat.tone}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold text-text-primary">{feat.title}</h3>
                    <p className="text-xs text-text-secondary leading-relaxed">{feat.desc}</p>
                  </div>
                </MagicCard>
              </BlurFade>
            );
          })}
        </div>

        {/* સમાજ અને વ્યક્તિ */}
        <BlurFade delay={0.08} inView>
          <div className="space-y-4">
            <h3 className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
              સમાજ અને વ્યક્તિ
            </h3>

            <div className="space-y-4 text-sm sm:text-base text-text-secondary leading-relaxed sm:leading-loose">
              <p>
                સમાજની પ્રત્યેક વ્યક્તિઓ સમાજને અસર કરે છે. પરંતુ કેટલીક વિશિષ્ટ વ્યક્તિઓની સમાજ ઉપર વિશેષ અસરો હોય છે. આવી વ્યક્તિઓની વિચારસરણીથી સમાજને દિશાસૂચન મળે છે. ગાંધીજી, રાજા રામમોહનરાય, ઇશ્વરચંદ્ર વિદ્યાસાગર, સ્વામી વિવેકાનંદ વગેરે લોકોએ સમાજમાંથી અંધશ્રદ્ધાઓ, કુરિવાજો, વહેમો અને ખોટી માન્યતાઓને દૂર કરવામાં ફાળો આપ્યો છે અને સમાજને સુવ્યવસ્થિત બનાવવાનો પ્રયત્ન કર્યો છે. આથી આવી વિશિષ્ટ વ્યક્તિઓના વિચારોને સમાજના લોકો સ્વિકારે છે અને અપનાવે છે.
              </p>

              <p>
                સમાજમાં કૌટુંબિક, આર્થિક, સામાજિક, સાંસ્કૃતિક, ધાર્મિક અને રાજકીય — એમ કુલ છ પ્રકારનાં જુદાં જુદાં જૂથો અને તેના વિભાગો અનિવાર્ય રીતે જોવા મળે છે. તેમજ સમાજમાં સાતત્ય અને પરિવર્તન જેવી પ્રક્રિયાઓ પણ અનિવાર્ય રીતે જોવા મળે છે.
              </p>

              <p>
                સમાજ સ્વયં એક એકમ છે. તે બીજા કોઈ સમૂહનો પેટા સમૂહ નથી, એટલે કે સમાજ એક વિશાળ અને સમગ્ર એકમ છે કે જે અનેક સમૂહો અને સામાજિક સંબંધોનો બનેલો હોય છે. સમાજના સભ્યો ચોક્કસ ભૌગોલિક વિસ્તારમાં સહિયારુ જીવન જીવે છે. સભ્યો પરસ્પર કાર્યવિભાજન દ્વારા એકબીજાની જરૂરિયાતોને સંતોષે છે. તેથી તેઓ પરસ્પર અવલંબન ધરાવતા હોય છે.
              </p>
            </div>
          </div>
        </BlurFade>

        {/* 3 Core Pillars - Simple Paragraphs */}
        <BlurFade delay={0.12} inView>
          <div className="space-y-8 pt-2">
            {/* વિશિષ્ટ સંસ્કૃતિ */}
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-black text-text-primary">
                વિશિષ્ટ સંસ્કૃતિ
              </h3>
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed sm:leading-loose">
                દરેક સમાજને તેની વિશિષ્ટ સંસ્કૃતિ હોય છે, જે અન્ય સમાજની સરખામણીમાં અલગ પડતી હોય છે. દરેક સમાજ જે સમયમાંથી પસાર થયો હોય તેના આધારે મેળવેલ અનુભવોના આધારે સંસ્કૃતિ ધારવતો હોય છે. આ સંસ્કૃતિના મૂલ્યોના આધારે જ તેનું અસ્તિત્વ ટકી રહે છે. કારણ કે સંસ્કૃતિનાં મૂલ્યોની સાથે સમાજના લોકોના વર્તન-વ્યવહારને સરખાવવામાં આવે છે. તેથી સંસ્કૃતિને એક માપદંડ માનવામાં આવે છે.
              </p>
            </div>

            {/* સર્વગ્રાહિતા */}
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-black text-text-primary">
                સર્વગ્રાહિતા
              </h3>
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed sm:leading-loose">
                દરેક સમાજ પોતાની આત્મનિર્ભરતા, અસ્તિત્વ અને વ્યવસ્થા માટે સમાજનાં ધોરણો, મૂલ્યો અને રિવાજો રચે છે. જે સમાજના દરેક સભ્યોએ ગ્રાહ્ય કરવા પડે છે. આથી સમાજ પાસે એક એવી સત્તા હોય છે કે જેનાથી પોતાના સભ્યોની જરીરિયાતો પૂરી કરી શકે છે, તેમજ લોકોનાં વર્તનને અમુક દિશામાં લઈ જઈ શકે છે. જેમ કે, દરેક સમાજમાં લોકરીતિઓ હોય છે. ભલે તે અનૌપચારિક હોય પરંતુ સમાજના સભ્યોએ તેને અનુરૂપ વર્તન કરવું જ પડે છે. સમાજ પોતે જ એક એકમ છે તેથી તેને અન્ય સમાજો ઉપર આધાર રાખવો પડતો નથી કે અન્ય સમાજોની અંધાધૂંધી કે અવ્યવસ્થાને સહન કરવી પડતી નથી. આમ દરેક સમાજ પોતાની જાતે જ સર્વગ્રાહિતા ધારાવતો હોય છે.
              </p>
            </div>

            {/* સ્વ-સાતત્ય */}
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-black text-text-primary">
                સ્વ-સાતત્ય
              </h3>
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed sm:leading-loose">
                સમાજના સાતત્ય માટે સમાજમાં સ્વયં નવા સભ્યોની ભરતી થતી જ રહે છે. સમાજમાન્ય લગ્નસંસ્થા દ્વારા, પ્રજોત્પત્તિ દ્વારા નવા સભ્યોના સામાજિકરણ દ્વારા સમાજનું વિસ્તરણ થયા કરે છે. તેમજ સમાજમાં અન્ય સમાજમાંથી લોકોનું સ્થળાંતર ચાલ્યા જ કરતું હોય છે. તેથી સમાજ પોતાની જાતે જ પોતાનું સાતત્ય જાળવી રાખે છે.
              </p>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
