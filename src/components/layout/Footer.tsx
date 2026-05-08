import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Globe, Mail, Phone, MapPin, TrendingUp } from 'lucide-react';
import { useApiQuery } from '@/hooks/useApi';
import { extractList } from '@/lib/apiUtils';

interface CurrencyRate {
  guid: string;
  currency_code: string;
  currency_name: string;
  buy_rate: number;
  sell_rate: number;
}

const footerLinks = {
  bank: [
    { label: 'О банке', href: '/about' },
    { label: 'Новости', href: '/news' },
    { label: 'Отделения', href: '/branches' },
    { label: 'Контакты', href: '/contacts' },
  ],
  products: [
    { label: 'Кредиты', href: '/products' },
    { label: 'Вклады', href: '/products' },
    { label: 'Карты', href: '/products' },
    { label: 'Бизнес', href: '/products' },
  ],
  support: [
    { label: 'Онлайн-банкинг', href: '/online-banking' },
    { label: 'Часто задаваемые вопросы', href: '/contacts' },
    { label: 'Горячая линия', href: '/contacts' },
    { label: 'Обратная связь', href: '/contacts' },
  ],
};

export default function Footer() {
  const { data: ratesData } = useApiQuery<unknown>(
    ['currency_rates_footer'],
    '/v2/items/currency_rates',
    {},
    { staleTime: 1000 * 60 * 5 }
  );
  const rates = extractList<CurrencyRate>(ratesData).slice(0, 4);

  return (
    <footer className="bg-card border-t border-white/7 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/7">
          {/* Brand column */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4 group">
              <div className="w-8 h-8 rounded-lg bg-logo-yellow flex items-center justify-center transition-all duration-200 group-hover:shadow-[0_0_16px_rgba(255,204,0,0.5)]">
                <Shield className="w-4 h-4 text-gray-900" />
              </div>
              <span
                className="text-xl font-bold text-logo-yellow"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                BankTrust
              </span>
            </Link>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              Надёжный финансовый партнёр с 1998 года. Лицензия ЦБ РФ № 3271.
            </p>
            {/* Contacts */}
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <a href="tel:88001234567" className="flex items-center gap-2 hover:text-accent transition-colors">
                <Phone className="w-4 h-4 flex-shrink-0" />
                8-800-123-45-67 (бесплатно)
              </a>
              <a href="mailto:info@banktrust.ru" className="flex items-center gap-2 hover:text-accent transition-colors">
                <Mail className="w-4 h-4 flex-shrink-0" />
                info@banktrust.ru
              </a>
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                Москва, ул. Финансовая, 1
              </span>
            </div>
          </div>

          {/* О банке */}
          <div>
            <h4
              className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              О банке
            </h4>
            <ul className="flex flex-col gap-2">
              {footerLinks.bank.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Продукты */}
          <div>
            <h4
              className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Продукты
            </h4>
            <ul className="flex flex-col gap-2">
              {footerLinks.products.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Поддержка + курсы */}
          <div>
            <h4
              className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Поддержка
            </h4>
            <ul className="flex flex-col gap-2 mb-6">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Mini currency widget */}
            {rates.length > 0 && (
              <div className="rounded-lg border border-white/7 bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 mb-2">
                  <TrendingUp className="w-3 h-3 text-accent" />
                  <span className="text-xs font-semibold text-foreground uppercase tracking-wider" style={{ fontFamily: 'var(--font-heading)' }}>Курсы валют</span>
                </div>
                <div className="flex flex-col gap-1">
                  {rates.map((r) => (
                    <div key={r.guid} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{r.currency_code}</span>
                      <span className="text-foreground">
                        {r.buy_rate?.toFixed(2)} / {r.sell_rate?.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8">
          <p className="text-xs text-muted-foreground">
            © 2025 BankTrust. Все права защищены. Лицензия ЦБ РФ № 3271.
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <a href="https://t.me/banktrust" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-accent transition-colors">
              <Globe className="w-3.5 h-3.5" />
              Telegram
            </a>
            <a href="https://vk.com/banktrust" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-accent transition-colors">
              <Globe className="w-3.5 h-3.5" />
              ВКонтакте
            </a>
            <a href="https://youtube.com/@banktrust" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-accent transition-colors">
              <Globe className="w-3.5 h-3.5" />
              YouTube
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
