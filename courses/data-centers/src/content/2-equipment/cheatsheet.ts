import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'servers-and-racks': 'Space, power and weight each limit a rack, and the first one you reach decides how many servers fit.',
    storage: 'Disks die every day, and the data survives because copies or parity spread it over many disks.',
    'the-network': 'Every leaf switch connects to every spine, so a broken spine slows the network but does not stop it.',
    'cables-and-fiber': 'Copper works for a few meters, and glass carries light from the next row to the next continent.',
    'workloads-and-power-draw': 'A server draws less than its label, and power that is reserved but never used is wasted money.',
  },
  formulas: [
    ['\\text{extra space} = p/d', 'Cost of parity with $d$ data pieces and $p$ parity pieces. It survives $p$ dead disks'],
    ['\\text{oversubscription} = \\frac{n \\, s}{u}', '$n$ servers that send $s$ each, through $u$ of cable toward the spines'],
    ['t = L / 204{,}000', 'Seconds for light to cross $L$ kilometers of fiber'],
  ],
  terms: [
    ['Rack unit (U)', '44.45 mm of height in a rack. A common rack has 42.'],
    ['Rack density', 'The power of all machines in one rack together.'],
    ['Erasure coding', 'Parity with several extra pieces, such as 17 + 3.'],
    ['Leaf switch', 'The switch in a rack that all its servers plug into.'],
    ['Back network', 'A separate network only for traffic between GPUs.'],
    ['Transceiver', 'A plug that turns electrical signals into light and back.'],
    ['Meet-me room', 'Where the networks of different companies are joined.'],
    ['Stranded power', 'Power that is reserved for machines but never used.'],
  ],
  numbers: [
    ['Typical rack in 2025', '7.5 kW'],
    ['NVL72 rack', '120 kW and about 1,470 kg'],
    ['DGX H100 server', '8U, 130 kg and 10.2 kW on the label'],
    ['Same kind of server, measured', '1.9 kW idle and 7.9 kW in training'],
    ['Hard disks that fail in a year', '1.36% at Backblaze in 2025'],
    ['Copper at 800 Gb/s', '2 m'],
    ['Across the Atlantic and back', 'about 65 ms'],
    ['Peak of reserved power', '97% for training and 79% for inference'],
  ],
  rules: [
    'Ask for free power before you ask for free space.',
    'Parity protects against dead disks, and only a backup protects against mistakes.',
    'Divide Gb/s by eight to get GB/s.',
    'Use copper as far as it reaches, then fiber.',
    'Size the breaker with the label and the bill with the measured average.',
  ],
} satisfies Cheatsheet
