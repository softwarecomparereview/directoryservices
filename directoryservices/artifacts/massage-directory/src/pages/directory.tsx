import { SEO } from "@/components/seo";
import { useData } from "@/hooks/use-data";
import { ListingCard } from "@/components/listing-card";
import { useState, useMemo, useCallback } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function Directory() {
  const { listings, categories, suburbs, isLoading } = useData();

  const searchParams = new URLSearchParams(window.location.hash.split("?")[1] || window.location.search);
  const initialCategory = searchParams.get("category") || "all";
  const initialCity = searchParams.get("city") || "all";

  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState(initialCity);
  const [suburbFilter, setSuburbFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [priceFilter, setPriceFilter] = useState("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(true);

  const resetFilters = useCallback(() => {
    setSearchTerm("");
    setCityFilter("all");
    setSuburbFilter("all");
    setCategoryFilter("all");
    setPriceFilter("all");
    setFeaturedOnly(false);
  }, []);

  const filteredListings = useMemo(() => {
    return listings.filter(listing => {
      const matchesSearch =
        listing.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.short_description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.suburb.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCity = cityFilter === "all" || listing.city === cityFilter;
      const matchesSuburb = suburbFilter === "all" || listing.suburb === suburbFilter;
      let matchesCategory = categoryFilter === "all";
      if (categoryFilter !== "all") {
        const catObj = categories.find(c => c.id === categoryFilter);
        if (catObj) matchesCategory = listing.category === catObj.name;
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

  const activeFilterCount = [
    searchTerm !== "",
    cityFilter !== "all",
    suburbFilter !== "all",
    categoryFilter !== "all",
    priceFilter !== "all",
    featuredOnly,
  ].filter(Boolean).length;

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Massage & Therapy Providers — Melbourne and Sydney",
    "itemListElement": filteredListings.slice(0, 20).map((l, index) => ({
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
        description="Search 178 verified massage, beauty, and wellness providers in Melbourne and Sydney. Filter by suburb, modality, and price."
        schema={schema}
      />

      <div className="bg-muted/50 border-b border-border py-10 px-4">
        <div className="container mx-auto max-w-5xl">
          <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">Provider Directory</h1>
          <p className="text-muted-foreground text-base max-w-2xl">
            {listings.length} verified practices across Melbourne and Sydney — filter by suburb, treatment type, and budget.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-screen-xl">

        {/* Mobile filter toggle */}
        <div className="lg:hidden mb-4 flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            onClick={() => setFiltersVisible(!filtersVisible)}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <Badge className="ml-1 h-4 w-4 p-0 text-[10px] flex items-center justify-center rounded-full bg-primary text-primary-foreground">
                {activeFilterCount}
              </Badge>
            )}
          </Button>
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="text-muted-foreground gap-1">
              <X className="w-3.5 h-3.5" /> Clear all
            </Button>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-8">

          {/* Filters Sidebar */}
          {(filtersVisible || window.innerWidth >= 1024) && (
            <aside className="w-full lg:w-72 shrink-0">
              <div className="bg-card border border-border rounded-2xl p-6 lg:sticky lg:top-24 space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-primary" />
                    <h2 className="font-semibold">Refine results</h2>
                  </div>
                  {activeFilterCount > 0 && (
                    <button onClick={resetFilters} className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                      <X className="w-3 h-3" /> Reset
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="search" className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Keyword</Label>
                  <div className="relative mt-1.5">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="Name, suburb, service..."
                      className="pl-9 rounded-lg"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">City</Label>
                  <Select value={cityFilter} onValueChange={(val) => { setCityFilter(val); setSuburbFilter("all"); }}>
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder="All Cities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Cities</SelectItem>
                      <SelectItem value="Melbourne">Melbourne</SelectItem>
                      <SelectItem value="Sydney">Sydney</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Suburb</Label>
                  <Select value={suburbFilter} onValueChange={setSuburbFilter} disabled={availableSuburbs.length === 0}>
                    <SelectTrigger className="rounded-lg">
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

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Treatment Type</Label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {categories.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.icon} {c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Price Range</Label>
                  <Select value={priceFilter} onValueChange={setPriceFilter}>
                    <SelectTrigger className="rounded-lg">
                      <SelectValue placeholder="Any Price" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Any Price</SelectItem>
                      <SelectItem value="$">$ — Accessible</SelectItem>
                      <SelectItem value="$$">$$ — Standard</SelectItem>
                      <SelectItem value="$$$">$$$ — Premium</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-3 py-1 border-t border-border pt-4">
                  <Switch
                    id="featured-only"
                    checked={featuredOnly}
                    onCheckedChange={setFeaturedOnly}
                  />
                  <div>
                    <Label htmlFor="featured-only" className="cursor-pointer font-medium text-sm">Featured only</Label>
                    <p className="text-xs text-muted-foreground">Show hand-picked picks</p>
                  </div>
                </div>
              </div>

              {/* Sidebar AdSense slot */}
              <div className="mt-6 hidden lg:block" id="adsense-sidebar" aria-label="Advertisement">
                <div className="bg-muted/50 border border-dashed border-border rounded-xl p-6 text-center">
                  <p className="text-xs text-muted-foreground/50 uppercase tracking-widest">Advertisement</p>
                </div>
              </div>
            </aside>
          )}

          {/* Results */}
          <main className="flex-1 min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Showing{" "}
                <span className="font-semibold text-foreground">{filteredListings.length}</span>
                {" "}of <span className="font-semibold text-foreground">{listings.length}</span> providers
                {cityFilter !== "all" && <span className="text-primary"> in {cityFilter}</span>}
              </p>
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap gap-2">
                  {cityFilter !== "all" && <Badge variant="secondary" className="gap-1">{cityFilter} <X className="w-3 h-3 cursor-pointer" onClick={() => setCityFilter("all")} /></Badge>}
                  {suburbFilter !== "all" && <Badge variant="secondary" className="gap-1">{suburbFilter} <X className="w-3 h-3 cursor-pointer" onClick={() => setSuburbFilter("all")} /></Badge>}
                  {categoryFilter !== "all" && <Badge variant="secondary" className="gap-1">{categories.find(c => c.id === categoryFilter)?.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setCategoryFilter("all")} /></Badge>}
                  {priceFilter !== "all" && <Badge variant="secondary" className="gap-1">{priceFilter} <X className="w-3 h-3 cursor-pointer" onClick={() => setPriceFilter("all")} /></Badge>}
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-80 bg-muted rounded-xl animate-pulse" />)}
              </div>
            ) : filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredListings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed border-border">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-xl font-serif font-semibold mb-2">No providers match your filters</h3>
                <p className="text-muted-foreground mb-6 text-sm">
                  Try a broader search — remove a filter or change the suburb.
                </p>
                <Button onClick={resetFilters} className="rounded-full">
                  Clear all filters
                </Button>
              </div>
            )}

            {filteredListings.length > 0 && (
              <div className="mt-10 py-6 border-t border-border text-center">
                <p className="text-sm text-muted-foreground">
                  All {filteredListings.length} results shown. Want your practice listed?{" "}
                  <a href="#/submit" className="text-primary hover:underline">Submit a listing</a>.
                </p>
              </div>
            )}
          </main>

        </div>
      </div>
    </>
  );
}
