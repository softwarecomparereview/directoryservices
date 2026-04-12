import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Sydney() {
  const { listings, suburbs, isLoading } = useData();

  const sydneyListings = listings.filter(l => l.city === "Sydney" && l.featured).slice(0, 6);
  const sydneySuburbs = suburbs.filter(s => s.city === "Sydney");

  return (
    <>
      <SEO 
        title="Sydney Massage & Wellness Guide | Massage Services For You"
        description="Navigate Sydney's premium massage and wellness landscape. From central CBD clinics to stylish eastern suburbs wellness hubs."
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
          <div className="container mx-auto max-w-4xl space-y-6">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">
              The Sydney Market
            </h1>
            <div className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground">
              <p>
                Sydney’s wellness scene is vast, fast-moving, and highly varied. The city's geography heavily dictates its style of care — from hyper-convenient central clinics to expansive, coastal-influenced day spas in the east.
              </p>
              <p>
                In the Sydney CBD, utility is everything. It is a dense, high-traffic environment where professionals seek out efficient, high-quality remedial work or targeted deep tissue treatments. The best CBD clinics are often tucked away in heritage buildings or premium high-rises, offering a sudden escape from the street-level rush.
              </p>
              <p>
                Surry Hills offers a different rhythm — it's the creative hub, where traditional Thai massage sits alongside modern, design-forward wellness spaces offering float therapy and infrared saunas. Move east to Bondi Junction, and the market becomes explicitly premium; accessibility meets luxury, catering to a demographic that views weekly massage as essential maintenance. Further west, Parramatta serves as a crucial anchor, offering broad, reliable utility with a mix of highly professional allied health clinics and accessible relaxation studios.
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
      </div>
    </>
  );
}
