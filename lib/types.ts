export type SearchStatus = "pending" | "completed" | "failed";

export interface Search {
  id: string;
  query: string;
  category: string | null;
  location: string | null;
  status: SearchStatus;
  result_count: number | null;
  created_at: string;
}

export interface Business {
  id: string;
  search_id: string;
  name: string | null;
  address: string | null;
  phone: string | null;
  rating: number | null;
  website: string | null;
  category: string | null;
  created_at: string;
}

export const CATEGORIES = [
  "Food & Beverage",
  "Health & Wellness",
  "Retail",
  "Professional Services",
  "Other",
] as const;
