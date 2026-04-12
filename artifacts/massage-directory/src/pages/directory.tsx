import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { useState, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export default function Directory() {
  const { listings, categories, suburbs, isLoading } = useData();
  const [location] = useLocation();
  
  // Extract query params manually since wouter doesn't have a built-in hook for it
  const searchParams = new URLSearchParams(window.location.search);
  const initialCategory = searchParams.get("category") || "all";
  const initialCity = searchParams.get("city") || "all";
  
  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState(initialCity);
  const [suburbFilter, setSuburbFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [priceFilter, setPriceFilter] = useState("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  // Update URL when filters change (optional, but good for shareability)
  useEffect(() => {
    // We only update internal state, avoiding complex URL sync for simplicity in this demo,
    // but we respect initial load params.
  }, [cityFilter, categoryFilter]);

  const filteredListings = useMemo(() => {
    return listings.filter(listing => {
      const matchesSearch = listing.business_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            listing.short_description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCity = cityFilter === "all" || listing.city === cityFilter;
      const matchesSuburb = suburbFilter === "all" || listing.suburb === suburbFilter;
      
      // Handle category matching - the category in listing is the name, not the ID
      let matchesCategory = categoryFilter === "all";
      if (categoryFilter !== "all") {
        const catObj = categories.find(c => c.id === categoryFilter);
        if (catObj) {
          matchesCategory = listing.category === catObj.name;
        }
      }
      
      const matchesPrice = priceFilter === "all" || listing.price_band === priceFilter;
      const matchesFeatured = !featuredOnly || listing.featured;

      return matchesSearch && matchesCity && matchesSuburb && matchesCategory && matchesPrice && matchesFeatured;
    });
  }, [listings, searchTerm, cityFilter, suburbFilter, categoryFilter, priceFilter, featuredOnly, categories]);

  const availableSuburbs = useMemo(() => {
    if (cityFilter === "all") return suburbs;
    return suburbs.filter(s => s.city === cityFilter);
  }, [suburbs, cityFilter]);

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": filteredListings.map((l, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "LocalBusiness",
        "name": l.business_name,
        "address": {
          "@type": "PostalAddress",
          "streetAddress": l.address,
          "addressLocality": l.suburb,
          "addressRegion": l.city === "Melbourne" ? "VIC" : "NSW",
          "addressCountry": "AU"
        },
        "telephone": l.phone,
        "priceRange": l.price_band
      }
    }))
  };

  return (
    <>
      <SEO 
        title="Find Massage & Therapy Providers | Massage Services For You"
        description="Search our complete directory of verified massage, beauty, and wellness providers in Melbourne and Sydney."
        schema={schema}
      />
      
      <div className="bg-muted/30 border-b border-border py-12 px-4">
        <div className="container mx-auto">
          <h1 className="text-4xl font-serif font-bold mb-4">Provider Directory</h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Find the right practitioner for your needs. Filter by location, modality, and price to discover trusted local studios.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Filters Sidebar */}
          <aside className="w-full lg:w-1/4 space-y-8">
            <div className="bg-card border border-border rounded-xl p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
                <Filter className="w-5 h-5" />
                <h2 className="font-semibold text-lg">Filters</h2>
              </div>
              
              <div className="space-y-6">
                {/* Search */}
                <div className="space-y-2">
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="search"
                      placeholder="Name or keyword..." 
                      className="pl-9"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                {/* City */}
                <div className="space-y-2">
                  <Label>City</Label>
                  <Select value={cityFilter} onValueChange={(val) => {
                    setCityFilter(val);
                    setSuburbFilter("all"); // Reset suburb when city changes
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Cities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Cities</SelectItem>
                      <SelectItem value="Melbourne">Melbourne</SelectItem>
                      <SelectItem value="Sydney">Sydney</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Suburb */}
                <div className="space-y-2">
                  <Label>Suburb</Label>
                  <Select value={suburbFilter} onValueChange={setSuburbFilter} disabled={availableSuburbs.length === 0}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Suburbs" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Suburbs</SelectItem>
                      {availableSuburbs.map(s => (
                        <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Price */}
                <div className="space-y-2">
                  <Label>Price Range</Label>
                  <Select value={priceFilter} onValueChange={setPriceFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Prices" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Any Price</SelectItem>
                      <SelectItem value="$">$ (Accessible)</SelectItem>
                      <SelectItem value="$$">$$ (Standard)</SelectItem>
                      <SelectItem value="$$$">$$$ (Premium)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Featured Toggle */}
                <div className="flex items-center space-x-2 pt-2">
                  <Switch 
                    id="featured-only" 
                    checked={featuredOnly}
                    onCheckedChange={setFeaturedOnly}
                  />
                  <Label htmlFor="featured-only" className="cursor-pointer">Featured only</Label>
                </div>
                
                <Button 
                  variant="outline" 
                  className="w-full mt-4"
                  onClick={() => {
                    setSearchTerm("");
                    setCityFilter("all");
                    setSuburbFilter("all");
                    setCategoryFilter("all");
                    setPriceFilter("all");
                    setFeaturedOnly(false);
                  }}
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          </aside>

          {/* Results Area */}
          <main className="w-full lg:w-3/4">
            <div className="mb-6 flex justify-between items-center">
              <p className="text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{filteredListings.length}</span> results
              </p>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-96 bg-muted rounded-lg animate-pulse" />)}
              </div>
            ) : filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredListings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed border-border">
                <h3 className="text-xl font-semibold mb-2">No listings found</h3>
                <p className="text-muted-foreground mb-6">Try adjusting your filters to see more results.</p>
                <Button 
                  onClick={() => {
                    setSearchTerm("");
                    setCityFilter("all");
                    setSuburbFilter("all");
                    setCategoryFilter("all");
                    setPriceFilter("all");
                    setFeaturedOnly(false);
                  }}
                >
                  Clear all filters
                </Button>
              </div>
            )}
          </main>

        </div>
      </div>
    </>
  );
}
