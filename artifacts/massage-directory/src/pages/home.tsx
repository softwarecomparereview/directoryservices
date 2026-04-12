import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, MapPin, ShieldCheck, BookOpen, Search } from "lucide-react";

const TRUST_ITEMS = [
  { icon: <Search className="w-5 h-5 text-primary" />, label: "178 verified listings" },
  { icon: <MapPin className="w-5 h-5 text-primary" />, label: "8 suburbs covered" },
  { icon: <ShieldCheck className="w-5 h-5 text-primary" />, label: "Quality-vetted only" },
  { icon: <BookOpen className="w-5 h-5 text-primary" />, label: "Free editorial guides" },
];

const ARTICLES = [
  {
    slug: "best-massage-melbourne",
    title: "Best Massage in Melbourne: How to Compare",
    excerpt: "Melbourne's wellness market is deeply fragmented. What constitutes the best massage depends entirely on your needs and suburb.",
    image: "article-best-massage-melbourne.png",
  },
  {
    slug: "best-massage-sydney",
    title: "Best Massage in Sydney: What Locals Prioritise",
    excerpt: "Sydney's wellness sector spans luxury east-side spas, clinical CBD centres, and eclectic inner-city studios. Here's how to navigate it.",
    image: "article-best-massage-sydney.png",
  },
  {
    slug: "deep-tissue-vs-relaxation",
    title: "Deep Tissue vs Relaxation Massage",
    excerpt: "The most common mistake clients make is booking the wrong modality. Understanding the difference saves time and money.",
    image: "category-deep-tissue.png",
  },
];

export default function Home() {
  const { listings, categories, isLoading } = useData();

  const featuredListings = listings.filter(l => l.featured).slice(0, 6);
  const popularCategories = categories.slice(0, 4);

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Massage Services For You",
    "url": "https://thaimassageforu.com",
    "description": "The trusted local guide to premium massage, beauty, and therapy services in Melbourne and Sydney.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://thaimassageforu.com/#/directory?search={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <>
      <SEO
        title="Massage Services For You | Melbourne & Sydney Wellness Directory"
        description="Find the best massage, beauty, and therapy services in Melbourne and Sydney. Curated suburb guides, 178 verified listings, and free editorial content."
        schema={schema}
        canonicalUrl="https://thaimassageforu.com"
      />

      <div className="w-full">

        {/* Hero */}
        <div className="w-full h-[55vh] md:h-[65vh] relative bg-muted overflow-hidden">
          <img
            src={`${import.meta.env.BASE_URL}images/hero-homepage.png`}
            alt="Serene massage therapy room with warm lighting"
            className="w-full h-full object-cover"
            data-testid="img-hero"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div className="absolute inset-0 flex items-end pb-12 md:pb-16 px-4">
            <div className="container mx-auto max-w-4xl">
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-serif font-bold text-white leading-tight mb-4 text-balance">
                Find quality wellness in Melbourne and Sydney.
              </h1>
              <p className="text-white/80 text-lg md:text-xl max-w-xl leading-relaxed mb-6">
                Suburb guides, honest comparisons, and 178 verified local practitioners — all in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button size="lg" asChild className="text-base px-8 rounded-full shadow-lg">
                  <Link href="/directory">Browse Directory</Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="text-base px-8 rounded-full bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur-sm">
                  <Link href="/services">How to choose a service</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Trust bar */}
        <div className="bg-primary text-primary-foreground py-4 px-4 border-b border-primary/80">
          <div className="container mx-auto">
            <div className="flex flex-wrap justify-center md:justify-between gap-4 md:gap-6">
              {TRUST_ITEMS.map(item => (
                <div key={item.label} className="flex items-center gap-2 text-sm font-medium text-primary-foreground/90">
                  <span className="text-primary-foreground/70">{item.icon}</span>
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Featured Listings */}
        <section className="py-16 md:py-20 px-4 bg-background">
          <div className="container mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-10">
              <div>
                <p className="text-primary text-sm font-medium uppercase tracking-widest mb-2">Hand-picked</p>
                <h2 className="text-3xl md:text-4xl font-serif font-bold mb-2">Featured Practices</h2>
                <p className="text-muted-foreground max-w-lg">
                  Clinics and studios that consistently deliver — across technique, environment, and reliability.
                </p>
              </div>
              <Link href="/featured" className="text-primary font-medium hover:underline underline-offset-4 flex items-center gap-1 shrink-0 text-sm">
                View all featured <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => <div key={i} className="h-80 bg-muted rounded-xl animate-pulse" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                {featuredListings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* City Cards */}
        <section className="py-16 md:py-20 px-4 bg-muted/40 border-y border-border">
          <div className="container mx-auto">
            <div className="text-center mb-10">
              <p className="text-primary text-sm font-medium uppercase tracking-widest mb-2">City guides</p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold">Explore by City</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              <Link href="/melbourne" className="group relative rounded-2xl overflow-hidden aspect-[16/9] bg-muted block shadow-sm hover:shadow-md transition-shadow">
                <img
                  src={`${import.meta.env.BASE_URL}images/hero-melbourne.png`}
                  alt="Melbourne wellness"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  data-testid="img-melbourne-card"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
                <div className="absolute inset-0 p-7 flex flex-col justify-end">
                  <div className="flex items-center gap-2 text-white/70 text-sm mb-1">
                    <MapPin className="w-4 h-4" /> Victoria
                  </div>
                  <h3 className="text-3xl font-serif font-bold text-white mb-1.5">Melbourne</h3>
                  <p className="text-white/80 text-sm leading-relaxed">CBD remedial clinics, South Yarra boutique spas, Richmond sports massage, St Kilda bay-side studios.</p>
                  <div className="mt-4 text-primary-foreground/90 text-xs font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                    Explore Melbourne guide <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>

              <Link href="/sydney" className="group relative rounded-2xl overflow-hidden aspect-[16/9] bg-muted block shadow-sm hover:shadow-md transition-shadow">
                <img
                  src={`${import.meta.env.BASE_URL}images/hero-sydney.png`}
                  alt="Sydney wellness"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  data-testid="img-sydney-card"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
                <div className="absolute inset-0 p-7 flex flex-col justify-end">
                  <div className="flex items-center gap-2 text-white/70 text-sm mb-1">
                    <MapPin className="w-4 h-4" /> New South Wales
                  </div>
                  <h3 className="text-3xl font-serif font-bold text-white mb-1.5">Sydney</h3>
                  <p className="text-white/80 text-sm leading-relaxed">Surry Hills terrace studios, Bondi Junction premium wellness, Parramatta value providers, and CBD efficiency.</p>
                  <div className="mt-4 text-primary-foreground/90 text-xs font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                    Explore Sydney guide <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Treatment Categories */}
        <section className="py-16 md:py-20 px-4 bg-background">
          <div className="container mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-primary text-sm font-medium uppercase tracking-widest mb-2">Service types</p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-3">Not sure what to book?</h2>
              <p className="text-muted-foreground">
                There's a meaningful difference between relaxation, remedial, deep tissue, and luxury treatments. We explain what each one is actually for.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
              {popularCategories.map(cat => (
                <Link
                  key={cat.id}
                  href={`/directory?category=${cat.id}`}
                  className="group block bg-card border border-border rounded-xl p-5 hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5 transition-all text-center"
                >
                  <div className="text-3xl mb-3 group-hover:scale-110 transition-transform inline-block">{cat.icon}</div>
                  <h3 className="font-semibold text-sm md:text-base mb-1">{cat.name}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{cat.description}</p>
                </Link>
              ))}
            </div>

            <div className="text-center mt-8">
              <Button variant="outline" asChild className="rounded-full">
                <Link href="/services">Read the full service guide <ArrowRight className="w-4 h-4 ml-1.5" /></Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Articles */}
        <section className="py-16 md:py-20 px-4 bg-muted/40 border-t border-border">
          <div className="container mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
              <div>
                <p className="text-primary text-sm font-medium uppercase tracking-widest mb-2">Editorial</p>
                <h2 className="text-3xl md:text-4xl font-serif font-bold">Wellness Guides</h2>
              </div>
              <Link href="/articles/best-massage-melbourne" className="text-primary font-medium hover:underline underline-offset-4 flex items-center gap-1 text-sm shrink-0">
                All articles <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {ARTICLES.map(article => (
                <Link key={article.slug} href={`/articles/${article.slug}`} className="group block">
                  <div className="aspect-[4/3] bg-muted rounded-xl overflow-hidden mb-4 shadow-sm">
                    <img
                      src={`${import.meta.env.BASE_URL}images/${article.image}`}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-serif font-bold text-lg mb-2 group-hover:text-primary transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">{article.excerpt}</p>
                  <span className="inline-flex items-center gap-1 text-primary text-sm font-medium mt-3 group-hover:gap-2 transition-all">
                    Read guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* AdSense placeholder — replace with AdSense script in production */}
        <div className="hidden" id="adsense-leaderboard" aria-hidden="true" />

        {/* CTA */}
        <section className="py-20 md:py-24 px-4 bg-primary text-primary-foreground">
          <div className="container mx-auto max-w-3xl text-center">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-5">Ready to book your next session?</h2>
            <p className="text-lg text-primary-foreground/75 mb-9 max-w-xl mx-auto leading-relaxed">
              Browse our complete directory of massage, beauty, and therapy providers across Melbourne and Sydney — filtered by suburb, modality, and price.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" variant="secondary" asChild className="text-primary font-bold px-8 rounded-full shadow-md">
                <Link href="/directory">View the Directory</Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="px-8 rounded-full bg-transparent border-white/30 text-white hover:bg-white/10">
                <Link href="/about">About this guide</Link>
              </Button>
            </div>
          </div>
        </section>

      </div>
    </>
  );
}
