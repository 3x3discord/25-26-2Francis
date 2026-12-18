import { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { DownloadPhotosButton } from './DownloadPhotosButton';

export type NavTabId =
  | 'home'
  | 'our-story'
  | 'chapters'
  | 'reading-list'
  | 'house-spirit'
  | 'members'
  | 'teachers'
  | 'hall-of-fame'
  | 'pictures';

interface HeaderProps {
  activeNav: NavTabId;
  bookmarkCount?: number;
  onSelectNav: (tab: NavTabId) => void;
  onOpenAddMemory: () => void;
}

const NAV_ITEMS: Array<{ id: NavTabId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'our-story', label: 'Our Story' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'reading-list', label: 'My Reading List' },
  { id: 'house-spirit', label: 'House Spirit' },
  { id: 'members', label: 'Members' },
  { id: 'teachers', label: 'Teachers' },
  { id: 'hall-of-fame', label: 'Hall Of Fame' },
  { id: 'pictures', label: 'Pictures' },
];

export function Header({
  activeNav,
  bookmarkCount = 0,
  onSelectNav,
  onOpenAddMemory,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: NavTabId) => {
    setMobileMenuOpen(false);
    onSelectNav(id);
  };

  return (
    <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur-sm border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-serif text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
        >
          Chronicle 25–26
        </button>

        {/* Zone 2: Single-line Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-3 xl:gap-5 text-[12.5px] xl:text-[13px] font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            const showCount = item.id === 'reading-list' && bookmarkCount > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-xs ${
                  isActive
                    ? 'text-ink border-azure font-semibold'
                    : 'text-ink-muted border-transparent hover:text-ink hover:border-hairline'
                }`}
              >
                <span>{item.label}</span>
                {showCount && (
                  <span className="ml-1 font-mono text-[11px] text-azure tabular-nums">
                    ({bookmarkCount})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions (+ mobile menu trigger on <lg) */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <DownloadPhotosButton />

          <a
            href="/project-code.zip"
            download="chronicle-25-26.zip"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-ink bg-limestone/80 hover:bg-limestone border border-hairline transition-colors whitespace-nowrap shrink-0 cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
            title="Download full project code as ZIP"
          >
            <Download className="w-3.5 h-3.5 text-azure" />
            <span>Code ZIP</span>
          </a>

          <button
            type="button"
            onClick={onOpenAddMemory}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-on-accent bg-lapis hover:bg-lapis-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-lapis"
          >
            Add Memory
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 text-ink-muted hover:text-ink border border-hairline rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-hairline bg-paper px-6 py-4 grid grid-cols-2 gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            const showCount = item.id === 'reading-list' && bookmarkCount > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-2.5 text-left text-xs font-medium rounded-sm border transition-colors whitespace-nowrap truncate cursor-pointer ${
                  isActive
                    ? 'bg-limestone border-azure text-ink font-semibold'
                    : 'bg-limestone/40 border-hairline text-ink-muted hover:text-ink'
                }`}
              >
                <span>{item.label}</span>
                {showCount && (
                  <span className="ml-1 font-mono text-[11px] text-azure tabular-nums">
                    ({bookmarkCount})
                  </span>
                )}
              </button>
            );
          })}
          <div className="col-span-2 mt-2 flex flex-col gap-2">
            <DownloadPhotosButton className="w-full justify-center" />
            <a
              href="/project-code.zip"
              download="chronicle-25-26.zip"
              className="w-full px-3 py-2.5 flex items-center justify-center gap-2 text-xs font-medium rounded-sm border border-hairline bg-limestone/60 hover:bg-limestone text-ink transition-colors"
            >
              <Download className="w-4 h-4 text-azure" />
              <span>Download Project Code (.zip)</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
