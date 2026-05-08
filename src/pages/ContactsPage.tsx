import { useState } from 'react'
import { motion } from 'framer-motion'
import { Phone, Mail, MapPin, Clock, ChevronRight, CheckCircle, Send, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { useApiMutation } from '@/hooks/useApi'
import { cn } from '@/lib/utils'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: 'easeOut' },
}

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } },
}

const contactInfo = [
  {
    icon: Phone,
    label: 'Горячая линия',
    value: '8-800-123-45-67',
    sub: 'Бесплатно, круглосуточно',
    href: 'tel:88001234567',
  },
  {
    icon: Mail,
    label: 'Электронная почта',
    value: 'info@banktrust.ru',
    sub: 'Ответим в течение 24 часов',
    href: 'mailto:info@banktrust.ru',
  },
  {
    icon: MapPin,
    label: 'Главный офис',
    value: 'Москва, ул. Финансовая, 1',
    sub: 'БЦ «Финансовый квартал», 12 этаж',
    href: '#map',
  },
  {
    icon: Clock,
    label: 'Режим работы',
    value: 'Пн–Пт: 09:00–20:00',
    sub: 'Сб: 10:00–18:00, Вс: выходной',
    href: null,
  },
]

const socialLinks = [
  { label: 'Telegram', href: 'https://t.me/banktrust', icon: Globe },
  { label: 'ВКонтакте', href: 'https://vk.com/banktrust', icon: Globe },
  { label: 'YouTube', href: 'https://youtube.com/@banktrust', icon: Globe },
  { label: 'Сайт', href: 'https://banktrust.ru', icon: Globe },
]

const faqItems = [
  {
    question: 'Как открыть расчётный счёт в BankTrust?',
    answer: 'Для открытия расчётного счёта вам необходимо заполнить заявку на нашем сайте или лично посетить отделение банка с паспортом и ИНН. Оформление занимает не более 30 минут. После проверки документов счёт будет активирован в течение одного рабочего дня.',
  },
  {
    question: 'Как получить кредит без справки о доходах?',
    answer: 'BankTrust предлагает специальные программы кредитования по двум документам — паспорту и СНИЛС. Максимальная сумма по такой программе составляет 500 000 ₽ на срок до 5 лет. Процентная ставка от 12,9% годовых.',
  },
  {
    question: 'Что делать при утере банковской карты?',
    answer: 'Немедленно заблокируйте карту через мобильное приложение BankTrust или позвоните на горячую линию 8-800-123-45-67. Перевыпуск карты бесплатный и занимает 2–5 рабочих дней. До получения новой карты вы можете использовать виртуальную карту в приложении.',
  },
  {
    question: 'Как подключить интернет-банкинг?',
    answer: 'Зарегистрируйтесь на странице «Онлайн-банкинг» нашего сайта или в мобильном приложении BankTrust. Для регистрации потребуется номер телефона, привязанный к вашему счёту. Подтвердите личность с помощью SMS-кода — и доступ будет открыт мгновенно.',
  },
  {
    question: 'Как узнать задолженность по кредиту?',
    answer: 'Задолженность можно проверить в личном кабинете онлайн-банкинга в разделе «Мои кредиты», через мобильное приложение, по телефону горячей линии или в любом отделении банка. Мы также рассылаем ежемесячные выписки на электронную почту.',
  },
  {
    question: 'Каковы условия досрочного погашения кредита?',
    answer: 'Досрочное погашение кредита в BankTrust возможно в любое время без штрафов и комиссий. Достаточно уведомить банк за 3 рабочих дня через онлайн-банкинг или позвонив на горячую линию. При частичном досрочном погашении вы можете выбрать уменьшение срока или ежемесячного платежа.',
  },
  {
    question: 'Как открыть вклад с максимальной доходностью?',
    answer: 'Максимальная процентная ставка по вкладам BankTrust составляет 16% годовых при сроке от 12 месяцев и сумме от 100 000 ₽. Оформить вклад можно онлайн за 5 минут без посещения офиса. Все вклады застрахованы АСВ на сумму до 1,4 млн ₽.',
  },
  {
    question: 'Есть ли у банка программы для бизнеса?',
    answer: 'Да, BankTrust предлагает полный спектр услуг для юридических лиц и ИП: расчётно-кассовое обслуживание, бизнес-кредиты от 7,5%, эквайринг, зарплатный проект, валютный контроль и другие продукты. Оставьте заявку на консультацию на странице «Продукты».',
  },
]

const subjectOptions = [
  'Вопрос о кредитах',
  'Вопрос о вкладах',
  'Вопрос о картах',
  'Онлайн-банкинг',
  'Жалоба или предложение',
  'Сотрудничество',
  'Другое',
]

interface ContactFormData {
  sender_name: string
  message: string
  is_from_support: boolean
  status: string
  session_id: string
}

export default function ContactsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState('')

  const sendMutation = useApiMutation<unknown, ContactFormData>({
    url: '/v2/items/chat_messages',
    method: 'POST',
    successMessage: 'Ваше сообщение отправлено!',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setFormError('Пожалуйста, заполните все обязательные поля.')
      return
    }

    try {
      await sendMutation.mutateAsync({
        sender_name: formData.name,
        message: `Тема: ${formData.subject || 'Не указана'}\n\nEmail: ${formData.email}\n\n${formData.message}`,
        is_from_support: false,
        status: 'new',
        session_id: 'feedback_' + Date.now(),
      })
      setSubmitted(true)
    } catch {
      setFormError('Произошла ошибка. Пожалуйста, попробуйте позже.')
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden hero-texture">
        <div className="absolute inset-0 radial-glow pointer-events-none" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'url(https://images.unsplash.com/photo-1765279077820-d3f4f2bcdca5?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBnbGFzcyUyMHNreXNjcmFwZXIlMjBmaW5hbmNlfGVufDF8MHx8fDE3NzgxMzIyOTZ8MA&ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <Badge className="mb-4 bg-accent/15 text-accent border-accent/30 px-4 py-1.5 text-sm">
              Связаться с нами
            </Badge>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold text-foreground mb-6"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Мы всегда{' '}
            <span className="gradient-text">на связи</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Горячая линия, форма обратной связи, адрес главного офиса — выберите удобный способ связи
          </motion.p>
        </div>
      </section>

      {/* Contact info cards */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {contactInfo.map((item, idx) => {
            const Icon = item.icon
            const content = (
              <Card
                key={idx}
                className="card-glow bg-card border border-border h-full"
              >
                <CardContent className="p-6 flex flex-col gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1"
                      style={{ fontFamily: 'var(--font-heading)' }}>
                      {item.label}
                    </p>
                    <p className="text-foreground font-semibold text-base leading-snug" style={{ fontFamily: 'var(--font-heading)' }}>
                      {item.value}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">{item.sub}</p>
                  </div>
                </CardContent>
              </Card>
            )
            return (
              <motion.div
                key={idx}
                variants={{
                  initial: { opacity: 0, y: 24 },
                  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
                }}
              >
                {item.href ? (
                  <a href={item.href} className="block h-full">
                    {content}
                  </a>
                ) : (
                  content
                )}
              </motion.div>
            )
          })}
        </motion.div>
      </section>

      {/* Main content: form + map */}
      <section className="py-8 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <div className="mb-8">
              <h2
                className="text-3xl font-bold text-foreground mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Форма обратной связи
              </h2>
              <p className="text-muted-foreground">
                Заполните форму и наши специалисты свяжутся с вами в кратчайшие сроки.
              </p>
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="rounded-2xl border border-accent/30 bg-accent/5 p-10 flex flex-col items-center text-center gap-4"
              >
                <div className="w-16 h-16 rounded-full bg-accent/15 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-accent" />
                </div>
                <h3
                  className="text-2xl font-bold text-foreground"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Сообщение отправлено!
                </h3>
                <p className="text-muted-foreground max-w-sm">
                  Спасибо за обращение. Мы ответим на ваш вопрос в течение 24 часов на указанный email.
                </p>
                <Button
                  onClick={() => {
                    setSubmitted(false)
                    setFormData({ name: '', email: '', subject: '', message: '' })
                  }}
                  variant="outline"
                  className="mt-2 border-accent/30 text-accent hover:bg-accent/10"
                >
                  Отправить ещё одно сообщение
                </Button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-foreground">
                      Ваше имя <span className="text-accent">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Иван Иванов"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      required
                      className="w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-foreground">
                      Email <span className="text-accent">*</span>
                    </label>
                    <input
                      type="email"
                      placeholder="ivan@example.com"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      required
                      className="w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-foreground">Тема обращения</label>
                  <select
                    value={formData.subject}
                    onChange={(e) => handleChange('subject', e.target.value)}
                    className="w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm text-foreground outline-none focus:border-accent/50 transition-colors appearance-none"
                  >
                    <option value="">Выберите тему...</option>
                    {subjectOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-foreground">
                    Сообщение <span className="text-accent">*</span>
                  </label>
                  <textarea
                    placeholder="Опишите ваш вопрос или предложение..."
                    value={formData.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    required
                    rows={5}
                    className="w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors resize-none"
                  />
                </div>

                {formError && (
                  <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-4 py-3">
                    {formError}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={sendMutation.isPending}
                  className="w-full h-12 bg-accent text-accent-foreground text-base font-semibold btn-glow hover:opacity-90 transition-all"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {sendMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground animate-spin" />
                      Отправка...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="w-4 h-4" />
                      Отправить сообщение
                    </span>
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  Нажимая кнопку, вы соглашаетесь с политикой конфиденциальности BankTrust
                </p>
              </form>
            )}
          </motion.div>

          {/* Map + office info */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.15 }}
            className="flex flex-col gap-6"
          >
            <div>
              <h2
                className="text-3xl font-bold text-foreground mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Главный офис
              </h2>
              <p className="text-muted-foreground">
                Приходите к нам лично — наши специалисты помогут вам с любым вопросом.
              </p>
            </div>

            {/* Map placeholder with image */}
            <div
              id="map"
              className="relative rounded-2xl overflow-hidden border border-border"
              style={{ height: '300px' }}
            >
              <img
                src="https://images.unsplash.com/photo-1760124056883-732e7a5e2e68?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBnbGFzcyUyMHNreXNjcmFwZXIlMjBmaW5hbmNlfGVufDF8MHx8fDE3NzgxMzIyOTZ8MA&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80"
                alt="Главный офис BankTrust"
                loading="lazy"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.style.display = 'none'
                  if (e.currentTarget.parentElement) {
                    e.currentTarget.parentElement.style.background =
                      'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                  }
                }}
              />
              <div className="absolute inset-0 bg-background/40 flex items-center justify-center">
                <div className="glass rounded-xl px-6 py-4 text-center">
                  <MapPin className="w-8 h-8 text-accent mx-auto mb-2" />
                  <p className="text-foreground font-semibold text-sm" style={{ fontFamily: 'var(--font-heading)' }}>
                    Москва, ул. Финансовая, 1
                  </p>
                  <p className="text-muted-foreground text-xs mt-1">
                    БЦ «Финансовый квартал», 12 этаж
                  </p>
                  <a
                    href="https://maps.google.com/?q=Москва,+ул.+Финансовая,+1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-3 text-xs text-accent hover:underline"
                  >
                    Построить маршрут
                    <ChevronRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Office details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card className="bg-card border border-border">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <Clock className="w-4 h-4 text-accent" />
                    <span className="text-sm font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                      Часы работы
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Пн–Пт</span>
                      <span className="text-foreground">09:00–20:00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Суббота</span>
                      <span className="text-foreground">10:00–18:00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Воскресенье</span>
                      <span className="text-muted-foreground">Выходной</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border border-border">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <Globe className="w-4 h-4 text-accent" />
                    <span className="text-sm font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                      Мы в социальных сетях
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {socialLinks.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors"
                      >
                        <s.icon className="w-3.5 h-3.5" />
                        {s.label}
                      </a>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Separator */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-px bg-border" />
      </div>

      {/* FAQ */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-center mb-12"
        >
          <Badge className="mb-4 bg-accent/15 text-accent border-accent/30 px-4 py-1.5 text-sm">
            Ответы на вопросы
          </Badge>
          <h2
            className="text-3xl md:text-4xl font-bold text-foreground mb-4"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Часто задаваемые вопросы
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Не нашли ответ? Свяжитесь с нами по телефону горячей линии или через форму выше.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="w-full">
            {faqItems.map((item, idx) => (
              <AccordionItem
                key={idx}
                value={`item-${idx}`}
                className="border-b border-border last:border-b-0"
              >
                <AccordionTrigger
                  className={cn(
                    'text-left text-foreground hover:text-accent hover:no-underline py-5 text-sm font-medium transition-colors',
                    'data-[state=open]:text-accent'
                  )}
                >
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="max-w-5xl mx-auto"
        >
          <div className="relative rounded-2xl overflow-hidden border border-accent/20">
            {/* Background image */}
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1757301714935-c8127a21abc6?ixid=M3w5Mzk5NTF8MHwxfHNlYXJjaHwxfHxtaW5pbWFsaXN0JTIwZGlnaXRhbCUyMGJhbmtpbmclMjBpbnRlcmZhY2V8ZW58MXwwfHx8MTc3ODEzMjI5OHww&ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80"
                alt="BankTrust digital banking"
                loading="lazy"
                className="w-full h-full object-cover opacity-20"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.style.display = 'none'
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-accent/10" />
            </div>

            <div className="relative z-10 p-10 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8">
              <div>
                <h2
                  className="text-3xl md:text-4xl font-bold text-foreground mb-3"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Стать клиентом{' '}
                  <span className="gradient-text">BankTrust</span>
                </h2>
                <p className="text-muted-foreground text-lg max-w-md">
                  Откройте счёт онлайн за 5 минут и получите доступ ко всем возможностям цифрового банкинга.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 flex-shrink-0">
                <a
                  href="/online-banking"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-accent text-accent-foreground font-semibold text-base btn-glow hover:opacity-90 transition-all"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Открыть счёт
                  <ChevronRight className="w-5 h-5" />
                </a>
                <a
                  href="tel:88001234567"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-accent/30 text-accent font-semibold text-base hover:bg-accent/10 transition-all"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  <Phone className="w-4 h-4" />
                  Позвонить
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
