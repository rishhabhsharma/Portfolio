import { Button } from "@/components/ui/button";

export const FilterSidebar = ({
  categories,
  occasions,
  selectedCategory,
  selectedOccasion,
  onCategoryChange,
  onOccasionChange,
}) => {
  return (
    <aside className="space-y-8 border border-[#E5E0D8] bg-[#F4F1EA] p-5" data-testid="shop-filter-sidebar">
      <section data-testid="category-filter-section">
        <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-[#4A0404]">Category</h3>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedCategory === "All" ? "default" : "outline"}
            className="rounded-none border-[#C5A059] px-3 text-xs uppercase tracking-[0.15em]"
            onClick={() => onCategoryChange("All")}
            data-testid="category-filter-all"
          >
            All
          </Button>
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              className="rounded-none border-[#C5A059] px-3 text-xs uppercase tracking-[0.15em]"
              onClick={() => onCategoryChange(category)}
              data-testid={`category-filter-${category.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {category}
            </Button>
          ))}
        </div>
      </section>

      <section data-testid="occasion-filter-section">
        <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-[#4A0404]">Occasion</h3>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedOccasion === "All" ? "default" : "outline"}
            className="rounded-none border-[#C5A059] px-3 text-xs uppercase tracking-[0.15em]"
            onClick={() => onOccasionChange("All")}
            data-testid="occasion-filter-all"
          >
            All
          </Button>
          {occasions.map((occasion) => (
            <Button
              key={occasion}
              variant={selectedOccasion === occasion ? "default" : "outline"}
              className="rounded-none border-[#C5A059] px-3 text-xs uppercase tracking-[0.15em]"
              onClick={() => onOccasionChange(occasion)}
              data-testid={`occasion-filter-${occasion.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {occasion}
            </Button>
          ))}
        </div>
      </section>
    </aside>
  );
};
