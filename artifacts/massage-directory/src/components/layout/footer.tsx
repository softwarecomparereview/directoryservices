import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

const MELB_SUBURBS = [
  { href: "/melbourne/melbourne-cbd", label: "Melbourne CBD" },
  { href: "/melbourne/south-yarra", label: "South Yarra" },
  { href: "/melbourne/richmond", label: "Richmond" },
  { href: "/melbourne/st-kilda", label: "St Kilda" },
];

const SYD_SUBURBS = [
  { href: "/sydney/sydney-cbd", label: "Sydney CBD" },
  { href: "/sydney/surry-hills", label: "Surry Hills" },
  { href: "/sydney/bondi-junction", label: "Bondi Junction" },
  { href: "/sydney/parramatta", label: "Parramatta" },
];

const ARTICLES = [
  { href: "/articles/best-massage-melbourne", label: "Best Massage in Melbourne" },
  { href: "/articles/best-massage-sydney", label: "Best Massage in Sydney" },
  { href: "/articles/deep-tissue-vs-relaxation", label: "Deep Tissue vs Relaxation" },
  { href: "/articles/how-often-massage", label: "How Often Should You Book?" },
  { href: "/articles/choosing-a-provider", label: "Choosing a Provider" },
  { href: "/articles/first-massage-appointment-guide", label: "First Appointment Guide" },
];

const COMPANY = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
  { href: "/advertise", label: "Advertise With Us" },
  { href: "/submit", label: "Submit a Listing" },
  { href: "/affiliate", label: "Affiliate Disclosure" },
  { href: "/privacy", label: "Privacy Policy" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto px-4 pt-14 pb-10 md:pt-16">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 lg:gap-10">

          {/* Brand */}
          <div className="col-span-2 md:col-span-4 space-y-4">
            <Link href="/" className="inline-block">
              <span className="font-serif text-xl font-bold tracking-tight text-primary">
                Massage Services For You
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              An independent guide to quality massage, beauty, and therapy services in Melbourne and Sydney. We research, write, and curate — so you can book with confidence.
            </p>
            <div className="pt-2">
              <Link
                href="/directory"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
              >
                Browse directory <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Melbourne */}
          <div className="col-span-1 md:col-span-2">
            <Link href="/melbourne" className="font-semibold text-sm text-foreground hover:text-primary transition-colors block mb-3">
              Melbourne
            </Link>
            <ul className="space-y-2.5">
              {MELB_SUBURBS.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Sydney */}
          <div className="col-span-1 md:col-span-2">
            <Link href="/sydney" className="font-semibold text-sm text-foreground hover:text-primary transition-colors block mb-3">
              Sydney
            </Link>
            <ul className="space-y-2.5">
              {SYD_SUBURBS.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Articles */}
          <div className="col-span-1 md:col-span-2">
            <span className="font-semibold text-sm text-foreground block mb-3">Guides</span>
            <ul className="space-y-2.5">
              {ARTICLES.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="col-span-1 md:col-span-2">
            <span className="font-semibold text-sm text-foreground block mb-3">Company</span>
            <ul className="space-y-2.5">
              {COMPANY.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Massage Services For You. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            An independent editorial directory. Not affiliated with any listed practice.
          </p>
        </div>
      </div>
    </footer>
  );
}
