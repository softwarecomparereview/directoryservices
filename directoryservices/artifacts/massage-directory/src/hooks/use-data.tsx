import { useState, useEffect, createContext, useContext } from "react";

export type Listing = {
  id: string;
  business_name: string;
  city: string;
  suburb: string;
  category: string;
  short_description: string;
  price_band: string;
  address: string;
  phone: string | null;
  website: string | null;
  booking_url: string | null;
  featured: boolean;
  premium: boolean;
  badges: string[];
  services: string[];
  opening_hours: string;
  review_summary: string;
  image: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  listing_count: number;
};

export type Suburb = {
  id: string;
  name: string;
  city: string;
  state: string;
  postcode: string;
  slug: string;
  listing_count: number;
  description: string;
};

type DataContextType = {
  listings: Listing[];
  categories: Category[];
  suburbs: Suburb[];
  isLoading: boolean;
};

const DataContext = createContext<DataContextType>({
  listings: [],
  categories: [],
  suburbs: [],
  isLoading: true,
});

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Omit<DataContextType, "isLoading">>({
    listings: [],
    categories: [],
    suburbs: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const base = import.meta.env.BASE_URL;
        const [listingsRes, categoriesRes, suburbsRes] = await Promise.all([
          fetch(`${base}data/listings.json`),
          fetch(`${base}data/categories.json`),
          fetch(`${base}data/suburbs.json`),
        ]);
        
        const listings = await listingsRes.json();
        const categories = await categoriesRes.json();
        const suburbs = await suburbsRes.json();
        
        setData({ listings, categories, suburbs });
      } catch (error) {
        console.error("Failed to load data", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <DataContext.Provider value={{ ...data, isLoading }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
