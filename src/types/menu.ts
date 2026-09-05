import type { RestaurantKey } from "./restaurant"

export interface MenuItem {
  name:   string
  desc:   string
  price:  string
  badge?: string
  image?: string
}

export interface MenuCategory {
  title: string
  items: MenuItem[]
}

export interface RestaurantTab {
  key:      RestaurantKey
  label:    string
  subtitle: string
}
