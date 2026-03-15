import { CampusFoodMapApp } from "@/components/campus-food-map/CampusFoodMapApp";

export default function HomePage({
  searchParams
}: {
  searchParams?: {
    focus?: string;
  };
}) {
  return <CampusFoodMapApp initialFocusRestaurantId={searchParams?.focus ?? null} />;
}
