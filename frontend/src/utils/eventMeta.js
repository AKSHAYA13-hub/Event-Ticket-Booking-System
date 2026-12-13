/** Category list, labels and the local banner image for each event. No network images are used. */
export const CATEGORIES = ['Music', 'Technology', 'Sports', 'Business', 'Theatre', 'Workshops', 'Entertainment']

// Older or custom category names still get sensible artwork.
const ALIASES = {
  concert: 'music', conference: 'technology', tech: 'technology', workshop: 'workshops', comedy: 'entertainment',
  networking: 'business', startup: 'business', drama: 'theatre', dance: 'theatre', sport: 'sports',
}
const KNOWN = ['music', 'technology', 'sports', 'business', 'theatre', 'workshops', 'entertainment']

const DOT_COLORS = {
  music: '#ff7a1a', technology: '#22d3ee', sports: '#34d399', business: '#ffc933',
  theatre: '#ff5d8f', workshops: '#2ec4b6', entertainment: '#c084fc', default: '#a9a5d6',
}

export function categoryKey(category = '') {
  const key = String(category).trim().toLowerCase()
  const resolved = ALIASES[key] ?? key
  return KNOWN.includes(resolved) ? resolved : 'default'
}

export const categoryColor = (category) => DOT_COLORS[categoryKey(category)]

/** Picks one of two banners per category, always the same one for the same event. */
export function eventImage(event) {
  const seed = [...String(event.code ?? event.name ?? '')].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return `${import.meta.env.BASE_URL}events/${categoryKey(event.category)}-${(seed % 2) + 1}.svg`
}
