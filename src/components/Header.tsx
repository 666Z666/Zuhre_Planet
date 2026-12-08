/**
 * Zühre Planet V3.1 - Cinematic Header
 * 
 * Anamorphic, thin, and sensual header design with "Foggy Glass" effect.
 */

import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useRef, useState } from 'react';
import { ROUTES, getDashboardRouteByRole } from '@/constants/routes';
import { ThemeIcon } from './ui/ThemeIcon';
import { LanguageSwitcher } from './ui/LanguageSwitcher';
import { useLanguage } from '@/contexts/LanguageContext';
import { Logo } from '@/components/brand/Logo';

const isNavItemActive = (location: string, path: string) =>
  location === path || (path === ROUTES.REGIONS && location.startsWith(`${ROUTES.REGIONS}/`));

export function Header() {
  const [location] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const closeMenuOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setMobileMenuOpen(false);
      menuToggleRef.current?.focus();
    };

    document.addEventListener('keydown', closeMenuOnEscape);
    return () => document.removeEventListener('keydown', closeMenuOnEscape);
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    window.requestAnimationFrame(() => document.getElementById('main-content')?.focus());
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] flex justify-center pointer-events-none">
      <motion.header 
        initial={prefersReducedMotion ? false : { y: -100 }}
        animate={{ y: 0 }}
        transition={prefersReducedMotion ? { duration: 0.01 } : { type: "spring", stiffness: 100, damping: 20 }}
        className="w-full pointer-events-auto backdrop-blur-[32px] border-b border-border/60 bg-background/85 shadow-[0_4px_30px_rgba(4,20,15,0.25)]"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 md:px-8 h-16 sm:h-20 md:h-24">

          {/* Logo — src/config/brand.ts + src/components/brand/Logo.tsx */}
          <Link href={ROUTES.HOME} aria-label="Zühre Planet ana sayfa">
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
              className="cursor-pointer flex items-center group"
            >
              <Logo size={56} showTagline className="max-sm:[&_.text-brand-wordmark]:text-[0.95rem] max-sm:[&_img]:size-9" />
            </motion.div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Ana gezinme" className="hidden lg:flex items-center gap-1 xl:gap-2">
            {[
              { name: 'Ana Sayfa', path: ROUTES.HOME, icon: 'home' as const },
              { name: 'Bölgeler', path: ROUTES.REGIONS, icon: 'map' as const },
              { name: 'İlanlar', path: ROUTES.CATALOG, icon: 'star' as const },
            ].map((item) => (
               <Link key={item.name} href={item.path} aria-current={isNavItemActive(location, item.path) ? 'page' : undefined}>
                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  className={`relative flex items-center gap-1.5 cursor-pointer group px-3 py-2 rounded-xl transition-all duration-300
                    ${isNavItemActive(location, item.path) ? 'bg-foreground/10 text-foreground' : 'text-foreground/50 hover:text-foreground hover:bg-foreground/5'}`}
                >
                  {item.icon && <ThemeIcon type={item.icon} size={13} className={'special' in item && item.special ? 'text-secondary' : 'text-primary/70'} />}
                  <span className={`text-[11px] font-bold uppercase tracking-[0.15em] transition-colors
                    ${'special' in item && item.special ? 'text-secondary' : ''}`}>
                    {item.name}
                  </span>
                </motion.div>
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
            <LanguageSwitcher />
            <div className="hidden lg:flex items-center gap-6 border-l border-border pl-6">
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <Link href={getDashboardRouteByRole(user?.role)}>
                    <motion.div 
                      whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
                      className="flex items-center gap-3 px-6 py-3 rounded-full bg-foreground/5 border border-border hover:border-primary/50 transition-all cursor-pointer backdrop-blur-md"
                    >
                      <ThemeIcon type="user" size={16} className="text-primary" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground italic">
                        {user?.role === 'admin' ? 'KOMUTAN' : (user?.role === 'escort' ? 'PARTNER' : 'ÜYE')}
                      </span>
                    </motion.div>
                  </Link>
                </div>
              ) : (
                <Link href={ROUTES.LOGIN}>
                  <motion.span
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.05, boxShadow: '0 0 20px rgba(var(--primary-rgb), 0.4)' }}
                    className="inline-flex items-center justify-center bg-primary text-primary-foreground px-10 py-3.5 rounded-full font-black text-[10px] uppercase tracking-[0.3em] italic shadow-2xl transition-all"
                  >
                    {t('common.login')}
                  </motion.span>
                </Link>
              )}
            </div>

            {/* Mobile Toggle */}
            <button 
              ref={menuToggleRef}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="lg:hidden p-2.5 sm:p-3 bg-foreground/5 rounded-2xl border border-border text-primary hover:bg-foreground/10 transition-colors"
              aria-label={mobileMenuOpen ? "Menüyü Kapat" : "Menüyü Aç"}
              aria-controls={mobileMenuOpen ? "mobile-navigation-panel" : undefined}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              id="mobile-navigation-panel"
              initial={prefersReducedMotion ? false : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
              className="fixed top-16 sm:top-20 left-3 right-3 max-h-[calc(100vh-5rem)] overflow-y-auto border border-primary/30 p-6 sm:p-8 flex flex-col gap-6 lg:hidden shadow-[0_25px_70px_rgba(0,0,0,0.95)] bg-[#050c09]/95 backdrop-blur-3xl rounded-3xl z-[110]"
            >
              <nav aria-label="Mobil gezinme" className="flex flex-col gap-2">
                {[
                  { name: 'Ana Sayfa', path: ROUTES.HOME, icon: 'home' as const },
                  { name: 'Şehirler', path: ROUTES.REGIONS, icon: 'map' as const },
                  { name: 'İlanlar', path: ROUTES.CATALOG, icon: 'star' as const },
                ].map((item) => (
                  <Link key={item.path} href={item.path} onClick={closeMobileMenu} aria-current={isNavItemActive(location, item.path) ? 'page' : undefined}>
                    <span 
                      className={`text-sm sm:text-base flex items-center gap-3.5 font-bold uppercase tracking-widest transition-colors py-2.5 px-3 rounded-xl hover:bg-white/5 cursor-pointer
                        ${isNavItemActive(location, item.path) ? 'text-primary bg-primary/10' : ('color' in item && item.color ? item.color : 'text-foreground/80')}`}
                    >
                      <ThemeIcon type={item.icon} size={18} /> {item.name}
                    </span>
                  </Link>
                ))}
              </nav>

              <div className="h-px bg-foreground/10 w-full" />
              
              {!isAuthenticated ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link href={ROUTES.LOGIN} onClick={closeMobileMenu}>
                    <span
                      className="w-full inline-flex items-center justify-center bg-primary text-primary-foreground py-4 rounded-2xl font-black text-xs uppercase tracking-[0.25em] italic shadow-xl shadow-primary/20"
                    >
                      GİRİŞ YAP
                    </span>
                  </Link>
                  <Link href={ROUTES.REGISTER_CLIENT} onClick={closeMobileMenu}>
                    <span
                      className="w-full inline-flex items-center justify-center bg-white/5 border border-white/15 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-[0.25em] italic hover:bg-white/10 transition-colors"
                    >
                      KAYIT OL
                    </span>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <Link href={getDashboardRouteByRole(user?.role)} onClick={closeMobileMenu}>
                    <span className="w-full inline-flex items-center justify-center bg-foreground/5 border border-border text-foreground py-4 rounded-2xl font-black text-xs uppercase tracking-widest italic">
                       PANELİM
                    </span>
                  </Link>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </div>
  );
}
