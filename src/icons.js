// A single stroke grid for navigation and actions.
const shapes = {
  search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 15.5 22 22',
  map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
  pin: 'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1114 0M15 10a3 3 0 11-6 0 3 3 0 016 0',
  locate: 'M20 12a8 8 0 11-16 0 8 8 0 0116 0M12 2v5m0 10v5M2 12h5m10 0h5M11 12h2',
  arrow: 'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7',
  camera:'M3 7h5l2-3h4l2 3h5v13H3ZM16 13a4 4 0 11-8 0 4 4 0 018 0',
  note:'M6 3h14v18H6zM3 7h5m-5 5h5m-5 5h5m3-9h5m-5 4h4',
  sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  close:'M5 5l14 14M19 5 5 19', chevron:'M9 5l7 7-7 7',check:'M4 12l5 5L20 6',
  trash:'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5', plus:'M12 4v16M4 12h16',
  globe:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  home:'M3 10 12 3l9 7v11h-7v-8h-4v8H3z',
  day:'M3 5h18v16H3zM7 3v5m10-5v5M3 11h18M8 15h2m4 0h2',
  more:'M4 6h16M4 12h16M4 18h16', share:'M12 15V2m-4 4 4-4 4 4M8 10H4v11h16V10h-4',
  info:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M12 11v6M12 7v.5',
  phone:'M6 2h12v20H6zM11 19h2', privacy:'M12 2l8 4v6q0 6-8 10-8-4-8-10V6ZM8 12l3 3 5-6',
  dots:'M12 4v1m0 6v1m0 6v1'
};
export const icon = name => '<svg class="ico" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+shapes[name]+'"/></svg>';
