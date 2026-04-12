import { MapPin, Phone, Globe, Calendar, Star, CheckCircle2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Listing } from "@/hooks/use-data";
import { useState } from "react";

interface ListingCardProps {
  listing: Listing;
  variant?: "default" | "compact";
}

const CATEGORY_FALLBACK: Record<string, string> = {
  "Relaxation Massage": "images/category-relaxation.png",
  "Deep Tissue": "images/category-deep-tissue.png",
  "Remedial Massage": "images/category-remedial.png",
  "Couples Massage": "images/category-couples.png",
  "Foot Massage": "images/category-foot.png",
  "Pregnancy Massage": "images/category-pregnancy.png",
  "Luxury Spa": "images/category-luxury-spa.png",
};

const SUBURB_FALLBACK: Record<string, string> = {
  "Melbourne CBD": "images/suburb-melbourne-cbd.png",
  "South Yarra": "images/suburb-south-yarra.png",
  "Richmond": "images/suburb-richmond.png",
  "St Kilda": "images/suburb-st-kilda.png",
  "Sydney CBD": "images/suburb-sydney-cbd.png",
  "Surry Hills": "images/suburb-surry-hills.png",
  "Bondi Junction": "images/suburb-bondi-junction.png",
  "Parramatta": "images/suburb-parramatta.png",
};

function getSmartFallback(listing: Listing, baseUrl: string): string {
  const categoryImg = CATEGORY_FALLBACK[listing.category];
  if (categoryImg) return `${baseUrl}${categoryImg}`;
  const suburbImg = SUBURB_FALLBACK[listing.suburb];
  if (suburbImg) return `${baseUrl}${suburbImg}`;
  return `${baseUrl}images/placeholder-wellness.png`;
}

export function ListingCard({ listing, variant = "default" }: ListingCardProps) {
  const [imageError, setImageError] = useState(false);
  const baseUrl = import.meta.env.BASE_URL;

  const resolveImageSrc = () => {
    if (imageError) return getSmartFallback(listing, baseUrl);
    if (!listing.image) return getSmartFallback(listing, baseUrl);
    if (listing.image.startsWith("http")) return listing.image;
    const normalized = listing.image.startsWith("/") ? listing.image.substring(1) : listing.image;
    return `${baseUrl}${normalized}`;
  };

  const imageSrc = resolveImageSrc();

  return (
    <Card
      className={`overflow-hidden h-full flex flex-col transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${
        listing.featured ? "ring-1 ring-primary/25 shadow-sm" : ""
      } ${listing.premium ? "border-primary/20" : ""}`}
      data-testid={`card-listing-${listing.id}`}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        {listing.featured && (
          <div className="absolute top-3 left-3 z-10">
            <Badge className="bg-primary text-primary-foreground border-none font-medium text-xs flex items-center gap-1 shadow px-2.5 py-1 rounded-full">
              <Star className="w-3 h-3 fill-current" /> Featured
            </Badge>
          </div>
        )}
        <div className="absolute top-3 right-3 z-10">
          <Badge className="bg-white/90 backdrop-blur-sm text-foreground font-semibold text-xs rounded-full px-2.5 shadow-sm">
            {listing.price_band}
          </Badge>
        </div>
        <img
          src={imageSrc}
          alt={listing.business_name}
          className="object-cover w-full h-full transition-transform duration-500 hover:scale-105"
          onError={() => setImageError(true)}
          loading="lazy"
        />
      </div>

      <CardContent className="p-5 flex-1 flex flex-col gap-3">
        <div>
          <h3 className="font-serif text-lg font-bold leading-snug line-clamp-2 mb-1">
            {listing.business_name}
          </h3>
          <div className="flex items-center text-xs text-muted-foreground gap-1 flex-wrap">
            <MapPin className="w-3 h-3 flex-shrink-0 text-primary/60" />
            <span>{listing.suburb}, {listing.city}</span>
            <span className="opacity-40 mx-1">·</span>
            <span className="font-medium text-foreground/70">{listing.category}</span>
          </div>
        </div>

        {listing.badges && listing.badges.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {listing.badges.slice(0, 3).map(badge => (
              <Badge
                key={badge}
                variant="outline"
                className="text-[10px] px-2 py-0.5 rounded-full font-normal border-border/50 text-muted-foreground flex items-center gap-1"
              >
                <CheckCircle2 className="w-2.5 h-2.5 text-primary/60" />
                {badge}
              </Badge>
            ))}
          </div>
        )}

        <p className="text-sm text-muted-foreground line-clamp-2 flex-1 leading-relaxed">
          {listing.short_description}
        </p>

        {listing.services && listing.services.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {listing.services.slice(0, 3).map(service => (
              <span
                key={service}
                className="text-[11px] px-2 py-0.5 bg-secondary/60 text-secondary-foreground rounded-full"
              >
                {service}
              </span>
            ))}
            {listing.services.length > 3 && (
              <span className="text-[11px] px-2 py-0.5 bg-secondary/30 text-muted-foreground rounded-full">
                +{listing.services.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2 pt-3 border-t border-border/40">
          {listing.booking_url ? (
            <Button asChild size="sm" className="w-full font-medium rounded-lg" data-testid={`button-book-${listing.id}`}>
              <a href={listing.booking_url} target="_blank" rel="noopener noreferrer">
                <Calendar className="w-3.5 h-3.5 mr-1.5" /> Book Online
              </a>
            </Button>
          ) : listing.phone ? (
            <Button asChild size="sm" variant="default" className="w-full font-medium rounded-lg" data-testid={`button-call-${listing.id}`}>
              <a href={`tel:${listing.phone}`}>
                <Phone className="w-3.5 h-3.5 mr-1.5" /> {listing.phone}
              </a>
            </Button>
          ) : null}

          <div className="flex gap-2">
            {listing.website && (
              <Button asChild variant="outline" size="sm" className="flex-1 text-xs bg-transparent rounded-lg" data-testid={`button-website-${listing.id}`}>
                <a href={listing.website} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-3 h-3 mr-1" /> Website
                </a>
              </Button>
            )}
            {listing.phone && listing.booking_url && (
              <Button asChild variant="outline" size="sm" className="flex-1 text-xs bg-transparent rounded-lg" data-testid={`button-call-alt-${listing.id}`}>
                <a href={`tel:${listing.phone}`}>
                  <Phone className="w-3 h-3 mr-1" /> Call
                </a>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
