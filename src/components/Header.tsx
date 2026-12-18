import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Menu01Icon, Cancel01Icon } from "hugeicons-react";
import HiveLogo from "@/components/hive/HiveLogo";

// Desktop menu links: a gold pill sweeps in from the left and the link lifts slightly on hover.
const navLink =
  "group relative inline-flex items-center overflow-hidden rounded-full px-4 py-2 text-base font-medium text-muted-foreground transition-[color,transform] duration-300 ease-out hover:-translate-y-0.5 hover:text-accent-foreground active:translate-y-0 focus-visible:-translate-y-0.5 focus-visible:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transform-none";
const navFill =
  "absolute inset-0 origin-left scale-x-0 rounded-full bg-accent transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // Close the mobile menu on Escape or a click/tap outside the header
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setIsMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [isMenuOpen]);
  const navItems = [
    { label: "Home", href: "/", isInternal: true },
    { label: "About", href: "/about", isInternal: true },
    { label: "Blog", href: "/blog", isInternal: true },
    { label: "Contact us", href: "/contact", isInternal: true },
  ];

  return (
    <header ref={headerRef} className="fixed top-0 left-0 right-0 z-50 pt-5">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 px-6 bg-background/80 backdrop-blur-md border border-border/50 rounded-[20px] shadow-sm">
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <HiveLogo className="h-8 text-foreground" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navItems.map((item) =>
            item.isInternal ? (
              <Link
                key={item.label}
                to={item.href}
                className={navLink}
              >
                <span aria-hidden="true" className={navFill} />
                <span className="relative">{item.label}</span>
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                className={navLink}
              >
                <span aria-hidden="true" className={navFill} />
                <span className="relative">{item.label}</span>
              </a>
            )
          )}
        </nav>

        <div className="hidden md:flex">
          <Link
            to="/chat"
            className="inline-flex items-center justify-center rounded-full bg-accent text-accent-foreground hover:bg-accent/90 px-5 h-10 text-sm font-medium transition-colors"
          >
            Start a chat
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMenuOpen ? <Cancel01Icon size={24} /> : <Menu01Icon size={24} />}
        </button>
        </div>
      </div>
      {/* Mobile Menu */}
      {isMenuOpen && (
        <div id="mobile-menu" className="md:hidden mt-2 mx-4">
          <nav aria-label="Mobile" className="bg-background/95 backdrop-blur-md border border-border/50 rounded-[16px] px-4 py-4 flex flex-col gap-1 shadow-lg">
            {navItems.map((item) =>
              item.isInternal ? (
                <Link
                  key={item.label}
                  to={item.href}
                  className="text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors py-3 px-3 rounded-xl"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors py-3 px-3 rounded-xl"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </a>
              )
            )}
            <div className="pt-2 mt-1 border-t border-border/50">
              <Link
                to="/chat"
                onClick={() => setIsMenuOpen(false)}
                className="w-full inline-flex items-center justify-center rounded-full bg-accent text-accent-foreground hover:bg-accent/90 px-5 h-11 text-base font-medium transition-colors"
              >
                Start a chat
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
