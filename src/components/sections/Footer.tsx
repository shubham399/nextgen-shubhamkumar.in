import { Icon } from "@iconify/react";
import type { Social, Nav, Me } from "@/types";
import { FOOTER_NAV_LINKS } from "@/lib/navigation";
import { UTMLink } from "../ui/UTMLink";

interface FooterProps {
  socials: Social[];
  nav: Nav;
  me: Me;
}

export default function Footer({ me, socials, nav }: FooterProps) {
  return (
    <footer className="bg-surface-container-low">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-10">
          {/* Brand */}
          <div>
            <p className="mb-2 font-headline text-base font-bold tracking-tight text-on-surface">
              {me.name}
            </p>
            <p className="font-body text-xs text-on-surface-variant leading-relaxed">
              {nav.footer_note || "Building high-performance backend systems that scale."}
            </p>
          </div>

          {/* Nav links */}
          <div>
            <p className="font-label text-xs font-semibold tracking-widest uppercase text-on-surface-variant mb-4">
              Navigation
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {FOOTER_NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors w-fit"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* Social + CTA */}
          <div>
            <p className="font-label text-xs font-semibold tracking-widest uppercase text-on-surface-variant mb-4">
              Connect
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
              {socials.map((social) => (
                <UTMLink
                  key={social.name}
                  href={social.href}
                  aria-label={social.name}
                  className="interactive-surface flex h-11 w-11 items-center justify-center rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-primary"
                >
                  <Icon icon={social.icon} width={16} aria-hidden="true" />
                  <span className="sr-only">{social.name}</span>
                </UTMLink>
              ))}
            </div>
            <UTMLink
              href={nav.resume}
              className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors inline-flex items-center gap-1.5"
            >
              <Icon icon="ion:document-outline" width={14} />
              Download resume
            </UTMLink>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-body text-xs text-on-surface-variant">
            © {new Date().getFullYear()} {me.name}. All rights reserved.
          </p>
          <p className="font-body text-xs text-on-surface-variant flex items-center gap-1">
            Built with Next.js & Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}
