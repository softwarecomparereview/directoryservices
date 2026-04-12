import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowLeft } from "lucide-react";
import NotFound from "./not-found";

const SUBURB_CONTENT: Record<string, { title: string; intro: string; } > = {
  "melbourne-cbd": {
    title: "Melbourne CBD Massage & Wellness",
    intro: "In the Melbourne CBD, convenience and efficiency are paramount. The clinics here cater to a fast-paced demographic—office workers needing rapid tension release between meetings, and hotel guests seeking recovery from long-haul travel. Expect highly professional, clinical spaces offering precise remedial therapy, alongside discreet, premium day spas hidden within heritage buildings."
  },
  "south-yarra": {
    title: "South Yarra Massage & Wellness",
    intro: "South Yarra demands a polished, refined aesthetic. The wellness spaces here reflect the neighbourhood's style-conscious nature. You'll find beautifully designed boutique studios offering premium oil massages, high-end day spas focusing on full sensory experiences, and practitioners who place a strong emphasis on environment and detail."
  },
  "richmond": {
    title: "Richmond Massage & Wellness",
    intro: "Richmond's wellness market is highly practical and active. With a strong local sporting culture and busy resident base, the focus here is heavily on physical recovery, deep tissue work, and sports massage. Alongside the clinical spaces, Church Street and Swan Street house several long-standing, authentic Thai massage studios known for firm, effective treatments."
  },
  "st-kilda": {
    title: "St Kilda Massage & Wellness",
    intro: "St Kilda balances the needs of character-driven locals and weekend visitors. The wellness spaces here are atmospheric and approachable, often reflecting the suburb's relaxed, bayside energy. You'll find a mix of reliable, heavily-reviewed local studios, alongside spas that offer a retreat-like atmosphere just off the main strips."
  },
  "sydney-cbd": {
    title: "Sydney CBD Massage & Wellness",
    intro: "The Sydney CBD market is fast-moving, practical, and highly central. It's an environment where efficiency meets premium quality. Clinics here are deeply experienced in addressing desk-bound postural issues and acute stress, offering everything from swift lunchtime remedial sessions to luxurious float therapy and sauna combinations for total sensory deprivation."
  },
  "surry-hills": {
    title: "Surry Hills Massage & Wellness",
    intro: "Surry Hills offers a varied, style-forward approach to urban wellness. The neighbourhood seamlessly blends traditional, highly effective Thai massage studios with modern, architecturally designed clinics. It's a hub for those seeking high-quality relaxation treatments in environments that feel both creative and deeply calming."
  },
  "bondi-junction": {
    title: "Bondi Junction Massage & Wellness",
    intro: "Serving as the commercial anchor for the east, Bondi Junction provides premium, accessible wellness services. The demographic here treats massage as essential routine maintenance rather than an occasional luxury. Expect clean, brightly lit clinics offering top-tier remedial work and premium aesthetic treatments."
  },
  "parramatta": {
    title: "Parramatta Massage & Wellness",
    intro: "Parramatta is the practical western-Sydney wellness anchor. It offers broad utility, housing established allied health clinics focused on tangible outcomes alongside accessible, high-quality relaxation studios. The services here are robust, reliable, and deeply integrated into the local professional and residential community."
  }
};

export default function SuburbPage() {
  const { city, suburb: suburbSlug } = useParams();
  const { listings, suburbs, isLoading } = useData();

  if (!city || !suburbSlug) return <NotFound />;
  
  const content = SUBURB_CONTENT[suburbSlug];
  const suburbData = suburbs.find(s => s.slug === suburbSlug);
  
  if (!isLoading && (!content || !suburbData)) return <NotFound />;

  const suburbListings = listings.filter(l => l.suburb === suburbData?.name);
  const cityCapitalized = city.charAt(0).toUpperCase() + city.slice(1);

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://thaimassageforu.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": cityCapitalized,
        "item": `https://thaimassageforu.com/${city}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": suburbData?.name || "Suburb"
      }
    ]
  };

  return (
    <>
      <SEO 
        title={`${content?.title || "Massage Services"} | Massage Services For You`}
        description={content?.intro.substring(0, 155) + "..."}
        schema={schema}
      />
      
      {/* Breadcrumbs */}
      <div className="bg-muted/30 border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 opacity-50" />
          <Link href={`/${city}`} className="hover:text-primary transition-colors">{cityCapitalized}</Link>
          <ChevronRight className="w-4 h-4 mx-2 opacity-50" />
          <span className="text-foreground font-medium">{suburbData?.name}</span>
        </div>
      </div>

      <div className="w-full">
        {/* Suburb Header */}
        <section className="py-16 px-4 bg-background">
          <div className="container mx-auto max-w-4xl space-y-6">
            <Button variant="ghost" size="sm" asChild className="mb-4 -ml-4 text-muted-foreground">
              <Link href={`/${city}`}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to {cityCapitalized} guide
              </Link>
            </Button>
            
            {isLoading ? (
              <div className="space-y-4">
                <div className="h-12 bg-muted rounded animate-pulse w-3/4" />
                <div className="h-32 bg-muted rounded animate-pulse w-full" />
              </div>
            ) : (
              <>
                <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">
                  {content.title}
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  {content.intro}
                </p>
              </>
            )}
          </div>
        </section>

        {/* Suburb Listings */}
        <section className="py-16 px-4 bg-muted/30 border-t border-border">
          <div className="container mx-auto">
            <div className="flex justify-between items-end mb-10">
              <h2 className="text-3xl font-serif font-bold">
                Providers in {suburbData?.name}
              </h2>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => <div key={i} className="h-96 bg-muted rounded-lg animate-pulse" />)}
              </div>
            ) : suburbListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {suburbListings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-background rounded-xl border border-dashed border-border">
                <h3 className="text-xl font-semibold mb-2">No listings found in this area yet</h3>
                <p className="text-muted-foreground mb-6">We are currently reviewing providers in {suburbData?.name}.</p>
                <Button asChild>
                  <Link href={`/directory?city=${cityCapitalized}`}>View all in {cityCapitalized}</Link>
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
