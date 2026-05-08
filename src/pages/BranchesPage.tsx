import { useState, useRef, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'
import { MapPin, Phone, Clock, Building2, CreditCard, ShieldCheck, Navigation, Search, Filter, ChevronDown, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useApiQuery } from '@/hooks/useApi'
import { extractList } from '@/lib/apiUtils'

interface Branch {
  guid: string
  name: string
  address: string
  city: string
  phone: string
  work_hours: string
  has_atm: boolean
  has_safe_deposit: boolean
  latitude: number
  longitude: number
}

const FALLBACK_BRANCHES: Branch[] = [
  {
    guid: 'b1',
    name: 'Центральное отделение',
    address: 'ул. Финансовая, д. 1',
    city: 'Москва',
    phone: '+7 (495) 123-45-67',
    work_hours: 'Пн–Пт: 9:00–20:00, Сб: 10:00–18:00',
    has_atm: true,
    has_safe_deposit: true,
    latitude: 55.7558,
    longitude: 37.6176,
  },
  {
    guid: 'b2',
    name: 'Отделение «Арбат»',
    address: 'Арбат, д. 12',
    city: 'Москва',
    phone: '+7 (495) 234-56-78',
    work_hours: 'Пн–Сб: 9:00–21:00',
    has_atm: true,
    has_safe_deposit: false,
    latitude: 55.7520,
    longitude: 37.5917,
  },
  {
    guid: 'b3',
    name: 'Отделение «Садовое»',
    address: 'Садовое кольцо, д. 45',
    city: 'Москва',
    phone: '+7 (495) 345-67-89',
    work_hours: 'Пн–Пт: 8:00–22:00, Сб–Вс: 10:00–20:00',
    has_atm: false,
    has_safe_deposit: true,
    latitude: 55.7650,
    longitude: 37.6350,
  },
  {
    guid: 'b4',
    name: 'Отделение «Северное»',
    address: 'Дмитровское шоссе, д. 100',
    city: 'Москва',
    phone: '+7 (495) 456-78-90',
    work_hours: 'Пн–Пт: 9:00–19:00',
    has_atm: true,
    has_safe_deposit: false,
    latitude: 55.8300,
    longitude: 37.5500,
  },
  {
    guid: 'b5',
    name: 'Отделение «Невский»',
    address: 'Невский проспект, д. 78',
    city: 'Санкт-Петербург',
    phone: '+7 (812) 123-45-67',
    work_hours: 'Пн–Вс: 9:00–21:00',
    has_atm: true,
    has_safe_deposit: true,
    latitude: 59.9343,
    longitude: 30.3351,
  },
  {
    guid: 'b6',
    name: 'Отделение «Васильевский»',
    address: 'Васильевский остров, 7 линия, д. 22',
    city: 'Санкт-Петербург',
    phone: '+7 (812) 234-56-78',
    work_hours: 'Пн–Пт: 10:00–19:00, Сб: 10:00–16:00',
    has_atm: false,
    has_safe_deposit: false,
    latitude: 59.9436,
    longitude: 30.2686,
  },
  {
    guid: 'b7',
    name: 'Отделение «Екатеринбург»',
    address: 'ул. Ленина, д. 25',
    city: 'Екатеринбург',
    phone: '+7 (343) 123-45-67',
    work_hours: 'Пн–Пт: 9:00–20:00',
    has_atm: true,
    has_safe_deposit: true,
    latitude: 56.8389,
    longitude: 60.6057,
  },
  {
    guid: 'b8',
    name: 'Отделение «Новосибирск»',
    address: 'Красный проспект, д. 50',
    city: 'Новосибирск',
    phone: '+7 (383) 123-45-67',
    work_hours: 'Пн–Сб: 9:00–20:00',
    has_atm: true,
    has_safe_deposit: false,
    latitude: 54.9884,
    longitude: 82.9018,
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

function MapPlaceholder({ branches, selectedId, onSelect }: {
  branches: Branch[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-white/10">
      {/* Background map image */}
      <img
        src="https://images.unsplash.com/photo-1765279077820-d3f4f2bcdca5?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBnbGFzcyUyMHNreXNjcmFwZXIlMjBmaW5hbmNlfGVufDF8MHx8fDE3NzgxMzIyOTZ8MA&ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80"
        alt="Map background"
        loading="lazy"
        className="w-full h-full object-cover opacity-20"
        onError={(e) => {
          e.currentTarget.onerror = null
          e.currentTarget.style.display = 'none'
          if (e.currentTarget.parentElement) {
            e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.1))'
          }
        }}
      />
      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(0,229,160,0.3) 40px), repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(0,229,160,0.3) 40px)',
        }}
      />
      {/* Map label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
        <div className="glass rounded-xl px-6 py-4 text-center">
          <MapPin className="w-8 h-8 text-accent mx-auto mb-2" />
          <p className="text-foreground font-semibold" style={{ fontFamily: 'var(--font-heading)' }}>
            Интерактивная карта отделений
          </p>
          <p className="text-muted-foreground text-sm mt-1">
            {branches.length} отделений по всей России
          </p>
        </div>
        {/* Branch markers */}
        <div className="flex flex-wrap gap-2 justify-center max-w-sm px-4">
          {branches.slice(0, 6).map((b) => (
            <button
              key={b.guid}
              onClick={() => onSelect(b.guid)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
                selectedId === b.guid
                  ? 'bg-accent text-accent-foreground shadow-[0_0_16px_hsl(var(--accent)/0.5)]'
                  : 'glass text-muted-foreground hover:text-foreground hover:border-accent/30'
              )}
            >
              <MapPin className="w-3 h-3" />
              {b.city}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function BranchCard({ branch, isSelected, onClick }: {
  branch: Branch
  isSelected: boolean
  onClick: () => void
}) {
  return (
    <motion.div variants={fadeUp}>
      <div
        onClick={onClick}
        className={cn(
          'rounded-xl border p-5 cursor-pointer transition-all duration-300',
          isSelected
            ? 'border-accent/60 bg-accent/5 shadow-[0_0_24px_hsl(var(--accent)/0.12)]'
            : 'border-white/10 bg-card hover:border-accent/30 hover:shadow-[0_0_16px_hsl(var(--accent)/0.08)] hover:-translate-y-1'
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors duration-200',
              isSelected ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'
            )}>
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3
                className="font-semibold text-sm text-foreground truncate"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {branch.name ?? '—'}
              </h3>
              <Badge variant="outline" className="text-xs mt-0.5 border-white/20 text-muted-foreground">
                {branch.city ?? '—'}
              </Badge>
            </div>
          </div>
          <div className="flex gap-1 flex-shrink-0">
            {branch.has_atm && (
              <span title="Банкомат" className="w-6 h-6 rounded bg-accent/15 border border-accent/20 flex items-center justify-center">
                <CreditCard className="w-3 h-3 text-accent" />
              </span>
            )}
            {branch.has_safe_deposit && (
              <span title="Сейфовые ячейки" className="w-6 h-6 rounded bg-accent/15 border border-accent/20 flex items-center justify-center">
                <ShieldCheck className="w-3 h-3 text-accent" />
              </span>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col gap-2 text-xs text-muted-foreground">
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-accent/60" />
            <span>{branch.address ?? '—'}</span>
          </div>
          {branch.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 flex-shrink-0 text-accent/60" />
              <a
                href={`tel:${branch.phone}`}
                onClick={(e) => e.stopPropagation()}
                className="hover:text-accent transition-colors"
              >
                {branch.phone}
              </a>
            </div>
          )}
          {branch.work_hours && (
            <div className="flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-accent/60" />
              <span>{branch.work_hours}</span>
            </div>
          )}
        </div>

        {/* Action */}
        <div className="mt-4 flex gap-2">
          <a
            href={`https://maps.google.com/?q=${branch.latitude ?? 0},${branch.longitude ?? 0}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1.5 text-xs text-accent hover:text-accent/80 transition-colors font-medium"
          >
            <Navigation className="w-3.5 h-3.5" />
            Построить маршрут
          </a>
        </div>
      </div>
    </motion.div>
  )
}

export default function BranchesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [cityFilter, setCityFilter] = useState('Все')
  const [serviceFilter, setServiceFilter] = useState('Все')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [cityDropOpen, setCityDropOpen] = useState(false)
  const [serviceDropOpen, setServiceDropOpen] = useState(false)

  const heroRef = useRef(null)
  const listRef = useRef(null)
  const statsRef = useRef(null)
  const listInView = useInView(listRef, { once: true })
  const statsInView = useInView(statsRef, { once: true })

  const { data, isLoading } = useApiQuery<unknown>(
    ['branches'],
    '/v2/items/branches'
  )
  const apiBranches = extractList<Branch>(data)
  const branches: Branch[] = apiBranches.length > 0 ? apiBranches : FALLBACK_BRANCHES

  // Unique cities
  const cities = ['Все', ...Array.from(new Set(branches.map((b) => b.city ?? '').filter(Boolean)))]

  const serviceOptions = ['Все', 'Банкомат', 'Сейфовые ячейки']

  const filtered = branches.filter((b) => {
    const q = searchQuery.toLowerCase()
    const matchSearch =
      !q ||
      (b.name ?? '').toLowerCase().includes(q) ||
      (b.address ?? '').toLowerCase().includes(q) ||
      (b.city ?? '').toLowerCase().includes(q)
    const matchCity = cityFilter === 'Все' || (b.city ?? '') === cityFilter
    const matchService =
      serviceFilter === 'Все' ||
      (serviceFilter === 'Банкомат' && b.has_atm) ||
      (serviceFilter === 'Сейфовые ячейки' && b.has_safe_deposit)
    return matchSearch && matchCity && matchService
  })

  const selected = filtered.find((b) => b.guid === selectedId) ?? filtered[0] ?? null

  // Close dropdowns on outside click
  useEffect(() => {
    const handle = () => {
      setCityDropOpen(false)
      setServiceDropOpen(false)
    }
    document.addEventListener('click', handle)
    return () => document.removeEventListener('click', handle)
  }, [])

  const statsData = [
    { value: branches.length.toString() + '+', label: 'Отделений' },
    { value: '200+', label: 'Банкоматов' },
    { value: cities.length - 1 + '+', label: 'Городов' },
    { value: '24/7', label: 'Поддержка' },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* ====== HERO ====== */}
      <section
        ref={heroRef}
        className="relative pt-28 pb-16 overflow-hidden hero-texture"
      >
        {/* Radial glow */}
        <div className="absolute inset-0 radial-glow pointer-events-none" />
        {/* Background image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1777652062282-9b2985cd28d9?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxjaW5lbWF0aWMlMjBiYW5rJTIwdmF1bHQlMjBnb2xkfGVufDF8MHx8fDE3NzgxMzE3OTB8MA&ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80"
            alt="Bank branches"
            loading="lazy"
            className="w-full h-full object-cover opacity-10"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.style.display = 'none'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-accent/20 bg-accent/10 text-accent text-sm font-medium mb-6">
              <MapPin className="w-4 h-4" />
              Отделения и банкоматы
            </div>
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-4 gradient-text"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Мы рядом с вами
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Более {branches.length} отделений BankTrust по всей России — удобное расположение, широкий спектр услуг
            </p>
          </motion.div>

          {/* Stats row */}
          <motion.div
            ref={statsRef}
            variants={staggerContainer}
            initial="hidden"
            animate={statsInView ? 'visible' : 'hidden'}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {statsData.map((stat, i) => (
              <motion.div key={i} variants={fadeUp}>
                <div className="glass rounded-xl p-4 text-center">
                  <p
                    className="text-2xl sm:text-3xl font-bold text-accent mb-1"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ====== MAP + FILTERS ====== */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="flex flex-col sm:flex-row gap-3 mb-8"
          >
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Поиск по адресу или названию..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-4 rounded-lg border border-white/10 bg-card text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* City dropdown */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => { setCityDropOpen((v) => !v); setServiceDropOpen(false) }}
                className="h-10 flex items-center gap-2 px-4 rounded-lg border border-white/10 bg-card text-sm text-foreground hover:border-accent/30 transition-colors whitespace-nowrap"
              >
                <Filter className="w-4 h-4 text-muted-foreground" />
                {cityFilter === 'Все' ? 'Все города' : cityFilter}
                <ChevronDown className={cn('w-4 h-4 text-muted-foreground transition-transform', cityDropOpen && 'rotate-180')} />
              </button>
              {cityDropOpen && (
                <div className="absolute top-full left-0 mt-1 w-48 rounded-xl border border-white/10 bg-card shadow-xl z-20 overflow-hidden">
                  {cities.map((city) => (
                    <button
                      key={city}
                      onClick={() => { setCityFilter(city); setCityDropOpen(false) }}
                      className={cn(
                        'w-full text-left px-4 py-2.5 text-sm transition-colors',
                        cityFilter === city
                          ? 'text-accent bg-accent/10'
                          : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                      )}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Service dropdown */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => { setServiceDropOpen((v) => !v); setCityDropOpen(false) }}
                className="h-10 flex items-center gap-2 px-4 rounded-lg border border-white/10 bg-card text-sm text-foreground hover:border-accent/30 transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4 text-muted-foreground" />
                {serviceFilter === 'Все' ? 'Все услуги' : serviceFilter}
                <ChevronDown className={cn('w-4 h-4 text-muted-foreground transition-transform', serviceDropOpen && 'rotate-180')} />
              </button>
              {serviceDropOpen && (
                <div className="absolute top-full left-0 mt-1 w-52 rounded-xl border border-white/10 bg-card shadow-xl z-20 overflow-hidden">
                  {serviceOptions.map((svc) => (
                    <button
                      key={svc}
                      onClick={() => { setServiceFilter(svc); setServiceDropOpen(false) }}
                      className={cn(
                        'w-full text-left px-4 py-2.5 text-sm transition-colors',
                        serviceFilter === svc
                          ? 'text-accent bg-accent/10'
                          : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                      )}
                    >
                      {svc}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Map + sidebar layout */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
            {/* Map */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="lg:col-span-3"
              style={{ height: '480px' }}
            >
              <MapPlaceholder
                branches={filtered}
                selectedId={selectedId}
                onSelect={(id) => setSelectedId(id === selectedId ? null : id)}
              />
            </motion.div>

            {/* Selected branch detail */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
              className="lg:col-span-2"
            >
              {selected ? (
                <div className="rounded-xl border border-accent/30 bg-card overflow-hidden">
                  {/* Card image */}
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1757301714935-c8127a21abc6?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtaW5pbWFsaXN0JTIwZGlnaXRhbCUyMGJhbmtpbmclMjBpbnRlcmZhY2V8ZW58MXwwfHx8MTc3ODEzMjI5OHww&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80"
                      alt={selected.name ?? 'Отделение'}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.style.display = 'none'
                        if (e.currentTarget.parentElement) {
                          e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                        }
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4">
                      <h3
                        className="text-lg font-bold text-foreground"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {selected.name ?? '—'}
                      </h3>
                      <Badge variant="outline" className="text-xs border-accent/30 text-accent mt-1">
                        {selected.city ?? '—'}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex flex-col gap-3 text-sm">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs text-muted-foreground mb-0.5">Адрес</p>
                          <p className="text-foreground">{selected.address ?? '—'}</p>
                        </div>
                      </div>
                      {selected.phone && (
                        <div className="flex items-start gap-2.5">
                          <Phone className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground mb-0.5">Телефон</p>
                            <a href={`tel:${selected.phone}`} className="text-foreground hover:text-accent transition-colors">
                              {selected.phone}
                            </a>
                          </div>
                        </div>
                      )}
                      {selected.work_hours && (
                        <div className="flex items-start gap-2.5">
                          <Clock className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground mb-0.5">Режим работы</p>
                            <p className="text-foreground">{selected.work_hours}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Services */}
                    <div className="flex gap-2 mt-4">
                      {selected.has_atm && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 border border-accent/20 text-xs text-accent">
                          <CreditCard className="w-3 h-3" />
                          Банкомат
                        </div>
                      )}
                      {selected.has_safe_deposit && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/10 border border-accent/20 text-xs text-accent">
                          <ShieldCheck className="w-3 h-3" />
                          Сейфовые ячейки
                        </div>
                      )}
                    </div>

                    {/* Route button */}
                    <a
                      href={`https://maps.google.com/?q=${selected.latitude ?? 0},${selected.longitude ?? 0}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-accent text-accent-foreground text-sm font-semibold btn-glow transition-all hover:opacity-90"
                    >
                      <Navigation className="w-4 h-4" />
                      Построить маршрут
                    </a>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-card p-8 text-center h-full flex flex-col items-center justify-center gap-3">
                  <MapPin className="w-10 h-10 text-muted-foreground/40" />
                  <p className="text-muted-foreground text-sm">
                    Выберите отделение на карте или в списке
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ====== BRANCHES LIST ====== */}
      <section className="py-12 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="flex items-center justify-between mb-6"
          >
            <div>
              <h2
                className="text-2xl sm:text-3xl font-bold text-foreground"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Список отделений
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Найдено: {filtered.length} отделений
              </p>
            </div>
            {(searchQuery || cityFilter !== 'Все' || serviceFilter !== 'Все') && (
              <button
                onClick={() => { setSearchQuery(''); setCityFilter('Все'); setServiceFilter('Все') }}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg border border-white/10 hover:border-white/20"
              >
                <X className="w-3.5 h-3.5" />
                Сбросить фильтры
              </button>
            )}
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-card p-5 animate-pulse">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-muted" />
                    <div className="flex-1">
                      <div className="h-4 bg-muted rounded mb-2 w-3/4" />
                      <div className="h-3 bg-muted rounded w-1/3" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <MapPin className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">Отделения не найдены</p>
              <p className="text-muted-foreground/60 text-sm mt-1">Попробуйте изменить параметры поиска</p>
            </motion.div>
          ) : (
            <motion.div
              ref={listRef}
              variants={staggerContainer}
              initial="hidden"
              animate={listInView ? 'visible' : 'hidden'}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {filtered.map((branch) => (
                <BranchCard
                  key={branch.guid}
                  branch={branch}
                  isSelected={selectedId === branch.guid}
                  onClick={() => setSelectedId(selectedId === branch.guid ? null : branch.guid)}
                />
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* ====== INFO BANNER ====== */}
      <section className="py-12 bg-card border-t border-white/7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center"
          >
            {/* Left: image */}
            <div className="relative rounded-2xl overflow-hidden" style={{ height: '320px' }}>
              <img
                src="https://images.unsplash.com/photo-1640545232493-9a9b5c88ede4?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwyfHxsdXh1cnklMjBjcmVkaXQlMjBjYXJkJTIwY2xvc2V1cHxlbnwxfDB8fHwxNzc4MTMyMjk3fDA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80"
                alt="Bank services"
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.style.display = 'none'
                  if (e.currentTarget.parentElement) {
                    e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-card/30 to-transparent" />
              {/* Float badge */}
              <div className="absolute bottom-4 left-4 glass rounded-xl px-4 py-3">
                <p className="text-xs text-muted-foreground">Работаем с</p>
                <p className="text-xl font-bold text-accent" style={{ fontFamily: 'var(--font-heading)' }}>1998</p>
                <p className="text-xs text-muted-foreground">года</p>
              </div>
            </div>

            {/* Right: info */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/20 bg-accent/10 text-accent text-xs font-medium mb-4">
                <Building2 className="w-3.5 h-3.5" />
                Наши отделения
              </div>
              <h2
                className="text-3xl sm:text-4xl font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Удобство и
                <span className="text-accent"> доступность</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                BankTrust постоянно расширяет сеть отделений, чтобы быть ближе к вам.
                Каждое отделение оснащено современным оборудованием и укомплектовано
                профессиональными специалистами, готовыми помочь вам с любым финансовым вопросом.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                {[
                  { icon: CreditCard, title: 'Банкоматы 24/7', desc: 'Снятие и пополнение счёта в любое время' },
                  { icon: ShieldCheck, title: 'Сейфовые ячейки', desc: 'Надёжное хранение ваших ценностей' },
                  { icon: Clock, title: 'Удобный график', desc: 'Отделения открыты в удобное для вас время' },
                  { icon: Phone, title: 'Горячая линия', desc: 'Поддержка 8-800-123-45-67 (бесплатно)' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent/15 border border-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <item.icon className="w-4 h-4 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>{item.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <a
                href="tel:88001234567"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-accent-foreground text-sm font-semibold btn-glow transition-all hover:opacity-90"
              >
                <Phone className="w-4 h-4" />
                Позвонить в поддержку
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
