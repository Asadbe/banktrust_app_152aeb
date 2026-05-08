import { useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useApiQuery, useApiMutation } from '@/hooks/useApi'
import { extractList } from '@/lib/apiUtils'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion'
import {
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Percent,
  Clock,
  CreditCard,
  Shield,
  Briefcase,
  Star,
  CheckCircle,
  X,
} from 'lucide-react'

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

interface LoanApplication {
  applicant_name: string
  phone: string
  email: string
  loan_amount: number
  loan_term_months: number
  monthly_income: number
  employment_type: string
  status: string
  notes: string
  products_id: string
}

const formatMoney = (v: number) =>
  new Intl.NumberFormat('ru-RU').format(v) + ' ₽'

const CATEGORIES = ['Все', 'Кредиты', 'Вклады', 'Карты', 'Бизнес']

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Кредиты': <CreditCard className="w-5 h-5" />,
  'Вклады': <Shield className="w-5 h-5" />,
  'Карты': <Star className="w-5 h-5" />,
  'Бизнес': <Briefcase className="w-5 h-5" />,
}

const CARD_IMAGES = [
  'https://images.unsplash.com/photo-1757301714935-c8127a21abc6?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtaW5pbWFsaXN0JTIwZGlnaXRhbCUyMGJhbmtpbmclMjBpbnRlcmZhY2V8ZW58MXwwfHx8MTc3ODEzMjI5OHww&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1568593639568-b79b6f069ddd?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwyfHxjaW5lbWF0aWMlMjBiYW5rJTIwdmF1bHQlMjBnb2xkfGVufDF8MHx8fDE3NzgxMzE3OTB8MA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1640545232493-9a9b5c88ede4?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwyfHxsdXh1cnklMjBjcmVkaXQlMjBjYXJkJTIwY2xvc2V1cHxlbnwxfDB8fHwxNzc4MTMyMjk3fDA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1718157582031-69dd1a28db29?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwyfHxtaW5pbWFsaXN0JTIwZGlnaXRhbCUyMGJhbmtpbmclMjBpbnRlcmZhY2V8ZW58MXwwfHx8MTc3ODEzMjI5OHww&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1691404819847-dab7d769aca7?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwzfHxjaW5lbWF0aWMlMjBiYW5rJTIwdmF1bHQlMjBnb2xkfGVufDF8MHx8fDE3NzgxMzE3OTB8MA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1623907912478-225b48885012?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwzfHxtb2Rlcm4lMjBnbGFzcyUyMHNreXNjcmFwZXIlMjBmaW5hbmNlfGVufDF8MHx8fDE3NzgxMzIyOTZ8MA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
]

const FAQ_ITEMS = [
  {
    q: 'Какие документы нужны для оформления кредита?',
    a: 'Для оформления кредита вам понадобится паспорт гражданина РФ, СНИЛС и документ, подтверждающий доход (справка 2-НДФЛ или по форме банка). Для некоторых продуктов могут потребоваться дополнительные документы.',
  },
  {
    q: 'Как открыть вклад онлайн?',
    a: 'Вклад можно открыть через наш интернет-банк или мобильное приложение. Войдите в личный кабинет, выберите раздел «Вклады», выберите продукт и укажите сумму. Средства будут списаны с вашего текущего счёта мгновенно.',
  },
  {
    q: 'Застрахованы ли вклады?',
    a: 'Да, все вклады физических лиц застрахованы в системе страхования вкладов (АСВ) на сумму до 1 400 000 рублей на одного вкладчика в одном банке.',
  },
  {
    q: 'Какой максимальный срок кредита?',
    a: 'Максимальный срок потребительского кредита — 7 лет, ипотечного кредита — 30 лет, автокредита — 7 лет. Точные условия зависят от выбранного продукта.',
  },
  {
    q: 'Можно ли досрочно погасить кредит?',
    a: 'Да, все наши кредитные продукты допускают досрочное погашение без штрафов и комиссий. Частичное или полное досрочное погашение доступно через интернет-банк или в отделении.',
  },
  {
    q: 'Как активировать банковскую карту?',
    a: 'Активировать карту можно в банкомате BankTrust, через интернет-банк в разделе «Карты», по телефону горячей линии 8-800-123-45-67 или в любом отделении банка.',
  },
]

const EMPLOYMENT_TYPES = [
  'Наёмный работник',
  'Самозанятый',
  'ИП',
  'Владелец бизнеса',
  'Пенсионер',
  'Студент',
]

type FormState = {
  applicant_name: string
  phone: string
  email: string
  loan_amount: string
  loan_term_months: string
  monthly_income: string
  employment_type: string
  notes: string
}

const INITIAL_FORM: FormState = {
  applicant_name: '',
  phone: '',
  email: '',
  loan_amount: '',
  loan_term_months: '',
  monthly_income: '',
  employment_type: 'Наёмный работник',
  notes: '',
}

export default function ProductsPage() {
  const [activeCategory, setActiveCategory] = useState('Все')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [applicationProduct, setApplicationProduct] = useState<Product | null>(null)
  const [formState, setFormState] = useState<FormState>(INITIAL_FORM)
  const [formSuccess, setFormSuccess] = useState(false)
  const [formError, setFormError] = useState('')

  const heroRef = useRef(null)
  const gridRef = useRef(null)
  const heroInView = useInView(heroRef, { once: true })
  const gridInView = useInView(gridRef, { once: true })

  const { data: productsData, isLoading } = useApiQuery<unknown>(
    ['products'],
    '/v2/items/products'
  )
  const products = extractList<Product>(productsData)

  const applicationMutation = useApiMutation<unknown, Partial<LoanApplication>>({
    url: '/v2/items/loan_applications',
    method: 'POST',
    successMessage: 'Заявка успешно отправлена!',
    invalidateKeys: [['loan_applications']],
  })

  const filtered =
    activeCategory === 'Все'
      ? products
      : products.filter(
          (p) =>
            (p.category ?? '').toLowerCase() ===
            activeCategory.toLowerCase()
        )

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  const openApplication = (product: Product) => {
    setApplicationProduct(product)
    setFormState(INITIAL_FORM)
    setFormSuccess(false)
    setFormError('')
  }

  const handleFormChange = (field: keyof FormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!formState.applicant_name.trim() || !formState.phone.trim()) {
      setFormError('Пожалуйста, заполните все обязательные поля.')
      return
    }
    try {
      await applicationMutation.mutateAsync({
        applicant_name: formState.applicant_name,
        phone: formState.phone,
        email: formState.email,
        loan_amount: formState.loan_amount ? Number(formState.loan_amount) : 0,
        loan_term_months: formState.loan_term_months
          ? Number(formState.loan_term_months)
          : 0,
        monthly_income: formState.monthly_income
          ? Number(formState.monthly_income)
          : 0,
        employment_type: formState.employment_type,
        status: 'Новая',
        notes: formState.notes,
        products_id: applicationProduct?.guid ?? '',
      })
      setFormSuccess(true)
    } catch {
      setFormError('Произошла ошибка. Попробуйте ещё раз.')
    }
  }

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ─── HERO ─────────────────────────────────────────── */}
      <section
        ref={heroRef}
        className="relative overflow-hidden hero-texture pt-28 pb-20"
      >
        {/* Background image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1765279077820-d3f4f2bcdca5?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBnbGFzcyUyMHNreXNjcmFwZXIlMjBmaW5hbmNlfGVufDF8MHx8fDE3NzgxMzIyOTZ8MA&ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80"
            alt="Продукты BankTrust — финансовый небоскрёб"
            loading="lazy"
            className="w-full h-full object-cover opacity-20"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.style.display = 'none'
              if (e.currentTarget.parentElement) {
                e.currentTarget.parentElement.style.background =
                  'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
              }
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
          <div className="radial-glow absolute inset-0" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <Badge
              variant="outline"
              className="mb-4 border-accent/40 text-accent bg-accent/10 text-xs uppercase tracking-widest"
            >
              Продукты и услуги
            </Badge>
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Финансовые решения{' '}
              <span className="gradient-text">для каждого</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed max-w-2xl">
              Кредиты, вклады, карты и бизнес-продукты на выгодных условиях.
              Прозрачные ставки, быстрое одобрение, надёжная защита.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="#products-grid"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-accent-foreground font-semibold text-sm btn-glow transition-all hover:opacity-90"
              >
                Смотреть продукты <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#faq"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/20 text-foreground font-semibold text-sm hover:bg-white/5 transition-all"
              >
                Часто задаваемые вопросы
              </a>
            </div>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.3 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {[
              { label: 'Кредитных продуктов', value: '12+' },
              { label: 'Ставка от', value: '4.5%' },
              { label: 'Одобрение за', value: '15 мин' },
              { label: 'Клиентов доверяют', value: '2 млн+' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="glass rounded-xl p-4 text-center border border-white/7"
              >
                <div
                  className="text-2xl md:text-3xl font-bold text-accent mb-1"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {stat.value}
                </div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── CATEGORY TABS ─────────────────────────────────── */}
      <section id="products-grid" className="pt-16 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat)
                    setExpandedId(null)
                  }}
                  className={cn(
                    'inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300',
                    activeCategory === cat
                      ? 'bg-accent text-accent-foreground shadow-[0_0_16px_hsl(var(--accent)/0.35)]'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground border border-white/10'
                  )}
                >
                  {CATEGORY_ICONS[cat] ?? null}
                  {cat}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── PRODUCTS GRID ─────────────────────────────────── */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-card border border-border animate-pulse h-72"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24 text-muted-foreground"
            >
              <p className="text-lg">Продуктов в этой категории пока нет.</p>
            </motion.div>
          ) : (
            <motion.div
              ref={gridRef}
              variants={containerVariants}
              initial="hidden"
              animate={gridInView ? 'visible' : 'hidden'}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filtered.map((product, idx) => (
                <motion.div key={product.guid} variants={itemVariants}>
                  <ProductCard
                    product={product}
                    imageUrl={CARD_IMAGES[idx % CARD_IMAGES.length]}
                    isExpanded={expandedId === product.guid}
                    onToggle={() => toggleExpand(product.guid)}
                    onApply={() => openApplication(product)}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* ─── FAQ ───────────────────────────────────────────── */}
      <section id="faq" className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="text-center mb-12"
          >
            <Badge
              variant="outline"
              className="mb-3 border-accent/40 text-accent bg-accent/10 text-xs uppercase tracking-widest"
            >
              Поддержка
            </Badge>
            <h2
              className="text-3xl md:text-4xl font-bold text-foreground"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Часто задаваемые вопросы
            </h2>
            <p className="mt-3 text-muted-foreground">
              Всё, что вы хотели знать о наших продуктах
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
          >
            <Accordion type="single" collapsible className="space-y-2">
              {FAQ_ITEMS.map((item, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="rounded-xl border border-border bg-card overflow-hidden"
                >
                  <AccordionTrigger className="px-6 py-4 text-left text-sm font-medium text-foreground hover:text-accent hover:no-underline transition-colors">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="px-6 text-sm text-muted-foreground leading-relaxed">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </section>

      {/* ─── CTA BANNER ────────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative rounded-2xl overflow-hidden"
          >
            <div className="absolute inset-0 z-0">
              <img
                src="https://images.unsplash.com/photo-1572798793517-03198986ca9e?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjcmVkaXQlMjBjYXJkJTIwY2xvc2V1cHxlbnwxfDB8fHwxNzc4MTMyMjk3fDA&ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80"
                alt="Премиальная банковская карта"
                loading="lazy"
                className="w-full h-full object-cover opacity-25"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.style.display = 'none'
                  if (e.currentTarget.parentElement) {
                    e.currentTarget.parentElement.style.background =
                      'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/40" />
              <div className="radial-glow absolute inset-0" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 p-10 md:p-16">
              <div>
                <h2
                  className="text-3xl md:text-4xl font-bold text-foreground mb-3"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Готовы начать?
                </h2>
                <p className="text-muted-foreground max-w-md">
                  Оставьте заявку прямо сейчас и получите решение в течение 15
                  минут. Наши специалисты помогут выбрать лучший продукт.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 flex-shrink-0">
                <button
                  onClick={() => {
                    const firstProduct = filtered[0] ?? products[0]
                    if (firstProduct) openApplication(firstProduct)
                  }}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-accent text-accent-foreground font-semibold text-sm btn-glow transition-all hover:opacity-90"
                >
                  Оставить заявку <ChevronRight className="w-4 h-4" />
                </button>
                <a
                  href="tel:88001234567"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg border border-white/20 text-foreground font-semibold text-sm hover:bg-white/5 transition-all"
                >
                  8-800-123-45-67
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── APPLICATION MODAL ─────────────────────────────── */}
      <Dialog
        open={!!applicationProduct}
        onOpenChange={(open) => {
          if (!open) setApplicationProduct(null)
        }}
      >
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: 'var(--font-heading)' }}>
              Заявка на продукт
            </DialogTitle>
            <DialogDescription>
              {applicationProduct?.name ?? ''} — заполните форму и мы свяжемся с вами
            </DialogDescription>
          </DialogHeader>

          {formSuccess ? (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-accent" />
              </div>
              <h3
                className="text-xl font-bold text-foreground"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Заявка отправлена!
              </h3>
              <p className="text-sm text-muted-foreground text-center">
                Наш специалист свяжется с вами в ближайшее время по указанному
                номеру телефона.
              </p>
              <Button
                onClick={() => setApplicationProduct(null)}
                className="bg-accent text-accent-foreground btn-glow mt-2"
              >
                Закрыть
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmitApplication} className="flex flex-col gap-4">
              {formError && (
                <div className="rounded-lg bg-destructive/15 border border-destructive/30 px-4 py-3 text-sm text-destructive">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    ФИО <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Иванов Иван Иванович"
                    value={formState.applicant_name}
                    onChange={(e) => handleFormChange('applicant_name', e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Телефон <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+7 (999) 000-00-00"
                    value={formState.phone}
                    onChange={(e) => handleFormChange('phone', e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="ivan@example.com"
                  value={formState.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Сумма займа (₽)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    placeholder="500 000"
                    value={formState.loan_amount}
                    onChange={(e) => handleFormChange('loan_amount', e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Срок (мес.)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="360"
                    placeholder="24"
                    value={formState.loan_term_months}
                    onChange={(e) => handleFormChange('loan_term_months', e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Ежемесячный доход (₽)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="80 000"
                    value={formState.monthly_income}
                    onChange={(e) => handleFormChange('monthly_income', e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Тип занятости
                  </label>
                  <select
                    value={formState.employment_type}
                    onChange={(e) => handleFormChange('employment_type', e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent/50 transition-colors"
                  >
                    {EMPLOYMENT_TYPES.map((et) => (
                      <option key={et} value={et}>
                        {et}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Комментарий
                </label>
                <textarea
                  rows={3}
                  placeholder="Дополнительная информация по заявке..."
                  value={formState.notes}
                  onChange={(e) => handleFormChange('notes', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-muted px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors resize-none"
                />
              </div>

              <DialogFooter className="mt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setApplicationProduct(null)}
                  className="text-muted-foreground"
                >
                  Отмена
                </Button>
                <button
                  type="submit"
                  disabled={applicationMutation.isPending}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-accent text-accent-foreground font-semibold text-sm btn-glow transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {applicationMutation.isPending ? 'Отправка...' : 'Отправить заявку'}
                </button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Product Card ──────────────────────────────────────────────────────────────
interface ProductCardProps {
  product: Product
  imageUrl: string
  isExpanded: boolean
  onToggle: () => void
  onApply: () => void
}

function ProductCard({
  product,
  imageUrl,
  isExpanded,
  onToggle,
  onApply,
}: ProductCardProps) {
  return (
    <div
      className={cn(
        'relative rounded-xl border bg-card overflow-hidden transition-all duration-300 flex flex-col',
        isExpanded
          ? 'border-accent/50 shadow-[0_0_28px_hsl(var(--accent)/0.15)]'
          : 'border-border card-glow'
      )}
    >
      {/* Product image */}
      <div className="relative h-44 overflow-hidden flex-shrink-0">
        <img
          src={product.icon || imageUrl}
          alt={product.name ?? 'Продукт'}
          loading="lazy"
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.currentTarget.src = imageUrl
            e.currentTarget.onerror = () => {
              e.currentTarget.onerror = null
              e.currentTarget.style.display = 'none'
              if (e.currentTarget.parentElement) {
                e.currentTarget.parentElement.style.background =
                  'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
              }
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
        {/* Featured badge */}
        {product.is_featured && (
          <div className="absolute top-3 left-3">
            <Badge className="bg-accent text-accent-foreground text-xs px-2 py-0.5">
              <Star className="w-3 h-3 mr-1" /> Популярный
            </Badge>
          </div>
        )}
        {/* Status badge */}
        {product.status && (
          <div className="absolute top-3 right-3">
            <Badge
              variant="outline"
              className={cn(
                'text-xs px-2 py-0.5 border',
                (product.status ?? '').toLowerCase() === 'active' ||
                  (product.status ?? '').toLowerCase() === 'активный'
                  ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10'
                  : 'border-white/20 text-muted-foreground bg-black/30'
              )}
            >
              {product.status}
            </Badge>
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="flex flex-col flex-1 p-5">
        {/* Category */}
        {product.category && (
          <div className="mb-2">
            <Badge variant="secondary" className="text-xs">
              {CATEGORY_ICONS[product.category] && (
                <span className="mr-1 inline-flex">
                  {CATEGORY_ICONS[product.category]}
                </span>
              )}
              {product.category}
            </Badge>
          </div>
        )}

        <h3
          className="text-lg font-bold text-foreground mb-2 leading-tight"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {product.name ?? '—'}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed flex-1">
          {product.description ?? '—'}
        </p>

        {/* Key metrics */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {product.interest_rate && (
            <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
              <Percent className="w-4 h-4 text-accent flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Ставка</p>
                <p className="text-sm font-semibold text-foreground">
                  {product.interest_rate}
                </p>
              </div>
            </div>
          )}
          {product.term && (
            <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
              <Clock className="w-4 h-4 text-accent flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Срок</p>
                <p className="text-sm font-semibold text-foreground">
                  {product.term}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Expand/Collapse button */}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg border border-white/10 hover:border-accent/40 hover:bg-accent/5 transition-all duration-200 text-sm font-medium text-muted-foreground hover:text-accent mb-3"
        >
          <span>{isExpanded ? 'Скрыть детали' : 'Подробнее'}</span>
          <ChevronDown
            className={cn(
              'w-4 h-4 transition-transform duration-300',
              isExpanded ? 'rotate-180' : ''
            )}
          />
        </button>

        {/* Expandable detail section */}
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="overflow-hidden mb-3"
          >
            <div className="rounded-xl border border-white/10 bg-muted/40 p-4 flex flex-col gap-3">
              <h4
                className="text-sm font-semibold text-foreground"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Условия продукта
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {product.description ?? '—'}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {product.min_amount > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Минимальная сумма</p>
                    <p className="text-sm font-semibold text-foreground">
                      {formatMoney(product.min_amount)}
                    </p>
                  </div>
                )}
                {product.max_amount > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Максимальная сумма</p>
                    <p className="text-sm font-semibold text-foreground">
                      {formatMoney(product.max_amount)}
                    </p>
                  </div>
                )}
                {product.interest_rate && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Процентная ставка</p>
                    <p className="text-sm font-semibold text-accent">
                      {product.interest_rate}
                    </p>
                  </div>
                )}
                {product.term && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Срок</p>
                    <p className="text-sm font-semibold text-foreground">
                      {product.term}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Apply button */}
        <button
          onClick={onApply}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-accent text-accent-foreground font-semibold text-sm btn-glow transition-all hover:opacity-90"
        >
          Оформить заявку <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
