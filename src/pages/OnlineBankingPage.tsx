import { useState, useEffect, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  Shield, Lock, Eye, EyeOff, User, CreditCard, ArrowRight,
  TrendingUp, TrendingDown, Bell, LogOut, Send, RefreshCw,
  ChevronRight, CheckCircle2, Wallet, BarChart3, Clock,
  ArrowUpRight, ArrowDownLeft, Star, Zap, Globe, Phone
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { useApiMutation, useApiQuery } from '@/hooks/useApi'
import { extractList } from '@/lib/apiUtils'

// ─── Types ───────────────────────────────────────────────────────────────────
interface UserProfile {
  guid: string
  login: string
  email: string
  full_name: string
  phone: string
  avatar: string
  role: string
}

interface Product {
  guid: string
  name: string
  category: string
  interest_rate: string
  min_amount: number
  max_amount: number
}

interface CurrencyRate {
  guid: string
  currency_code: string
  currency_name: string
  buy_rate: number
  sell_rate: number
  change_percent: number
  flag_icon: string
}

// ─── Mock transaction data ───────────────────────────────────────────────────
const MOCK_TRANSACTIONS = [
  { id: '1', title: 'Кофейня «Старбакс»', category: 'Кафе и рестораны', amount: -450, date: '2025-01-15', icon: '☕' },
  { id: '2', title: 'Зарплата ООО «Технологии»', category: 'Доход', amount: 85000, date: '2025-01-14', icon: '💰' },
  { id: '3', title: 'Супермаркет «Перекрёсток»', category: 'Продукты', amount: -3240, date: '2025-01-13', icon: '🛒' },
  { id: '4', title: 'Такси Яндекс', category: 'Транспорт', amount: -890, date: '2025-01-12', icon: '🚕' },
  { id: '5', title: 'Кешбэк за январь', category: 'Кешбэк', amount: 1200, date: '2025-01-11', icon: '🎁' },
  { id: '6', title: 'Онлайн-кинотеатр', category: 'Развлечения', amount: -399, date: '2025-01-10', icon: '🎬' },
  { id: '7', title: 'Перевод другу', category: 'Переводы', amount: -5000, date: '2025-01-09', icon: '👤' },
]

const MOCK_NOTIFICATIONS = [
  { id: '1', text: 'Зачислена зарплата 85 000 ₽', time: '14 янв', read: false },
  { id: '2', text: 'Новое предложение: ипотека под 8%', time: '12 янв', read: false },
  { id: '3', text: 'Кешбэк 1 200 ₽ за декабрь', time: '10 янв', read: true },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────
const formatMoney = (v: number) =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(v)

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })

// ─── Mini spend chart ─────────────────────────────────────────────────────────
const SPEND_DATA = [12, 18, 9, 24, 16, 30, 22, 28, 14, 20, 35, 18]
const MONTHS = ['Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек', 'Янв']

function SpendChart() {
  const max = Math.max(...SPEND_DATA)
  return (
    <div className="flex items-end gap-1.5 h-20">
      {SPEND_DATA.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t-sm transition-all duration-500"
            style={{
              height: `${(v / max) * 64}px`,
              background: i === SPEND_DATA.length - 1
                ? 'hsl(var(--accent))'
                : 'hsl(var(--accent)/0.3)'
            }}
          />
          {i % 3 === 0 && (
            <span className="text-[10px] text-muted-foreground">{MONTHS[i]}</span>
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Login Form ───────────────────────────────────────────────────────────────
interface LoginFormProps {
  onLogin: (user: UserProfile) => void
}

function LoginForm({ onLogin }: LoginFormProps) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!login.trim() || !password.trim()) {
      setError('Заполните все поля')
      return
    }
    setIsLoading(true)
    try {
      // Simulate auth — in real app would call auth endpoint
      await new Promise(r => setTimeout(r, 800))
      const mockUser: UserProfile = {
        guid: 'mock-user-001',
        login: login,
        email: login.includes('@') ? login : `${login}@banktrust.ru`,
        full_name: login === 'admin' ? 'Александр Петров' : 'Пользователь',
        phone: '+7 (999) 123-45-67',
        avatar: '',
        role: 'client'
      }
      onLogin(mockUser)
    } catch {
      setError('Неверный логин или пароль')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen pt-20 flex items-center justify-center px-4">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
        {/* Left — form */}
        <motion.div
          initial={{ opacity: 0, x: -32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="bg-card p-10 flex flex-col justify-center"
        >
          <div className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center">
              <Shield className="w-5 h-5 text-accent-foreground" />
            </div>
            <span className="text-xl font-bold" style={{ fontFamily: 'var(--font-heading)' }}>BankTrust</span>
          </div>

          <h1 className="text-3xl font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
            Вход в банк
          </h1>
          <p className="text-muted-foreground mb-8 text-sm">
            Введите данные для доступа к личному кабинету
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Логин или Email</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={login}
                  onChange={e => setLogin(e.target.value)}
                  placeholder="your@email.ru или логин"
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-muted border border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:border-accent/50 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Пароль</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 rounded-lg bg-muted border border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:border-accent/50 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2"
              >
                {error}
              </motion.div>
            )}

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-muted-foreground cursor-pointer">
                <input type="checkbox" className="rounded" />
                Запомнить меня
              </label>
              <button type="button" className="text-accent hover:underline">Забыли пароль?</button>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-accent text-accent-foreground font-semibold btn-glow hover:opacity-90 transition-all"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Вход...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Войти в кабинет
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Нет аккаунта?{' '}
              <button type="button" className="text-accent hover:underline">Стать клиентом</button>
            </p>
          </form>

          {/* Security badges */}
          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
              SSL 256-bit
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
              2FA защита
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
              Лицензия ЦБ
            </div>
          </div>
        </motion.div>

        {/* Right — illustration */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.2 }}
          className="relative hidden lg:block"
        >
          <img
            src="https://images.unsplash.com/photo-1757301714935-c8127a21abc6?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtaW5pbWFsaXN0JTIwZGlnaXRhbCUyMGJhbmtpbmclMjBpbnRlcmZhY2V8ZW58MXwwfHx8MTc3ODEzMjI5OHww&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80"
            alt="Digital banking interface"
            loading="lazy"
            className="w-full h-full object-cover"
            onError={e => {
              e.currentTarget.onerror = null
              e.currentTarget.style.display = 'none'
              e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-card/60 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-10">
            <div className="glass rounded-xl p-5 max-w-xs">
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-4 h-4 text-accent" />
                <span className="text-sm font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>Лучший цифровой банк 2025</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                «BankTrust предоставляет лучший опыт цифрового банкинга на рынке» — Финансовый рейтинг России
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
interface DashboardProps {
  user: UserProfile
  onLogout: () => void
}

function Dashboard({ user, onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'transfers' | 'history' | 'notifications'>('overview')
  const [notifOpen, setNotifOpen] = useState(false)
  const unreadCount = MOCK_NOTIFICATIONS.filter(n => !n.read).length

  const { data: productsData } = useApiQuery<unknown>(['products_dashboard'], '/v2/items/products')
  const products = extractList<Product>(productsData)

  const { data: ratesData } = useApiQuery<unknown>(['currency_rates_dash'], '/v2/items/currency_rates')
  const rates = extractList<CurrencyRate>(ratesData).slice(0, 4)

  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  // Transfer form state
  const [transferAccount, setTransferAccount] = useState('')
  const [transferAmount, setTransferAmount] = useState('')
  const [transferNote, setTransferNote] = useState('')
  const [transferSuccess, setTransferSuccess] = useState(false)

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault()
    setTransferSuccess(true)
    setTimeout(() => setTransferSuccess(false), 3000)
    setTransferAccount('')
    setTransferAmount('')
    setTransferNote('')
  }

  const initials = (user.full_name ?? user.login ?? 'U')
    .split(' ')
    .slice(0, 2)
    .map(s => s[0])
    .join('')
    .toUpperCase()

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top bar */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between py-6"
        >
          <div className="flex items-center gap-4">
            <Avatar className="w-12 h-12 border-2 border-accent/30">
              {user.avatar ? (
                <AvatarImage src={user.avatar} alt={user.full_name ?? user.login} />
              ) : null}
              <AvatarFallback className="bg-accent/20 text-accent font-bold">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm text-muted-foreground">Добро пожаловать,</p>
              <h2 className="text-lg font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                {user.full_name ?? user.login ?? 'Клиент'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(v => !v)}
                className="relative w-10 h-10 rounded-lg bg-muted border border-white/10 flex items-center justify-center hover:border-accent/40 transition-colors"
              >
                <Bell className="w-4 h-4 text-muted-foreground" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-accent-foreground text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="absolute right-0 top-12 w-72 bg-card border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden"
                >
                  <div className="p-4 border-b border-white/10">
                    <h4 className="font-semibold text-sm" style={{ fontFamily: 'var(--font-heading)' }}>Уведомления</h4>
                  </div>
                  {MOCK_NOTIFICATIONS.map(n => (
                    <div key={n.id} className={cn('flex items-start gap-3 px-4 py-3 border-b border-white/5 hover:bg-muted/50 transition-colors', !n.read && 'bg-accent/5')}>
                      {!n.read && <span className="mt-1.5 w-2 h-2 rounded-full bg-accent flex-shrink-0" />}
                      {n.read && <span className="mt-1.5 w-2 h-2 flex-shrink-0" />}
                      <div>
                        <p className="text-sm text-foreground">{n.text}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </div>

            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted border border-white/10 text-sm text-muted-foreground hover:text-foreground hover:border-white/20 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        </motion.div>

        {/* Navigation tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/50 border border-white/10 mb-8 overflow-x-auto">
          {([
            { key: 'overview', label: 'Обзор', icon: BarChart3 },
            { key: 'transfers', label: 'Переводы', icon: Send },
            { key: 'history', label: 'История', icon: Clock },
            { key: 'notifications', label: 'Уведомления', icon: Bell },
          ] as const).map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0',
                activeTab === tab.key
                  ? 'bg-background text-foreground shadow-sm border border-white/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8" ref={ref}>
            {/* Account cards */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {/* Main account */}
              <div className="relative col-span-1 sm:col-span-2 lg:col-span-1 rounded-2xl overflow-hidden border border-white/10 p-6 card-glow"
                style={{ background: 'linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--accent)/0.15) 100%)' }}
              >
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Основной счёт</p>
                    <p className="text-3xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                      {formatMoney(284_750)}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-accent" />
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>•••• •••• •••• 4821</span>
                  <Badge variant="default" className="text-[10px] py-0.5">Активна</Badge>
                </div>
              </div>

              {/* Savings */}
              <div className="rounded-2xl border border-white/10 bg-card p-6 card-glow">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Накопительный</p>
                    <p className="text-2xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                      {formatMoney(156_300)}
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-muted border border-white/10 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-accent" />
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-xs text-emerald-400">+8.5% годовых</span>
                </div>
              </div>

              {/* Credit */}
              <div className="rounded-2xl border border-white/10 bg-card p-6 card-glow">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Кредитный лимит</p>
                    <p className="text-2xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                      {formatMoney(500_000)}
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-muted border border-white/10 flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-accent" />
                  </div>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div className="bg-accent h-1.5 rounded-full" style={{ width: '34%' }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">Использовано: {formatMoney(170_000)}</p>
              </div>
            </motion.div>

            {/* Quick actions */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
            >
              <h3 className="text-base font-semibold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Быстрые действия</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Перевод', icon: Send, action: () => setActiveTab('transfers') },
                  { label: 'Оплата', icon: Zap, action: () => {} },
                  { label: 'История', icon: Clock, action: () => setActiveTab('history') },
                  { label: 'Поддержка', icon: Phone, action: () => {} },
                ].map(item => (
                  <button
                    key={item.label}
                    onClick={item.action}
                    className="flex flex-col items-center gap-2.5 p-4 rounded-xl bg-card border border-white/10 hover:border-accent/40 hover:bg-accent/5 transition-all duration-200 group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-muted border border-white/10 flex items-center justify-center group-hover:bg-accent/20 group-hover:border-accent/30 transition-all">
                      <item.icon className="w-5 h-5 text-muted-foreground group-hover:text-accent transition-colors" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Spend chart + recent */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {/* Spend chart */}
              <div className="rounded-xl border border-white/10 bg-card p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-base font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>Расходы</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">За последние 12 месяцев</p>
                  </div>
                  <Badge variant="secondary" className="text-xs">Январь 2025</Badge>
                </div>
                <SpendChart />
                <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-3 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">В этом месяце</p>
                    <p className="text-sm font-bold text-foreground mt-0.5">{formatMoney(18_400)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">В прошлом</p>
                    <p className="text-sm font-bold text-foreground mt-0.5">{formatMoney(35_100)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Среднее</p>
                    <p className="text-sm font-bold text-foreground mt-0.5">{formatMoney(22_800)}</p>
                  </div>
                </div>
              </div>

              {/* Recent transactions */}
              <div className="rounded-xl border border-white/10 bg-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>Последние операции</h3>
                  <button
                    onClick={() => setActiveTab('history')}
                    className="text-xs text-accent hover:underline flex items-center gap-1"
                  >
                    Все <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {MOCK_TRANSACTIONS.slice(0, 4).map(tx => (
                    <div key={tx.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="w-9 h-9 rounded-lg bg-muted border border-white/10 flex items-center justify-center text-lg flex-shrink-0">
                        {tx.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{tx.title}</p>
                        <p className="text-xs text-muted-foreground">{tx.category}</p>
                      </div>
                      <div className="text-right">
                        <p className={cn('text-sm font-semibold', tx.amount > 0 ? 'text-emerald-400' : 'text-foreground')}>
                          {tx.amount > 0 ? '+' : ''}{formatMoney(tx.amount)}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatDate(tx.date)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Currency rates */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.3 }}
            >
              <h3 className="text-base font-semibold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Курсы валют</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(rates.length > 0 ? rates : [
                  { guid: 'usd', currency_code: 'USD', currency_name: 'Доллар США', buy_rate: 89.45, sell_rate: 90.12, change_percent: 0.32, flag_icon: '' },
                  { guid: 'eur', currency_code: 'EUR', currency_name: 'Евро', buy_rate: 97.20, sell_rate: 98.05, change_percent: -0.18, flag_icon: '' },
                  { guid: 'gbp', currency_code: 'GBP', currency_name: 'Фунт стерлингов', buy_rate: 113.40, sell_rate: 114.30, change_percent: 0.55, flag_icon: '' },
                  { guid: 'cny', currency_code: 'CNY', currency_name: 'Юань', buy_rate: 12.35, sell_rate: 12.58, change_percent: -0.08, flag_icon: '' },
                ] as CurrencyRate[]).map(rate => (
                  <div key={rate.guid} className="rounded-xl border border-white/10 bg-card p-4 card-glow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                          <Globe className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">{rate.currency_code ?? '—'}</p>
                          <p className="text-xs text-muted-foreground">{rate.currency_name ?? '—'}</p>
                        </div>
                      </div>
                      <div className={cn('flex items-center gap-1 text-xs font-medium', (rate.change_percent ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400')}>
                        {(rate.change_percent ?? 0) >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(rate.change_percent ?? 0).toFixed(2)}%
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Покупка: <span className="text-foreground font-medium">{(rate.buy_rate ?? 0).toFixed(2)}</span></span>
                      <span>Продажа: <span className="text-foreground font-medium">{(rate.sell_rate ?? 0).toFixed(2)}</span></span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Suggested products */}
            {products.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, ease: 'easeOut', delay: 0.4 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>Персональные предложения</h3>
                  <a href="/products" className="text-xs text-accent hover:underline flex items-center gap-1">
                    Все продукты <ChevronRight className="w-3 h-3" />
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.slice(0, 3).map(p => (
                    <div key={p.guid} className="rounded-xl border border-white/10 bg-card p-5 card-glow flex flex-col gap-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <Badge variant="secondary" className="text-[10px] mb-2">{p.category ?? 'Продукт'}</Badge>
                          <h4 className="font-semibold text-foreground text-sm" style={{ fontFamily: 'var(--font-heading)' }}>{p.name ?? '—'}</h4>
                        </div>
                      </div>
                      {p.interest_rate && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-2xl font-bold text-accent" style={{ fontFamily: 'var(--font-heading)' }}>{p.interest_rate}</span>
                          <span className="text-xs text-muted-foreground">ставка</span>
                        </div>
                      )}
                      <Button variant="outline" size="sm" className="w-full border-white/10 hover:border-accent/50 text-xs">
                        Подробнее <ArrowRight className="w-3 h-3 ml-1" />
                      </Button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* TRANSFERS TAB */}
        {activeTab === 'transfers' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Перевод средств</h2>
            <div className="rounded-2xl border border-white/10 bg-card p-8">
              {transferSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center gap-4 py-8"
                >
                  <div className="w-16 h-16 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>Перевод выполнен!</h3>
                  <p className="text-muted-foreground text-sm text-center">Средства успешно отправлены получателю. Операция занесена в историю.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleTransfer} className="flex flex-col gap-6">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Счёт получателя</label>
                    <input
                      type="text"
                      value={transferAccount}
                      onChange={e => setTransferAccount(e.target.value)}
                      placeholder="Номер счёта или карты"
                      required
                      className="w-full px-4 py-3 rounded-lg bg-muted border border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:border-accent/50 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Сумма перевода (₽)</label>
                    <input
                      type="number"
                      value={transferAmount}
                      onChange={e => setTransferAmount(e.target.value)}
                      placeholder="0.00"
                      min="1"
                      required
                      className="w-full px-4 py-3 rounded-lg bg-muted border border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:border-accent/50 focus:outline-none transition-colors"
                    />
                    <p className="text-xs text-muted-foreground mt-1.5">Доступно: {formatMoney(284_750)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Назначение (необязательно)</label>
                    <input
                      type="text"
                      value={transferNote}
                      onChange={e => setTransferNote(e.target.value)}
                      placeholder="Например: оплата за аренду"
                      className="w-full px-4 py-3 rounded-lg bg-muted border border-white/10 text-foreground placeholder:text-muted-foreground text-sm focus:border-accent/50 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Quick amount buttons */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Быстрый выбор суммы</p>
                    <div className="flex flex-wrap gap-2">
                      {[1000, 5000, 10000, 25000, 50000].map(amt => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setTransferAmount(String(amt))}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                            transferAmount === String(amt)
                              ? 'border-accent/60 bg-accent/10 text-accent'
                              : 'border-white/10 bg-muted text-muted-foreground hover:border-white/20'
                          )}
                        >
                          {formatMoney(amt)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Separator className="opacity-30" />

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Комиссия</span>
                    <span className="text-foreground font-medium">0 ₽</span>
                  </div>

                  <Button
                    type="submit"
                    className="w-full py-3 bg-accent text-accent-foreground font-semibold btn-glow"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Отправить перевод
                  </Button>
                </form>
              )}
            </div>

            {/* Security note */}
            <div className="mt-4 flex items-start gap-3 p-4 rounded-xl bg-muted/50 border border-white/10">
              <Lock className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Все переводы защищены шифрованием SSL 256-bit. Подозрительные операции автоматически блокируются системой безопасности банка.
              </p>
            </div>
          </motion.div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>История операций</h2>
              <Badge variant="secondary">{MOCK_TRANSACTIONS.length} операций</Badge>
            </div>

            <div className="rounded-2xl border border-white/10 bg-card overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-[1fr_auto_auto] gap-4 px-6 py-3 border-b border-white/10 text-xs text-muted-foreground uppercase tracking-wider">
                <span>Операция</span>
                <span className="text-right">Дата</span>
                <span className="text-right">Сумма</span>
              </div>

              {MOCK_TRANSACTIONS.map((tx, i) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="grid grid-cols-[1fr_auto_auto] gap-4 px-6 py-4 border-b border-white/5 hover:bg-muted/30 transition-colors items-center last:border-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-muted border border-white/10 flex items-center justify-center text-lg flex-shrink-0">
                      {tx.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{tx.title}</p>
                      <p className="text-xs text-muted-foreground">{tx.category}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(tx.date)}</span>
                  <div className="text-right">
                    <div className={cn('flex items-center gap-1 justify-end', tx.amount > 0 ? 'text-emerald-400' : 'text-foreground')}>
                      {tx.amount > 0 ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                      <span className="text-sm font-semibold whitespace-nowrap">
                        {tx.amount > 0 ? '+' : ''}{formatMoney(tx.amount)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === 'notifications' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <h2 className="text-2xl font-bold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Уведомления</h2>
            <div className="flex flex-col gap-3">
              {MOCK_NOTIFICATIONS.map(n => (
                <div key={n.id} className={cn('flex items-start gap-4 p-5 rounded-xl border transition-all', n.read ? 'border-white/10 bg-card' : 'border-accent/20 bg-accent/5')}>
                  <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', n.read ? 'bg-muted' : 'bg-accent/20')}>
                    <Bell className={cn('w-4 h-4', n.read ? 'text-muted-foreground' : 'text-accent')} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{n.text}</p>
                    <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                  </div>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-accent flex-shrink-0 mt-1.5" />}
                </div>
              ))}
            </div>
          </motion.div>
        )}

      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function OnlineBankingPage() {
  const [user, setUser] = useState<UserProfile | null>(null)

  const handleLogin = (u: UserProfile) => setUser(u)
  const handleLogout = () => setUser(null)

  if (!user) return <LoginForm onLogin={handleLogin} />
  return <Dashboard user={user} onLogout={handleLogout} />
}
