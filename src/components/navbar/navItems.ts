export interface NavItem {
  label: string
  to: string
}

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Courses', to: '/courses' },
  { label: 'Categories', to: '/categories' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]
