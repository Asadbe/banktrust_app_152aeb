import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { Calendar, ArrowRight, Tag, Search, TrendingUp } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useApiQuery } from '@/hooks/useApi'
import { extractList } from '@/lib/apiUtils'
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

const CATEGORIES = ['Все', 'Акции', 'Продукты', 'Технологии', 'О банке']

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1777652062282-9b2985cd28d9?ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1765279077820-d3f4f2bcdca5?ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1572798793517-03198986ca9e?ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1757301714935-c8127a21abc6?ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1568593639568-b79b6f069ddd?ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1760124056883-732e7a5e2e68?ixlib=rb-4.1.0&w=800&h=600&fit=crop&auto=format&q=80',
]

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—'
  try {
    return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

const getCategoryColor = (category: string) => {
  const map: Record<string, string> = {
    'Акции': 'bg-accent/15 text-accent border-accent/30',
    'Продукты': 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    'Технологии': 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    'О банке': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  }
  return map[category] ?? 'bg-muted text-muted-foreground border-border'
}

export default function NewsPage() {
  const [activeCategory, setActiveCategory] = useState('Все')
  const [search, setSearch] = useState('')
  const heroRef = useRef(null)
  const gridRef = useRef(null)
  const heroInView = useInView(heroRef, { once: true })
  const gridInView = useInView(gridRef, { once: true })

  const { data, isLoading } = useApiQuery<unknown>(['news'], '/v2/items/news')
  const allNews = extractList<NewsItem>(data)
    .filter(n => n.is_published !== false)
    .sort((a, b) => new Date(b.published_date ?? 0).getTime() - new Date(a.published_date ?? 0).getTime())

  const filtered = allNews.filter(item => {
    const matchCat = activeCategory === 'Все' || (item.category ?? '') === activeCategory
    const matchSearch = !search || (item.title ?? '').toLowerCase().includes(search.toLowerCase()) || (item.excerpt ?? '').toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const featured = filtered[0]
  const rest = filtered.slice(1)

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Banner */}
      <section
        ref={heroRef}
        className="relative hero-texture overflow-hidden pt-24 pb-16"
        style={{
          background: 'linear-gradient(135deg, hsl(215 30% 5%) 0%, hsl(220 30% 8%) 50%, hsl(215 30% 5%) 100%)'
        }}
      >
        <div className="radial-glow absolute inset-0 pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full" style={{ background: 'radial-gradient(circle, hsl(160 100% 45% / 0.06) 0%, transparent 70%)' }} />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full" style={{ background: 'radial-gradient(circle, hsl(160 100% 45% / 0.04) 0%, transparent 70%)' }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-6">
              <TrendingUp className="w-4 h-4" />
              Новости и события
            </div>
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Новости{' '}
              <span className="gradient-text">BankTrust</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Актуальные новости банка, изменения продуктов, акции и события финансового рынка
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters + Search */}
      <section className="sticky top-16 z-30 bg-background/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Category tabs */}
            <div className="flex items-center gap-2 flex-wrap">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    'px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border',
                    activeCategory === cat
                      ? 'bg-accent text-accent-foreground border-accent shadow-[0_0_12px_hsl(160_100%_45%/0.3)]'
                      : 'bg-transparent text-muted-foreground border-border hover:border-accent/40 hover:text-foreground'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
            {/* Search */}
            <div className="relative ml-auto w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Поиск новостей..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-muted border border-white/10 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-accent/50 transition-colors"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section ref={gridRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-xl bg-card border border-border h-80 animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-24">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Search className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Новостей не найдено</h3>
            <p className="text-muted-foreground">Попробуйте изменить фильтры или поисковый запрос</p>
          </div>
        )}

        {/* Featured news */}
        {!isLoading && featured && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={gridInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="mb-10"
          >
            <Link to={`/news/${featured.guid}`} className="group block">
              <div className="relative overflow-hidden rounded-2xl border border-border bg-card card-glow">
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  <div className="relative h-64 lg:h-auto overflow-hidden">
                    <img
                      src={featured.cover_image || FALLBACK_IMAGES[0]}
                      alt={featured.title ?? 'Новость'}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.style.display = 'none'
                        e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg,hsl(var(--muted)),hsl(var(--accent)/0.2))'
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-card/60 lg:block hidden" />
                  </div>
                  <div className="p-8 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border" style={{ fontFamily: 'var(--font-heading)' }}>
                        <Tag className="w-3 h-3" />
                        Главное
                      </span>
                      {featured.category && (
                        <span className={cn('inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border', getCategoryColor(featured.category))}>
                          {featured.category}
                        </span>
                      )}
                    </div>
                    <h2
                      className="text-2xl lg:text-3xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors leading-tight"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {featured.title ?? '—'}
                    </h2>
                    <p className="text-muted-foreground mb-6 line-clamp-3 leading-relaxed">
                      {featured.excerpt ?? ''}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {formatDate(featured.published_date)}
                      </div>
                      <span className="flex items-center gap-1.5 text-accent text-sm font-medium group-hover:gap-2.5 transition-all">
                        Читать далее <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        )}

        {/* News grid */}
        {!isLoading && rest.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rest.map((item, idx) => (
              <motion.div
                key={item.guid}
                initial={{ opacity: 0, y: 24 }}
                animate={gridInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, ease: 'easeOut', delay: (idx % 6) * 0.1 }}
              >
                <Link to={`/news/${item.guid}`} className="group block h-full">
                  <Card className="overflow-hidden h-full card-glow border-border bg-card flex flex-col">
                    <div className="relative overflow-hidden h-48">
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
                        className="text-base font-bold text-foreground mb-2 line-clamp-2 group-hover:text-accent transition-colors leading-snug"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {item.title ?? '—'}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1 leading-relaxed">
                        {item.excerpt ?? ''}
                      </p>
                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(item.published_date)}
                        </div>
                        <span className="flex items-center gap-1 text-accent text-xs font-medium group-hover:gap-1.5 transition-all">
                          Читать <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
