import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Shield, Users, Building2, CreditCard, Award, CheckCircle2, TrendingUp, Globe } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Timeline data ───────────────────────────────────────────────────────────
const timeline = [
  {
    year: '1998',
    title: 'Основание банка Asadbeka',
    desc: 'BankTrust был основан группой финансистов в Москве. Первый офис открылся на Финансовой улице, 1.',
  },
  {
    year: '2003',
    title: 'Расширение сети',
    desc: 'Открытие 20 отделений по всей России. Клиентская база превысила 50 000 человек.',
  },
  {
    year: '2008',
    title: '100 000 клиентов',
    desc: 'Банк пережил финансовый кризис без потерь благодаря консервативной политике управления рисками.',
  },
  {
    year: '2012',
    title: 'Инновационные продукты',
    desc: 'Запуск первой в России полностью онлайн-ипотеки. Партнёрство с ведущими застройщиками страны.',
  },
  {
    year: '2015',
    title: 'Запуск онлайн-банка',
    desc: 'Мобильное приложение BankTrust стало лидером рейтинга App Store в категории «Финансы».',
  },
  {
    year: '2020',
    title: 'Цифровая трансформация',
    desc: 'Перевод 95% операций в цифровой формат. Открытие центра технологических инноваций в Сколково.',
  },
  {
    year: '2025',
    title: 'Лучший цифровой банк',
    desc: 'Награда «Лучший цифровой банк России 2025» по версии Финансового журнала. 2 миллиона клиентов.',
  },
]

// ─── Leadership data ──────────────────────────────────────────────────────────
const leadership = [
  {
    name: 'Александр Громов',
    role: 'Председатель правления',
    img: 'https://images.unsplash.com/photo-1568593639568-b79b6f069ddd?ixlib=rb-4.1.0&w=400&h=400&fit=crop&auto=format&q=80',
    bio: '25 лет в банковском секторе. Ранее — вице-президент Сбербанка и ВТБ.',
  },
  {
    name: 'Елена Соколова',
    role: 'Финансовый директор',
    img: 'https://images.unsplash.com/photo-1760124056883-732e7a5e2e68?ixlib=rb-4.1.0&w=400&h=400&fit=crop&auto=format&q=80',
    bio: 'Эксперт по корпоративным финансам, MBA Оксфордского университета.',
  },
  {
    name: 'Дмитрий Волков',
    role: 'Директор по технологиям',
    img: 'https://images.unsplash.com/photo-1640545232493-9a9b5c88ede4?ixlib=rb-4.1.0&w=400&h=400&fit=crop&auto=format&q=80',
    bio: 'Архитектор цифровой трансформации. Бывший инженер Google и Яндекс.',
  },
  {
    name: 'Мария Кузнецова',
    role: 'Директор по рискам',
    img: 'https://images.unsplash.com/photo-1757301714935-c8127a21abc6?ixlib=rb-4.1.0&w=400&h=400&fit=crop&auto=format&q=80',
    bio: 'Специалист по управлению рисками и соответствию требованиям ЦБ РФ.',
  },
]

// ─── KPI data ─────────────────────────────────────────────────────────────────
const kpis = [
  { label: 'Активы под управлением', value: '₽ 1.2 трлн', icon: TrendingUp },
  { label: 'Клиентов', value: '2 млн+', icon: Users },
  { label: 'Отделений по России', value: '320', icon: Building2 },
  { label: 'Банкоматов', value: '1 850', icon: CreditCard },
  { label: 'Лет на рынке', value: '27', icon: Award },
  { label: 'Стран присутствия', value: '12', icon: Globe },
]

// ─── Licenses data ────────────────────────────────────────────────────────────
const licenses = [
  { title: 'Лицензия ЦБ РФ', number: '№ 3271', desc: 'Генеральная лицензия на осуществление банковских операций' },
  { title: 'Лицензия на депозиты', number: '№ 3271-Д', desc: 'Работа с вкладами физических лиц' },
  { title: 'ISO 27001:2022', number: 'Cert. IS-98712', desc: 'Международный стандарт информационной безопасности' },
  { title: 'PCI DSS Level 1', number: 'ROC 2024', desc: 'Высший уровень стандарта безопасности платёжных карт' },
]

// ─── Fade-up animation ────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut', delay: i * 0.1 },
  }),
}

function SectionHeader({ badge, title, sub }: { badge: string; title: string; sub?: string }) {
  return (
    <div className="text-center mb-14">
      <Badge variant="outline" className="mb-4 border-accent/30 text-accent bg-accent/10 px-3 py-1 text-xs tracking-widest uppercase">
        {badge}
      </Badge>
      <h2 className="text-3xl md:text-5xl font-bold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
        {title}
      </h2>
      {sub && <p className="mt-4 text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">{sub}</p>}
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function AboutPage() {
  const heroRef = useRef<HTMLDivElement>(null)
  const missionRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)
  const leadershipRef = useRef<HTMLDivElement>(null)
  const kpiRef = useRef<HTMLDivElement>(null)
  const licRef = useRef<HTMLDivElement>(null)

  const missionInView = useInView(missionRef, { once: true, margin: '-80px' })
  const timelineInView = useInView(timelineRef, { once: true, margin: '-80px' })
  const leadershipInView = useInView(leadershipRef, { once: true, margin: '-80px' })
  const kpiInView = useInView(kpiRef, { once: true, margin: '-80px' })
  const licInView = useInView(licRef, { once: true, margin: '-80px' })

  return (
    <div className="bg-background min-h-screen">

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section
        ref={heroRef}
        className="relative hero-texture overflow-hidden pt-16"
        style={{ minHeight: '80vh' }}
      >
        {/* Full-bleed image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1765279077820-d3f4f2bcdca5?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBnbGFzcyUyMHNreXNjcmFwZXIlMjBmaW5hbmNlfGVufDF8MHx8fDE3NzgxMzIyOTZ8MA&ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80"
            alt="Modern glass skyscraper finance"
            loading="lazy"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.style.display = 'none'
              if (e.currentTarget.parentElement) {
                e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
              }
            }}
          />
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-background/75" />
          {/* Radial glow */}
          <div className="absolute inset-0 radial-glow" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-12 py-24">
          <motion.div
            className="flex-1 max-w-2xl"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <Badge variant="outline" className="mb-5 border-accent/30 text-accent bg-accent/10 px-3 py-1 text-xs tracking-widest uppercase">
              О банке BankTrust
            </Badge>
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              <span className="gradient-text">Доверие,</span>{' '}
              <br className="hidden sm:block" />
              проверенное временем
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-xl">
              С 1998 года BankTrust является надёжным финансовым партнёром для миллионов россиян.
              Мы объединяем традиционные ценности банковского дела с технологиями будущего.
            </p>
            {/* Quick stats */}
            <div className="flex flex-wrap gap-6">
              {[
                { val: '27', label: 'лет опыта' },
                { val: '2M+', label: 'клиентов' },
                { val: '320', label: 'отделений' },
              ].map((s) => (
                <div key={s.label} className="flex flex-col">
                  <span className="text-3xl font-bold text-accent" style={{ fontFamily: 'var(--font-heading)' }}>{s.val}</span>
                  <span className="text-sm text-muted-foreground">{s.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hero image card */}
          <motion.div
            className="flex-1 max-w-md w-full"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut', delay: 0.2 }}
          >
            <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl" style={{ height: '380px' }}>
              <img
                src="https://images.unsplash.com/photo-1777652062282-9b2985cd28d9?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxjaW5lbWF0aWMlMjBiYW5rJTIwdmF1bHQlMjBnb2xkfGVufDF8MHx8fDE3NzgxMzE3OTB8MA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80"
                alt="Cinematic bank vault gold"
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.style.display = 'none'
                  if (e.currentTarget.parentElement) {
                    e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="glass rounded-xl p-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <Award className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>Лучший цифровой банк 2025</p>
                    <p className="text-xs text-muted-foreground">Финансовый журнал России</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll line indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 opacity-50">
          <span className="text-xs text-muted-foreground tracking-widest uppercase">Прокрутите</span>
          <div className="w-px h-12 bg-accent/50 animate-scrollLine" />
        </div>
      </section>

      {/* ── MISSION ─────────────────────────────────────────────────────────── */}
      <section ref={missionRef} className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate={missionInView ? 'visible' : 'hidden'}
            variants={fadeUp}
            className="mb-12"
          >
            <SectionHeader
              badge="Наша миссия"
              title="Финансовые возможности для каждого"
              sub="Мы создаём финансовую систему, которая работает для людей, а не против них."
            />
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            {/* Left text */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={missionInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
              className="space-y-6"
            >
              <p className="text-foreground/90 text-lg leading-relaxed">
                BankTrust был создан с единственной целью — сделать финансовые услуги доступными,
                прозрачными и выгодными для каждого гражданина России. Мы верим, что банк должен
                быть партнёром, а не просто учреждением.
              </p>
              <p className="text-muted-foreground text-base leading-relaxed">
                Наши ценности — честность, инновации и долгосрочные отношения с клиентами.
                Каждое решение, которое мы принимаем, направлено на то, чтобы клиент чувствовал
                уверенность в завтрашнем дне.
              </p>
              <div className="space-y-3">
                {[
                  'Прозрачные условия без скрытых комиссий',
                  'Персональный подход к каждому клиенту',
                  'Технологии мирового уровня в каждом продукте',
                  'Надёжность, подтверждённая 27-летней историей',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-foreground/80 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right image */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={missionInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
              className="relative rounded-2xl overflow-hidden"
              style={{ height: '420px' }}
            >
              <img
                src="https://images.unsplash.com/photo-1572798793517-03198986ca9e?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjcmVkaXQlMjBjYXJkJTIwY2xvc2V1cHxlbnwxfDB8fHwxNzc4MTMyMjk3fDA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80"
                alt="Luxury credit card closeup"
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.style.display = 'none'
                  if (e.currentTarget.parentElement) {
                    e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-background/50 to-transparent" />
              {/* Floating badge */}
              <div className="absolute top-6 left-6">
                <div className="glass rounded-xl px-4 py-3 border border-accent/20">
                  <p className="text-xs text-accent font-semibold tracking-widest uppercase" style={{ fontFamily: 'var(--font-heading)' }}>с 1998 года</p>
                  <p className="text-sm text-foreground font-medium">Надёжный партнёр</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Separator className="max-w-7xl mx-auto opacity-30" />

      {/* ── TIMELINE ────────────────────────────────────────────────────────── */}
      <section ref={timelineRef} className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate={timelineInView ? 'visible' : 'hidden'}
            variants={fadeUp}
          >
            <SectionHeader
              badge="История"
              title="Путь длиной в 27 лет"
              sub="От небольшого московского банка до финансового лидера цифровой эпохи."
            />
          </motion.div>

          {/* Vertical timeline */}
          <div className="relative">
            {/* Center line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-accent/30 to-transparent hidden md:block" />

            <div className="space-y-8">
              {timeline.map((item, idx) => {
                const isLeft = idx % 2 === 0
                return (
                  <motion.div
                    key={item.year}
                    custom={idx * 0.08}
                    initial="hidden"
                    animate={timelineInView ? 'visible' : 'hidden'}
                    variants={fadeUp}
                    className={cn(
                      'relative flex items-center gap-8 md:gap-0',
                      isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                    )}
                  >
                    {/* Content card */}
                    <div className={cn('w-full md:w-5/12', isLeft ? 'md:text-right' : 'md:text-left')}>
                      <div
                        className={cn(
                          'glass border border-white/7 rounded-xl p-5 card-glow',
                          isLeft ? 'md:ml-auto md:mr-8' : 'md:mr-auto md:ml-8'
                        )}
                      >
                        <div className={cn('flex items-center gap-2 mb-2', isLeft ? 'md:justify-end' : 'justify-start')}>
                          <Badge variant="outline" className="border-accent/30 text-accent bg-accent/10 text-xs">
                            {item.year}
                          </Badge>
                        </div>
                        <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                          {item.title}
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                      </div>
                    </div>

                    {/* Center dot */}
                    <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-accent border-4 border-background shadow-[0_0_12px_hsl(var(--accent)/0.6)] z-10" />

                    {/* Spacer */}
                    <div className="hidden md:block w-5/12" />
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <Separator className="max-w-7xl mx-auto opacity-30" />

      {/* ── LEADERSHIP ──────────────────────────────────────────────────────── */}
      <section ref={leadershipRef} className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate={leadershipInView ? 'visible' : 'hidden'}
            variants={fadeUp}
          >
            <SectionHeader
              badge="Команда"
              title="Руководство банка"
              sub="Опытные профессионалы, формирующие финансовое будущее страны."
            />
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {leadership.map((person, idx) => (
              <motion.div
                key={person.name}
                custom={idx * 0.1}
                initial="hidden"
                animate={leadershipInView ? 'visible' : 'hidden'}
                variants={fadeUp}
              >
                <div className="glass border border-white/7 rounded-2xl overflow-hidden card-glow group">
                  {/* Photo */}
                  <div className="relative overflow-hidden" style={{ height: '240px' }}>
                    <img
                      src={person.img}
                      alt={person.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.style.display = 'none'
                        if (e.currentTarget.parentElement) {
                          e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                        }
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
                  </div>
                  {/* Info */}
                  <div className="p-5">
                    <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                      {person.name}
                    </h3>
                    <p className="text-xs text-accent font-semibold mb-3 tracking-wide">{person.role}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{person.bio}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Separator className="max-w-7xl mx-auto opacity-30" />

      {/* ── KPI STATS ───────────────────────────────────────────────────────── */}
      <section ref={kpiRef} className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate={kpiInView ? 'visible' : 'hidden'}
            variants={fadeUp}
          >
            <SectionHeader
              badge="Цифры"
              title="BankTrust в цифрах"
              sub="Ключевые показатели, отражающие масштаб и надёжность банка."
            />
          </motion.div>

          {/* Background image band */}
          <div className="relative rounded-3xl overflow-hidden">
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1623907912478-225b48885012?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwzfHxtb2Rlcm4lMjBnbGFzcyUyMHNreXNjcmFwZXIlMjBmaW5hbmNlfGVufDF8MHx8fDE3NzgxMzIyOTZ8MA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80"
                alt="Finance background"
                loading="lazy"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.style.display = 'none'
                  if (e.currentTarget.parentElement) {
                    e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                  }
                }}
              />
              <div className="absolute inset-0 bg-background/88" />
            </div>

            <div className="relative z-10 grid grid-cols-2 md:grid-cols-3 gap-px">
              {kpis.map((kpi, idx) => {
                const Icon = kpi.icon
                return (
                  <motion.div
                    key={kpi.label}
                    custom={idx * 0.08}
                    initial="hidden"
                    animate={kpiInView ? 'visible' : 'hidden'}
                    variants={fadeUp}
                    className="flex flex-col items-center justify-center text-center p-8 md:p-12 border border-white/5 bg-card/40 hover:bg-accent/5 transition-colors duration-300 group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors duration-300">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <p
                      className="text-3xl md:text-4xl font-bold text-foreground mb-2"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {kpi.value}
                    </p>
                    <p className="text-sm text-muted-foreground">{kpi.label}</p>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <Separator className="max-w-7xl mx-auto opacity-30" />

      {/* ── LICENSES ────────────────────────────────────────────────────────── */}
      <section ref={licRef} className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate={licInView ? 'visible' : 'hidden'}
            variants={fadeUp}
          >
            <SectionHeader
              badge="Лицензии"
              title="Документы и сертификаты"
              sub="BankTrust работает в полном соответствии с требованиями регуляторов."
            />
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {licenses.map((lic, idx) => (
              <motion.div
                key={lic.number}
                custom={idx * 0.1}
                initial="hidden"
                animate={licInView ? 'visible' : 'hidden'}
                variants={fadeUp}
              >
                <div className="glass border border-white/7 rounded-2xl p-6 card-glow h-full flex flex-col">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 flex-shrink-0">
                    <Shield className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                    {lic.title}
                  </h3>
                  <Badge variant="outline" className="self-start mb-3 border-accent/30 text-accent bg-accent/10 text-xs font-mono">
                    {lic.number}
                  </Badge>
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1">{lic.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom disclaimer */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={licInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.4 }}
            className="mt-12 text-center"
          >
            <div className="inline-flex items-center gap-3 glass border border-white/7 rounded-xl px-6 py-4">
              <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                Все документы и лицензии размещены в открытом доступе на сайте Банка России.{' '}
                <a href="https://cbr.ru" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                  cbr.ru
                </a>
              </p>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  )
}
