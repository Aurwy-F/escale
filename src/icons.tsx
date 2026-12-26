const PATHS = {
  home: 'M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z',
  ticket: 'M3 7a2 2 0 012-2h14a2 2 0 012 2v3a2 2 0 000 4v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3a2 2 0 000-4zM14 6v2M14 11v2M14 16v2',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 010 7M18 15c2.5.6 4 2.600 4 6',
  plus: 'M12 5v14M5 12h14',
  back: 'M15 5l-7 7 7 7',
  gear: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 9a2 2 0 100-4 2 2 0 000 4zM10 19a2 2 0 100-4 2 2 0 000 4z',
  globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  ball: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 8l4 3-1.5 4.500h-5L8 11zM12 8V3M16 11l4.500-2M14.500 15.500l3 4M9.500 15.500l-3 4M8 11L3.500 9',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16a3 3 0 100-6 3 3 0 000 6z',
  book: 'M5 4a2 2 0 012-2h12v18H7a2 2 0 00-2 2zM5 4v18M9 7h6',
  wallet: 'M4 7h15a1 1 0 011 1v11H5a1 1 0 01-1-1zM4 7l11-4v4M16 13h1',
  bag: 'M5 8h14v13H5zM9 8V4h6v4',
  pin: 'M12 22s7-6.500 7-12a7 7 0 00-14 0c0 5.500 7 12 7 12zM12 12.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
}
export type IconName = keyof typeof PATHS

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
