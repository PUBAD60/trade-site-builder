/** One line-icon set: 32 grid, 2 px stroke, round ends. Icon.astro and the hero tiles both draw from it. */
export const icons: Record<string, string> = {
  burst: '<path d="M2 11h9M2 19h9M30 11h-9M30 19h-9M11 8v14M21 8v14"/><path d="M16 2v6M12.5 4l1.5 5M19.5 4L18 9"/><path d="M16 21c-1.8 2.4-2.6 3.7-2.6 5a2.6 2.6 0 0 0 5.2 0c0-1.3-.8-2.6-2.6-5z"/>',
  gas: '<path d="M16 3c1 5 8 7.600 8 15.500A8 8 0 0 1 16 27a8 8 0 0 1-8-8.500c0-3.500 1.800-5.500 3.300-7.500.6 2.200 1.500 3.200 2.700 3.700C13.500 10 14 6 16 3z"/><path d="M16 27c-2.200 0-3.700-1.600-3.700-3.700 0-2.100 1.700-3.200 3.700-5.300 2 2.100 3.700 3.200 3.700 5.300 0 2.100-1.500 3.700-3.700 3.700z"/>',
  toilet: '<path d="M7 3h8v11H7zM5 14h22c0 5-3.500 8.500-8 9.500V29H9v-6C6.500 21 5 18 5 14z"/><path d="M11 6.500v2"/>',
  sewage: '<path d="M16 3v11M11.500 7.500L16 3l4.500 4.500"/><path d="M3 19c2.200-2 4.300-2 6.500 0s4.300 2 6.500 0 4.300-2 6.500 0 4.300 2 6.500 0M3 26c2.200-2 4.300-2 6.500 0s4.300 2 6.500 0 4.300-2 6.500 0 4.300 2 6.500 0"/>',
  leak: '<path d="M3 4h26M10 4v8a6 6 0 0 0 12 0V9.500h7M5 4v0"/><path d="M16 22c-1.700 2.200-2.400 3.400-2.400 4.600a2.400 2.400 0 0 0 4.800 0c0-1.200-.7-2.400-2.400-4.600z"/>',
  drain: '<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="7.500"/><path d="M11 11l10 10M21 11L11 21"/>',
  cold: '<path d="M10 3h12a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 27v2M21 27v2"/><path d="M16 9v11M11.300 11.800l9.400 5.400M20.700 11.800l-9.400 5.400"/>',
  phone: '<path d="M10.500 4.500l3 7-3.500 2.500c1.600 3.400 4.600 6.400 8 8l2.500-3.500 7 3V26a3 3 0 0 1-3 3C13 29 3 19 3 7.500a3 3 0 0 1 3-3z"/>',
  fixture: '<path d="M9 29V13h9a5 5 0 0 1 5 5v2M5 29h8M6 8h6M9 8v5"/><path d="M23 24.5v.01M23 28v.01"/>',
  supply: '<circle cx="16" cy="18" r="11"/><path d="M16 18l5-5M10 18h1.5M16 11v1.5M22 18h-1.5M13 3h6M16 3v4"/>',
  planned: '<path d="M5 7h22v20H5zM5 13h22M11 4v6M21 4v6"/><path d="M11.5 20l3 3 6-6"/>',
  other: '<circle cx="8" cy="16" r="1.8"/><circle cx="16" cy="16" r="1.8"/><circle cx="24" cy="16" r="1.8"/>',
};
export const iconSvg = (name: string) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name] ?? icons.leak}</svg>`;
