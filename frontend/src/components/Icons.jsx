const base = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
const icon = (children) => function Icon({ size = 18, className = '' }) {
  return <svg {...base} width={size} height={size} className={className}>{children}</svg>
}

export const SearchIcon = icon(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>)
export const CalendarIcon = icon(<><rect x="3" y="4" width="18" height="18" rx="3" /><path d="M16 2v4M8 2v4M3 10h18" /></>)
export const ClockIcon = icon(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>)
export const PinIcon = icon(<><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>)
export const TicketIcon = icon(<><path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1Z" /><path d="M13 5v14" strokeDasharray="2 3" /></>)
export const ArrowIcon = icon(<path d="M5 12h14M13 6l6 6-6 6" />)
export const SeatIcon = icon(<><path d="M5 11V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5" /><path d="M3 13a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v5H3Z" /><path d="M6 21v-3M18 21v-3" /></>)
export const FilterIcon = icon(<path d="M3 5h18M6 12h12M10 19h4" />)
export const CheckIcon = icon(<path d="m5 12 5 5 9-10" />)
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />)
export const MinusIcon = icon(<path d="M5 12h14" />)
export const CloseIcon = icon(<path d="M6 6l12 12M18 6 6 18" />)
