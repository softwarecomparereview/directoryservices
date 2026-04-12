import { MapPin, Phone, Globe, Calendar, Star, Award, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Listing } from "@/hooks/use-data";
import { useState } from "react";

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const [imageError, setImageError] = useState(false);
  
  // Base URL resolution for assets
  const baseUrl = import.meta.env.BASE_URL;
  const imagePath = imageError || !listing.image ? `${baseUrl}images/placeholder-wellness.png` : (listing.image.startsWith('/') ? `${baseUrl}${listing.image.substring(1)}` : listing.image);

  return (
    <Card className={`overflow-hidden h-full flex flex-col transition-all duration-200 hover:shadow-md ${listing.premium ? 'border-primary/40 shadow-sm' : ''}`} data-testid={`card-listing-${listing.id}`}>
      <div className="relative aspect-[4/3] sm:aspect-[16/9] md:aspect-[4/3] overflow-hidden bg-muted">
        {listing.featured && (
          <div className="absolute top-3 left-3 z-10">
            <Badge variant="secondary" className="bg-primary text-primary-foreground border-none font-medium flex items-center gap-1 shadow-sm px-2.5 py-1">
              <Star className="w-3 h-3 fill-current" /> Featured
            </Badge>
          </div>
        )}
        <div className="absolute top-3 right-3 z-10 flex gap-2">
          <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm text-foreground hover:bg-white font-semibold">
            {listing.price_band}
          </Badge>
        </div>
        <img
          src={imagePath}
          alt={listing.business_name}
          className="object-cover w-full h-full transition-transform duration-500 hover:scale-105"
          onError={() => setImageError(true)}
          loading="lazy"
        />
      </div>
      
      <CardContent className="p-5 flex-1 flex flex-col">
        <div className="mb-3">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-serif text-xl font-bold leading-tight line-clamp-2">
              {listing.business_name}
            </h3>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground mb-3 gap-1">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{listing.suburb}, {listing.city}</span>
            <span className="mx-1.5 opacity-50">•</span>
            <span className="truncate font-medium text-foreground/80">{listing.category}</span>
          </div>
          
          {listing.badges && listing.badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {listing.badges.slice(0, 3).map(badge => (
                <Badge key={badge} variant="outline" className="text-xs bg-muted/50 font-normal border-border/50 text-muted-foreground flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  {badge}
                </Badge>
              ))}
            </div>
          )}
        </div>
        
        <p className="text-sm text-muted-foreground line-clamp-3 mb-5 flex-1">
          {listing.short_description}
        </p>
        
        {listing.services && listing.services.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-1.5">
            {listing.services.slice(0, 3).map(service => (
              <span key={service} className="text-xs px-2 py-1 bg-secondary text-secondary-foreground rounded-md">
                {service}
              </span>
            ))}
            {listing.services.length > 3 && (
              <span className="text-xs px-2 py-1 bg-secondary/50 text-secondary-foreground/70 rounded-md">
                +{listing.services.length - 3} more
              </span>
            )}
          </div>
        )}
        
        <div className="grid grid-cols-1 gap-2 mt-auto pt-4 border-t border-border/50">
          {listing.booking_url ? (
            <Button asChild className="w-full font-medium" data-testid={`button-book-${listing.id}`}>
              <a href={listing.booking_url} target="_blank" rel="noopener noreferrer">
                <Calendar className="w-4 h-4 mr-2" /> Book Now
              </a>
            </Button>
          ) : listing.phone ? (
            <Button asChild variant="default" className="w-full font-medium" data-testid={`button-call-${listing.id}`}>
              <a href={`tel:${listing.phone}`}>
                <Phone className="w-4 h-4 mr-2" /> Call {listing.phone}
              </a>
            </Button>
          ) : null}
          
          <div className="flex gap-2">
            {listing.website && (
              <Button asChild variant="outline" className="flex-1 text-sm bg-transparent" data-testid={`button-website-${listing.id}`}>
                <a href={listing.website} target="_blank" rel="noopener noreferrer">
                  <Globe className="w-3.5 h-3.5 mr-1.5" /> Website
                </a>
              </Button>
            )}
            {listing.phone && listing.booking_url && (
              <Button asChild variant="outline" className="flex-1 text-sm bg-transparent" data-testid={`button-call-alt-${listing.id}`}>
                <a href={`tel:${listing.phone}`}>
                  <Phone className="w-3.5 h-3.5 mr-1.5" /> Call
                </a>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
