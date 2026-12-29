import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  Code, 
  Server, 
  Palette, 
  Smartphone, 
  Megaphone, 
  GraduationCap, 
  ShieldCheck, 
  Clock, 
  Award, 
  Phone, 
  Layers,
  ChevronRight,
  Zap,
  ExternalLink,
  Play,
  MapPin
} from 'lucide-react';
import { motion } from 'motion/react';
import { DEPARTMENTS, PROJECTS, COMPANY_INFO } from '../data/companyData';
import { buildGeneralWhatsAppUrl } from '../lib/whatsapp';
import { APP_IMAGES } from '../assets/images';
import { api } from '../lib/api';
import { Project, Announcement } from '../types';
import { useTheme } from '../context/ThemeContext';
import { GlobalLogoHero } from '../components/GlobalLogoHero';

interface HomeProps {
  onNavigate: (page: string, param?: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const { isDark } = useTheme();
  const [projectList, setProjectList] = useState<Project[]>(PROJECTS);
  const [activeAnnouncement, setActiveAnnouncement] = useState<Announcement | null>(null);

  useEffect(() => {
    // Load live projects & announcements from REST API
    api.getProjects().then((data) => {
      if (data && data.length > 0) setProjectList(data);
    }).catch((e) => console.warn('Using offline static projects', e));

    api.getAnnouncements().then((anns) => {
      const live = anns?.find(a => a.isActive);
      if (live) setActiveAnnouncement(live);
    }).catch((e) => console.warn('Using offline announcements', e));
  }, []);
  const departmentIcons: Record<string, React.ReactNode> = {
    'software-labs': <Code className="w-6 h-6 text-purple-400" />,
    'cloudcore': <Server className="w-6 h-6 text-indigo-400" />,
    'graphics': <Palette className="w-6 h-6 text-fuchsia-400" />,
    'electronics': <Smartphone className="w-6 h-6 text-cyan-400" />,
    'ads-marketing': <Megaphone className="w-6 h-6 text-amber-400" />,
    'it-academy': <GraduationCap className="w-6 h-6 text-emerald-400" />,
  };

  const departmentImages: Record<string, string> = {
    'software-labs': APP_IMAGES.softwareLabs,
    'cloudcore': APP_IMAGES.cloudServers,
    'graphics': APP_IMAGES.graphicsMedia,
    'electronics': APP_IMAGES.electronicsRepair,
    'ads-marketing': APP_IMAGES.adsMarketing,
    'it-academy': APP_IMAGES.itAcademy,
  };

  const departmentVisualTags: Record<string, { tag: string; bg: string }> = {
    'software-labs': { tag: 'Web & Mobile Coding', bg: 'bg-purple-600/95' },
    'cloudcore': { tag: 'Cloud Servers & Hosting', bg: 'bg-indigo-600/95' },
    'graphics': { tag: 'Logos & Visual Branding', bg: 'bg-fuchsia-600/95' },
    'electronics': { tag: 'Hardware & Phone Repairs', bg: 'bg-cyan-600/95' },
    'ads-marketing': { tag: 'Online Ads & Social Media', bg: 'bg-amber-600/95' },
    'it-academy': { tag: 'Tech Classes & Mentorship', bg: 'bg-emerald-600/95' },
  };

  return (
    <div className={`space-y-24 pb-20 transition-colors duration-200 ${
      isDark ? 'text-slate-100' : 'text-slate-800'
    }`}>
      {/* 1. FULL-BLEED ANIMATED GLOBAL LOGO COVERPAGE (Samitech-inspired architecture) */}
      <section
        id="home"
        className={`relative -mt-0 flex flex-col justify-between overflow-x-clip ${
          isDark ? 'bg-[#070817]' : 'bg-white'
        }`}
      >
        <div
          className={`relative flex-1 flex items-center overflow-hidden min-h-[410px] sm:min-h-[450px] md:min-h-[500px] lg:h-[calc(100svh-80px)] lg:min-h-[560px] lg:max-h-[760px] ${
            isDark ? 'bg-[#070817]' : 'bg-[#1E3A8A] md:bg-white'
          }`}
        >
          {/* Full-bleed Global Animated Wireframe Sphere + Orbital Rings + Official PETZEUSTECH LTD Logo */}
          <GlobalLogoHero />

          {/* Foreground Content Grid */}
          <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 md:py-16 lg:py-24">
            <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6 lg:gap-8">
              {/* Left Typography Column */}
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="md:col-span-6 max-w-[330px] sm:max-w-[430px] md:max-w-[355px] lg:max-w-[495px] xl:max-w-[550px] space-y-3.5 sm:space-y-4 lg:space-y-5 text-left"
              >
                {/* Kicker: translucent pill on mobile (st2_89258560), unboxed editorial bar on desktop (st_aac29f25) */}
                <div
                  className={`inline-flex items-center gap-2 text-[11px] sm:text-xs lg:text-sm font-bold tracking-tight px-3 py-1 rounded-full md:px-0 md:py-0 md:rounded-none border md:border-0 backdrop-blur-sm md:backdrop-blur-none ${
                    isDark
                      ? 'bg-[#070817]/60 border-purple-400/25 text-purple-200 md:bg-transparent md:text-purple-300'
                      : 'bg-slate-900/50 border-white/15 text-sky-200 md:bg-transparent md:text-indigo-700'
                  }`}
                >
                  <span
                    className={`w-4 sm:w-5 md:w-6 h-[2px] rounded-full shrink-0 ${
                      isDark
                        ? 'bg-gradient-to-r from-purple-400 to-cyan-400'
                        : 'bg-sky-300 md:bg-gradient-to-r md:from-purple-600 md:to-indigo-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Powering Africa's Digital Future · Cameroon</span>
                </div>

                {/* Tight Bold 2-Line Display Headline */}
                <h1
                  className="font-extrabold tracking-[-0.025em] leading-[1.06] font-display text-balance"
                  style={{ fontSize: 'clamp(1.65rem, 3.65vw, 3.65rem)' }}
                >
                  <span className={`block drop-shadow-[0_2px_10px_rgba(2,6,23,0.5)] md:drop-shadow-none ${
                    isDark ? 'text-white' : 'text-white md:text-slate-900'
                  }`}>
                    Building Digital Solutions
                  </span>
                  <span className={`block bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(2,6,23,0.35)] md:drop-shadow-none ${
                    isDark
                      ? 'bg-gradient-to-r from-purple-300 via-indigo-300 to-cyan-300'
                      : 'bg-gradient-to-r from-sky-200 via-purple-200 to-indigo-200 md:from-purple-600 md:via-indigo-600 md:to-blue-600'
                  }`}>
                    for a Better Future.
                  </span>
                </h1>

                {/* Value Proposition */}
                <p className={`max-w-[300px] sm:max-w-[400px] md:max-w-[340px] lg:max-w-[465px] text-[13.5px] sm:text-[15px] md:text-sm lg:text-base xl:text-[17px] leading-[1.6] font-medium md:font-normal drop-shadow-[0_1px_6px_rgba(2,6,23,0.55)] md:drop-shadow-none ${
                  isDark ? 'text-slate-100 md:text-slate-300' : 'text-white/95 md:text-slate-600'
                }`}>
                  At <strong className={isDark ? 'text-white' : 'text-white md:text-slate-900'}>PETZEUSTECH LTD</strong>, we deliver practical software engineering, cloud hosting, creative design, electronics repair, digital marketing, and IT Academy training built for real results.
                </p>

                {/* Primary & Secondary Action Pair */}
                <div className="pt-1.5 flex flex-wrap items-center gap-2.5 sm:gap-3 lg:gap-3.5">
                  <button
                    id="hero-explore-services-btn"
                    onClick={() => onNavigate('services')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-2.5 lg:px-6 lg:py-3 text-xs sm:text-sm font-semibold text-white rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:via-indigo-500 hover:to-blue-500 shadow-lg shadow-indigo-600/30 transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500"
                  >
                    <span>Explore Our Services</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                  </button>

                  <button
                    id="hero-book-service-btn"
                    onClick={() => onNavigate('book')}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 sm:px-5 sm:py-2.5 lg:px-5 lg:py-3 text-xs sm:text-sm font-semibold rounded-full border shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500 ${
                      isDark
                        ? 'text-slate-900 bg-white border-white md:text-white md:bg-purple-950/50 md:hover:bg-purple-900/60 md:border-purple-500/40 md:backdrop-blur-sm'
                        : 'text-slate-900 bg-white border-white md:border-slate-300 hover:border-purple-400 hover:bg-purple-50/70'
                    }`}
                  >
                    <span>Book a Service</span>
                    <ChevronRight className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isDark ? 'text-indigo-600 md:text-cyan-300' : 'text-indigo-600'}`} aria-hidden="true" />
                  </button>
                </div>

                {/* Quiet Trust Line */}
                <div className={`hidden sm:flex pt-1 flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] lg:text-xs font-medium ${
                  isDark ? 'text-slate-200/90 md:text-slate-400' : 'text-slate-100/90 md:text-slate-500'
                }`}>
                  <span>Real Reference Codes</span>
                  <span aria-hidden="true">·</span>
                  <span>Direct WhatsApp Dispatch</span>
                  <span aria-hidden="true">·</span>
                  <span>100% Transparent Pricing</span>
                </div>
              </motion.div>

              {/* Open Right Column leaving the Animated Global PETZEUSTECH LTD Logo unobstructed */}
              <div className="hidden md:block md:col-span-6 h-72 lg:h-[340px] xl:h-[380px]" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* 2. ANCHORED FULL-WIDTH STATS RIBBON (with signature curved corner accent) */}
        <div className={`relative border-t border-b overflow-hidden transition-colors duration-200 ${
          isDark
            ? 'bg-[#070817] border-purple-900/30'
            : 'bg-white border-slate-200'
        }`}>
          {/* Signature Bottom-Right Curved Accent Ribbon (synchronized with site theme) */}
          <svg
            viewBox="0 0 240 96"
            className="block pointer-events-none absolute right-0 bottom-0 w-24 sm:w-28 lg:w-44 xl:w-52 h-auto"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ptzHeroCornerRibbon" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={isDark ? '#7C3AED' : '#4F46E5'} />
                <stop offset="65%" stopColor={isDark ? '#38BDF8' : '#7C3AED'} />
                <stop offset="100%" stopColor="#F6C945" />
              </linearGradient>
            </defs>
            <path
              d="M 38,96 C 118,86 178,48 240,0 L 240,96 Z"
              fill="url(#ptzHeroCornerRibbon)"
            />
          </svg>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:pr-24 xl:pr-28 py-4 sm:py-5"
          >
            <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-0 lg:divide-x ${
              isDark ? 'lg:divide-purple-900/35' : 'lg:divide-slate-200'
            }`}>
              {[
                { value: '6', label: 'Core Departments', icon: <Layers className={`w-5 h-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} /> },
                { value: '40+', label: 'Active Services', icon: <Code className={`w-5 h-5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} /> },
                { value: '< 24h', label: 'WhatsApp Response', icon: <Clock className="w-5 h-5 text-amber-500" /> },
                { value: '100%', label: 'Honest Scoping', icon: <ShieldCheck className="w-5 h-5 text-emerald-500" /> },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-3 lg:px-5 xl:px-6 lg:first:pl-0 lg:last:pr-0 min-w-0 text-left"
                >
                  <div className={`w-10 h-10 lg:w-11 lg:h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                    isDark
                      ? 'bg-purple-950/50 border-purple-500/25'
                      : 'bg-indigo-50 border-indigo-200/70'
                  }`}>
                    {stat.icon}
                  </div>
                  <div className="min-w-0">
                    <div className={`font-display font-extrabold text-lg lg:text-xl tabular-nums leading-none ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}>
                      {stat.value}
                    </div>
                    <div className={`mt-1 text-xs xl:text-sm font-medium leading-tight truncate ${
                      isDark ? 'text-purple-300' : 'text-indigo-700'
                    }`}>
                      {stat.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. SERVICE HIGHLIGHTS (All 6 Departments) */}
      <motion.section 
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="text-left max-w-2xl mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-500">
            What We Do
          </span>
          <h2 className={`text-3xl sm:text-4xl font-black mt-1 font-display ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}>
            Six Specialized Technology Departments.
          </h2>
          <p className={`text-base mt-2 ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}>
            Every department is focused on real commercial capability that the founder and our team actively support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {DEPARTMENTS.map((dept) => (
            <div
              key={dept.id}
              className={`rounded-3xl p-6 border transition-all duration-300 flex flex-col justify-between text-left group overflow-hidden ${
                isDark 
                  ? 'bg-[#0b0c24]/90 border-purple-900/40 shadow-xl shadow-purple-950/30 hover:border-purple-500/70 hover:shadow-2xl hover:shadow-purple-700/20' 
                  : 'bg-white border-slate-200 shadow-md shadow-slate-200/50 hover:border-purple-400 hover:shadow-xl hover:shadow-purple-100'
              }`}
            >
              <div>
                {/* Visual Image Header - Significantly Increased Size with Beautiful Shadows & Flex Boxes */}
                <div className={`w-full h-64 sm:h-72 rounded-2xl overflow-hidden mb-6 relative group/img border-2 transition-all duration-500 ${
                  isDark 
                    ? 'shadow-2xl shadow-purple-950/70 border-purple-500/40 group-hover:border-purple-400/80' 
                    : 'shadow-lg shadow-slate-200 border-slate-200 group-hover:border-purple-300'
                }`}>
                  {departmentImages[dept.slug] ? (
                    <img
                      src={departmentImages[dept.slug]}
                      alt={dept.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center ${isDark ? 'bg-[#121332]' : 'bg-slate-100'}`}>
                      {departmentIcons[dept.slug]}
                    </div>
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />

                  {/* Floating Department Icon Badge */}
                  <div className="absolute top-3.5 left-3.5 w-11 h-11 rounded-2xl bg-black/70 backdrop-blur-md shadow-lg flex items-center justify-center border border-purple-400/50">
                    {departmentIcons[dept.slug] || <Code className="w-5 h-5 text-purple-400" />}
                  </div>

                  {/* Visual Capability Tag Flex Box */}
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
                    <span className={`px-3 py-1.5 text-xs font-bold rounded-xl text-white shadow-lg backdrop-blur-sm border border-white/20 ${departmentVisualTags[dept.slug]?.bg || 'bg-purple-600/90'}`}>
                      {departmentVisualTags[dept.slug]?.tag || dept.name}
                    </span>
                    <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-black/75 text-purple-200 border border-purple-400/40 backdrop-blur-md shadow-md">
                      {dept.services.length} Services
                    </span>
                  </div>
                </div>

                <h3 className={`text-xl sm:text-2xl font-bold font-display transition-colors ${
                  isDark ? 'text-white group-hover:text-purple-300' : 'text-slate-900 group-hover:text-purple-700'
                }`}>
                  {dept.name}
                </h3>

                {/* Approved Simple Wording */}
                <p className={`text-xs sm:text-sm font-semibold rounded-xl p-3.5 my-3.5 border shadow-inner ${
                  isDark 
                    ? 'text-purple-300 bg-purple-950/60 border-purple-500/40' 
                    : 'text-purple-900 bg-purple-50/80 border-purple-200'
                }`}>
                  "{dept.simpleWording}"
                </p>

                <p className={`text-xs leading-relaxed mb-4 ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}>
                  {dept.shortDescription}
                </p>

                {/* Highlighted services list with beautiful flex chips */}
                <div className={`border-t pt-3.5 space-y-2 ${isDark ? 'border-purple-900/30' : 'border-slate-200'}`}>
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${
                    isDark ? 'text-purple-400' : 'text-purple-700'
                  }`}>Popular Capabilities:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {dept.services.slice(0, 3).map((srv) => (
                      <span 
                        key={srv.id} 
                        className={`text-[11px] rounded-lg px-2.5 py-1 flex items-center gap-1.5 shadow-sm border ${
                          isDark 
                            ? 'text-purple-200 bg-[#12143a]/90 border-purple-800/40' 
                            : 'text-slate-700 bg-slate-50 border-slate-200'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 flex-shrink-0" />
                        <span className="truncate max-w-[200px]">{srv.name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className={`pt-6 mt-4 border-t flex items-center justify-between ${
                isDark ? 'border-purple-900/30' : 'border-slate-200'
              }`}>
                <button
                  onClick={() => onNavigate('services', dept.slug)}
                  className={`text-xs font-bold flex items-center gap-1 group-hover:underline ${
                    isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-700 hover:text-purple-900'
                  }`}
                >
                  <span>View All Services</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => onNavigate('book', dept.name)}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white transition-all shadow-md shadow-purple-600/30"
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* 4. SHORT COMPANY STORY & FOUNDER with motion */}
      <motion.section 
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className={`rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden border transition-all ${
          isDark 
            ? 'bg-[#090a1e] text-white border-purple-900/40 shadow-2xl shadow-purple-950/40' 
            : 'bg-white text-slate-900 border-slate-200 shadow-xl shadow-slate-200/70'
        }`}>
          {/* Accent corner glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/15 blur-3xl -z-0 pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            <div className="lg:col-span-7 space-y-4 text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-500">
                Our Story & Commitment
              </span>
              <h2 className={`text-3xl sm:text-4xl font-black font-display ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}>
                Built in Cameroon. Built for Africa.
              </h2>
              <p className={`text-sm sm:text-base leading-relaxed ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}>
                PETZEUSTECH was founded by <strong>Petuel Baifem</strong> with one conviction: technology should not be an inaccessible luxury or an exaggerated promise. It should solve everyday problems for schools, local businesses, entrepreneurs, and students.
              </p>
              <p className={`text-xs sm:text-sm leading-relaxed ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}>
                We believe in straightforward communication, robust engineering, and transparent pricing. When you request a service, you speak directly with our team, receive a real reference code, and get practical results.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 text-sm font-bold text-purple-500 hover:text-purple-600 underline underline-offset-4"
                >
                  <span>Read full founder profile and company vision</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className={`rounded-2xl p-6 border space-y-4 text-left shadow-xl ${
                isDark ? 'bg-[#0d0f2b] border-purple-500/30' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-4">
                  <img
                    src={APP_IMAGES.founderProfile}
                    alt="Petuel Baifem, Founder and Lead Engineer"
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover object-top border-2 border-purple-500 shadow-lg shadow-purple-600/30 flex-shrink-0"
                  />
                  <div>
                    <h4 className={`font-bold text-base sm:text-lg font-display ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}>
                      {COMPANY_INFO.founder.name}
                    </h4>
                    <p className={`text-xs font-semibold ${
                      isDark ? 'text-purple-400' : 'text-purple-700'
                    }`}>
                      {COMPANY_INFO.founder.title}
                    </p>
                    <p className={`text-[11px] mt-0.5 ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}>
                      {COMPANY_INFO.founder.location}
                    </p>
                  </div>
                </div>
                <p className={`text-xs italic border-l-2 border-purple-500 pl-3 ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  "{COMPANY_INFO.founder.bio}"
                </p>
                <div className="pt-2 flex gap-2">
                  <a
                    href={buildGeneralWhatsAppUrl('Inquiry for Petuel')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 text-center text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>WhatsApp Petuel</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 5. SELECTED PROJECTS WITH HONEST STATUSES with motion */}
      <motion.section 
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 text-left gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-500">
              What We Have Built
            </span>
            <h2 className={`text-3xl sm:text-4xl font-black mt-1 font-display ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              Selected Projects & Systems.
            </h2>
            <p className={`text-sm mt-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Every project is labeled with its real, honest stage of development.
            </p>
          </div>

          <button
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-2 text-sm font-bold text-purple-500 hover:text-purple-600"
          >
            <span>View All Projects</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {projectList.filter((p) => p.featured).slice(0, 3).map((project) => (
            <div
              key={project.id}
              className={`rounded-2xl p-6 border flex flex-col justify-between text-left transition-all ${
                isDark
                  ? 'bg-[#0b0c24]/90 border-purple-900/40 shadow-lg shadow-purple-950/20 hover:border-purple-500/50'
                  : 'bg-white border-slate-200 shadow-md shadow-slate-200/50 hover:border-purple-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-purple-400">
                    {project.departmentName}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      project.status === 'Completed'
                        ? isDark ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : project.status === 'In Progress'
                        ? isDark ? 'bg-purple-950/60 text-purple-300 border-purple-500/30' : 'bg-purple-50 text-purple-700 border-purple-200'
                        : project.status === 'Prototype'
                        ? isDark ? 'bg-indigo-950/60 text-indigo-300 border-indigo-500/30' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : isDark ? 'bg-amber-950/60 text-amber-300 border-amber-500/30' : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <h3 className={`font-bold text-lg font-display mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {project.title}
                </h3>
                <p className={`text-xs leading-relaxed mb-4 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {project.summary}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {project.technologies.slice(0, 3).map((tech, i) => (
                    <span
                      key={i}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                        isDark 
                          ? 'bg-purple-950/40 text-purple-200 border-purple-900/40' 
                          : 'bg-purple-50 text-purple-700 border-purple-200'
                      }`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onNavigate('projects', String(project.id))}
                className="w-full py-2.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 rounded-xl transition-colors shadow-md shadow-purple-900/20"
              >
                View Project Details
              </button>
            </div>
          ))}
        </div>
      </motion.section>

      {/* 6. WHY CHOOSE PETZEUSTECH with motion */}
      <motion.section 
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="text-left max-w-2xl mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-500">
            Our Advantage
          </span>
          <h2 className={`text-3xl sm:text-4xl font-black mt-1 font-display ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}>
            Why People and Businesses Work With Us.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className={`p-6 rounded-2xl border text-left transition-all ${
            isDark 
              ? 'bg-[#0b0c24]/90 border-purple-900/40 shadow-lg shadow-purple-950/20' 
              : 'bg-white border-slate-200 shadow-md shadow-slate-200/50'
          }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 border ${
              isDark ? 'bg-purple-950/70 text-purple-400 border-purple-500/30' : 'bg-purple-50 text-purple-600 border-purple-200'
            }`}>
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className={`font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>Honest Engineering</h4>
            <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              We never promise things we cannot deliver. If a job is outside our current scope, we tell you immediately.
            </p>
          </div>

          <div className={`p-6 rounded-2xl border text-left transition-all ${
            isDark 
              ? 'bg-[#0b0c24]/90 border-purple-900/40 shadow-lg shadow-purple-950/20' 
              : 'bg-white border-slate-200 shadow-md shadow-slate-200/50'
          }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 border ${
              isDark ? 'bg-indigo-950/70 text-indigo-400 border-indigo-500/30' : 'bg-indigo-50 text-indigo-600 border-indigo-200'
            }`}>
              <Clock className="w-5 h-5" />
            </div>
            <h4 className={`font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>Direct WhatsApp Access</h4>
            <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              No endless automated support tickets. You communicate directly with the technicians building or repairing your solution.
            </p>
          </div>

          <div className={`p-6 rounded-2xl border text-left transition-all ${
            isDark 
              ? 'bg-[#0b0c24]/90 border-purple-900/40 shadow-lg shadow-purple-950/20' 
              : 'bg-white border-slate-200 shadow-md shadow-slate-200/50'
          }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 border ${
              isDark ? 'bg-cyan-950/70 text-cyan-400 border-cyan-500/30' : 'bg-cyan-50 text-cyan-600 border-cyan-200'
            }`}>
              <Layers className="w-5 h-5" />
            </div>
            <h4 className={`font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>African Network Optimized</h4>
            <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              All web products and hosting are configured to load rapidly on mobile networks and budget Android devices.
            </p>
          </div>

          <div className={`p-6 rounded-2xl border text-left transition-all ${
            isDark 
              ? 'bg-[#0b0c24]/90 border-purple-900/40 shadow-lg shadow-purple-950/20' 
              : 'bg-white border-slate-200 shadow-md shadow-slate-200/50'
          }`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 border ${
              isDark ? 'bg-fuchsia-950/70 text-fuchsia-400 border-fuchsia-500/30' : 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200'
            }`}>
              <Award className="w-5 h-5" />
            </div>
            <h4 className={`font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>Full Service Lifecycle</h4>
            <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              From web software and cloud deployment to creative flyers and hardware repairs, you have one trusted partner.
            </p>
          </div>
        </div>
      </motion.section>

      {/* 6.5 GOOGLE OVERVIEW & FREQUENTLY ASKED QUESTIONS SECTION (SEO RICH) */}
      <motion.section 
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        aria-label="Frequently Asked Questions"
      >
        <div className="text-left max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-500">
            Google Overview & Quick Answers
          </span>
          <h2 className={`text-3xl sm:text-4xl font-black mt-1 font-display ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}>
            Everything You Need to Know About PETZEUSTECH.
          </h2>
          <p className={`text-sm mt-1 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Clear, honest answers about our commercial capabilities, founder background, and client process.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
          {[
            {
              q: "What commercial technology services does PETZEUSTECH provide?",
              a: "PETZEUSTECH specializes in six core areas: Software Labs (custom websites, web portals, PHP/MySQL, WordPress), CloudCore (Linux VPS, Nginx, server administration, domain config), Graphics & Creative (logos, brand identity, marketing flyers), Electronics Diagnostics (smartphone and laptop repairs, screen fixes, OS installs), Ads & Digital Marketing (targeted Meta & Google ads), and the PETZEUSTECH IT Academy (practical hands-on tech training)."
            },
            {
              q: "Who is the lead technology architect and founder?",
              a: "PETZEUSTECH was founded by Petuel Baifem, a full-stack software engineer and systems administrator based in Cameroon. Petuel personally oversees architectural design, hardware diagnostics, and student mentorship."
            },
            {
              q: "Can international clients hire you and how do your online services work?",
              a: "We operate 100% online and remotely. We serve clients across Cameroon, Africa, and globally for software engineering, cloud systems, web design, digital marketing, and tech branding with seamless remote delivery."
            },
            {
              q: "How does the booking process and WhatsApp confirmation work?",
              a: "When you book a service on our website, our system immediately generates a verified tracking reference code (e.g. PTZ-2026-XXXX). You can then open WhatsApp with one click to confirm your scope directly with founder Petuel Baifem without delays."
            },
            {
              q: "How do I enroll in courses at the PETZEUSTECH IT Academy?",
              a: "Visit the Academy page to view current cohorts in Web Development, Cloud Systems, Graphic Design, and Electronics Maintenance. You can submit your reservation online or message our advisor directly on WhatsApp."
            },
            {
              q: "What makes PETZEUSTECH solutions optimized for African networks?",
              a: "We avoid bloat and heavy frameworks when unnecessary. Our websites and cloud endpoints are optimized with lightweight bundles, responsive caching, and compression so they load in milliseconds even on budget 3G mobile connections."
            }
          ].map((faq, idx) => (
            <div 
              key={idx}
              className={`p-6 rounded-2xl border transition-all ${
                isDark 
                  ? 'bg-[#0b0c24]/90 border-purple-900/40 shadow-lg shadow-purple-950/20' 
                  : 'bg-white border-slate-200 shadow-md shadow-slate-200/50'
              }`}
            >
              <h3 className={`font-bold text-base font-display flex items-start gap-2.5 ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}>
                <span className="text-purple-500 font-mono text-sm mt-0.5 font-black">Q{idx + 1}.</span>
                <span>{faq.q}</span>
              </h3>
              <p className={`text-xs sm:text-sm mt-2.5 leading-relaxed pl-6 ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}>
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* 7. FINAL CONVERSION CALL TO ACTION with motion */}
      <motion.section 
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 text-white p-8 sm:p-12 text-center relative overflow-hidden shadow-2xl shadow-purple-950/50 border border-purple-500/40">
          <div className="max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-4xl font-black font-display tracking-tight text-white">
              Ready to build your digital solution?
            </h2>
            <p className="text-purple-200 text-sm sm:text-base leading-relaxed">
              Whether you need a custom business website, server setup, flyers, phone repair, or IT training, PETZEUSTECH is ready to work with you.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                onClick={() => onNavigate('book')}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold bg-white text-purple-900 hover:bg-purple-50 shadow-md transition-all"
              >
                Book a Service Now
              </button>
              <a
                href={buildGeneralWhatsAppUrl('Final CTA')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <Phone className="w-4 h-4" />
                <span>Chat on WhatsApp (+237 677 251 088)</span>
              </a>
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
};
