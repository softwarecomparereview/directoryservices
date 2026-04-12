import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Melbourne() {
  const { listings, suburbs, isLoading } = useData();

  const melbourneListings = listings.filter(l => l.city === "Melbourne" && l.featured).slice(0, 6);
  const melbourneSuburbs = suburbs.filter(s => s.city === "Melbourne");

  return (
    <>
      <SEO 
        title="Melbourne Massage & Wellness Guide | Massage Services For You"
        description="Discover Melbourne's distinct massage and wellness market. From CBD convenience for office workers to polished studios in South Yarra and Richmond."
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
          <div className="container mx-auto max-w-4xl space-y-6">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">
              The Melbourne Market
            </h1>
            <div className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground">
              <p>
                Melbourne’s approach to wellness is much like its coffee culture — serious, highly specific, and deeply embedded in the local neighbourhood fabric. The city demands a high standard, meaning even modest-looking studios often house practitioners with rigorous clinical training.
              </p>
              <p>
                In the CBD, the focus is entirely on efficiency and tension release. The clientele here are office workers needing immediate deep tissue relief between meetings, or hotel guests seeking premium relaxation after a long flight. You’ll find a mix of clinical remedial spaces and high-end hotel spas.
              </p>
              <p>
                Move into the inner suburbs, and the tone shifts. South Yarra demands a polished, refined aesthetic — the spaces here are style-conscious, offering premium spa experiences and meticulous attention to detail. Richmond, by contrast, caters to an active, practical demographic. Here, sports massage and recovery-focused clinics thrive alongside traditional Thai studios. Meanwhile, St Kilda balances the needs of character-driven locals and weekend visitors, offering approachable, atmospheric wellness spaces by the bay.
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
      </div>
    </>
  );
}
