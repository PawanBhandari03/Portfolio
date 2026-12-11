import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReplicaHero from './components/ReplicaHero';
import AboutBento from './components/AboutBento';
import Skills from './components/Skills';
import FeaturedProjects from './components/FeaturedProjects';
import ExploreFooter from './components/ExploreFooter';
import AchievementsPage from './components/AchievementsPage';
import MyLinksPage from './components/MyLinksPage';
import GuestbookPage from './components/GuestbookPage';
import BlogsPage from './components/BlogsPage';
import InteractiveDotGrid from './components/InteractiveDotGrid';
import Cursor from './components/Cursor';
import logoImg from './assets/logo.png';

type Page = 'home' | 'achievements' | 'mylinks' | 'guestbook' | 'blogs';

// Reads the current page from the URL on first load, so a direct link
// like /blog or /blog/speed-demon-2026 opens straight into the Blogs
// section instead of always landing on the home page.
function pageFromPath(pathname: string): Page {
  if (pathname.startsWith('/blog')) return 'blogs';
  if (pathname.startsWith('/achievements')) return 'achievements';
  return 'home';
}

const HOME_DESCRIPTION = 'Pawan Bhandari (Pawan Singh Bhandari), Full Stack Developer from Pune. Java, Spring Boot and React projects, 5x hackathon winner, blog and ways to get in touch.';
const PAGE_META: Partial<Record<Page, { title: string; description: string }>> = {
  home: { title: 'Pawan Bhandari | Full Stack Developer, Pune', description: HOME_DESCRIPTION },
  achievements: { title: 'Achievements | Pawan Bhandari', description: 'Hackathon wins and certifications of Pawan Bhandari: Best Solution at Techathon 3.0 and Pandora, winner of the Presage SmartSpectra SDK Challenge, 2nd place at the DataOps Innovation Hackathon 2026, 3rd place at DogFood 2026 and Top 11 at RIFT 2026.' },
  blogs: { title: 'Blog | Pawan Bhandari', description: 'Build logs and hackathon write-ups by Pawan Bhandari, a full stack developer from Pune.' },
  guestbook: { title: 'Guestbook | Pawan Bhandari', description: HOME_DESCRIPTION },
  mylinks: { title: 'Contact | Pawan Bhandari', description: HOME_DESCRIPTION }
};

const LINK_ON ='text-slate-900 dark:text-white hover:text-[#8B5CF6] dark:hover:text-[#8B5CF6]';
const LINK_OFF = 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';

function App() {
  // Light is the default look; visitors can switch to dark with the toggle.
  const [isDark, setIsDark] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>(() => pageFromPath(window.location.pathname));
  const [navScrolled, setNavScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const lastScrollY = useRef(0);
  const [themeToggleRotated, setThemeToggleRotated] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const closeMenu = () => setIsMobileMenuOpen(false);

  // Keep the page in sync with the browser's back/forward buttons.
  useEffect(() => {
    const onPopState = () => setCurrentPage(pageFromPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const goHome = () => {
    setCurrentPage('home');
    if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
  };
  const goBlogs = () => {
    setCurrentPage('blogs');
    if (window.location.pathname !== '/blog') window.history.pushState({}, '', '/blog');
  };
  const goAchievements = () => {
    setCurrentPage('achievements');
    if (window.location.pathname !== '/achievements') window.history.pushState({}, '', '/achievements');
  };
  // ExploreFooter's nav buttons go through here so achievements/home get a
  // real URL too, same as the navbar links do.
  const navigate = (page: Page) => {
    if (page === 'home') goHome();
    else if (page === 'achievements') goAchievements();
    else if (page === 'blogs') goBlogs();
    else setCurrentPage(page);
  };



  // Section links (Projects, Skills, Let's talk) live on the home page. From any other
  // page they take you home first, then scroll to the section once it has rendered.
  const pendingScroll = useRef<string | null>(null);
  useEffect(() => {
    if (currentPage !== 'home' || !pendingScroll.current) return;
    const id = pendingScroll.current;
    pendingScroll.current = null;
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }), 0);
  }, [currentPage]);

  const sectionLink = (id: string, afterClick?: () => void) => (e: React.MouseEvent) => {
    afterClick?.();
    if (currentPage === 'home') return; // normal anchor jump on the home page
    e.preventDefault();
    pendingScroll.current = id;
    goHome();
  };
  const homeLink = (afterClick?: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    afterClick?.();
    if (currentPage !== 'home') goHome();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const pageLink = (go: () => void, afterClick?: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    afterClick?.();
    go();
    window.scrollTo(0, 0);
  };

  // Per-page title, description and canonical link, so search engines see each page separately.
  // Blog posts set their own title, so only the /blog list page is handled here.
  useEffect(() => {
    const path = window.location.pathname;
    const meta = PAGE_META[currentPage];
    if (meta && !(currentPage === 'blogs' && path !== '/blog')) {
      document.title = meta.title;
      document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
    }
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://www.pawanbhandari.cv${path === '/' ? '/' : path.replace(/\/$/, '')}`);
  }, [currentPage]);

  // Toggle .dark class on <html> — this is what Tailwind's dark: variant responds to
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    // Keep the phone browser bar colour in step with the theme.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#0d0d1a' : '#f8f7ff');
  }, [isDark]);

  // Navbar scroll effect — hide when scrolling down, reveal when scrolling up
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollY.current;
      setNavScrolled(y > 20);
      if (isMobileMenuOpen || y < 80 || delta < -4) {
        setNavHidden(false);
      } else if (delta > 8) {
        setNavHidden(true);
      }
      lastScrollY.current = y;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobileMenuOpen]);

  const handleThemeToggle = () => {
    setIsDark(!isDark);
    setThemeToggleRotated(prev => !prev);
  };

  return (
    <div className="bg-transparent min-h-screen text-slate-900 dark:text-white font-sans relative flex flex-col transition-colors duration-500">



      {/* Interactive dot grid background */}
      <InteractiveDotGrid />

      {/* Custom Cursor */}
      <Cursor />

      {/* ═══════ STICKY NAVBAR ═══════ */}
      <nav className={`navbar-glass fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-6 lg:px-10${navScrolled ? ' scrolled' : ''}${navHidden ? ' nav-hidden' : ''}`}>
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between">

          {/* Left: Logo/Name */}
          <div 
            className="flex items-center select-none"
            role="button"
            onClick={() => {
              if (currentPage !== 'home') goHome();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <img src={logoImg} alt="Pawan Bhandari" width={44} height={44} className="w-10 h-10 md:w-11 md:h-11 rounded-full shadow-lg shadow-purple-500/20 transition-transform duration-300 hover:scale-105" />
            <div className="flex flex-col justify-center ml-3 leading-none">
              <span className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight">PB</span>
              <span className="flex items-center gap-1 mt-0.5 md:mt-1">
                <span className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-[#0ea5e9]"></span>
                <span className="text-[8px] md:text-[10px] font-bold tracking-[0.2em] text-slate-500 uppercase">Portfolio</span>
              </span>
            </div>
          </div>

          {/* Nav links + hamburger: on every page */}
          <>
            <div className="hidden md:flex items-center gap-8">
              <a href="#" onClick={homeLink()} className={`nav-link whitespace-nowrap text-sm font-semibold tracking-wide transition-colors ${currentPage === 'home' ? LINK_ON : LINK_OFF}`}>
                Home
              </a>
              <a href="#projects" onClick={sectionLink('projects')} className={`nav-link whitespace-nowrap text-sm font-semibold tracking-wide transition-colors ${LINK_OFF}`}>
                Projects
              </a>
              <a href="#skills" onClick={sectionLink('skills')} className={`nav-link whitespace-nowrap text-sm font-semibold tracking-wide transition-colors ${LINK_OFF}`}>
                Skills
              </a>
              <a href="/achievements" onClick={pageLink(goAchievements)} className={`nav-link whitespace-nowrap text-sm font-semibold tracking-wide transition-colors ${currentPage === 'achievements' ? LINK_ON : LINK_OFF}`}>
                Achievements
              </a>
              <a href="/blog" onClick={pageLink(goBlogs)} className={`nav-link whitespace-nowrap text-sm font-semibold tracking-wide transition-colors ${currentPage === 'blogs' ? LINK_ON : LINK_OFF}`}>
                Blogs
              </a>
              <a
                href="#other"
                onClick={sectionLink('other')}
                className="whitespace-nowrap px-4 py-2 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-semibold tracking-wide transition-all duration-300 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:-translate-y-0.5"
              >
                Let's talk
              </a>
            </div>

            {/* Hamburger Icon (Mobile) */}
            <button
              className="md:hidden flex items-center justify-center p-2 text-slate-900 dark:text-white"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open Mobile Menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-7 h-7">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
          </>

          {/* Theme toggle: always available, on every page, not just home */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleThemeToggle}
              className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-all cursor-pointer"
              aria-label="Toggle Theme"
            >
              <span className={`theme-toggle-icon${themeToggleRotated ? ' rotating' : ''}`}>
                {isDark ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-amber-500">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                  </svg>
                )}
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* ═══════ MOBILE MENU DRAWER ═══════ */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              className="fixed top-0 right-0 bottom-0 z-[101] w-[80%] max-w-[320px] flex flex-col bg-white dark:bg-[#0d1117] shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-white/10">
                <span className="text-sm font-bold tracking-widest uppercase text-slate-500 dark:text-slate-400">Menu</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 -mr-2 rounded-lg text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                  aria-label="Close Menu"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex flex-col py-4 px-3 gap-1">
                <a href="#" onClick={homeLink(closeMenu)} className="px-3 py-3 rounded-xl text-base font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[#8B5CF6] transition-colors">Home</a>
                <a href="#projects" onClick={sectionLink('projects', closeMenu)} className="px-3 py-3 rounded-xl text-base font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[#8B5CF6] transition-colors">Projects</a>
                <a href="#skills" onClick={sectionLink('skills', closeMenu)} className="px-3 py-3 rounded-xl text-base font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[#8B5CF6] transition-colors">Skills</a>
                <a href="/achievements" onClick={pageLink(goAchievements, closeMenu)} className="px-3 py-3 rounded-xl text-base font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[#8B5CF6] transition-colors">Achievements</a>
                <a href="/blog" onClick={pageLink(goBlogs, closeMenu)} className="px-3 py-3 rounded-xl text-base font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[#8B5CF6] transition-colors">Blogs</a>
              </div>

              <div className="mt-auto p-4 border-t border-slate-200 dark:border-white/10">
                <a
                  href="#other"
                  onClick={sectionLink('other', closeMenu)}
                  className="block text-center px-4 py-3 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-base font-semibold transition-colors"
                >
                  Let's talk
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ═══════ PAGE CONTENT ═══════ */}
      <main className="pt-16">
        {currentPage === 'home' && (
          <>
            <ReplicaHero />
            <AboutBento />
            <FeaturedProjects />
            <Skills />
            <ExploreFooter onNavigate={navigate} />
          </>
        )}
        
        {currentPage === 'achievements' && (
          <AchievementsPage onBack={() => {
              goHome();
              setTimeout(() => {
                document.getElementById('other')?.scrollIntoView({ behavior: 'instant' });
              }, 0);
          }} />
        )}

        {currentPage === 'mylinks' && (
          <MyLinksPage onBack={() => {
              goHome();
              setTimeout(() => {
                document.getElementById('other')?.scrollIntoView({ behavior: 'instant' });
              }, 0);
          }} />
        )}

        {currentPage === 'guestbook' && (
          <GuestbookPage onBack={() => {
              goHome();
              setTimeout(() => {
                document.getElementById('other')?.scrollIntoView({ behavior: 'instant' });
              }, 0);
          }} />
        )}

        {currentPage === 'blogs' && (
          <BlogsPage onBack={() => {
              goHome();
              window.scrollTo(0, 0);
          }} />
        )}
      </main>

    </div>
  );
}

export default App;
