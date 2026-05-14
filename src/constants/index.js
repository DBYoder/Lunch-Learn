export const BEVEL_RAISED = 'inset -1px -1px 0 #404040, inset 1px 1px 0 #fff, inset -2px -2px 0 #808080, inset 2px 2px 0 #DFDFDF'
export const BEVEL_SUNKEN = 'inset 1px 1px 0 #404040, inset -1px -1px 0 #fff, inset 2px 2px 0 #808080, inset -2px -2px 0 #DFDFDF'
export const BEVEL_FLAT   = 'inset -1px -1px 0 #fff, inset 1px 1px 0 #808080'

export const PAGE_URLS = {
  home:     'http://www.trailblaze98.net/index.htm',
  upcoming: 'http://www.trailblaze98.net/races/upcoming.htm',
  detail:   'http://www.trailblaze98.net/races/detail.htm',
  results:  'http://www.trailblaze98.net/results/index.htm',
  signup:   'http://www.trailblaze98.net/register/form.htm',
  gpx:      'http://www.trailblaze98.net/downloads/gpx.htm',
}

export const PAGE_TITLES = {
  home:     'Home',
  upcoming: 'Upcoming Races',
  detail:   'Race Details',
  results:  'Results',
  signup:   'Register',
  gpx:      'GPX Downloads',
}

export const THEMES = {
  navy:    { from: '#000080', to: '#1084D0', desktop: '#008080' },
  green:   { from: '#1a5200', to: '#2d8c1a', desktop: '#004d3a' },
  crimson: { from: '#6b0010', to: '#b80020', desktop: '#5c2020' },
  night:   { from: '#1c1c50', to: '#3535a0', desktop: '#0f0f28' },
}

export const SPEED_MAP = {
  slow:   { marqueeSpeed: 42, runnerDuration: 32 },
  normal: { marqueeSpeed: 20, runnerDuration: 18 },
  turbo:  { marqueeSpeed: 7,  runnerDuration: 6  },
}

export const TWEAK_DEFAULTS = { theme: 'navy', speed: 'normal' }
