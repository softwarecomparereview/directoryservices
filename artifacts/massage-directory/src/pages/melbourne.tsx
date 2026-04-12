import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Melbourne() {
  const { listings, suburbs, isLoading } = useData();

  const melbourneListings = listings.filter(l => l.city === "Melbourne" && l.featured).slice(0, 6);
  const melbourneSuburbs = suburbs.filter(s => s.city === "Melbourne");

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Melbourne Massage & Wellness Guide",
    "description": "A guide to massage and wellness services across Melbourne's inner suburbs — the CBD, South Yarra, Richmond, and St Kilda.",
    "publisher": {
      "@type": "Organization",
      "name": "Massage Services For You"
    }
  };

  return (
    <>
      <SEO 
        title="Melbourne Massage & Wellness Guide | Massage Services For You"
        description="Discover Melbourne's distinct massage and wellness market. From CBD clinical specialists to boutique studios in South Yarra, Richmond, and St Kilda."
        schema={schema}
      />
      
      <div className="w-full">
        <div className="w-full h-[40vh] md:h-[50vh] relative bg-muted">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-melbourne.png`} 
            alt="Melbourne Wellness" 
            className="w-full h-full object-cover"
          />
        </div>

        <section className="py-16 px-4 bg-background">
          <div className="container mx-auto max-w-4xl space-y-8">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">
              The Melbourne Market
            </h1>
            <div className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground space-y-6">
              <p>
                Melbourne's approach to wellness is much like its coffee culture — serious, highly specific, and deeply embedded in the local neighbourhood fabric. The city demands a high standard, meaning even modest-looking studios often house practitioners with rigorous clinical training and established local followings.
              </p>
              <p>
                In the CBD, the focus is entirely on efficiency and precision. The clientele here are office workers needing immediate deep tissue relief between meetings, hotel guests seeking recovery from long-haul travel, and professionals managing ongoing postural complaints. You'll find a mix of formal clinical remedial spaces and high-end hotel spas — sometimes within the same building.
              </p>
              <p>
                Move into the inner suburbs, and the tone shifts considerably. South Yarra demands a polished, refined aesthetic — the spaces here are style-conscious, offering premium spa experiences with meticulous attention to presentation and detail. Richmond, by contrast, caters to an active, practical demographic. Sports massage, deep tissue work, and traditional Thai studios thrive here alongside clinical practices. Meanwhile, St Kilda balances the needs of character-driven locals and weekend visitors, offering atmospheric, approachable wellness spaces with genuine community roots.
              </p>
              <h2 className="text-2xl font-serif font-bold text-foreground not-prose mt-10 mb-4">How to Think About the Melbourne Market</h2>
              <p>
                The most useful way to navigate Melbourne's wellness sector is to separate your functional need from your experiential preference. If you're managing a specific physical issue — chronic neck tension, an old sporting injury, post-surgery recovery — the CBD and Richmond have the highest concentration of formally qualified remedial practitioners. Both have strong allied health relationships and HICAPS-enabled clinics.
              </p>
              <p>
                If the experience itself is the point — a gift, an occasion, a complete sensory departure from a demanding week — South Yarra is Melbourne's clearest answer. The spaces here invest significantly in environment, products, and unhurried pacing that the CBD's efficient clinic culture doesn't prioritise.
              </p>
              <p>
                St Kilda occupies an interesting middle ground: the quality is genuine, the atmosphere is characterful, and the suburb's active outdoor culture supports a strong float therapy and recovery facility presence alongside traditional massage. For visitors wanting to combine wellness with a genuinely interesting Melbourne afternoon, St Kilda is hard to argue against.
              </p>
              <h2 className="text-2xl font-serif font-bold text-foreground not-prose mt-10 mb-4">Prices and What to Expect</h2>
              <p>
                Melbourne's inner suburbs price at different levels, and understanding the range helps set realistic expectations. Traditional Thai massage at a well-regarded Richmond studio runs $65–$90 for 60–90 minutes — the strongest value proposition in Melbourne's market. Remedial massage at a CBD or Richmond clinical practice runs $90–$130. South Yarra boutique spa treatments typically start at $110 and rise significantly for comprehensive packages.
              </p>
              <p>
                For regular ongoing treatment, the most efficient approach is finding a single practitioner whose skills and availability align with your needs and booking consistently with them. Continuity of care produces meaningfully better outcomes than cycling through different providers.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 px-4 bg-muted/30 border-y border-border">
          <div className="container mx-auto max-w-5xl">
            <h2 className="text-3xl font-serif font-bold mb-8">Melbourne Neighbourhoods</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {melbourneSuburbs.map(suburb => (
                <Link key={suburb.id} href={`/melbourne/${suburb.slug}`} className="group relative rounded-xl overflow-hidden aspect-[2/1] bg-muted block">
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
              <h2 className="text-3xl font-serif font-bold">Featured in Melbourne</h2>
              <Button variant="outline" asChild>
                <Link href="/directory?city=Melbourne">View all Melbourne</Link>
              </Button>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => <div key={i} className="h-96 bg-muted rounded-lg animate-pulse" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {melbourneListings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Editorial Links */}
        <section className="py-16 px-4 bg-muted/30 border-t border-border">
          <div className="container mx-auto max-w-4xl">
            <h2 className="text-3xl font-serif font-bold mb-8">Melbourne Guides</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link href="/articles/best-massage-melbourne" className="group block bg-background border border-border rounded-xl p-6 hover:shadow-md hover:border-primary/30 transition-all">
                <h3 className="font-serif font-bold text-xl mb-2 group-hover:text-primary transition-colors">Best Massage in Melbourne</h3>
                <p className="text-muted-foreground text-sm">How to compare quality, atmosphere, and value across the city's distinct markets.</p>
              </Link>
              <Link href="/articles/south-yarra-vs-richmond" className="group block bg-background border border-border rounded-xl p-6 hover:shadow-md hover:border-primary/30 transition-all">
                <h3 className="font-serif font-bold text-xl mb-2 group-hover:text-primary transition-colors">South Yarra vs Richmond</h3>
                <p className="text-muted-foreground text-sm">Two entirely different approaches to wellness, separated by the Yarra River.</p>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
