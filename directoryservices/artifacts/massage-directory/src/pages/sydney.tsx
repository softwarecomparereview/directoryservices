import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Sydney() {
  const { listings, suburbs, isLoading } = useData();

  const sydneyListings = listings.filter(l => l.city === "Sydney" && l.featured).slice(0, 6);
  const sydneySuburbs = suburbs.filter(s => s.city === "Sydney");

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Sydney Massage & Wellness Guide",
    "description": "A guide to massage and wellness services across Sydney's inner precincts — the CBD, Surry Hills, Bondi Junction, and Parramatta.",
    "publisher": {
      "@type": "Organization",
      "name": "Massage Services For You"
    }
  };

  return (
    <>
      <SEO 
        title="Sydney Massage & Wellness Guide | Massage Services For You"
        description="Navigate Sydney's premium massage and wellness landscape. From central CBD clinics to stylish eastern suburbs wellness hubs and western Sydney's practical network."
        schema={schema}
      />
      
      <div className="w-full">
        <div className="w-full h-[40vh] md:h-[50vh] relative bg-muted">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-sydney.png`} 
            alt="Sydney Wellness" 
            className="w-full h-full object-cover"
          />
        </div>

        <section className="py-16 px-4 bg-background">
          <div className="container mx-auto max-w-4xl space-y-8">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">
              The Sydney Market
            </h1>
            <div className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground space-y-6">
              <p>
                Sydney's wellness scene is vast, fast-moving, and highly varied. The city's geography does more to shape its wellness character than almost anything else — each major precinct has developed its own distinct offering in response to the specific needs and expectations of the people who live and work there.
              </p>
              <p>
                In the Sydney CBD, efficiency and quality coexist under genuine pressure. This is a dense, high-traffic environment where professionals seek out precise remedial work or effective deep tissue sessions during the working week. The best CBD clinics have adapted to this environment with tight scheduling, strong practitioner qualifications, and clinical processes that deliver real results within a compressed appointment window.
              </p>
              <p>
                Surry Hills offers a different rhythm entirely. It's where Sydney's creative and independent wellness culture concentrates — traditional Thai massage studios alongside modern infrared sauna facilities, remedial clinics in heritage terrace buildings, and boutique wellness spaces that feel genuinely local rather than commercially assembled. Price points here are more accessible than the eastern suburbs without any meaningful quality compromise.
              </p>
              <p>
                Bondi Junction provides the eastern suburbs' premium anchor. Clinics here are polished, comprehensively equipped, and staffed by practitioners whose clients are highly experienced wellness consumers. Quality is consistently high; so is pricing. For the right occasion or when you want certainty about the standard, this is Sydney's most reliable premium market.
              </p>
              <p>
                Parramatta rounds out the geography with western Sydney's most substantive wellness precinct. Established allied health clinics, traditional massage studios, and accessible pricing make it the clear practical choice for residents and workers who don't want to travel cross-city for quality treatment.
              </p>
              <h2 className="text-2xl font-serif font-bold text-foreground not-prose mt-10 mb-4">Choosing Between Sydney's Precincts</h2>
              <p>
                Sydney's wellness market rewards thoughtful matching between need and location. For clinical outcomes — remedial therapy, sports recovery, injury rehabilitation — the CBD and Parramatta have the strongest concentrations of allied health-integrated practices. Both support HICAPS private health claiming, which is a useful filtering mechanism for credentials.
              </p>
              <p>
                For traditional Thai massage at its most rigorous and accessible, Surry Hills is Sydney's strongest option. For premium lifestyle wellness — comprehensive spa treatments, couples experiences, occasions that deserve a beautiful environment — Bondi Junction sets the standard. For practical, regular maintenance without the eastern suburbs premium, both Surry Hills and Parramatta deliver quality at honest pricing.
              </p>
              <h2 className="text-2xl font-serif font-bold text-foreground not-prose mt-10 mb-4">What to Expect Across Sydney</h2>
              <p>
                Pricing in Sydney ranges considerably by suburb and service type. Traditional Thai massage in Surry Hills runs $70–$95 for 60–90 minutes. Remedial massage in the CBD or Parramatta runs $90–$130. Premium day spa treatments in Bondi Junction typically start at $120 for a single 60-minute treatment and rise significantly for comprehensive packages.
              </p>
              <p>
                Float therapy has a particularly strong presence in Sydney compared to Melbourne — the CBD, Surry Hills, and eastern suburbs all have established float facilities, often combined with massage services. For people seeking total nervous system recovery rather than purely physical treatment, Sydney's float therapy options are among the best available in Australia.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 px-4 bg-muted/30 border-y border-border">
          <div className="container mx-auto max-w-5xl">
            <h2 className="text-3xl font-serif font-bold mb-8">Sydney Neighbourhoods</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {sydneySuburbs.map(suburb => (
                <Link key={suburb.id} href={`/sydney/${suburb.slug}`} className="group relative rounded-xl overflow-hidden aspect-[2/1] bg-muted block">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/suburb-${suburb.slug}.png`}
                    alt={suburb.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `${import.meta.env.BASE_URL}images/placeholder-wellness.png`;
                    }}
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors" />
                  <div className="absolute inset-0 p-6 flex flex-col justify-end">
                    <h3 className="text-2xl font-serif font-bold text-white mb-1">
                      {suburb.name}
                    </h3>
                    <p className="text-white/80 text-sm">Explore {suburb.listing_count} listings</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 px-4 bg-background">
          <div className="container mx-auto">
            <div className="flex justify-between items-end mb-10">
              <h2 className="text-3xl font-serif font-bold">Featured in Sydney</h2>
              <Button variant="outline" asChild>
                <Link href="/directory?city=Sydney">View all Sydney</Link>
              </Button>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => <div key={i} className="h-96 bg-muted rounded-lg animate-pulse" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {sydneyListings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Editorial Links */}
        <section className="py-16 px-4 bg-muted/30 border-t border-border">
          <div className="container mx-auto max-w-4xl">
            <h2 className="text-3xl font-serif font-bold mb-8">Sydney Guides</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link href="/articles/best-massage-sydney" className="group block bg-background border border-border rounded-xl p-6 hover:shadow-md hover:border-primary/30 transition-all">
                <h3 className="font-serif font-bold text-xl mb-2 group-hover:text-primary transition-colors">Best Massage in Sydney</h3>
                <p className="text-muted-foreground text-sm">What locals and visitors usually prioritise when navigating Sydney's wellness market.</p>
              </Link>
              <Link href="/articles/bondi-junction-vs-surry-hills" className="group block bg-background border border-border rounded-xl p-6 hover:shadow-md hover:border-primary/30 transition-all">
                <h3 className="font-serif font-bold text-xl mb-2 group-hover:text-primary transition-colors">Bondi Junction vs Surry Hills</h3>
                <p className="text-muted-foreground text-sm">Two of Sydney's most active wellness precincts, compared honestly.</p>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
