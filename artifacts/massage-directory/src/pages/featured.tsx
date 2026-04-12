import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ShieldCheck, TrendingUp, Users } from "lucide-react";

const CRITERIA = [
  {
    icon: <ShieldCheck className="w-5 h-5 text-primary" />,
    heading: "Quality threshold",
    body: "Every featured listing must demonstrate qualified practitioners, a professional environment, and a clean public reputation. We don't feature clinics with unresolved complaints or consistently poor community feedback.",
  },
  {
    icon: <TrendingUp className="w-5 h-5 text-primary" />,
    heading: "Editorial fit",
    body: "Featured practices align with the editorial tone of this site — clear, professional, and oriented towards client outcomes rather than hype. We prefer clinics with specific service descriptions over vague wellness language.",
  },
  {
    icon: <Users className="w-5 h-5 text-primary" />,
    heading: "Audience relevance",
    body: "We feature practices that genuinely serve the audience coming from a specific suburb guide or category page. Featured placement is only offered where there's a logical match between the clinic's offer and the searcher's intent.",
  },
];

export default function Featured() {
  const { listings, isLoading } = useData();
  const featuredListings = listings.filter(l => l.featured);

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Featured Massage & Wellness Practices",
    "description": "Hand-picked massage and therapy providers in Melbourne and Sydney, selected for consistent quality and professional standards.",
    "itemListElement": featuredListings.map((l, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "item": {
        "@type": "LocalBusiness",
        "name": l.business_name,
        "address": {
          "@type": "PostalAddress",
          "addressLocality": l.suburb,
          "addressRegion": l.city === "Melbourne" ? "VIC" : "NSW",
          "addressCountry": "AU"
        }
      }
    }))
  };

  return (
    <>
      <SEO
        title="Featured Wellness Providers | Massage Services For You"
        description="Our hand-picked selection of premium massage and wellness clinics in Melbourne and Sydney — selected for consistent quality, professional standards, and reliable service."
        schema={schema}
      />

      <div className="bg-primary text-primary-foreground py-14 px-4">
        <div className="container mx-auto max-w-3xl text-center">
          <p className="text-primary-foreground/60 text-sm font-medium uppercase tracking-widest mb-3">Editor's picks</p>
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-5">
            Featured Practices
          </h1>
          <p className="text-lg text-primary-foreground/75 leading-relaxed max-w-2xl mx-auto">
            These clinics and studios have earned prominent placement through consistently delivering quality care, professional environments, and reliable service — not just through advertising.
          </p>
        </div>
      </div>

      {/* Selection criteria */}
      <div className="py-12 px-4 bg-muted/40 border-b border-border">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-xl font-serif font-bold mb-7 text-center">How we select featured practices</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CRITERIA.map(c => (
              <div key={c.heading} className="flex gap-4">
                <div className="mt-0.5 shrink-0">{c.icon}</div>
                <div>
                  <h3 className="font-semibold mb-1 text-sm">{c.heading}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{c.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-14">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-80 bg-muted rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <>
            <p className="text-muted-foreground text-sm mb-7">
              {featuredListings.length} featured practices across Melbourne and Sydney
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {featuredListings.map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </>
        )}

        <div className="mt-12 text-center">
          <p className="text-muted-foreground text-sm mb-4">Looking for more options beyond featured?</p>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/directory">Browse the full directory</Link>
          </Button>
        </div>
      </div>

      <section className="py-16 px-4 bg-muted/50 border-t border-border">
        <div className="container mx-auto max-w-3xl">
          <div className="bg-card border border-border rounded-2xl p-8 md:p-10 text-center shadow-sm">
            <h2 className="text-2xl md:text-3xl font-serif font-bold mb-4">Own a high-quality practice?</h2>
            <p className="text-muted-foreground mb-2 max-w-xl mx-auto">
              We partner with select clinics to feature them prominently across our suburb guides, city pages, and directory. Featured spots are visible to readers who are actively comparing and ready to book.
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              All featured partners go through a brief editorial check before placement.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Button size="lg" asChild className="rounded-full px-8">
                <Link href="/advertise">Advertise With Us</Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="rounded-full px-8">
                <Link href="/submit">Submit Your Listing</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
