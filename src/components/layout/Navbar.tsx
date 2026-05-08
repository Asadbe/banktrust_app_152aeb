import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Shield, Menu, X, TrendingUp } from 'lucide-react';
import { useApiQuery } from '@/hooks/useApi';
import { extractList } from '@/lib/apiUtils';

interface CurrencyRate {
  guid: string;
  currency_code: string;
  buy_rate: number;
  sell_rate: number;
}

const navLinks = [
  { label: 'Главная', href: '/' },
  { label: 'О банке', href: '/about' },
  { label: 'Продукты', href: '/products' },
  { label: 'Онлайн-банкинг', href: '/online-banking' },
  { label: 'Отделения', href: '/branches' },
  { label: 'Новости', href: '/news' },
  { label: 'Контакты', href: '/contacts' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const { data: ratesData } = useApiQuery<unknown>(
    ['currency_rates_nav'],
    '/v2/items/currency_rates',
    {},
    { staleTime: 1000 * 60 * 5 }
  );
  const rates = extractList<CurrencyRate>(ratesData);
  const usd = rates.find((r) => r.currency_code === 'USD');
  const eur = rates.find((r) => r.currency_code === 'EUR');

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-background/90 backdrop-blur-xl border-b border-white/5 shadow-lg'
          : 'bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-logo-yellow flex items-center justify-center transition-all duration-200 group-hover:shadow-[0_0_16px_rgba(255,204,0,0.6)]">
              <Shield className="w-4 h-4 text-gray-900" />
            </div>
            <span
              className="text-xl font-bold text-logo-yellow"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              BankTrust
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  pathname === link.href
                    ? 'text-accent bg-accent/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Currency mini widget */}
            {(usd || eur) && (
              <div className="hidden xl:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-white/5 border border-white/7 text-xs">
                <TrendingUp className="w-3 h-3 text-accent flex-shrink-0" />
                {usd && (
                  <span className="text-muted-foreground">
                    USD{' '}
                    <span className="text-foreground font-medium">
                      {usd.buy_rate?.toFixed(2)}
                    </span>
                  </span>
                )}
                {usd && eur && <span className="text-white/20">|</span>}
                {eur && (
                  <span className="text-muted-foreground">
                    EUR{' '}
                    <span className="text-foreground font-medium">
                      {eur.buy_rate?.toFixed(2)}
                    </span>
                  </span>
                )}
              </div>
            )}

            <Link
              to="/online-banking"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-foreground text-sm font-semibold btn-glow transition-all duration-200 hover:opacity-90"
            >
              Войти в банк
            </Link>

            {/* Mobile hamburger */}
            <button
              className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Меню"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-background/97 backdrop-blur-xl border-b border-white/7 shadow-2xl">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  'px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200',
                  pathname === link.href
                    ? 'text-accent bg-accent/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/online-banking"
              className="mt-2 w-full flex items-center justify-center px-4 py-3 rounded-lg bg-accent text-accent-foreground text-sm font-semibold btn-glow"
            >
              Войти в банк
            </Link>
            {/* Currency in mobile */}
            {(usd || eur) && (
              <div className="flex items-center gap-3 px-4 py-2 mt-1 text-xs text-muted-foreground">
                <TrendingUp className="w-3 h-3 text-accent" />
                {usd && <span>USD {usd.buy_rate?.toFixed(2)}</span>}
                {eur && <span>EUR {eur.buy_rate?.toFixed(2)}</span>}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
