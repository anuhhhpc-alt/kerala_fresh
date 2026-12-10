// days = how long a post stays visible. null = seller chooses.
export const CATEGORIES = [
  { id: 'leafy', label: 'Leafy vegetables (spinach, curry leaves)', days: 3 },
  { id: 'veg', label: 'Vegetables', days: 5 },
  { id: 'fruit', label: 'Fresh fruits', days: 5 },
  { id: 'long', label: 'Long-lasting (coconut, raw banana, tubers)', days: 20 },
  { id: 'other', label: 'Other (you choose the days)', days: null },
]

export const daysFor = (categoryId, customDays) => {
  const c = CATEGORIES.find((x) => x.id === categoryId)
  return c && c.days ? c.days : Number(customDays) || 5
}

export const addDays = (days) => new Date(Date.now() + days * 86400000).toISOString()

export const timeAgo = (iso) => {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 60) return `${Math.max(mins, 1)} min ago`
  if (mins < 1440) return `${Math.floor(mins / 60)} hours ago`
  return `${Math.floor(mins / 1440)} days ago`
}

export const daysLeft = (iso) => Math.max(Math.ceil((new Date(iso) - Date.now()) / 86400000), 0)
