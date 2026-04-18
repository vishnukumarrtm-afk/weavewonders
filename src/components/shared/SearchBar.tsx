"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SearchBarProps {
  categories?: { id: string; name: string }[];
  defaultQuery?: string;
  defaultCategory?: string;
  className?: string;
}

export default function SearchBar({
  categories = [],
  defaultQuery = "",
  defaultCategory = "",
  className = "",
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultQuery);
  const [category, setCategory] = useState(defaultCategory);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) {
      params.set("search", query.trim());
    }
    if (category) {
      params.set("category", category);
    }
    const qs = params.toString();
    router.push(`/products${qs ? `?${qs}` : ""}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className={`flex w-full items-center gap-2 ${className}`}
    >
      {/* Category Filter */}
      {categories.length > 0 && (
        <Select value={category} onValueChange={(val) => setCategory(val === "__all__" ? "" : val)}>
          <SelectTrigger className="h-10 w-40 shrink-0 border-amber-200 bg-white text-sm text-amber-800 focus:ring-amber-300">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
        <Input
          type="text"
          placeholder="Search handlooms, silk sarees, fabrics..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-10 border-amber-200 bg-white pl-10 pr-4 text-sm placeholder:text-amber-400 focus-visible:border-amber-400 focus-visible:ring-amber-200/50"
        />
      </div>

      {/* Search Button */}
      <Button
        type="submit"
        className="h-10 shrink-0 bg-amber-700 px-6 text-white hover:bg-amber-800"
      >
        <Search className="mr-2 size-4" />
        Search
      </Button>
    </form>
  );
}
