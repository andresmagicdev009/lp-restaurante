import { useEffect } from "react"
import type { RestaurantKey } from "@/types/restaurant"

export function useRestaurantSync(
  selectedRestaurant: RestaurantKey | null,
  setter: (key: RestaurantKey) => void
) {
  useEffect(() => {
    if (selectedRestaurant !== null) setter(selectedRestaurant)
  }, [selectedRestaurant, setter])
}
