import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";

export default function Home() {
  const { listings, categories, isLoading } = useData();

  const featuredListings = listings.filter(l => l.featured).slice(0, 6);
  const popularCategories = categories.slice(0, 4);

  return (
    <>
      <SEO 
        title="Massage Services For You | Premium Local Wellness Guide"
        description="Discover the best massage, beauty, and therapy services in Melbourne and Sydney. Curated, reviewed, and trusted local directory."
      />
      
      <div className="w-full">
        {/* Hero Image */}
        <div className="w-full h-[50vh] md:h-[60vh] relative bg-muted">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-homepage.png`} 
            alt="Serene massage therapy room" 
            className="w-full h-full object-cover"
            data-testid="img-hero"
          />
        </div>

        {/* Intro Copy Below Hero */}
        <section className="py-16 md:py-24 px-4 bg-background">
          <div className="container mx-auto max-w-4xl text-center space-y-6">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground tracking-tight">
              A curated guide to better wellness.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              We cut through the noise to help you find Melbourne and Sydney's most trusted practitioners. From clinical remedial therapy to high-end spa experiences, discover spaces that actually care about your recovery and relaxation.
            </p>
            <div className="pt-8 flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" asChild className="text-base px-8">
                <Link href="/directory">Explore Directory</Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-base px-8 bg-transparent">
                <Link href="/services">How to choose a service</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Featured Listings */}
        <section className="py-16 px-4 bg-muted/30 border-y border-border">
          <div className="container mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-10">
              <div>
                <h2 className="text-3xl font-serif font-bold mb-3 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-primary" />
                  Featured Practices
                </h2>
                <p className="text-muted-foreground">Highly recommended local spaces across both cities.</p>
              </div>
              <Link href="/featured" className="text-primary font-medium hover:underline flex items-center gap-1">
                View all featured <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-96 bg-muted rounded-lg animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {featuredListings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* City Cards */}
        <section className="py-20 px-4 bg-background">
          <div className="container mx-auto">
            <h2 className="text-3xl font-serif font-bold mb-10 text-center">Explore by City</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Melbourne */}
              <Link href="/melbourne" className="group relative rounded-xl overflow-hidden aspect-[16/9] md:aspect-[4/3] lg:aspect-[16/9] bg-muted block">
                <img 
                  src={`${import.meta.env.BASE_URL}images/hero-melbourne.png`} 
                  alt="Melbourne"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  data-testid="img-melbourne-card"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors" />
                <div className="absolute inset-0 p-8 flex flex-col justify-end">
                  <h3 className="text-3xl font-serif font-bold text-white mb-2 flex items-center gap-2">
                    <MapPin className="w-6 h-6" /> Melbourne
                  </h3>
                  <p className="text-white/90 text-lg">From CBD convenience to boutique south-side studios.</p>
                </div>
              </Link>

              {/* Sydney */}
              <Link href="/sydney" className="group relative rounded-xl overflow-hidden aspect-[16/9] md:aspect-[4/3] lg:aspect-[16/9] bg-muted block">
                <img 
                  src={`${import.meta.env.BASE_URL}images/hero-sydney.png`} 
                  alt="Sydney"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  data-testid="img-sydney-card"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors" />
                <div className="absolute inset-0 p-8 flex flex-col justify-end">
                  <h3 className="text-3xl font-serif font-bold text-white mb-2 flex items-center gap-2">
                    <MapPin className="w-6 h-6" /> Sydney
                  </h3>
                  <p className="text-white/90 text-lg">Premium urban wellness and coastal therapy centres.</p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Categories Preview */}
        <section className="py-20 px-4 bg-muted/30 border-t border-border">
          <div className="container mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-serif font-bold mb-4">Treatment Types</h2>
              <p className="text-muted-foreground">Not sure what to book? We breakdown the differences between deep tissue, remedial, and relaxation therapies.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularCategories.map(cat => (
                <Link key={cat.id} href={`/directory?category=${cat.id}`} className="group block bg-background border border-border rounded-xl p-6 hover:shadow-md hover:border-primary/30 transition-all text-center">
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{cat.icon}</div>
                  <h3 className="font-bold text-lg mb-2">{cat.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{cat.description}</p>
                </Link>
              ))}
            </div>
            
            <div className="text-center mt-10">
              <Button variant="outline" asChild>
                <Link href="/services">Read the full service guide</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Recent Articles */}
        <section className="py-20 px-4 bg-background">
          <div className="container mx-auto">
            <div className="flex justify-between items-end mb-10">
              <h2 className="text-3xl font-serif font-bold">Wellness Guides & Editorial</h2>
              <Button variant="link" asChild className="text-primary p-0">
                <Link href="/articles/best-massage-melbourne">View all articles <ArrowRight className="w-4 h-4 ml-1" /></Link>
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Link href="/articles/best-massage-melbourne" className="group block">
                <div className="aspect-[4/3] bg-muted rounded-xl overflow-hidden mb-4">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/article-best-massage-melbourne.png`} 
                    alt="Best Massage in Melbourne" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif font-bold text-xl mb-2 group-hover:text-primary transition-colors">Best Massage in Melbourne: How to Compare</h3>
                <p className="text-muted-foreground text-sm line-clamp-2">Melbourne's wellness market is deeply fragmented. What constitutes the "best" massage depends entirely on your needs...</p>
              </Link>
              
              <Link href="/articles/best-massage-sydney" className="group block">
                <div className="aspect-[4/3] bg-muted rounded-xl overflow-hidden mb-4">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/article-best-massage-sydney.png`} 
                    alt="Best Massage in Sydney" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif font-bold text-xl mb-2 group-hover:text-primary transition-colors">Best Massage in Sydney: What Locals Prioritise</h3>
                <p className="text-muted-foreground text-sm line-clamp-2">Sydney's wellness sector is as fast-paced and varied as the city itself. Finding the right provider requires navigating a mix of...</p>
              </Link>

              <Link href="/articles/deep-tissue-vs-relaxation" className="group block">
                <div className="aspect-[4/3] bg-muted rounded-xl overflow-hidden mb-4">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/placeholder-wellness.png`} 
                    alt="Deep Tissue vs Relaxation" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif font-bold text-xl mb-2 group-hover:text-primary transition-colors">Deep Tissue vs Relaxation Massage</h3>
                <p className="text-muted-foreground text-sm line-clamp-2">The most common mistake clients make is booking the wrong modality for their current physical and mental state...</p>
              </Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 px-4 bg-primary text-primary-foreground text-center">
          <div className="container mx-auto max-w-3xl">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">Ready to book your next session?</h2>
            <p className="text-lg text-primary-foreground/80 mb-10 max-w-xl mx-auto">
              Browse our complete directory of reviewed and trusted massage, beauty, and therapy providers across Melbourne and Sydney.
            </p>
            <Button size="lg" variant="secondary" asChild className="text-primary font-bold px-8">
              <Link href="/directory">View the Directory</Link>
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
