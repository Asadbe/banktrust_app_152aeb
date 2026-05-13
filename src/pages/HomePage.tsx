import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, useInView } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ChevronRight,
  ArrowLeftRight,
  Star,
  Shield,
  Users,
  TrendingUp,
  Award,
  ChevronLeft,
  X,
  CreditCard,
  Landmark,
  PiggyBank,
  Briefcase,
  RefreshCw,
  Calendar,
  DollarSign,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { useApiQuery, useApiMutation } from '@/hooks/useApi'
import { extractList } from '@/lib/apiUtils'

// ─── Types ───────────────────────────────────────────────────────────────────
interface Product {
  guid: string
  name: string
  slug_name: string
  category: string
  description: string
  interest_rate: string
  min_amount: number
  max_amount: number
  term: string
  icon: string
  is_featured: boolean
  status: string
}

interface CurrencyRate {
  guid: string
  currency_code: string
  currency_name: string
  buy_rate: number
  sell_rate: number
  flag_icon: string
  change_percent: number
}

interface NewsItem {
  guid: string
  title: string
  excerpt: string
  cover_image: string
  category: string
  published_date: string
  is_published: boolean
}

interface Testimonial {
  guid: string
  client_name: string
  client_photo: string
  rating: number
  review_text: string
  product_used: string
  is_approved: boolean
}

interface LoanApplicationForm {
  applicant_name: string
  phone: string
  email: string
  loan_amount: number
  loan_term_months: number
  monthly_income: number
  employment_type: string
  status: string
  notes: string
}

const natureGallery = [
  {
    title: 'Северные айсберги',
    description: 'Холодные оттенки льда и чистая линия горизонта',
    src: 'https://images.unsplash.com/photo-1543470388-80a8f5281639?ixlib=rb-4.1.0&auto=format&fit=crop&w=1200&q=85',
    className: 'md:col-span-2 lg:col-span-5 lg:row-span-2',
  },
  {
    title: 'Горное озеро',
    description: 'Спокойная вода среди природного ландшафта',
    src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=85',
    className: 'lg:col-span-4',
  },
  {
    title: 'Ледяные пики',
    description: 'Рельеф гор и снежные вершины',
    src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=85',
    className: 'lg:col-span-3',
  },
  {
    title: 'Природная бухта',
    description: 'Скалы, вода и мягкий северный свет',
    src: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=85',
    className: 'lg:col-span-3',
  },
  {
    title: 'Белые ледники',
    description: 'Фактура льда в крупном природном масштабе',
    src: 'https://images.unsplash.com/photo-1484506730629-29bfeee38346?ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=85',
    className: 'lg:col-span-4',
  },
]

const buildResponsiveImageSet = (src: string) =>
  [480, 768, 900, 1200].map(width => `${src.replace(/([?&])w=\d+/, `$1w=${width}`)} ${width}w`).join(', ')

// ─── Helpers ─────────────────────────────────────────────────────────────────
const formatCurrency = (v: number) =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(v)

const formatDate = (s: string) => {
  if (!s) return ''
  const d = new Date(s)
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' })
}

function getCategoryIcon(cat: string) {
  const c = (cat ?? '').toLowerCase()
  if (c.includes('кредит')) return <CreditCard className="w-6 h-6" />
  if (c.includes('вклад') || c.includes('депозит')) return <PiggyBank className="w-6 h-6" />
  if (c.includes('карт')) return <CreditCard className="w-6 h-6" />
  if (c.includes('бизнес')) return <Briefcase className="w-6 h-6" />
  return <Landmark className="w-6 h-6" />
}

// ─── Counter Hook ─────────────────────────────────────────────────────────────
function useCountUp(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime: number | null = null
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.floor(progress * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration, start])
  return count
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon, value, suffix, label, delay }: { icon: React.ReactNode; value: number; suffix: string; label: string; delay: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true })
  const count = useCountUp(value, 2000, inView)
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: 'easeOut', delay }}
      className="flex flex-col items-center text-center p-8 rounded-xl border border-white/7 bg-card card-glow"
    >
      <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center text-accent mb-4">
        {icon}
      </div>
      <div className="text-4xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
        {count}{suffix}
      </div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </motion.div>
  )
}

// ─── Ticker ───────────────────────────────────────────────────────────────────
function CurrencyTicker({ rates }: { rates: CurrencyRate[] }) {
  if (!rates.length) return null
  const items = [...rates, ...rates]
  return (
    <div className="ticker-wrapper bg-card/60 border-y border-white/5 py-2 overflow-hidden">
      <div className="animate-ticker flex gap-12 whitespace-nowrap" style={{ width: 'max-content' }}>
        {items.map((r, i) => (
          <span key={`${r.guid}-${i}`} className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground font-medium">{r.currency_code}</span>
            <span className="text-foreground">покупка {(r.buy_rate ?? 0).toFixed(2)}</span>
            <span className="text-muted-foreground">|</span>
            <span className="text-foreground">продажа {(r.sell_rate ?? 0).toFixed(2)}</span>
            {r.change_percent != null && (
              <span className={r.change_percent >= 0 ? 'text-accent' : 'text-red-400'}>
                {r.change_percent >= 0 ? '+' : ''}{(r.change_percent ?? 0).toFixed(2)}%
              </span>
            )}
            <span className="text-white/10 ml-4">•</span>
          </span>
        ))}
      </div>
    </div>
  )
}

// ─── Nature Gallery ──────────────────────────────────────────────────────────
function NatureGallery() {
  return (
    <section className="py-24 bg-card/40 border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-12"
        >
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Галерея</p>
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
              Айсберги и природа
            </h2>
            <p className="max-w-md text-sm text-muted-foreground leading-relaxed">
              Визуальная подборка с ледяными фактурами, горными пейзажами и спокойными природными сценами.
            </p>
          </div>
          <Separator className="mt-6 opacity-30" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 auto-rows-[260px] sm:auto-rows-[300px] lg:auto-rows-[210px] gap-5">
          {natureGallery.map((item, i) => (
            <motion.figure
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: i * 0.08 }}
              className={cn('relative overflow-hidden rounded-2xl border border-white/7 bg-muted group', item.className)}
            >
              <img
                src={item.src}
                srcSet={buildResponsiveImageSet(item.src)}
                alt={item.title}
                loading="lazy"
                decoding="async"
                sizes="(min-width: 1024px) 42vw, (min-width: 768px) 50vw, 100vw"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                onError={e => {
                  e.currentTarget.onerror = null
                  e.currentTarget.style.display = 'none'
                  if (e.currentTarget.parentElement) {
                    e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--primary)/0.25),hsl(var(--accent)/0.16))'
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/88 via-background/24 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="text-base font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{item.description}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Loan Application Modal ───────────────────────────────────────────────────
function LoanModal({ open, onClose, products }: { open: boolean; onClose: () => void; products: Product[] }) {
  const [form, setForm] = useState<LoanApplicationForm>({
    applicant_name: '',
    phone: '',
    email: '',
    loan_amount: 500000,
    loan_term_months: 60,
    monthly_income: 80000,
    employment_type: 'Наёмный сотрудник',
    status: 'new',
    notes: '',
  })
  const [selectedProductId, setSelectedProductId] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const mutation = useApiMutation<unknown, Record<string, unknown>>({
    url: '/v2/items/loan_applications',
    method: 'POST',
    successMessage: 'Заявка отправлена! Мы свяжемся с вами в ближайшее время.',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await mutation.mutateAsync({
      ...form,
      ...(selectedProductId ? { products_id: selectedProductId } : {}),
    })
    setSubmitted(true)
  }

  const creditProducts = products.filter(p => (p.category ?? '').toLowerCase().includes('кредит'))

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle style={{ fontFamily: 'var(--font-heading)' }}>Заявка на кредит</DialogTitle>
          <DialogDescription>Заполните форму и мы свяжемся с вами в течение 15 минут</DialogDescription>
        </DialogHeader>
        {submitted ? (
          <div className="flex flex-col items-center gap-4 py-8">
            <div className="w-16 h-16 rounded-full bg-accent/15 flex items-center justify-center text-accent">
              <Shield className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>Заявка принята!</h3>
            <p className="text-muted-foreground text-center text-sm">Наш специалист свяжется с вами по указанному номеру телефона в рабочее время.</p>
            <Button onClick={onClose} className="btn-glow bg-accent text-accent-foreground">Закрыть</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Ваше имя *</label>
                <input
                  required
                  value={form.applicant_name}
                  onChange={e => setForm(f => ({ ...f, applicant_name: e.target.value }))}
                  placeholder="Иванов Иван Иванович"
                  className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Телефон *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="+7 (999) 123-45-67"
                    className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="email@mail.ru"
                    className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                  />
                </div>
              </div>
              {creditProducts.length > 0 && (
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Тип кредита</label>
                  <select
                    value={selectedProductId}
                    onChange={e => setSelectedProductId(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2 text-sm text-foreground outline-none focus:border-accent/50 transition-colors"
                  >
                    <option value="">Выберите продукт</option>
                    {creditProducts.map(p => (
                      <option key={p.guid} value={p.guid ?? 'fallback'}>{p.name ?? '—'}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Сумма кредита: {formatCurrency(form.loan_amount)}</label>
                <input
                  type="range"
                  min={50000}
                  max={5000000}
                  step={10000}
                  value={form.loan_amount}
                  onChange={e => setForm(f => ({ ...f, loan_amount: Number(e.target.value) }))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Срок: {form.loan_term_months} мес.</label>
                <input
                  type="range"
                  min={6}
                  max={360}
                  step={6}
                  value={form.loan_term_months}
                  onChange={e => setForm(f => ({ ...f, loan_term_months: Number(e.target.value) }))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Ежемесячный доход *</label>
                <input
                  required
                  type="number"
                  value={form.monthly_income}
                  onChange={e => setForm(f => ({ ...f, monthly_income: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2 text-sm text-foreground outline-none focus:border-accent/50 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Тип занятости</label>
                <select
                  value={form.employment_type}
                  onChange={e => setForm(f => ({ ...f, employment_type: e.target.value }))}
                  className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2 text-sm text-foreground outline-none focus:border-accent/50 transition-colors"
                >
                  <option>{'Наёмный сотрудник'}</option>
                  <option>{'Индивидуальный предприниматель'}</option>
                  <option>{'Самозанятый'}</option>
                  <option>{'Пенсионер'}</option>
                </select>
              </div>
            </div>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="w-full btn-glow bg-accent text-accent-foreground hover:bg-accent/90 font-semibold"
            >
              {mutation.isPending ? 'Отправка...' : 'Отправить заявку'}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  // Data fetching
  const { data: productsData } = useApiQuery<unknown>(['products_home'], '/v2/items/products')
  const allProducts = extractList<Product>(productsData)
  const featuredProducts = allProducts.filter(p => p.is_featured)
  const creditProducts = allProducts.filter(p => (p.category ?? '').toLowerCase().includes('кредит'))

  const { data: ratesData } = useApiQuery<unknown>(['currency_rates_home'], '/v2/items/currency_rates')
  const rates = extractList<CurrencyRate>(ratesData)

  const { data: newsData } = useApiQuery<unknown>(['news_home'], '/v2/items/news')
  const newsItems = extractList<NewsItem>(newsData)
    .filter(n => n.is_published)
    .sort((a, b) => new Date(b.published_date ?? 0).getTime() - new Date(a.published_date ?? 0).getTime())
    .slice(0, 3)

  const { data: testimonialsData } = useApiQuery<unknown>(['testimonials_home'], '/v2/items/testimonials')
  const testimonials = extractList<Testimonial>(testimonialsData).filter(t => t.is_approved)

  // Calculator state
  const [loanAmount, setLoanAmount] = useState(1000000)
  const [loanTerm, setLoanTerm] = useState(60)
  const [selectedCreditId, setSelectedCreditId] = useState('')
  const [loanModalOpen, setLoanModalOpen] = useState(false)

  // Currency converter state
  const [fromCurrency, setFromCurrency] = useState('USD')
  const [toCurrency, setToCurrency] = useState('RUB')
  const [convertAmount, setConvertAmount] = useState(1000)

  // Testimonial carousel state
  const [testimonialIdx, setTestimonialIdx] = useState(0)
  const testimonialTimer = useRef<ReturnType<typeof setInterval> | null>(null)

  // Calculator logic
  const selectedProduct = creditProducts.find(p => p.guid === selectedCreditId)
  const annualRate = selectedProduct
    ? parseFloat((selectedProduct.interest_rate ?? '12').replace(',', '.').replace('%', '')) || 12
    : 12
  const monthlyRate = annualRate / 100 / 12
  const monthlyPayment = monthlyRate > 0
    ? loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanTerm) / (Math.pow(1 + monthlyRate, loanTerm) - 1)
    : loanAmount / loanTerm
  const totalPayment = monthlyPayment * loanTerm
  const totalInterest = totalPayment - loanAmount
  const principalPct = Math.round((loanAmount / totalPayment) * 100)
  const interestPct = 100 - principalPct

  // Currency converter logic
  const allCurrencies = ['RUB', ...rates.map(r => r.currency_code)]
  const getRateToRub = (code: string) => {
    if (code === 'RUB') return 1
    const r = rates.find(r => r.currency_code === code)
    return r ? r.sell_rate : 1
  }
  const convertedValue = (() => {
    const fromRub = convertAmount * getRateToRub(fromCurrency)
    const toRate = getRateToRub(toCurrency)
    return toRate > 0 ? fromRub / toRate : 0
  })()

  const swapCurrencies = () => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
  }

  // Testimonial auto-scroll
  const startTestimonialTimer = useCallback(() => {
    if (testimonialTimer.current) clearInterval(testimonialTimer.current)
    testimonialTimer.current = setInterval(() => {
      setTestimonialIdx(i => (testimonials.length > 0 ? (i + 1) % testimonials.length : 0))
    }, 5000)
  }, [testimonials.length])

  useEffect(() => {
    if (testimonials.length > 0) startTestimonialTimer()
    return () => { if (testimonialTimer.current) clearInterval(testimonialTimer.current) }
  }, [testimonials.length, startTestimonialTimer])

  const goTestimonial = (dir: number) => {
    setTestimonialIdx(i => {
      const next = (i + dir + testimonials.length) % testimonials.length
      return next
    })
    startTestimonialTimer()
  }

  const thumbImages = [
    'https://images.unsplash.com/photo-1777652062282-9b2985cd28d9?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxjaW5lbWF0aWMlMjBiYW5rJTIwdmF1bHQlMjBnb2xkfGVufDF8MHx8fDE3NzgxMzE3OTB8MA&ixlib=rb-4.1.0&w=400&h=300&fit=crop&auto=format&q=80',
    'https://images.unsplash.com/photo-1765279077820-d3f4f2bcdca5?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBnbGFzcyUyMHNreXNjcmFwZXIlMjBmaW5hbmNlfGVufDF8MHx8fDE3NzgxMzIyOTZ8MA&ixlib=rb-4.1.0&w=400&h=300&fit=crop&auto=format&q=80',
    'https://images.unsplash.com/photo-1572798793517-03198986ca9e?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjcmVkaXQlMjBjYXJkJTIwY2xvc2V1cHxlbnwxfDB8fHwxNzc4MTMyMjk3fDA&ixlib=rb-4.1.0&w=400&h=300&fit=crop&auto=format&q=80',
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col justify-center overflow-hidden hero-texture">
        {/* BG image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1765279077820-d3f4f2bcdca5?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBnbGFzcyUyMHNreXNjcmFwZXIlMjBmaW5hbmNlfGVufDF8MHx8fDE3NzgxMzIyOTZ8MA&ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80"
            alt="Modern glass skyscraper finance"
            loading="lazy"
            className="w-full h-full object-cover"
            onError={e => {
              e.currentTarget.onerror = null
              e.currentTarget.style.display = 'none'
              if (e.currentTarget.parentElement) {
                e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
              }
            }}
          />
          <div className="absolute inset-0 bg-background/75" />
          <div className="absolute inset-0 radial-glow" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 flex flex-col items-start gap-8">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
          >
            <Badge className="bg-accent/15 text-accent border-accent/30 mb-4 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
              Цифровой банк нового поколения
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight max-w-3xl"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Ваш надёжный{' '}
            <span className="gradient-text">финансовый партнёр</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.3 }}
            className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed"
          >
            Кредиты, вклады, карты и цифровой банкинг нового поколения. Более 25 лет на рынке финансовых услуг.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link to="/online-banking">
              <Button size="lg" className="bg-accent text-accent-foreground font-semibold px-8 btn-glow hover:bg-accent/90 transition-all">
                Стать клиентом
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/about">
              <Button size="lg" variant="outline" className="border-white/20 text-foreground hover:bg-white/5 hover:border-accent/40 px-8 transition-all">
                Узнать больше
              </Button>
            </Link>
          </motion.div>

          {/* Hero stats */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.55 }}
            className="flex flex-wrap gap-6 mt-4"
          >
            {[{ v: '25+', l: 'лет на рынке' }, { v: '2 млн+', l: 'клиентов' }, { v: '99.9%', l: 'uptime' }].map(item => (
              <div key={item.l} className="flex flex-col">
                <span className="text-2xl font-bold text-accent" style={{ fontFamily: 'var(--font-heading)' }}>{item.v}</span>
                <span className="text-xs text-muted-foreground">{item.l}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
          <span className="text-xs text-muted-foreground tracking-widest uppercase">Прокрутите</span>
          <div className="w-px h-10 bg-accent/40 animate-scrollLine" />
        </div>
      </section>

      {/* ── CURRENCY TICKER ──────────────────────────────────────────── */}
      <CurrencyTicker rates={rates} />

      {/* ── NATURE GALLERY ───────────────────────────────────────────── */}
      <NatureGallery />

      {/* ── FEATURED PRODUCTS ────────────────────────────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-12"
        >
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Продукты банка</p>
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
              Наши продукты
            </h2>
            <Link to="/products" className="flex items-center gap-1 text-accent text-sm hover:opacity-80 transition-opacity">
              Все продукты <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <Separator className="mt-6 opacity-30" />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(featuredProducts.length > 0 ? featuredProducts : allProducts.slice(0, 8)).map((product, i) => (
            <motion.div
              key={product.guid}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: i * 0.08 }}
            >
              <Card className="card-glow h-full flex flex-col border-white/7 bg-card">
                <CardHeader className="pb-3">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-3">
                    {product.icon ? (
                      <img
                        src={product.icon}
                        alt={product.name ?? ''}
                        className="w-7 h-7 object-contain"
                        onError={e => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : getCategoryIcon(product.category)}
                  </div>
                  <Badge variant="secondary" className="w-fit text-xs mb-1">{product.category ?? '—'}</Badge>
                  <h3 className="text-base font-semibold text-foreground leading-snug" style={{ fontFamily: 'var(--font-heading)' }}>
                    {product.name ?? '—'}
                  </h3>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-3">
                  <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                    {product.description ?? '—'}
                  </p>
                  {product.interest_rate && (
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                      <span className="text-xs text-accent font-semibold">Ставка: {product.interest_rate}</span>
                    </div>
                  )}
                  <div className="mt-auto pt-3">
                    <Link to="/products">
                      <Button size="sm" variant="outline" className="w-full border-white/10 hover:border-accent/40 hover:bg-accent/5 transition-all text-xs">
                        Подробнее <ChevronRight className="w-3 h-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {featuredProducts.length === 0 && allProducts.length === 0 && [
            { cat: 'Кредиты', name: 'Потребительский кредит', desc: 'До 3 000 000 ₽ на любые цели без залога и поручителей', rate: 'от 9.9%' },
            { cat: 'Вклады', name: 'Накопительный вклад', desc: 'Высокая доходность при размещении средств на срок от 3 месяцев', rate: 'до 14%' },
            { cat: 'Карты', name: 'Дебетовая карта', desc: 'Кэшбэк до 5% на все покупки, бесплатное обслуживание', rate: '5% кэшбэк' },
            { cat: 'Ипотека', name: 'Ипотека на жильё', desc: 'Льготная ипотека с государственной поддержкой', rate: 'от 6%' },
          ].map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: i * 0.08 }}
            >
              <Card className="card-glow h-full flex flex-col border-white/7 bg-card">
                <CardHeader className="pb-3">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-3">
                    {getCategoryIcon(p.cat)}
                  </div>
                  <Badge variant="secondary" className="w-fit text-xs mb-1">{p.cat}</Badge>
                  <h3 className="text-base font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>{p.name}</h3>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-3">
                  <p className="text-sm text-muted-foreground line-clamp-3">{p.desc}</p>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-accent" />
                    <span className="text-xs text-accent font-semibold">{p.rate}</span>
                  </div>
                  <div className="mt-auto pt-3">
                    <Link to="/products">
                      <Button size="sm" variant="outline" className="w-full border-white/10 hover:border-accent/40 hover:bg-accent/5 text-xs">
                        Подробнее <ChevronRight className="w-3 h-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── LOAN CALCULATOR ──────────────────────────────────────────── */}
      <section className="py-24 bg-card/40 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="mb-12"
          >
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Финансовый инструмент</p>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
              Калькулятор кредитов
            </h2>
            <Separator className="mt-6 opacity-30" />
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Controls */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
              className="flex flex-col gap-7"
            >
              <div>
                <div className="flex justify-between mb-3">
                  <label className="text-sm font-medium text-foreground">Сумма кредита</label>
                  <span className="text-accent font-bold text-sm" style={{ fontFamily: 'var(--font-heading)' }}>{formatCurrency(loanAmount)}</span>
                </div>
                <input
                  type="range"
                  min={50000}
                  max={5000000}
                  step={10000}
                  value={loanAmount}
                  onChange={e => setLoanAmount(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>50 000 ₽</span>
                  <span>5 000 000 ₽</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-3">
                  <label className="text-sm font-medium text-foreground">Срок кредита</label>
                  <span className="text-accent font-bold text-sm" style={{ fontFamily: 'var(--font-heading)' }}>{loanTerm} мес.</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={360}
                  step={6}
                  value={loanTerm}
                  onChange={e => setLoanTerm(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>6 мес.</span>
                  <span>30 лет</span>
                </div>
              </div>

              {creditProducts.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-foreground block mb-2">Тип кредита</label>
                  <select
                    value={selectedCreditId}
                    onChange={e => setSelectedCreditId(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent/50 transition-colors"
                  >
                    <option value="">Стандартный (12% годовых)</option>
                    {creditProducts.map(p => (
                      <option key={p.guid} value={p.guid ?? 'fallback'}>{(p.name ?? '—')} — {p.interest_rate ?? '—'}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Results */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Ежемесячный платёж', value: formatCurrency(Math.round(monthlyPayment)) },
                  { label: 'Общая переплата', value: formatCurrency(Math.round(totalInterest)) },
                  { label: 'Итоговая сумма', value: formatCurrency(Math.round(totalPayment)) },
                ].map(item => (
                  <div key={item.label} className="rounded-xl border border-white/7 bg-card p-4 text-center">
                    <div className="text-lg font-bold text-accent" style={{ fontFamily: 'var(--font-heading)' }}>{item.value}</div>
                    <div className="text-xs text-muted-foreground mt-1 leading-snug">{item.label}</div>
                  </div>
                ))}
              </div>

              <Button
                onClick={() => setLoanModalOpen(true)}
                className="btn-glow bg-accent text-accent-foreground font-semibold hover:bg-accent/90 transition-all w-full"
              >
                Оставить заявку <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </motion.div>

            {/* Donut Chart */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.25 }}
              className="flex flex-col items-center justify-center gap-8"
            >
              <div className="relative w-56 h-56">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="hsl(var(--muted))" strokeWidth="16" />
                  <circle
                    cx="60" cy="60" r="50"
                    fill="none"
                    stroke="hsl(var(--accent))"
                    strokeWidth="16"
                    strokeDasharray={`${principalPct * 3.14} ${(100 - principalPct) * 3.14}`}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 0.6s ease' }}
                  />
                  <circle
                    cx="60" cy="60" r="50"
                    fill="none"
                    stroke="hsl(var(--destructive))"
                    strokeWidth="16"
                    strokeDasharray={`${interestPct * 3.14} ${(100 - interestPct) * 3.14}`}
                    strokeDashoffset={`${-principalPct * 3.14}`}
                    strokeLinecap="round"
                    style={{ transition: 'all 0.6s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xs text-muted-foreground">Тело долга</span>
                  <span className="text-2xl font-bold text-accent" style={{ fontFamily: 'var(--font-heading)' }}>{principalPct}%</span>
                </div>
              </div>
              <div className="flex flex-col gap-3 w-full max-w-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-accent" />
                    <span className="text-sm text-muted-foreground">Тело кредита</span>
                  </div>
                  <span className="text-sm font-semibold text-foreground">{formatCurrency(loanAmount)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-destructive" />
                    <span className="text-sm text-muted-foreground">Проценты</span>
                  </div>
                  <span className="text-sm font-semibold text-foreground">{formatCurrency(Math.round(totalInterest))}</span>
                </div>
                <Separator className="opacity-20" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">Ставка</span>
                  <span className="text-sm font-bold text-accent">{annualRate}% годовых</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CURRENCY CONVERTER ───────────────────────────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-12"
        >
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Обмен валют</p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
            Конвертер валют
          </h2>
          <Separator className="mt-6 opacity-30" />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Converter widget */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
            className="rounded-2xl border border-white/7 bg-card p-8 flex flex-col gap-6"
          >
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs text-muted-foreground mb-2 block">Сумма и валюта</label>
                <div className="flex gap-3">
                  <input
                    type="number"
                    value={convertAmount}
                    onChange={e => setConvertAmount(Number(e.target.value))}
                    className="flex-1 rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent/50 transition-colors"
                  />
                  <select
                    value={fromCurrency}
                    onChange={e => setFromCurrency(e.target.value)}
                    className="rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent/50 transition-colors"
                  >
                    {allCurrencies.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  onClick={swapCurrencies}
                  className="w-10 h-10 rounded-full border border-white/10 bg-muted flex items-center justify-center text-accent hover:bg-accent/10 hover:border-accent/40 transition-all duration-200"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-2 block">Результат</label>
                <div className="flex gap-3">
                  <div className="flex-1 rounded-lg border border-accent/20 bg-accent/5 px-3 py-2.5 text-sm text-accent font-semibold">
                    {convertedValue.toLocaleString('ru-RU', { maximumFractionDigits: 2 })}
                  </div>
                  <select
                    value={toCurrency}
                    onChange={e => setToCurrency(e.target.value)}
                    className="rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent/50 transition-colors"
                  >
                    {allCurrencies.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <RefreshCw className="w-3 h-3" />
              <span>Курс обновлён сегодня</span>
            </div>
          </motion.div>

          {/* Rates table */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
            className="rounded-2xl border border-white/7 bg-card overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <h3 className="text-sm font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>Курсы валют</h3>
              <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> Сегодня</span>
            </div>
            <div className="divide-y divide-white/5">
              <div className="grid grid-cols-4 px-6 py-2">
                {['Валюта', 'Название', 'Покупка', 'Продажа'].map(h => (
                  <span key={h} className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{h}</span>
                ))}
              </div>
              {rates.length > 0 ? rates.slice(0, 6).map(r => (
                <div key={r.guid} className="grid grid-cols-4 px-6 py-3 hover:bg-white/2 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{r.flag_icon ?? '🏳️'}</span>
                    <span className="text-sm font-semibold text-foreground">{r.currency_code ?? '—'}</span>
                  </div>
                  <span className="text-xs text-muted-foreground self-center">{(r.currency_name ?? '—').slice(0, 12)}</span>
                  <span className="text-sm text-foreground self-center">{(r.buy_rate ?? 0).toFixed(2)}</span>
                  <div className="flex items-center gap-2 self-center">
                    <span className="text-sm text-foreground">{(r.sell_rate ?? 0).toFixed(2)}</span>
                    {r.change_percent != null && (
                      <span className={cn('text-xs font-semibold', (r.change_percent ?? 0) >= 0 ? 'text-accent' : 'text-red-400')}>
                        {(r.change_percent ?? 0) >= 0 ? '+' : ''}{(r.change_percent ?? 0).toFixed(2)}%
                      </span>
                    )}
                  </div>
                </div>
              )) : [
                { code: 'USD', name: 'Доллар США', buy: 91.25, sell: 92.50, change: 0.34 },
                { code: 'EUR', name: 'Евро', buy: 98.10, sell: 99.80, change: -0.15 },
                { code: 'GBP', name: 'Фунт стерлингов', buy: 114.30, sell: 116.00, change: 0.52 },
                { code: 'CNY', name: 'Юань', buy: 12.40, sell: 12.80, change: 0.08 },
              ].map(r => (
                <div key={r.code} className="grid grid-cols-4 px-6 py-3 hover:bg-white/2 transition-colors">
                  <span className="text-sm font-semibold text-foreground">{r.code}</span>
                  <span className="text-xs text-muted-foreground self-center">{r.name}</span>
                  <span className="text-sm text-foreground self-center">{r.buy.toFixed(2)}</span>
                  <div className="flex items-center gap-2 self-center">
                    <span className="text-sm text-foreground">{r.sell.toFixed(2)}</span>
                    <span className={cn('text-xs font-semibold', r.change >= 0 ? 'text-accent' : 'text-red-400')}>
                      {r.change >= 0 ? '+' : ''}{r.change.toFixed(2)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── WHY US ───────────────────────────────────────────────────── */}
      <section className="py-24 bg-card/40 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="mb-12 text-center"
          >
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Наши преимущества</p>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
              Почему выбирают нас
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard icon={<Award className="w-6 h-6" />} value={25} suffix="+" label="лет на рынке финансовых услуг" delay={0} />
            <StatCard icon={<Users className="w-6 h-6" />} value={2000000} suffix="+" label="клиентов доверяют нам" delay={0.1} />
            <StatCard icon={<TrendingUp className="w-6 h-6" />} value={99} suffix=".9%" label="uptime цифровых сервисов" delay={0.2} />
            <StatCard icon={<Shield className="w-6 h-6" />} value={2025} suffix="" label="Лучший цифровой банк года" delay={0.3} />
          </div>

          {/* Feature image strip */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12"
          >
            {[
              {
                img: 'https://images.unsplash.com/photo-1757301714935-c8127a21abc6?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtaW5pbWFsaXN0JTIwZGlnaXRhbCUyMGJhbmtpbmclMjBpbnRlcmZhY2V8ZW58MXwwfHx8MTc3ODEzMjI5OHww&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
                title: 'Цифровой банкинг',
                desc: 'Управляйте финансами 24/7 через приложение и веб-интерфейс без визита в отделение'
              },
              {
                img: 'https://images.unsplash.com/photo-1640545232493-9a9b5c88ede4?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwyfHxsdXh1cnklMjBjcmVkaXQlMjBjYXJkJTIwY2xvc2V1cHxlbnwxfDB8fHwxNzc4MTMyMjk3fDA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
                title: 'Премиум-карты',
                desc: 'Эксклюзивные карты с привилегиями, страховкой путешественника и кэшбэком до 10%'
              },
              {
                img: 'https://images.unsplash.com/photo-1572798793834-67d5e285760d?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwzfHxsdXh1cnklMjBjcmVkaXQlMjBjYXJkJTIwY2xvc2V1cHxlbnwxfDB8fHwxNzc4MTMyMjk3fDA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
                title: 'Защита активов',
                desc: 'Все вклады застрахованы в АСВ. Многоуровневая защита ваших данных и средств'
              },
            ].map((item, i) => (
              <div key={item.title} className="relative rounded-2xl overflow-hidden h-64 group">
                <img
                  src={item.img}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={e => {
                    e.currentTarget.onerror = null
                    e.currentTarget.style.display = 'none'
                    if (e.currentTarget.parentElement) {
                      e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                    }
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="text-base font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-12"
        >
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Мнения клиентов</p>
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
              Отзывы клиентов
            </h2>
            {testimonials.length > 1 && (
              <div className="flex gap-2">
                <button
                  onClick={() => goTestimonial(-1)}
                  className="w-10 h-10 rounded-full border border-white/10 bg-card flex items-center justify-center text-muted-foreground hover:border-accent/40 hover:text-accent transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => goTestimonial(1)}
                  className="w-10 h-10 rounded-full border border-white/10 bg-card flex items-center justify-center text-muted-foreground hover:border-accent/40 hover:text-accent transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
          <Separator className="mt-6 opacity-30" />
        </motion.div>

        {testimonials.length > 0 ? (
          <motion.div
            key={testimonialIdx}
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {testimonials.slice(testimonialIdx, testimonialIdx + 3).concat(
              testimonialIdx + 3 > testimonials.length
                ? testimonials.slice(0, (testimonialIdx + 3) % testimonials.length)
                : []
            ).slice(0, 3).map(t => (
              <Card key={t.guid} className="card-glow border-white/7 bg-card p-6">
                <CardContent className="p-0">
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar className="w-12 h-12 border-2 border-accent/20">
                      <AvatarImage src={t.client_photo} alt={t.client_name ?? 'Клиент'} />
                      <AvatarFallback className="bg-accent/10 text-accent font-semibold">
                        {(t.client_name ?? 'К').slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold text-foreground text-sm" style={{ fontFamily: 'var(--font-heading)' }}>
                        {t.client_name ?? '—'}
                      </div>
                      {t.product_used && (
                        <Badge variant="secondary" className="text-xs mt-0.5">{t.product_used}</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-0.5 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={cn('w-4 h-4', i < (t.rating ?? 5) ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground')}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{t.review_text ?? '—'}</p>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        ) : (
          // Placeholder testimonials
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Анна Петрова', product: 'Ипотека', text: 'Получила ипотеку за 3 дня! Минимум бумаг, быстрое решение. Менеджер был очень внимателен и помог выбрать лучший вариант.', rating: 5 },
              { name: 'Михаил Соколов', product: 'Карта', text: 'Пользуюсь картой уже год — кэшбэк реальный, без скрытых условий. Мобильное приложение работает без сбоев 24/7.', rating: 5 },
              { name: 'Елена Кузнецова', product: 'Вклад', text: 'Открыла вклад под отличный процент. Всё прозрачно, без сюрпризов. Обязательно продолжу сотрудничество с банком.', rating: 4 },
            ].map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: 'easeOut', delay: i * 0.1 }}
              >
                <Card className="card-glow border-white/7 bg-card p-6">
                  <CardContent className="p-0">
                    <div className="flex items-center gap-3 mb-4">
                      <Avatar className="w-12 h-12 border-2 border-accent/20">
                        <AvatarFallback className="bg-accent/10 text-accent font-semibold">
                          {t.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-semibold text-foreground text-sm" style={{ fontFamily: 'var(--font-heading)' }}>{t.name}</div>
                        <Badge variant="secondary" className="text-xs mt-0.5">{t.product}</Badge>
                      </div>
                    </div>
                    <div className="flex gap-0.5 mb-3">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star key={j} className={cn('w-4 h-4', j < t.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground')} />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{t.text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ── LATEST NEWS ──────────────────────────────────────────────── */}
      <section className="py-24 bg-card/40 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="mb-12"
          >
            <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">Актуальное</p>
            <div className="flex items-end justify-between gap-4 flex-wrap">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                Последние новости
              </h2>
              <Link to="/news" className="flex items-center gap-1 text-accent text-sm hover:opacity-80 transition-opacity">
                Все новости <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <Separator className="mt-6 opacity-30" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(newsItems.length > 0 ? newsItems : [
              { guid: '1', title: 'BankTrust запускает новую программу ипотечного кредитования', excerpt: 'С 1 июня 2025 года действует специальная ставка 6.5% для молодых семей при покупке первичного жилья.', cover_image: thumbImages[0], category: 'Продукты', published_date: '2025-05-28' },
              { guid: '2', title: 'Цифровой банк получил награду «Лучший финтех 2025»', excerpt: 'Международная ассоциация финансовых технологий признала BankTrust лидером инноваций в банковском секторе.', cover_image: thumbImages[1], category: 'О банке', published_date: '2025-05-20' },
              { guid: '3', title: 'Открытие нового отделения в Санкт-Петербурге', excerpt: 'Современное отделение с зоной самообслуживания и консультационным центром открывается на Невском проспекте.', cover_image: thumbImages[2], category: 'Акции', published_date: '2025-05-15' },
            ] as NewsItem[]).map((item, i) => (
              <motion.div
                key={item.guid}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: 'easeOut', delay: i * 0.1 }}
              >
                <Link to={`/news/${item.guid}`}>
                  <Card className="card-glow h-full flex flex-col border-white/7 bg-card overflow-hidden group">
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={item.cover_image || thumbImages[i % thumbImages.length]}
                        alt={item.title ?? 'Новость'}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={e => {
                          e.currentTarget.onerror = null
                          e.currentTarget.style.display = 'none'
                          if (e.currentTarget.parentElement) {
                            e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                          }
                        }}
                      />
                      <div className="absolute top-3 left-3">
                        <Badge className="bg-accent/90 text-accent-foreground text-xs">{item.category ?? 'Новость'}</Badge>
                      </div>
                    </div>
                    <CardContent className="flex-1 flex flex-col gap-3 p-5">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(item.published_date ?? '')}</span>
                      </div>
                      <h3 className="font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-accent transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>
                        {item.title ?? '—'}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed flex-1">
                        {item.excerpt ?? '—'}
                      </p>
                      <div className="flex items-center gap-1 text-accent text-xs font-semibold mt-1">
                        Читать далее <ArrowRight className="w-3 h-3" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative rounded-2xl overflow-hidden"
        >
          <img
            src="https://images.unsplash.com/photo-1777652062282-9b2985cd28d9?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxjaW5lbWF0aWMlMjBiYW5rJTIwdmF1bHQlMjBnb2xkfGVufDF8MHx8fDE3NzgxMzE3OTB8MA&ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80"
            alt="Bank vault"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
            onError={e => {
              e.currentTarget.onerror = null
              e.currentTarget.style.display = 'none'
              if (e.currentTarget.parentElement) {
                e.currentTarget.parentElement.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.15))'
              }
            }}
          />
          <div className="absolute inset-0 bg-background/80" />
          <div className="absolute inset-0 radial-glow" />
          <div className="relative z-10 flex flex-col items-center text-center py-20 px-6 gap-6">
            <Badge className="bg-accent/15 text-accent border-accent/30 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
              Начните прямо сейчас
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground max-w-2xl leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
              Откройте счёт за{' '}
              <span className="gradient-text">5 минут</span>
            </h2>
            <p className="text-muted-foreground max-w-xl">
              Без визита в отделение, без очередей. Полный доступ к банковским услугам сразу после регистрации.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/online-banking">
                <Button size="lg" className="bg-accent text-accent-foreground font-semibold px-10 btn-glow hover:bg-accent/90 transition-all">
                  Стать клиентом
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <button
                onClick={() => setLoanModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 h-10 px-8 rounded-md border border-white/20 text-foreground text-sm font-semibold hover:bg-white/5 hover:border-accent/40 transition-all"
              >
                <DollarSign className="w-4 h-4" />
                Оставить заявку на кредит
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── LOAN MODAL ───────────────────────────────────────────────── */}
      <LoanModal
        open={loanModalOpen}
        onClose={() => setLoanModalOpen(false)}
        products={allProducts}
      />
    </div>
  )
}
