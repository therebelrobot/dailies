/**
 * Exobiology specimen database.
 * Each entity is a named Trek character with five scannable attributes.
 * Species / Affiliation / Quadrant / Era / Trait — the whole game is
 * attribute overlap against the daily target.
 */

export interface TrekEntity {
  name: string;
  species: string;
  aff: string;
  quad: "Alpha" | "Beta" | "Gamma" | "Delta" | "Unknown";
  eras: string[]; // series codes
  trait: string;
  blurb: string;
}

export const ENTITIES: TrekEntity[] = [
  { name: "Spock", species: "Vulcan", aff: "Starfleet", quad: "Beta", eras: ["TOS", "DIS", "PIC"], trait: "telepath", blurb: "Science officer, ambassador, and the galaxy's most famous half-breed." },
  { name: "Leonard McCoy", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS"], trait: "scientist", blurb: "A country doctor who never met a transporter he trusted." },
  { name: "James T. Kirk", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "PIC"], trait: "maverick", blurb: "The youngest captain in Starfleet history, and it showed." },
  { name: "Nyota Uhura", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "DIS"], trait: "linguist", blurb: "Communications officer; opened hailing frequencies in forty languages." },
  { name: "Khan Noonien Singh", species: "Augment", aff: "Independent", quad: "Alpha", eras: ["TOS", "ENT"], trait: "augmented", blurb: "Product of late-20th-century eugenics. Superior in every way — he'll tell you." },
  { name: "Q", species: "Q", aff: "Q Continuum", quad: "Unknown", eras: ["TNG", "DS9", "VOY", "PIC", "LD"], trait: "omnipotent", blurb: "A being for whom space, time and manners are optional." },
  { name: "Jean-Luc Picard", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "LD"], trait: "diplomat", blurb: "Earl Grey, archaeology, and an unreasonable devotion to the Prime Directive." },
  { name: "William Riker", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "LD"], trait: "maverick", blurb: "First officer who sat like he owned the chair." },
  { name: "Data", species: "Android", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC"], trait: "positronic", blurb: "Fully functional positronic android; aspiration: humanity." },
  { name: "Geordi La Forge", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "LD"], trait: "engineer", blurb: "Chief engineer who sees the ship better than anyone — literally." },
  { name: "Deanna Troi", species: "Betazoid", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "LD"], trait: "empath", blurb: "Ship's counselor; felt trouble before it knocked." },
  { name: "Worf", species: "Klingon", aff: "Starfleet", quad: "Beta", eras: ["TNG", "DS9", "PIC", "LD"], trait: "warrior", blurb: "Raised by humans, died in an accident, honored in Sto-vo-kor. He got better." },
  { name: "Beverly Crusher", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "LD"], trait: "scientist", blurb: "Surgeon, dancer, and the reason the EMH exists." },
  { name: "Tasha Yar", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG"], trait: "security", blurb: "Survived the failed colony of Turkana IV; didn't survive season one." },
  { name: "Lore", species: "Android", aff: "Independent", quad: "Alpha", eras: ["TNG", "PIC"], trait: "positronic", blurb: "Data's elder brother. All the ambition, none of the ethics." },
  { name: "Benjamin Sisko", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DS9"], trait: "emissary", blurb: "The Emissary of the Prophets; punched Q and threw baseballs at gonads." },
  { name: "Kira Nerys", species: "Bajoran", aff: "Bajoran Militia", quad: "Alpha", eras: ["DS9"], trait: "resistance", blurb: "Grew up in the Cardassian occupation. Never fully learned to stop fighting." },
  { name: "Odo", species: "Changeling", aff: "Bajoran Militia", quad: "Gamma", eras: ["DS9"], trait: "shapeshifter", blurb: "Constable of Deep Space Nine; found justice in a jug." },
  { name: "Quark", species: "Ferengi", aff: "Independent", quad: "Alpha", eras: ["DS9", "LD"], trait: "merchant", blurb: "Bar owner, arms dealer, relief of profit. Rule of Acquisition #1 applies." },
  { name: "Jadzia Dax", species: "Trill", aff: "Starfleet", quad: "Alpha", eras: ["DS9"], trait: "symbiont", blurb: "Eight lifetimes of memory in one irresistible smile." },
  { name: "Julian Bashir", species: "Augment", aff: "Starfleet", quad: "Alpha", eras: ["DS9"], trait: "augmented", blurb: "Genetically enhanced without consent; chose to be a doctor anyway." },
  { name: "Elim Garak", species: "Cardassian", aff: "Obsidian Order", quad: "Alpha", eras: ["DS9"], trait: "spy", blurb: "A simple tailor. Lie #1: that sentence." },
  { name: "Dukat", species: "Cardassian", aff: "Cardassian Union", quad: "Alpha", eras: ["DS9"], trait: "tyrant", blurb: "The most decorated gul in the Cardassian fleet, and the least remorseful." },
  { name: "Weyoun", species: "Vorta", aff: "Dominion", quad: "Gamma", eras: ["DS9"], trait: "clone", blurb: "Founders' liaison, current edition. There's always another." },
  { name: "Kathryn Janeway", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["VOY", "PRO"], trait: "determined", blurb: "Stranded her crew 70,000 light-years from home and refused to notice." },
  { name: "Seven of Nine", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["VOY", "PIC", "LD"], trait: "cyborg", blurb: "Former drone of the Borg Collective. Reclaimed her name, kept the efficiency." },
  { name: "Tom Paris", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["VOY", "LD"], trait: "pilot", blurb: "Cleared of a treason charge by flying a shuttle into a wormhole. Repeatedly." },
  { name: "B'Elanna Torres", species: "Klingon", aff: "Starfleet", quad: "Alpha", eras: ["VOY", "LD"], trait: "engineer", blurb: "Half-human, half-Klingon, all temper. Chief engineer by way of the Maquis." },
  { name: "Tuvok", species: "Vulcan", aff: "Starfleet", quad: "Beta", eras: ["VOY", "PRO"], trait: "telepath", blurb: "Security chief; reprimanded Janeway's humor on at least one occasion." },
  { name: "The Doctor", species: "Hologram", aff: "Starfleet", quad: "Alpha", eras: ["VOY", "PRO"], trait: "hologram", blurb: "Emergency Medical Hologram, Mark I. Please state the nature of the medical emergency." },
  { name: "Kes", species: "Ocampa", aff: "Independent", quad: "Delta", eras: ["VOY"], trait: "telekinetic", blurb: "Nine-year lifespan, telekinetic spikes, and a departure nobody explains." },
  { name: "Neelix", species: "Talaxian", aff: "Independent", quad: "Delta", eras: ["VOY"], trait: "cook", blurb: "Ship's cook, morale officer, and the reason no one starved." },
  { name: "Jonathan Archer", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["ENT"], trait: "pioneer", blurb: "First captain of the first warp-5 starship. Beagle enthusiast." },
  { name: "T'Pol", species: "Vulcan", aff: "Starfleet", quad: "Beta", eras: ["ENT"], trait: "telepath", blurb: "Science officer assigned to keep humans out of trouble; mostly failed." },
  { name: "Phlox", species: "Denobulan", aff: "Starfleet", quad: "Beta", eras: ["ENT"], trait: "physician", blurb: "Optimistic denobulan doctor with three wives and a sickbay full of exotics." },
  { name: "Shran", species: "Andorian", aff: "Andorian Empire", quad: "Beta", eras: ["ENT"], trait: "warrior", blurb: "Pink-skin. The antenna twitches when he's interested." },
  { name: "Michael Burnham", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "mutineer", blurb: "Raised on Vulcan, court-martialed for mutiny, promoted anyway. Twice." },
  { name: "Saru", species: "Kelpien", aff: "Starfleet", quad: "Unknown", eras: ["DIS"], trait: "threat-sense", blurb: "Kelpien first officer whose threat ganglia never fully retired." },
  { name: "Gabriel Lorca", species: "Human", aff: "Terran Empire", quad: "Alpha", eras: ["DIS"], trait: "strategist", blurb: "Kept a tribble and a fortune teller on the ready room shelf." },
  { name: "Hugh Culber", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "physician", blurb: "Ship's doctor who came back from the dead to keep doing it." },
  { name: "Martok", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["DS9"], trait: "warrior", blurb: "Son of Mauk-to'Vor. Commoner, chancellor, and a genuinely good man." },
  { name: "Gowron", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TNG", "DS9"], trait: "politician", blurb: "Chancellor of the High Council. You can tell by the eyes." },
  { name: "Lwaxana Troi", species: "Betazoid", aff: "Independent", quad: "Alpha", eras: ["TNG", "DS9"], trait: "empath", blurb: "Daughter of the Fifth House, Holder of the Sacred Chalice of Rixx." },
  { name: "Reginald Barclay", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "VOY"], trait: "engineer", blurb: "Brilliant diagnostician, pathological holo-addict. The Pathfinder project was his." },
  { name: "Seska", species: "Cardassian", aff: "Independent", quad: "Delta", eras: ["VOY"], trait: "spy", blurb: "Brought aboard a Starfleet ship by hiding what she really was." },
  { name: "Nog", species: "Ferengi", aff: "Starfleet", quad: "Alpha", eras: ["DS9"], trait: "pioneer", blurb: "First Ferengi in Starfleet. Looted his way into a uniform." },
  { name: "Rom", species: "Ferengi", aff: "Ferengi Alliance", quad: "Alpha", eras: ["DS9", "LD"], trait: "engineer", blurb: "Quark's brother. The brother with the Nobel-caliber brain." },
  { name: "Leeta", species: "Bajoran", aff: "Ferengi Alliance", quad: "Alpha", eras: ["DS9", "LD"], trait: "charm", blurb: "Dabo girl turned dabo boss. Wife of the Grand Nagus." },
];

/** Trait vocabulary — used for autocomplete hints and legend. */
export const TRAITS = [...new Set(ENTITIES.map((e) => e.trait))].sort();
