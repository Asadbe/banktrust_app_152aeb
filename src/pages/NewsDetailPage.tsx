import { useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { Calendar, ArrowLeft, Tag, Share2, Clock, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useApiQuery } from '@/hooks/useApi'
import { extractSingle, extractList } from '@/lib/apiUtils'
import { cn } from '@/lib/utils'

interface NewsItem {
  guid: string
  title: string
  excerpt: string
  content: string
  cover_image: string
  category: string
  published_date: string
  is_published: boolean
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—'
  try {
    return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1777652062282-9b2985cd28d9?ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1765279077820-d3f4f2bcdca5?ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1572798793517-03198986ca9e?ixlib=rb-4.1.0&w=1600&h=900&fit=crop&auto=format&q=80',
]

const getCategoryColor = (category: string) => {
  const map: Record<string, string> = {
    'Акции': 'bg-accent/15 text-accent border-accent/30',
    'Продукты': 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    'Технологии': 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    'О банке': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  }
  return map[category] ?? 'bg-muted text-muted-foreground border-border'
}

export default function NewsDetailPage() {
  const { id } = useParams<{ id: string }>()
  const heroRef = useRef(null)
  const contentRef = useRef(null)
  const heroInView = useInView(heroRef, { once: true })
  const contentInView = useInView(contentRef, { once: true })

  const { data, isLoading } = useApiQuery<unknown>(
    ['news', id],
    `/v2/items/news/${id}`,
    {},
    { enabled: !!id }
  )
  const newsItem = extractSingle<NewsItem>(data)

  const { data: allData } = useApiQuery<unknown>(['news_related'], '/v2/items/news')
  const allNews = extractList<NewsItem>(allData)
    .filter(n => n.is_published !== false && n.guid !== id)
    .sort((a, b) => new Date(b.published_date ?? 0).getTime() - new Date(a.published_date ?? 0).getTime())
    .slice(0, 3)

  const estimatedReadTime = newsItem
    ? Math.max(1, Math.ceil(((newsItem.content ?? '').replace(/<[^>]*>/g, '').length) / 1000))
    : 0

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: newsItem?.title ?? '', url: window.location.href })
    } else {
      navigator.clipboard.writeText(window.location.href)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pt-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-8 w-32 rounded-lg bg-muted animate-pulse mb-8" />
          <div className="h-96 rounded-2xl bg-muted animate-pulse mb-8" />
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={cn('h-4 rounded bg-muted animate-pulse', i % 3 === 2 ? 'w-3/4' : 'w-full')} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!newsItem) {
    return (
      <div className="min-h-screen bg-background pt-24 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Новость не найдена</h2>
          <p className="text-muted-foreground mb-6">Запрашиваемая новость не существует или была удалена.</p>
          <Link
            to="/news"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-accent-foreground font-semibold btn-glow transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Все новости
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section
        ref={heroRef}
        className="relative overflow-hidden pt-24"
      >
        {/* Cover image */}
        <div className="relative h-72 md:h-96 lg:h-[500px] overflow-hidden">
          <img
            src={newsItem.cover_image || FALLBACK_IMAGES[0]}
            alt={newsItem.title ?? 'Обложка новости'}
            loading="lazy"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.style.display = 'none'
              e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
            }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 30%, hsl(215 30% 5%) 100%)' }} />
        </div>

        {/* Article header */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative -mt-32 pb-8"
          >
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
              <Link to="/" className="hover:text-accent transition-colors">Главная</Link>
              <ChevronRight className="w-3 h-3" />
              <Link to="/news" className="hover:text-accent transition-colors">Новости</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-foreground line-clamp-1">{newsItem.title ?? '—'}</span>
            </div>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              {newsItem.category && (
                <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border', getCategoryColor(newsItem.category))}>
                  <Tag className="w-3 h-3" />
                  {newsItem.category}
                </span>
              )}
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4" />
                {formatDate(newsItem.published_date)}
              </div>
              {estimatedReadTime > 0 && (
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  {estimatedReadTime} мин чтения
                </div>
              )}
            </div>

            {/* Title */}
            <h1
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {newsItem.title ?? '—'}
            </h1>

            {newsItem.excerpt && (
              <p className="text-lg text-muted-foreground leading-relaxed">
                {newsItem.excerpt}
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Article body */}
      <section ref={contentRef} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={contentInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
        >
          <Separator className="mb-8" />

          {/* Action bar */}
          <div className="flex items-center justify-between mb-8">
            <Link
              to="/news"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Все новости
            </Link>
            <button
              onClick={handleShare}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Поделиться
            </button>
          </div>

          {/* Rich text content */}
          {newsItem.content ? (
            <div
              className="prose-custom"
              style={{
                color: 'hsl(var(--foreground))',
                lineHeight: '1.8',
                fontSize: '1.0625rem',
              }}
              dangerouslySetInnerHTML={{ __html: newsItem.content }}
            />
          ) : (
            <p className="text-muted-foreground text-center py-12">Содержимое статьи недоступно.</p>
          )}

          {/* Tags / Share bottom */}
          <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {newsItem.category && (
                <span className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border', getCategoryColor(newsItem.category))}>
                  <Tag className="w-3 h-3" />
                  {newsItem.category}
                </span>
              )}
              <span className="text-sm text-muted-foreground">{formatDate(newsItem.published_date)}</span>
            </div>
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:border-accent/40 hover:text-accent text-sm text-muted-foreground transition-all"
            >
              <Share2 className="w-4 h-4" />
              Поделиться статьёй
            </button>
          </div>
        </motion.div>
      </section>

      {/* Related news */}
      {allNews.length > 0 && (
        <section className="border-t border-border bg-card/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <div className="flex items-center justify-between mb-8">
                <h2
                  className="text-2xl font-bold text-foreground"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Другие новости
                </h2>
                <Link
                  to="/news"
                  className="flex items-center gap-1.5 text-accent text-sm font-medium hover:gap-2.5 transition-all"
                >
                  Все новости <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {allNews.map((item, idx) => (
                  <motion.div
                    key={item.guid}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, ease: 'easeOut', delay: idx * 0.1 }}
                  >
                    <Link to={`/news/${item.guid}`} className="group block h-full">
                      <Card className="overflow-hidden h-full card-glow border-border bg-card flex flex-col">
                        <div className="relative overflow-hidden h-44">
                          <img
                            src={item.cover_image || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length]}
                            alt={item.title ?? 'Новость'}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              e.currentTarget.onerror = null
                              e.currentTarget.style.display = 'none'
                              e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent" />
                          {item.category && (
                            <div className="absolute top-3 left-3">
                              <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border', getCategoryColor(item.category))}>
                                {item.category}
                              </span>
                            </div>
                          )}
                        </div>
                        <CardContent className="p-5 flex flex-col flex-1">
                          <h3
                            className="text-sm font-bold text-foreground mb-2 line-clamp-2 group-hover:text-accent transition-colors leading-snug"
                            style={{ fontFamily: 'var(--font-heading)' }}
                          >
                            {item.title ?? '—'}
                          </h3>
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-3 flex-1">
                            {item.excerpt ?? ''}
                          </p>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-auto">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(item.published_date)}
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      )}
    </div>
  )
}
