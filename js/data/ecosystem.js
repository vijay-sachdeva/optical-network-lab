window.OPTICAL = window.OPTICAL || {};
var OPTICAL = window.OPTICAL; // browser: no-op alias; Node vm (tools/validate.js): binds the bare name

/* ============================================================
   File 6 — The Glass & The Players
   Cable anatomy (strand → pair → cable → Tbps) and the
   industry value chain. Numbers are typical/illustrative.
   ============================================================ */

OPTICAL.glass = {
  intro: "Operation Lightpath leases ONE fiber pair — but that pair lives inside a cable, the cable lives inside a conduit, and the economics of the whole industry hide in those nesting dolls. Here's the anatomy, from a single hair of glass to petabits per trench.",
  layers: [
    {
      id: "strand",
      name: "The strand",
      emoji: "🧵",
      what: "One glass fiber — ~9 µm core, thinner than a human hair. This is the atomic unit: all ~64 DWDM channels of a fully-loaded C-band ride ONE strand, each in its own wavelength slot. In standard long-haul practice a strand carries light in one direction.",
      numbers: "1 strand = up to ~25 Tbps (C-band, 64 × 400G) with today's illustrative system — on glass that was probably trenched a decade before the optics existed."
    },
    {
      id: "pair",
      name: "The pair",
      emoji: "🔗",
      what: "Two strands — one transmitting east, one transmitting west — make one bidirectional link. This is the unit of commerce: dark-fiber IRUs, LOA/CFAs, and Operation Lightpath's lease are all denominated in FIBER PAIRS. When sourcing says 'we bought a pair on that route,' they mean two strands of the same cable, patched at both ends.",
      numbers: "1 pair = 2 strands = one full-duplex line system. Lightpath uses exactly one — with 63 more channel slots to grow into before touching more glass."
    },
    {
      id: "cable",
      name: "The cable",
      emoji: "🪢",
      what: "Strands are ribbonized and bundled into cables. Terrestrial long-haul cables commonly carry 144–864 strands; modern high-count ribbon cables for metro and data-center trunks reach 1,728–6,912. Subsea is the opposite game: amplifier power is the constraint, so ocean cables historically carried 4–8 pairs, with modern space-division designs pushing 16–24.",
      numbers: "A modest 432-strand terrestrial cable = 216 pairs. At ~25 Tbps per pair fully lit, that's ~5.4 Pbps of potential in one cable — most of it dark, waiting."
    },
    {
      id: "conduit",
      name: "The conduit & the trench",
      emoji: "🕳️",
      what: "Cables get pulled through ducts; ducts share a trench; and the TRENCH is where the money went — permits, right-of-way, boring crews, 12+ months of lead time. The glass itself is a rounding error next to the civil work. This is why builders pull the highest strand count they can afford and why spare conduit is treated like gold: capacity upgrades then become an optics problem, not a construction problem.",
      numbers: "Rule of thumb the industry lives by: the marginal cost of more strands is tiny while the trench is open — and astronomical after it closes."
    }
  ],
  math: {
    title: "The capacity math (illustrative)",
    lines: [
      "C-band usable spectrum ≈ 4.8 THz. On a 75 GHz grid → ~64 channels per strand.",
      "64 channels × 400 Gb/s (OpenZR+ DP-16QAM, the Lightpath generation) ≈ 25.6 Tbps per pair, each direction.",
      "Add the L-band (C+L line system) → roughly double: ~50 Tbps per pair.",
      "Next generations fatten the channels: 800G in ~112.5 GHz or 1.2T in ~150 GHz keep pushing per-pair totals toward 35–40+ Tbps in C-band alone.",
      "The upgrade miracle: all of that growth happens by swapping OPTICS. The strand in the ground never changes — glass trenched in 2010 carries 400G waves it was never designed to imagine."
    ]
  },
  generations: [
    { label: "100G DP-QPSK · 50 GHz grid", channels: 96, gbps: 100, note: "the 2015-era workhorse" },
    { label: "400G DP-16QAM · 75 GHz grid", channels: 64, gbps: 400, note: "the Lightpath generation" },
    { label: "800G · ~112.5 GHz", channels: 42, gbps: 800, note: "current leading edge" },
    { label: "1.2T · ~150 GHz", channels: 32, gbps: 1200, note: "arriving now" }
  ],
  strandOptions: [144, 432, 864, 1728, 3456],
  insight: "Read the asymmetry and you understand the industry: trenching is slow and brutally expensive; glass is cheap while the trench is open; and capacity per strand keeps compounding through optics alone. That's why hyperscalers buy 20-year IRUs on pairs they won't fully light for a decade — the glass is the option contract, the optics are the exercise."
};

OPTICAL.players = [
  {
    id: "hyperscalers",
    name: "Hyperscalers & content platforms",
    emoji: "☁️",
    who: "Google, Meta, Microsoft, AWS",
    role: "The demand engine — and, increasingly, their own carriers.",
    sells: "Nothing here; they BUY. Their network-investments and sourcing teams sign dark-fiber IRUs and capacity deals, then their optical teams design and operate the photonic layer in-house.",
    stages: [1, 2, 3, 13],
    insight: "The plot twist of the last decade: hyperscalers stopped being customers of networks and became builders of them. AI training clusters have turned their capacity forecasts from 'aggressive' to 'infrastructure-warping' — a single campus can now demand more inter-site bandwidth than a 2015 national backbone."
  },
  {
    id: "carriers",
    name: "Fiber providers & carriers",
    emoji: "🛣️",
    who: "Lumen, Zayo, Arelion, Crown Castle, euNetworks",
    role: "Own the routes, conduit, and glass — the landlords of the lightpath.",
    sells: "Dark fiber (IRUs and leases), lit wavelengths, and managed services. Lightpath's Stage-3 delivery package — pair IDs, LOA/CFA, demarcs — came from a provider like this.",
    stages: [3, 4],
    insight: "Their inventory is literally buried treasure: routes trenched during the dot-com boom still sell today, because right-of-way is nearly impossible to re-create. The dark-fiber IRU business quietly boomed when hyperscalers decided owning the photonic layer beat renting waves — one 20-year IRU signature can light a route for decades."
  },
  {
    id: "construction",
    name: "Construction & engineering firms",
    emoji: "🚧",
    who: "Quanta Services, Dycom, MasTec + armies of regional boring and splicing crews",
    role: "Turn permits and route maps into glass in the ground.",
    sells: "Trenching, directional boring, cable pulling, splicing, and restoration — the physical work behind every 'fiber delivered' milestone (and, occasionally, behind every fiber cut).",
    stages: [3, 14],
    insight: "The 12+ month lead time that drives Stage-1 planning lives almost entirely here: permits, utility locates, county-by-county right-of-way. The splice crew that fixes your 02:00 backhoe cut and the crew that caused it are sometimes, awkwardly, the same company."
  },
  {
    id: "glassmakers",
    name: "Fiber & cable manufacturers",
    emoji: "🏭",
    who: "Corning, Prysmian, OFS (Furukawa), Sumitomo",
    role: "Draw the actual glass and ribbonize it into cable.",
    sells: "The fiber itself — G.652.D single-mode workhorse, G.654.E large-area long-haul — plus high-count ribbon cables, connectors, and splice hardware.",
    stages: [3],
    insight: "Corning has been drawing fiber since 1970, and the physics keeps aging gracefully: strands they shipped decades ago carry coherent formats no one had imagined. When hyperscaler DC-interconnect demand spiked, high-count cable (3,456+ strands) went from exotic to standard almost overnight."
  },
  {
    id: "linesystem",
    name: "Optical line-system vendors",
    emoji: "🌈",
    who: "Ciena, Nokia (incl. Infinera), Cisco optical",
    role: "Build the photonic layer: ROADMs, WSS, EDFAs/Raman, mux/demux, and the line-management software.",
    sells: "The open line system (OLS) that Lightpath's wavelength rides — every box in Stages 6–7 except the pluggable — plus planning and control software.",
    stages: [2, 6, 7, 8],
    insight: "Ciena's WaveLogic coherent DSP lineage basically set the industry's cadence for a decade. The strategic squeeze: ZR pluggables moved the wavelength into the router, so line-system vendors now sell 'open' line systems that amplify anyone's light — and compete on software, amplifiers, and the parts of physics you can't put in a pluggable."
  },
  {
    id: "optics",
    name: "Coherent optics & DSP silicon",
    emoji: "🔦",
    who: "Acacia (Cisco), Marvell, Lumentum, Coherent Corp, InnoLight",
    role: "Make the ZR/ZR+ pluggables and the DSP chips inside them.",
    sells: "The padded-envelope end of the industry: 400ZR/OpenZR+/800ZR modules, coherent DSPs, tunable lasers, and modulators.",
    stages: [2, 9],
    insight: "The 400ZR moment was the industry's iPhone-ification: a coherent transponder that once filled a shelf became a module in a router port, at a fraction of the cost, defined by an open standard. Cisco buying Acacia for ~$4.5B was the receipt for how strategic that little envelope became."
  },
  {
    id: "routers",
    name: "Router & switching vendors",
    emoji: "🚦",
    who: "Arista, Juniper (HPE), Cisco, Nokia",
    role: "Build the IP layer — and, in the IPoDWDM era, the chassis that hosts the wavelength itself.",
    sells: "The routers and switches where circuits (BGP/IS-IS) live; every ZR pluggable needs a high-density port to call home.",
    stages: [9, 10, 11, 13],
    insight: "IPoDWDM redrew the org chart as much as the network: when the wavelength plugs into the router, the optical team and the IP team suddenly share a box, a budget, and a 02:00 page. Arista's data-center dominance plus ZR optics is a direct run at transport spend that used to belong entirely to the line-system vendors."
  },
  {
    id: "test",
    name: "Test & measurement",
    emoji: "🔬",
    who: "VIAVI, EXFO, Anritsu",
    role: "Make the instruments that generate the pipeline's ground truth.",
    sells: "OTDRs, OSAs, OLTS kits, inspection scopes, BERTs — the entire Stage-4 and Stage-14 toolbag.",
    stages: [4, 8, 14],
    insight: "Every acceptance record, every distance-to-fault, every 'measured ≤ budgeted' gate in this app is a number one of these instruments produced. Quietly one of the best businesses in the chain: every crew needs the tools, every fault needs a trace, and the install base never stops breaking things."
  },
  {
    id: "standards",
    name: "Standards bodies & open ecosystems",
    emoji: "📜",
    who: "OIF (400ZR), OpenZR+ MSA, OpenROADM, ITU-T, Telecom Infra Project",
    role: "Write the agreements that make multi-vendor light interoperable.",
    sells: "Nothing — and that's the point. OIF defined 400ZR; OpenZR+ extended it with oFEC and multi-rate modes; ITU-T G.694.1 defines the flexible grid your 75 GHz channel plan lives on.",
    stages: [2, 9],
    insight: "Lightpath's whole design rests on paperwork: two vendors' pluggables lock across 480 km because a standards body agreed on the waveform down to the FEC. Hyperscalers bankrolled much of this openness deliberately — interoperable optics means no vendor ever owns their wavelength roadmap."
  },
  {
    id: "subsea",
    name: "Subsea specialists",
    emoji: "🌊",
    who: "SubCom, Alcatel Submarine Networks, NEC",
    role: "The deep-water chapter: design, lay, and repair ocean cables.",
    sells: "Complete submarine systems — cable, repeaters (amplifiers powered over the cable's copper sheath), landing stations — plus fleets of cable ships for laying and repair.",
    stages: [3],
    insight: "Subsea inverts the terrestrial math: strand count is precious (repeater power is the constraint), so ocean systems carry ~12–24 pairs and squeeze them hard — Google's Dunant ships ~250 Tbps on 12 pairs. Hyperscalers now anchor most new transatlantic builds; the cable ship fleet is so small and booked that a bad fault season makes global headlines."
  }
];
