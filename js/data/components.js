window.OPTICAL = window.OPTICAL || {};
var OPTICAL = window.OPTICAL;

// ── Component categories ─────────────────────────────────────────────────────
OPTICAL.componentCategories = {
  txrx:  {
    name: "Transmit, Receive & IP",
    emoji: "🔌",
    blurb: "Where your bits become light and light becomes bits again — routers, coherent pluggables, and the transponders they're steadily retiring."
  },
  ols:   {
    name: "Optical Line System",
    emoji: "🌈",
    blurb: "The gauntlet between the endpoints: everything that merges, steers, boosts, and trims your wavelengths in flight."
  },
  plant: {
    name: "The Fiber Plant",
    emoji: "🕸️",
    blurb: "The glass itself and the panels where it's patched — the part you lease, splice, document, and occasionally defend from backhoes."
  },
  test:  {
    name: "Test & Control",
    emoji: "🔬",
    blurb: "The instruments and brains that measure the light, certify the link, and tell you what's actually going on out there."
  }
};

// ── The parts bin: every component on (or pointed at) the lightpath ─────────
OPTICAL.components = [
  {
    id: "router",
    name: "Router / switch",
    category: "txrx",
    emoji: "🚦",
    role: "The IP layer: where circuits (BGP/IS-IS/MPLS-SR) live — and, in IPoDWDM, the chassis hosting your line-side optics",
    dataProduced: [
      "Interface up/down state",
      "Traffic counters",
      "BGP / IS-IS adjacency state",
      "Optical telemetry (when hosting ZR pluggables)"
    ],
    detail: "The router is the air-traffic controller of the IP layer: it decides where every packet flies, speaks BGP and IS-IS with its neighbors, and keeps the traffic counters that prove your lightpath is earning its keep. In modern IP-over-DWDM it also becomes the launchpad — plug a coherent optic straight into a port and the router hosts the line side itself, no transport shelf required. Your circuits live here; the photons just carry them.",
    stages: [10, 11, 13],
    funFact: "In IPoDWDM the router eats the transponder's lunch: slot a ZR optic into a router port and an entire shelf of transport equipment vanishes from the rack elevation."
  },
  {
    id: "coherent-pluggable",
    name: "Coherent pluggable (400ZR / OpenZR+)",
    category: "txrx",
    emoji: "🔦",
    role: "Puts a DWDM wavelength directly in the router (IPoDWDM) — the modern line side",
    dataProduced: [
      "Tx power",
      "Rx power",
      "OSNR",
      "Pre-/post-FEC BER",
      "Chromatic dispersion",
      "Laser frequency",
      "Modulation & FEC config"
    ],
    detail: "This is a radio station in a matchbox: it takes ordinary grey bits from the router and broadcasts them as one precisely tuned color of laser light — for Operation Lightpath, DP-16QAM at ~60 Gbaud on channel 21 (193.7 THz / 1547.7 nm). Its coherent receiver is absurdly sensitive, and its DSP quietly undoes hundreds of kilometers of chromatic dispersion in silicon. It's also the chattiest thing on the mission, reporting Tx/Rx power, OSNR, and pre-/post-FEC BER — your best window into link health.",
    stages: [6, 8, 9, 13, 14],
    funFact: "The fiber under this pluggable took 12+ months of trenching, permits, and splicing to build. The pluggable itself shipped in a padded envelope."
  },
  {
    id: "transponder",
    name: "Transponder / muxponder",
    category: "txrx",
    emoji: "🔁",
    role: "O-E-O conversion: grey client light in, colored DWDM line wavelength out (muxponder aggregates several clients)",
    dataProduced: [
      "Tx/Rx power",
      "OSNR",
      "Pre-/post-FEC BER",
      "Client-to-line aggregation mapping (muxponder)"
    ],
    detail: "The transponder is a translator booth: the router speaks short-reach 'grey' light into one side, and the transponder re-speaks it as a colored DWDM wavelength ready for 480 km of glass — a full O-E-O (optical–electrical–optical) rebuild. A muxponder is the interpreter handling several delegates at once, aggregating multiple client ports onto one line wavelength. It's the traditional transport approach that ZR pluggables increasingly let you skip.",
    stages: [6, 9],
    funFact: "Router-side optics are called 'grey' because they're uncolored — generic short-reach light. The transponder's whole career is giving those bits a precise DWDM color."
  },
  {
    id: "mux-demux",
    name: "Mux / Demux (AWG)",
    category: "ols",
    emoji: "🎹",
    role: "Combines many λ onto one fiber, and splits them back out at the far end",
    dataProduced: [
      "Per-channel presence",
      "Insertion loss"
    ],
    detail: "An AWG is a prism that works in both directions: point dozens of colors at it and they merge onto a single strand of fiber; run it backwards and the combined beam fans back out into its component wavelengths, each to its own port. Picture a highway on-ramp merging 64 lanes into one — except the lanes never touch, because each wavelength keeps strictly to itself. And it's completely passive: no power, no software, just interference physics sorting the rainbow.",
    stages: [6, 7],
    funFact: "On a 75 GHz grid the C-band holds around 64 channels — and an AWG merges all of them onto one strand of glass while consuming exactly zero watts."
  },
  {
    id: "roadm",
    name: "ROADM (with WSS)",
    category: "ols",
    emoji: "🛤️",
    role: "Software-controlled add / drop / pass-through of wavelengths; degrees = fiber directions served",
    dataProduced: [
      "Per-λ power",
      "Blocked/passed state",
      "WSS attenuation",
      "Node degree"
    ],
    detail: "A ROADM is a programmable railway junction for colors of light: from software you can tell channel 21 to drop off at this station, wave channel 33 straight through, and add a brand-new wavelength onto the eastbound track — with nobody touching a patch cord. Its 'degrees' are the fiber directions it serves, and the WSS inside is the switch-yard that steers and attenuates each λ independently. This is what makes an optical network re-routable instead of hard-wired.",
    stages: [6, 7],
    funFact: "Degrees have nothing to do with temperature: an 8-degree ROADM node can hand any wavelength to any of eight fiber directions, entirely from software — zero truck rolls."
  },
  {
    id: "edfa",
    name: "EDFA (booster / preamp / in-line ILA)",
    category: "ols",
    emoji: "📢",
    role: "Amplifies the whole band optically, no O-E-O — booster at the head, preamp at the tail, ILAs in between",
    dataProduced: [
      "Gain (dB)",
      "Tilt",
      "Output power",
      "Input power",
      "Noise figure"
    ],
    detail: "An EDFA is a megaphone for the whole rainbow at once: every wavelength in the C-band gets 15–25 dB louder in a single pass, with no conversion back to electronics. Inside, a pump laser energizes erbium-doped fiber and your signal photons stimulate the erbium into emitting perfect copies of themselves. The catch: every amplifier also adds a whisper of random light (ASE noise), which is why OSNR only ever travels downhill — each of your five ILA huts takes a small, unavoidable bite.",
    stages: [6, 7, 13],
    funFact: "Erbium is a cosmic coincidence: the element happens to amplify light right where silica fiber is at its clearest, around 1550 nm. The periodic table pre-tuned your amplifier to your glass."
  },
  {
    id: "raman",
    name: "Raman amplifier",
    category: "ols",
    emoji: "🌊",
    role: "Distributed gain pumped into the fiber itself — low noise for long or lossy, OSNR-limited spans",
    dataProduced: [
      "Pump power",
      "On/off gain",
      "Safety interlock status"
    ],
    detail: "Where an EDFA is a megaphone at the station, Raman amplification turns the track itself into a moving walkway: a high-power pump laser is injected into the transmission fiber, and the span's own glass hands your signal energy as it travels. Because the gain is spread along the fiber instead of lumped at one box, it adds far less noise — the tool of choice when a long or high-loss span is OSNR-limited. The pump power is no joke, hence the safety interlocks that slam it off if a connector pops open.",
    stages: [6, 7],
    funFact: "It's named for C.V. Raman, who won the 1930 Nobel Prize for the scattering effect it exploits — decades before anyone had a fiber span worth amplifying."
  },
  {
    id: "voa",
    name: "VOA (variable optical attenuator)",
    category: "ols",
    emoji: "🎚️",
    role: "Trims per-channel power so every wavelength hits its target during balancing",
    dataProduced: [
      "Attenuation setpoint"
    ],
    detail: "A VOA is a dimmer switch for light — or better, one fader on a mixing desk that has a fader per wavelength. During power balancing you trim each channel so every λ launches at the same target (about +1 dBm per channel on this route) and the whole band arrives with uniform OSNR. Counterintuitive but true: in a system built to fight loss, deliberately adding a little attenuation is how you make the band fair.",
    stages: [7],
    funFact: "Some of the most expensive engineering hours in optical networking are spent deciding exactly how much light to throw away. Attenuation isn't waste — it's tuning."
  },
  {
    id: "osc",
    name: "OSC (optical supervisory channel)",
    category: "ols",
    emoji: "📻",
    role: "Out-of-band management and telemetry channel linking the OLS nodes",
    dataProduced: [
      "Node reachability",
      "Alarms",
      "Span health"
    ],
    detail: "The OSC is the line system's walkie-talkie: a dedicated management wavelength outside the traffic band that the nodes use to talk about themselves — reachability, alarms, span health. It stays up even when every payload channel is dark, which is exactly what you want when an ILA hut 200 km from anywhere needs to phone home. No OSC, no eyes on the middle of your route.",
    stages: [6, 13],
    funFact: "The OSC typically rides around 1510 nm — outside the EDFA's amplified band — so it hops off before every amplifier and gets rebuilt fresh at each hut, like a courier changing horses."
  },
  {
    id: "fiber",
    name: "Optical fiber (G.652.D / G.654.E)",
    category: "plant",
    emoji: "🧵",
    role: "The medium: hair-thin glass carrying every wavelength of Operation Lightpath",
    dataProduced: [
      "Length",
      "Attenuation/km",
      "Chromatic dispersion",
      "PMD",
      "Splice/connector events"
    ],
    detail: "A strand of glass thinner than a human hair and so pure that your light loses only ~0.2 dB per km at 1550 nm — half your photons gone roughly every 15 km, which sounds brutal until you remember copper gives up in meters. G.652.D is the standard single-mode workhorse you've leased for this 480 km route; G.654.E's larger effective area shows up on premium long-haul builds. 'Dark' fiber just means nobody has lit it yet — bringing the light is your job.",
    stages: [3, 4],
    funFact: "Optical fiber is so transparent that if the ocean were made of it, you could see the seafloor from the surface — 11 km straight down."
  },
  {
    id: "patch-panel",
    name: "Patch panels / cross-connects",
    category: "plant",
    emoji: "🔀",
    role: "Physical interconnection points — where fibers meet, mate, and get documented",
    dataProduced: [
      "Port mapping",
      "Polarity",
      "LOA/CFA records"
    ],
    detail: "Patch panels are the airport gates of the fiber world: the physical ports where your leased pair meets your equipment at the demarc, all recorded in port maps and LOA/CFA paperwork. Get the Tx/Rx polarity crossed and both ends sit there shouting into each other's mouths, hearing nothing. Unglamorous, and absolutely mission-critical.",
    stages: [3, 4, 6],
    funFact: "The LOA/CFA — Letter of Authorization / Connecting Facility Assignment — tells a meet-me-room tech exactly which port is yours. It may be the least glamorous, most outage-preventing document in networking."
  },
  {
    id: "otdr",
    name: "OTDR (optical time-domain reflectometer)",
    category: "test",
    emoji: "📡",
    role: "Maps the fiber by its backscatter: event losses, reflectance, and distance-to-fault",
    dataProduced: [
      "Per-event splice/connector loss",
      "Reflectance",
      "Attenuation/km",
      "Distance-to-fault",
      "Total length (the fiber map)"
    ],
    detail: "An OTDR is radar for glass: it fires a pulse down the fiber, listens to the faint backscatter, and converts echo timing into a meter-accurate map of the entire span — every splice (~0.1 dB), every connector (0.3–0.5 dB), and, on a bad day, the backhoe bite at km 212. At Stage 4 it certifies the plant event by event; at Stage 14 it finds the break. One trace is worth a thousand guesses.",
    stages: [4, 14],
    funFact: "Across your entire 480 km route, a good OTDR can place a fiber break to within a few meters — close enough to tell the splice crew which fence post to park beside."
  },
  {
    id: "olts",
    name: "OLTS (light source + power meter)",
    category: "test",
    emoji: "⚖️",
    role: "Measures end-to-end insertion loss at the operating wavelength — the Tier-1 certification",
    dataProduced: [
      "Total end-to-end link loss (the Tier-1 certification number)"
    ],
    detail: "An OLTS is a scale for light: a calibrated source on one end of the span, a power meter on the other, and one honest number in between — the total insertion loss at your operating wavelength. Where the OTDR tells the story event by event, the OLTS delivers the verdict you compare against the budget (~17–19 dB per span on this route). Pass that number, and the fiber has earned the right to be lit.",
    stages: [4],
    funFact: "Testing tiers sound bureaucratic until they save you: Tier 1 (OLTS) certifies the loss, Tier 2 adds the OTDR trace. Strict shops demand both before a single photon of production traffic."
  },
  {
    id: "osa",
    name: "OSA (optical spectrum analyzer)",
    category: "test",
    emoji: "📊",
    role: "Shows power vs wavelength across the band: per-channel power, OSNR, spectral shape",
    dataProduced: [
      "Per-channel power",
      "OSNR",
      "Spectral shape"
    ],
    detail: "An OSA spreads the whole C-band into a graph of power versus wavelength — like the equalizer display on a stereo, except every bar is a 400G wavelength. Each channel appears as a peak, and the gap between peak and noise floor is your OSNR: Operation Lightpath needs ≥26 dB and commissioned at a comfy 29.5. That noise floor between the peaks? ASE from your amplifiers — light the EDFAs made up all on their own.",
    stages: [7, 8, 14],
    funFact: "OSNR is quoted in a 0.1 nm reference bandwidth — a convention so entrenched that quoting it any other way earns you side-eye at the optical bench."
  },
  {
    id: "power-meter",
    name: "Optical power meter",
    category: "test",
    emoji: "🌡️",
    role: "Reads absolute optical power at any point, in dBm",
    dataProduced: [
      "Absolute optical power (dBm)"
    ],
    detail: "The humble power meter is a thermometer for light: clip it onto any point in the path and it tells you exactly how many dBm are flowing past — no drama, no interpretation. It answers the first question of every health check and every 2 a.m. troubleshoot: is the light even there, and is it in the window (-12 to -5 dBm at your receiver, -8.2 dBm baseline)? Simple instrument, first responder.",
    stages: [4, 7, 14],
    funFact: "dBm is logarithmic: every -3 dB means half your photons are gone. A reading of -30 dBm isn't 'a bit less' than 0 dBm — it's one thousandth of the power."
  },
  {
    id: "inspection-scope",
    name: "VFL / inspection scope",
    category: "test",
    emoji: "🧐",
    role: "Finds dirty endfaces and short-run faults before they find you",
    dataProduced: [
      "Endface image (pass/fail)",
      "Visual fault location"
    ],
    detail: "The inspection scope shows you a connector endface at fingerprint scale — and at that scale, one smudge of skin oil is a boulder rolled across a highway only ~9 µm wide. Dirty connectors are the #1 real-world cause of optical faults, which makes this cheap little microscope the highest-ROI instrument in your kit. Its sidekick, the VFL, pumps visible red light into a patch cord so breaks and tight bends literally glow.",
    stages: [4, 14],
    funFact: "The field rule is 'inspect, clean, inspect' — because cleaning can smear as easily as it removes. Veterans never mate a connector they haven't looked at, no matter how factory-fresh it is."
  },
  {
    id: "bert",
    name: "BERT (bit error rate tester)",
    category: "test",
    emoji: "🎯",
    role: "Injects known traffic and counts every errored bit",
    dataProduced: [
      "BER",
      "Error-free seconds"
    ],
    detail: "A BERT is the world's most pedantic proofreader: it pumps a known pattern through the link at line rate and checks every single bit that comes back against what it sent. At 400 Gb/s versus a post-FEC target of ~10⁻¹⁵, even one flipped bit roughly every 42 minutes would register — which is why acceptance includes a long soak, not a quick glance. Error-free seconds are the receipts you hand to operations.",
    stages: [8, 10],
    funFact: "At 400 Gb/s, a post-FEC BER of 10⁻¹⁵ works out to one errored bit per ~2,500 seconds — you can soak all afternoon and legitimately catch zero errors."
  },
  {
    id: "nms",
    name: "NMS / controller / GNPy planning",
    category: "test",
    emoji: "🧠",
    role: "Manages the OLS, models the link (GNPy), and raises the alarms",
    dataProduced: [
      "Provisioned state",
      "Predicted OSNR/reach",
      "Alarms"
    ],
    detail: "The NMS is mission control: the room full of screens that models the link before it exists (GNPy predicted your 29.5 dB OSNR back at the design review), pushes provisioning during turn-up, and never stops watching alarms afterward. It's the one component that shows up in nearly every stage of the pipeline, from design package to the 2 a.m. page. If the OSC is the walkie-talkie, the NMS is the person holding it.",
    stages: [2, 5, 6, 7, 9, 12, 13],
    funFact: "GNPy, the open-source optical path simulator, is the same class of physics engine hyperscalers use to decide whether a route closes — and it's a pip install away."
  }
];
