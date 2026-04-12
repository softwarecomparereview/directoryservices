import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          <div className="space-y-4">
            <span className="font-serif text-xl font-bold tracking-tight text-primary">
              Massage Services For You
            </span>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The trusted local guide to premium massage, beauty, and therapy services in Melbourne and Sydney. We help you find quality care in your neighbourhood.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-foreground">Cities</h3>
            <ul className="space-y-2.5">
              <li>
                <Link href="/melbourne" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Melbourne
                </Link>
              </li>
              <li>
                <Link href="/melbourne/melbourne-cbd" className="text-sm text-muted-foreground hover:text-primary transition-colors pl-2">
                  — Melbourne CBD
                </Link>
              </li>
              <li>
                <Link href="/melbourne/south-yarra" className="text-sm text-muted-foreground hover:text-primary transition-colors pl-2">
                  — South Yarra
                </Link>
              </li>
              <li>
                <Link href="/melbourne/richmond" className="text-sm text-muted-foreground hover:text-primary transition-colors pl-2">
                  — Richmond
                </Link>
              </li>
              <li>
                <Link href="/melbourne/st-kilda" className="text-sm text-muted-foreground hover:text-primary transition-colors pl-2">
                  — St Kilda
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-foreground"></h3>
            <ul className="space-y-2.5 mt-8">
              <li>
                <Link href="/sydney" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Sydney
                </Link>
              </li>
              <li>
                <Link href="/sydney/sydney-cbd" className="text-sm text-muted-foreground hover:text-primary transition-colors pl-2">
                  — Sydney CBD
                </Link>
              </li>
              <li>
                <Link href="/sydney/surry-hills" className="text-sm text-muted-foreground hover:text-primary transition-colors pl-2">
                  — Surry Hills
                </Link>
              </li>
              <li>
                <Link href="/sydney/bondi-junction" className="text-sm text-muted-foreground hover:text-primary transition-colors pl-2">
                  — Bondi Junction
                </Link>
              </li>
              <li>
                <Link href="/sydney/parramatta" className="text-sm text-muted-foreground hover:text-primary transition-colors pl-2">
                  — Parramatta
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-foreground">Company</h3>
            <ul className="space-y-2.5">
              <li><Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
              <li><Link href="/faq" className="text-sm text-muted-foreground hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link href="/advertise" className="text-sm text-muted-foreground hover:text-primary transition-colors">Advertise</Link></li>
              <li><Link href="/submit" className="text-sm text-muted-foreground hover:text-primary transition-colors">Submit a Listing</Link></li>
              <li><Link href="/affiliate" className="text-sm text-muted-foreground hover:text-primary transition-colors">Affiliate Disclosure</Link></li>
              <li><Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Massage Services For You. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
