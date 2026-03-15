import { MealBuddyPage } from "@/components/campus-food-map/MealBuddyPage";

export default function MealBuddyRoute({
  searchParams
}: {
  searchParams?: {
    restaurant?: string;
  };
}) {
  return <MealBuddyPage preferredRestaurantId={searchParams?.restaurant ?? null} />;
}
