import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Featured() {
  const { listings, isLoading } = useData();
  const featuredListings = listings.filter(l => l.featured);

  return (
    <>
      <SEO 
        title="Featured Providers | Massage Services For You"
        description="Discover our hand-picked selection of premium massage and wellness providers in Melbourne and Sydney."
      />
      
      <div className="bg-primary text-primary-foreground py-16 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">
            Featured Practices
          </h1>
          <p className="text-xl text-primary-foreground/80 leading-relaxed max-w-2xl mx-auto">
            A curated selection of clinics and studios that consistently deliver exceptional quality, professional environments, and reliable service.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-96 bg-muted rounded-lg animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredListings.map(listing => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>

      <section className="py-20 px-4 bg-muted/50 border-t border-border">
        <div className="container mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-serif font-bold mb-6">Own a high-quality practice?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            We partner with select clinics to feature them prominently across our directory and city guides. If your practice maintains high standards of care, we'd love to hear from you.
          </p>
          <div className="flex justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/advertise">Advertise With Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
