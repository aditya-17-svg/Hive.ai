import { Link } from "react-router-dom";
import HiveLogo from "@/components/hive/HiveLogo";
const Footer = () => {
  const navLinks = [{
    label: "About",
    href: "/about"
  }, {
    label: "Blog",
    href: "/blog"
  }, {
    label: "Contact us",
    href: "/contact"
  }];
  // Brand marks drawn inline: the icon set has no X logo.
  const socialLinks = [{
    label: "YouTube",
    href: "https://www.youtube.com",
    path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"
  }, {
    label: "X",
    href: "https://x.com",
    path: "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z"
  }, {
    label: "LinkedIn",
    href: "https://www.linkedin.com",
    path: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"
  }];
  return <footer className="py-6 bg-background">
      <div className="container mx-auto px-4">
        <div className="bg-secondary/50 rounded-[24px] px-6 md:px-8 pt-12 pb-6 lg:px-12">
        {/* Top Section */}
        <div className="flex flex-col lg:flex-row lg:justify-between gap-8 lg:gap-12 mb-12 lg:mb-16">
          {/* Logo - Left */}
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center">
              <HiveLogo className="h-8 text-foreground" />
            </Link>
          </div>

          {/* Navigation Links - Right */}
          <div className="lg:flex-shrink-0">
            <ul className="flex flex-row flex-wrap gap-x-6 gap-y-2 lg:flex-col lg:space-y-3 lg:gap-0">
              {navLinks.map(link => <li key={link.label}>
                  <Link to={link.href} className="text-[15px] text-foreground hover:text-foreground/70 transition-colors">
                    {link.label}
                  </Link>
                </li>)}
            </ul>
            <ul className="flex items-center gap-4 mt-5">
              {socialLinks.map(link => <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.label} className="block text-foreground hover:text-accent-strong hover:-translate-y-0.5 transition-all duration-200">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
                      <path d={link.path} />
                    </svg>
                  </a>
                </li>)}
            </ul>
          </div>
        </div>

        {/* Made with love */}
        <p className="text-[13px] text-foreground tracking-wide mb-8">
          Made with love in San Francisco ❤️
        </p>

        {/* Divider */}
        <div className="border-t border-border pt-6">
          {/* Bottom Row */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="text-[13px] sm:text-[14px] text-foreground">
              © 2026 Hive. All rights reserved.
            </p>
          </div>
        </div>
        </div>
      </div>
    </footer>;
};
export default Footer;