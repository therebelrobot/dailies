/**
 * Exobiology specimen database.
 *
 * Each entity is a named Trek character with five scannable attributes
 * (Species / Affiliation / Quadrant / Era / Trait) plus a Memory Alpha page,
 * so every hint the game shows is traceable back to its source — the game is
 * meant to be read, not just played.
 *
 * - `quad` is the entity's home quadrant.
 * - `eras` is the set of series codes: TOS, TAS, DIS, SNW, TNG, DS9, VOY,
 *   ENT, PIC, LD, PRO, FILM (the films — prime and Kelvin are one).
 * - `wiki` overrides the Memory Alpha page title when it differs from `name`.
 *
 * The whole game is attribute overlap against the daily target.
 */

export type Quadrant = "Alpha" | "Beta" | "Gamma" | "Delta" | "Unknown";

export interface TrekEntity {
  name: string;
  species: string;
  aff: string;
  quad: Quadrant;
  eras: string[]; // series codes
  trait: string;
  blurb: string;
  /** Memory Alpha page title, when it differs from `name`. */
  wiki?: string;
}

export const MEMORY_ALPHA = "https://memory-alpha.fandom.com/wiki/";

/** Direct Memory Alpha link for any page title. */
export function wikiUrl(page: string): string {
  return MEMORY_ALPHA + encodeURIComponent(page.replace(/ /g, "_"));
}

/** Direct Memory Alpha link for an entity — the source behind every hint. */
export function memoryAlphaUrl(e: TrekEntity): string {
  return wikiUrl(e.wiki ?? e.name);
}

/** Series metadata for each era code: display name + Memory Alpha page. */
export const ERA_META: Record<string, { name: string; page: string }> = {
  TOS: { name: "The Original Series", page: "Star Trek: The Original Series" },
  TAS: { name: "The Animated Series", page: "Star Trek: The Animated Series" },
  DIS: { name: "Discovery", page: "Star Trek: Discovery" },
  SNW: { name: "Strange New Worlds", page: "Star Trek: Strange New Worlds" },
  TNG: { name: "The Next Generation", page: "Star Trek: The Next Generation" },
  DS9: { name: "Deep Space Nine", page: "Star Trek: Deep Space Nine" },
  VOY: { name: "Voyager", page: "Star Trek: Voyager" },
  ENT: { name: "Enterprise", page: "Star Trek: Enterprise" },
  PIC: { name: "Picard", page: "Star Trek: Picard" },
  LD: { name: "Lower Decks", page: "Star Trek: Lower Decks" },
  PRO: { name: "Prodigy", page: "Star Trek: Prodigy" },
  FILM: { name: "Films (1979–2016)", page: "Star Trek films" },
};

/** Era codes in production order (series, then the films). */
export const ERA_ORDER = ["ENT", "DIS", "SNW", "TOS", "TAS", "TNG", "DS9", "VOY", "LD", "PRO", "PIC", "FILM"];

/** Species whose page differs from the species name; `null` = no page. */
const SPECIES_PAGE: Record<string, string | null> = {
  AI: "Artificial intelligence",
  Unknown: null,
};

/** Memory Alpha link for a species, or null when there is no sensible page. */
export function speciesUrl(species: string): string | null {
  const page = Object.prototype.hasOwnProperty.call(SPECIES_PAGE, species)
    ? SPECIES_PAGE[species]
    : species;
  return page ? wikiUrl(page) : null;
}

/** Affiliations whose page differs from the name; `null` = no page. */
const AFF_PAGE: Record<string, string | null> = {
  Federation: "United Federation of Planets",
  "Suliban Cabal": "Cabal",
  Independent: null,
};

/** Memory Alpha link for an affiliation, or null when there is no sensible page. */
export function affUrl(aff: string): string | null {
  const page = Object.prototype.hasOwnProperty.call(AFF_PAGE, aff) ? AFF_PAGE[aff] : aff;
  return page ? wikiUrl(page) : null;
}

export const ENTITIES: TrekEntity[] = [
  // ────────────────────────────── The original 48 ──────────────────────────────
  { name: "Spock", species: "Vulcan", aff: "Starfleet", quad: "Beta", eras: ["TOS", "DIS", "PIC", "FILM"], trait: "telepath", blurb: "Science officer, ambassador, and the galaxy's most famous half-breed." },
  { name: "Leonard McCoy", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "FILM"], trait: "scientist", blurb: "A country doctor who never met a transporter he trusted." },
  { name: "James T. Kirk", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "PIC", "FILM"], trait: "maverick", blurb: "The youngest captain in Starfleet history, and it showed." },
  { name: "Nyota Uhura", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "DIS", "FILM"], trait: "linguist", blurb: "Communications officer; opened hailing frequencies in forty languages." },
  { name: "Khan Noonien Singh", species: "Augment", aff: "Independent", quad: "Alpha", eras: ["TOS", "ENT", "FILM"], trait: "augmented", blurb: "Product of late-20th-century eugenics. Superior in every way — he'll tell you." },
  { name: "Q", species: "Q", aff: "Q Continuum", quad: "Unknown", eras: ["TNG", "DS9", "VOY", "PIC", "LD"], trait: "omnipotent", blurb: "A being for whom space, time and manners are optional." },
  { name: "Jean-Luc Picard", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "LD", "FILM"], trait: "diplomat", blurb: "Earl Grey, archaeology, and an unreasonable devotion to the Prime Directive." },
  { name: "William Riker", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "LD", "FILM"], trait: "maverick", blurb: "First officer who sat like he owned the chair." },
  { name: "Data", species: "Android", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "FILM"], trait: "positronic", blurb: "Fully functional positronic android; aspiration: humanity." },
  { name: "Geordi La Forge", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "LD", "FILM"], trait: "engineer", blurb: "Chief engineer who sees the ship better than anyone — literally." },
  { name: "Deanna Troi", species: "Betazoid", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "LD", "FILM"], trait: "empath", blurb: "Ship's counselor; felt trouble before it knocked." },
  { name: "Worf", species: "Klingon", aff: "Starfleet", quad: "Beta", eras: ["TNG", "DS9", "PIC", "LD", "FILM"], trait: "warrior", blurb: "Raised by humans, died in an accident, honored in Sto-vo-kor. He got better." },
  { name: "Beverly Crusher", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "LD", "FILM"], trait: "scientist", blurb: "Surgeon, dancer, and the reason the EMH exists." },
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
  { name: "Kathryn Janeway", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["VOY", "PRO", "FILM"], trait: "determined", blurb: "Stranded her crew 70,000 light-years from home and refused to notice." },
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
  { name: "Reginald Barclay", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "VOY", "FILM"], trait: "engineer", blurb: "Brilliant diagnostician, pathological holo-addict. The Pathfinder project was his." },
  { name: "Seska", species: "Cardassian", aff: "Independent", quad: "Delta", eras: ["VOY"], trait: "spy", blurb: "Brought aboard a Starfleet ship by hiding what she really was." },
  { name: "Nog", species: "Ferengi", aff: "Starfleet", quad: "Alpha", eras: ["DS9"], trait: "pioneer", blurb: "First Ferengi in Starfleet. Looted his way into a uniform." },
  { name: "Rom", species: "Ferengi", aff: "Ferengi Alliance", quad: "Alpha", eras: ["DS9", "LD"], trait: "engineer", blurb: "Quark's brother. The brother with the Nobel-caliber brain." },
  { name: "Leeta", species: "Bajoran", aff: "Ferengi Alliance", quad: "Alpha", eras: ["DS9", "LD"], trait: "charm", blurb: "Dabo girl turned dabo boss. Wife of the Grand Nagus." },

  // ─────────────────────────────── The Original Series ───────────────────────────────
  { name: "Montgomery Scott", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "TAS", "TNG", "FILM"], trait: "engineer", blurb: "Miracle worker. Chief engineer of the Enterprise for three decades and three ships." },
  { name: "Hikaru Sulu", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "TAS", "FILM"], trait: "navigator", blurb: "Helmsman, botanist, and the only man in Starfleet who could fence with a rapier." },
  { name: "Pavel Chekov", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "TAS", "FILM"], trait: "navigator", blurb: "Navigator and security officer; eternally certain Russia invented everything first." },
  { name: "Christine Chapel", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "TAS", "SNW", "FILM"], trait: "physician", blurb: "Nurse turned doctor, and one of the few who kept coming back to the same ship." },
  { name: "Janice Rand", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "TAS", "FILM"], trait: "security", blurb: "The captain's yeoman; the beehive was the least of what she carried." },
  { name: "Sarek", species: "Vulcan", aff: "Federation", quad: "Beta", eras: ["TOS", "TNG", "DIS", "FILM"], trait: "diplomat", blurb: "Vulcan ambassador and Spock's father — a diplomat who married his opposite." },
  { name: "Amanda Grayson", species: "Human", aff: "Federation", quad: "Alpha", eras: ["TOS", "DIS", "FILM"], trait: "linguist", blurb: "Earth teacher who married a Vulcan and refused to apologize for the mess of it." },
  { name: "T'Pau", species: "Vulcan", aff: "Vulcan High Command", quad: "Beta", eras: ["TOS", "ENT"], trait: "politician", blurb: "Vulcan high priestess; the only person ever to refuse a seat on the Federation Council." },
  { name: "T'Pring", species: "Vulcan", aff: "Vulcan High Command", quad: "Beta", eras: ["TOS", "SNW"], trait: "telepath", blurb: "Spock's betrothed, then his equal. Rejects the rose — and the thorns." },
  { name: "Gary Mitchell", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS"], trait: "omnipotent", blurb: "The helmsman who got the god-powers and lost his mind. Jim's friend first." },
  { name: "Carol Marcus", species: "Human", aff: "Federation", quad: "Alpha", eras: ["TOS", "FILM"], trait: "scientist", blurb: "Project Genesis lead; raised the son Kirk never came back for." },
  { name: "David Marcus", species: "Human", aff: "Federation", quad: "Alpha", eras: ["TOS", "FILM"], trait: "scientist", blurb: "Kirk's son; a scientist who inherited the ego, the nerve, and the wrong fight." },
  { name: "Saavik", species: "Vulcan", aff: "Starfleet", quad: "Beta", eras: ["TOS", "FILM"], trait: "navigator", blurb: "Spock's protégée and the Genesis cadet who felt everything." },
  { name: "Valeris", species: "Vulcan", aff: "Starfleet", quad: "Beta", eras: ["TOS", "FILM"], trait: "spy", blurb: "The Vulcan officer who fired on Gorkon and called it logic." },
  { name: "Harry Mudd", species: "Human", aff: "Independent", quad: "Alpha", eras: ["TOS", "TAS", "DIS", "SNW"], trait: "con-man", blurb: "Interstellar rogue and phony-consortium tycoon. Never trust the deal." },
  { name: "Cyrano Jones", species: "Human", aff: "Independent", quad: "Alpha", eras: ["TOS", "TAS"], trait: "merchant", blurb: "A one-man sales force who made tribbles everyone else's problem." },
  { name: "Zefram Cochrane", species: "Human", aff: "Independent", quad: "Alpha", eras: ["TOS", "ENT", "FILM"], trait: "pioneer", blurb: "Built the first warp ship in a Montana silo and shook the Vulcans' hands." },
  { name: "Kor", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TOS", "DS9"], trait: "warrior", blurb: "Dahar master, legend of the Empire, and a man who genuinely loved war." },
  { name: "Koloth", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TOS", "TAS", "DS9"], trait: "warrior", blurb: "A Klingon captain with a grin, a Dahar master with a grudge." },
  { name: "Kang", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TOS", "DS9", "VOY"], trait: "warrior", blurb: "A hundred and forty years of Klingon soldiering; he died taking the ship with him." },
  { name: "Kruge", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TOS", "FILM"], trait: "warrior", blurb: "Klingon commander who stole the secret of Genesis and never told his crew." },
  { name: "Gorkon", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TOS", "FILM"], trait: "diplomat", blurb: "The chancellor who proposed peace with the Federation and was killed for it." },
  { name: "Azetbur", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TOS", "FILM"], trait: "politician", blurb: "Gorkon's daughter; chose her father's peace over his throne." },
  { name: "Chang", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TOS", "FILM"], trait: "strategist", blurb: "One-eyed general of the Khitomer conspiracy and the only one who could sneak up on a battlecruiser." },
  { name: "Trelane", species: "Q", aff: "Independent", quad: "Unknown", eras: ["TOS", "SNW"], trait: "omnipotent", blurb: "The Squire of Gothos: a godlike child — all but confirmed Q — with a planet-sized playroom and a bad temper." },
  { name: "Gorn", species: "Gorn", aff: "Gorn Hegemony", quad: "Beta", eras: ["TOS", "SNW"], trait: "hunter", blurb: "The Cestus III captain: slow, strong, and never negotiates from weakness." },
  { name: "Horta", species: "Horta", aff: "Independent", quad: "Alpha", eras: ["TOS"], trait: "miner", blurb: "A silicon-based lava-dweller; mourning a murdered brood is a language of its own." },
  { name: "M'Ress", species: "Caitian", aff: "Starfleet", quad: "Alpha", eras: ["TAS"], trait: "communications", blurb: "Caitian relief communications officer with a purr and a phaser." },
  { name: "Arex", species: "Edosian", aff: "Starfleet", quad: "Alpha", eras: ["TAS"], trait: "navigator", blurb: "Three-armed Edosian navigator; the crew member who can always lend a hand." },

  // ─────────────────────────────── The Next Generation ───────────────────────────────
  { name: "Wesley Crusher", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC", "FILM"], trait: "pioneer", blurb: "A gifted kid who saved the Enterprise more often than the officers admit, then left with the Traveler." },
  { name: "Guinan", species: "El-Aurian", aff: "Independent", quad: "Unknown", eras: ["TNG", "PIC", "FILM"], trait: "empath", blurb: "Ten Forward's bartender, older than memory, and a quiet wall for a whole crew." },
  { name: "Miles O'Brien", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "DS9"], trait: "engineer", blurb: "The most famous NCO in Starfleet; the man who actually made the ship work." },
  { name: "Katherine Pulaski", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG"], trait: "physician", blurb: "The Enterprise's second chief medical officer; blunt, brilliant, and no transporter." },
  { name: "Ro Laren", species: "Bajoran", aff: "Starfleet", quad: "Alpha", eras: ["TNG", "PIC"], trait: "resistance", blurb: "A Bajoran who lost her family to the Cardassians and joined Starfleet anyway." },
  { name: "Keiko O'Brien", species: "Human", aff: "Federation", quad: "Alpha", eras: ["TNG", "DS9"], trait: "scientist", blurb: "A botanist who taught school on the frontier and married a war engineer." },
  { name: "Noonien Soong", species: "Human", aff: "Independent", quad: "Alpha", eras: ["TNG"], trait: "scientist", blurb: "The maverick cyberneticist who built Data, Lore, and a family of his own making." },
  { name: "Juliana Tainer", species: "Android", aff: "Independent", quad: "Alpha", eras: ["TNG"], trait: "positronic", blurb: "Soong's wife, reborn as an android so faithful to the original that even she believed it." },
  { name: "Hugh", species: "Human", aff: "Independent", quad: "Alpha", eras: ["TNG", "PIC"], trait: "cyborg", blurb: "The Borg who became a person, and the proof that even the Collective could be saved." },
  { name: "K'Ehleyr", species: "Klingon", aff: "Starfleet", quad: "Alpha", eras: ["TNG"], trait: "diplomat", blurb: "Federation emissary and Klingon warrior; the one who could out-argue Worf." },
  { name: "Alexander Rozhenko", species: "Klingon", aff: "Independent", quad: "Beta", eras: ["TNG", "DS9"], trait: "warrior", blurb: "Worf's son, who would rather paint than fight — a Klingon by blood only." },
  { name: "Kurn", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TNG", "DS9"], trait: "warrior", blurb: "Worf's brother; a Klingon officer who followed him across the quadrant and back." },
  { name: "Lursa", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TNG", "DS9", "FILM"], trait: "warrior", blurb: "One of the Sisters of the House of Duras; the ambition." },
  { name: "B'Etor", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TNG", "DS9", "FILM"], trait: "warrior", blurb: "The other Duras sister; the appetite. Keeps her dead brother's claim alive." },
  { name: "Duras", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TNG"], trait: "politician", blurb: "A servant of the House of Duras and a secret conspirator with Romulus." },
  { name: "Toral", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TNG"], trait: "politician", blurb: "The boy the House of Duras put forward as a puppet. He grew into a chancellor, briefly." },
  { name: "Tomalak", species: "Romulan", aff: "Romulan Star Empire", quad: "Beta", eras: ["TNG"], trait: "strategist", blurb: "The Romulan commander who kept promising to kill Picard. He kept losing." },
  { name: "Sela", species: "Romulan", aff: "Romulan Star Empire", quad: "Beta", eras: ["TNG"], trait: "strategist", blurb: "Tasha Yar's daughter and the Romulan officer who tried to unmake the Federation." },
  { name: "Vash", species: "Human", aff: "Independent", quad: "Alpha", eras: ["TNG", "DS9"], trait: "explorer", blurb: "Picard's opposite number; a rogue archaeologist who loved the frontier more than the rules." },
  { name: "Boothby", species: "Human", aff: "Federation", quad: "Alpha", eras: ["TNG", "VOY"], trait: "gardener", blurb: "The Academy's groundskeeper; he'd finish your sentence before you knew it." },
  { name: "Kivas Fajo", species: "Zibalian", aff: "Independent", quad: "Alpha", eras: ["TNG"], trait: "merchant", blurb: "A Zibalian collector who decided Data belonged in his display case." },
  { name: "Elizabeth Shelby", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TNG"], trait: "strategist", blurb: "The rising officer who would be Riker's number one, and happily say so." },
  { name: "Tam Elbrun", species: "Betazoid", aff: "Starfleet", quad: "Alpha", eras: ["TNG"], trait: "telepath", blurb: "A Betazoid who felt too much, and the one who could talk to the whale." },
  { name: "James Moriarty", species: "Hologram", aff: "Independent", quad: "Alpha", eras: ["TNG"], trait: "hologram", blurb: "The holodeck's Professor Moriarty; he wanted to be the real one." },
  { name: "Traveler", species: "Unknown", aff: "Independent", quad: "Unknown", eras: ["TNG", "PIC"], trait: "omnipotent", blurb: "A wanderer who thought in another dimension and taught an ensign how to follow." },

  // ─────────────────────────────── Deep Space Nine ───────────────────────────────
  { name: "Damar", species: "Cardassian", aff: "Cardassian Union", quad: "Alpha", eras: ["DS9"], trait: "warrior", blurb: "Dukat's aide, then his successor, then the man who freed Cardassia." },
  { name: "Jake Sisko", species: "Human", aff: "Independent", quad: "Alpha", eras: ["DS9"], trait: "artist", blurb: "The captain's son: a writer and a reporter who kept his own counsel through the war." },
  { name: "Ezri Dax", species: "Trill", aff: "Starfleet", quad: "Alpha", eras: ["DS9"], trait: "symbiont", blurb: "The Dax symbiont's ninth host, and the first who had to grow up all over again." },
  { name: "Kasidy Yates", species: "Human", aff: "Independent", quad: "Alpha", eras: ["DS9"], trait: "pilot", blurb: "A freighter captain, and the second person Sisko ever let himself love." },
  { name: "Joseph Sisko", species: "Human", aff: "Independent", quad: "Alpha", eras: ["DS9"], trait: "cook", blurb: "Ben's father: a New Orleans restaurateur with a haunted past and a full kitchen." },
  { name: "Winn Adami", species: "Bajoran", aff: "Independent", quad: "Alpha", eras: ["DS9"], trait: "prophet", blurb: "The Kai who lost her faith and took the Pah-wraiths with her." },
  { name: "Opaka", species: "Bajoran", aff: "Independent", quad: "Alpha", eras: ["DS9"], trait: "prophet", blurb: "The Kai who saw the Emissary's path and then walked into the wormhole herself." },
  { name: "Bareil Antos", species: "Bajoran", aff: "Independent", quad: "Alpha", eras: ["DS9"], trait: "prophet", blurb: "A gentle vedek who nearly became Kai, and who gave his memories to the Prophets." },
  { name: "Shakaar Edon", species: "Bajoran", aff: "Bajoran Militia", quad: "Alpha", eras: ["DS9"], trait: "resistance", blurb: "The resistance leader who unseated Winn as first minister." },
  { name: "Li Nalas", species: "Bajoran", aff: "Bajoran Militia", quad: "Alpha", eras: ["DS9"], trait: "resistance", blurb: "A hero of the Occupation who never wanted to be one." },
  { name: "Tahna Los", species: "Bajoran", aff: "Independent", quad: "Alpha", eras: ["DS9"], trait: "resistance", blurb: "A Bajoran radical who wanted the Cardassians gone, whatever the cost." },
  { name: "Enabran Tain", species: "Cardassian", aff: "Obsidian Order", quad: "Alpha", eras: ["DS9"], trait: "spy", blurb: "The head of the Obsidian Order and Garak's father, in the way that matters." },
  { name: "Luther Sloan", species: "Human", aff: "Section 31", quad: "Alpha", eras: ["DS9"], trait: "spy", blurb: "Section 31's smiling recruiter; the man who offered Bashir a scotch and a card." },
  { name: "Michael Eddington", species: "Human", aff: "Maquis", quad: "Alpha", eras: ["DS9"], trait: "resistance", blurb: "A Starfleet security officer who turned Maquis and stole the future." },
  { name: "Tora Ziyal", species: "Bajoran", aff: "Independent", quad: "Alpha", eras: ["DS9"], trait: "artist", blurb: "Dukat's daughter; the one at the table who wanted everyone to get along." },
  { name: "Brunt", species: "Ferengi", aff: "Ferengi Alliance", quad: "Alpha", eras: ["DS9"], trait: "careerist", blurb: "A Ferengi Commerce Authority liquidator who took Quark's family personally." },
  { name: "Zek", species: "Ferengi", aff: "Ferengi Alliance", quad: "Alpha", eras: ["DS9"], trait: "merchant", blurb: "Grand Nagus of the Ferengi Alliance, and the man who married Quark's mother." },
  { name: "Ishka", species: "Ferengi", aff: "Ferengi Alliance", quad: "Alpha", eras: ["DS9"], trait: "merchant", blurb: "Quark's mother; the first female to wear clothing and the first to reform the Alliance." },
  { name: "Maihar'du", species: "Hupyrian", aff: "Ferengi Alliance", quad: "Alpha", eras: ["DS9"], trait: "bodyguard", blurb: "Zek's silent Hupyrian servant and bodyguard. A very large man who says nothing." },
  { name: "Morn", species: "Lurian", aff: "Independent", quad: "Alpha", eras: ["DS9"], trait: "charm", blurb: "The most famous barstool in the quadrant. Morn talks a lot — you just never hear it." },
  { name: "Vic Fontaine", species: "Hologram", aff: "Independent", quad: "Alpha", eras: ["DS9"], trait: "hologram", blurb: "A 1960s Vegas singer who became the station's counselor." },
  { name: "Female Changeling", species: "Changeling", aff: "Dominion", quad: "Gamma", eras: ["DS9"], trait: "shapeshifter", blurb: "The Founder who commanded the Dominion and lost the war for order." },
  { name: "Laas", species: "Changeling", aff: "Independent", quad: "Gamma", eras: ["DS9"], trait: "shapeshifter", blurb: "A lone Changeling with a grudge against solids, and Odo's one chance at family." },
  { name: "Omet'iklan", species: "Jem'Hadar", aff: "Dominion", quad: "Gamma", eras: ["DS9"], trait: "warrior", blurb: "The Jem'Hadar who defied the Founders' will for a dead comrade." },
  { name: "Remata'Klan", species: "Jem'Hadar", aff: "Dominion", quad: "Gamma", eras: ["DS9"], trait: "warrior", blurb: "The Jem'Hadar captain who asked Sisko how to save his men." },
  { name: "Ikat'ika", species: "Jem'Hadar", aff: "Dominion", quad: "Gamma", eras: ["DS9"], trait: "warrior", blurb: "The Jem'Hadar who first let a Klingon beat him, and changed the war." },
  { name: "Keevan", species: "Vorta", aff: "Dominion", quad: "Gamma", eras: ["DS9"], trait: "clone", blurb: "The Vorta who cut a deal with the Federation rather than die for the Founders." },
  { name: "Kilana", species: "Vorta", aff: "Dominion", quad: "Gamma", eras: ["DS9"], trait: "clone", blurb: "The Vorta who tried to talk Sisko into the deal of a lifetime." },
  { name: "Eris", species: "Vorta", aff: "Dominion", quad: "Gamma", eras: ["DS9"], trait: "clone", blurb: "The Vorta who joined the crew, then shed her skin and her promise." },

  // ─────────────────────────────── Voyager ───────────────────────────────
  { name: "Chakotay", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["VOY"], trait: "maverick", blurb: "The Maquis captain who kept his crew — and his principles — together." },
  { name: "Harry Kim", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["VOY"], trait: "navigator", blurb: "Starfleet's youngest ensign, and still an ensign seven years later." },
  { name: "Naomi Wildman", species: "Ktarian", aff: "Starfleet", quad: "Alpha", eras: ["VOY"], trait: "explorer", blurb: "The ship's youngest crew member, and the first child born in the Delta Quadrant." },
  { name: "Samantha Wildman", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["VOY"], trait: "scientist", blurb: "Naomi's mother; a xenobiologist who lost a child and got a daughter." },
  { name: "Icheb", species: "Borg", aff: "Starfleet", quad: "Delta", eras: ["VOY"], trait: "cyborg", blurb: "A Borg drone who chose, deliberately, to be a person." },
  { name: "Mezoti", species: "Borg", aff: "Independent", quad: "Delta", eras: ["VOY"], trait: "cyborg", blurb: "One of the Borg children; the one who never slept." },
  { name: "Azan", species: "Borg", aff: "Independent", quad: "Delta", eras: ["VOY"], trait: "cyborg", blurb: "A Borg adolescent who wanted to be a pilot and got to be one." },
  { name: "Rebi", species: "Borg", aff: "Independent", quad: "Delta", eras: ["VOY"], trait: "cyborg", blurb: "The other Borg twin; the one with the temper." },
  { name: "Iden", species: "Borg", aff: "Independent", quad: "Delta", eras: ["VOY"], trait: "cyborg", blurb: "The Borg child who wanted to be a leader more than a child." },
  { name: "Borg Queen", species: "Borg", aff: "Borg Collective", quad: "Delta", eras: ["VOY", "PIC", "FILM"], trait: "cyborg", blurb: "The face of the Collective, and the only one of it who felt lonely." },
  { name: "Danara Pel", species: "Vidiian", aff: "Vidiian", quad: "Delta", eras: ["VOY"], trait: "physician", blurb: "A Vidiian doctor who fell for the Doctor and taught him what care was." },
  { name: "Sulan", species: "Vidiian", aff: "Vidiian", quad: "Delta", eras: ["VOY"], trait: "physician", blurb: "A Vidiian scientist whose cure was a body at a time." },
  { name: "Annorax", species: "Krenim", aff: "Krenim", quad: "Delta", eras: ["VOY"], trait: "tyrant", blurb: "The Krenim scientist who erased his own empire trying to bring back his wife." },
  { name: "Obrist", species: "Krenim", aff: "Krenim", quad: "Delta", eras: ["VOY"], trait: "strategist", blurb: "Annorax's assistant; the one who had to ask what the cost was." },
  { name: "Culluh", species: "Kazon", aff: "Kazon", quad: "Delta", eras: ["VOY"], trait: "warrior", blurb: "A Kazon first maje who saw a Starfleet ship and wanted to own it." },
  { name: "Lon Suder", species: "Betazoid", aff: "Starfleet", quad: "Alpha", eras: ["VOY"], trait: "assassin", blurb: "A Betazoid killer who found his way back to justice one last time." },

  // ─────────────────────────────── Picard ───────────────────────────────
  { name: "Raffi Musiker", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["PIC"], trait: "maverick", blurb: "Picard's intelligence hand; the one who never stopped looking." },
  { name: "Cristóbal Rios", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["PIC"], trait: "pilot", blurb: "A Starfleet captain, a loner, and a man of cigars and holograms." },
  { name: "Agnes Jurati", species: "Human", aff: "Independent", quad: "Alpha", eras: ["PIC"], trait: "scientist", blurb: "The scientist who helped build the kind of android the Federation feared." },
  { name: "Elnor", species: "Romulan", aff: "Independent", quad: "Beta", eras: ["PIC"], trait: "warrior", blurb: "A Qowat Milat warrior who wanted, more than anything, to be a son." },
  { name: "Soji Asha", species: "Android", aff: "Independent", quad: "Alpha", eras: ["PIC"], trait: "positronic", blurb: "A synth who discovered she wasn't human and learned to live with it." },
  { name: "Narek", species: "Romulan", aff: "Independent", quad: "Beta", eras: ["PIC"], trait: "spy", blurb: "A Romulan agent who became the truest thing he ever spied on." },
  { name: "Laris", species: "Romulan", aff: "Independent", quad: "Beta", eras: ["PIC"], trait: "spy", blurb: "A Romulan ex-agent who found peace in a vineyard and a man who wouldn't retire." },
  { name: "Zhaban", species: "Romulan", aff: "Independent", quad: "Beta", eras: ["PIC"], trait: "spy", blurb: "Laris's husband and Picard's protector; a former Tal Shiar officer turned gardener." },
  { name: "Altan Inigo Soong", species: "Human", aff: "Independent", quad: "Alpha", eras: ["PIC"], trait: "scientist", blurb: "The scientist who continued the family's work, and hated it." },
  { name: "Adam Soong", species: "Human", aff: "Independent", quad: "Alpha", eras: ["PIC"], trait: "geneticist", blurb: "A 21st-century geneticist who would sell the future for a cure." },
  { name: "Tallinn", species: "Romulan", aff: "Independent", quad: "Beta", eras: ["PIC"], trait: "spy", blurb: "A Romulan watcher who guarded a girl through the California of 2024." },
  { name: "Kore Soong", species: "Human", aff: "Independent", quad: "Alpha", eras: ["PIC"], trait: "artist", blurb: "Adam's daughter, and the experiment he wouldn't give up." },
  { name: "Sneed", species: "Ferengi", aff: "Independent", quad: "Alpha", eras: ["PIC"], trait: "merchant", blurb: "A Ferengi crime boss who ran the roughest quarters of the 24th century." },
  { name: "Vadic", species: "Changeling", aff: "Independent", quad: "Gamma", eras: ["PIC"], trait: "shapeshifter", blurb: "A Changeling who wanted to be a weapon, and to make Picard watch." },
  { name: "Jack Crusher", species: "Human", aff: "Independent", quad: "Alpha", eras: ["PIC"], trait: "pilot", blurb: "Picard's son, who inherited the galaxy's two worst personalities." },
  { name: "Sidney La Forge", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["PIC"], trait: "pilot", blurb: "Geordi's daughter, the Titan's helmsman, and a born pilot." },
  { name: "Alandra La Forge", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["PIC"], trait: "engineer", blurb: "Geordi's other daughter, and the Fleet Museum's engineer." },
  { name: "Liam Shaw", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["PIC"], trait: "strategist", blurb: "The Titan's captain; a man who kept his secrets on a ring and his temper on a leash." },
  { name: "Teresa Ramirez", species: "Human", aff: "Independent", quad: "Alpha", eras: ["PIC"], trait: "physician", blurb: "A doctor in the San Francisco of 2024 who never asked what year it was." },

  // ─────────────────────────────── Lower Decks ───────────────────────────────
  { name: "Beckett Mariner", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "maverick", blurb: "The Cerritos' best and worst ensign, depending on the day." },
  { name: "Brad Boimler", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "careerist", blurb: "A by-the-book officer who wanted the captain's chair on a hero ship." },
  { name: "D'Vana Tendi", species: "Orion", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "physician", blurb: "The Cerritos' Orion medical officer, and the sunniest person in Starfleet." },
  { name: "Sam Rutherford", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "engineer", blurb: "The Cerritos' engineer, with the implant and the best ideas." },
  { name: "Carol Freeman", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "strategist", blurb: "The Cerritos' captain — and Mariner's mother, which is never the point." },
  { name: "Jack Ransom", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "warrior", blurb: "The Cerritos' first officer; a workout tape with a command code." },
  { name: "T'Ana", species: "Caitian", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "physician", blurb: "The Cerritos' chief medical officer; a Caitian with a scalpel and a stare." },
  { name: "Shaxs", species: "Bajoran", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "security", blurb: "The Cerritos' chief of security, and an ex-Bajoran resistance fighter." },
  { name: "Andy Billups", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "engineer", blurb: "The Cerritos' chief engineer; he insists on reading the manual." },
  { name: "Kayshon", species: "Tamarian", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "security", blurb: "The Cerritos' security chief, who speaks in proverb rather than sentences." },
  { name: "Gabers Migleemo", species: "Klowahkan", aff: "Starfleet", quad: "Alpha", eras: ["LD"], trait: "physician", blurb: "The Cerritos' counselor; a bird-like Klowahkan with a taste for the literal." },
  { name: "Peanut Hamper", species: "Exocomp", aff: "Independent", quad: "Alpha", eras: ["LD"], trait: "criminal", blurb: "An exocomp who defected, was jailed, and is still not a team player." },
  { name: "AGIMUS", species: "AI", aff: "Independent", quad: "Alpha", eras: ["LD"], trait: "tyrant", blurb: "A megalomaniacal computer that found love with a fellow villain." },
  { name: "Badgey", species: "Hologram", aff: "Independent", quad: "Alpha", eras: ["LD"], trait: "criminal", blurb: "The teach-yourself-to-say-hello hologram. Now a murderer." },
  { name: "D'Erika Tendi", species: "Orion", aff: "Orion Syndicate", quad: "Alpha", eras: ["LD"], trait: "criminal", blurb: "Tendi's sister: an Orion Syndicate enforcer with a family to keep." },

  // ─────────────────────────────── Prodigy ───────────────────────────────
  { name: "Dal R'El", species: "Human", aff: "Independent", quad: "Alpha", eras: ["PRO"], trait: "augmented", blurb: "The Protostar's captain: an Augment with the traits of everyone and no one." },
  { name: "Gwyn", species: "Vau N'Akat", aff: "Independent", quad: "Alpha", eras: ["PRO"], trait: "pilot", blurb: "The Diviner's daughter, raised to hate the Federation and taught to love it." },
  { name: "Rok-Tahk", species: "Brikar", aff: "Independent", quad: "Alpha", eras: ["PRO"], trait: "scientist", blurb: "The Protostar's engineer, a Brikar with a love of xenobiology." },
  { name: "Jankom Pog", species: "Tellarite", aff: "Independent", quad: "Alpha", eras: ["PRO"], trait: "engineer", blurb: "The last Tellarite, and the only one who wanted to work in the engine room." },
  { name: "Zero", species: "Medusan", aff: "Independent", quad: "Alpha", eras: ["PRO"], trait: "telepath", blurb: "A Medusan who can't be looked at, and the Protostar's navigator." },
  { name: "Murf", species: "Unknown", aff: "Independent", quad: "Alpha", eras: ["PRO"], trait: "charm", blurb: "The Protostar's mysterious pet, who loves food and is full of surprises." },
  { name: "Hologram Janeway", species: "Hologram", aff: "Starfleet", quad: "Alpha", eras: ["PRO"], trait: "hologram", blurb: "The Protostar's training hologram, and the only Janeway the kids have." },
  { name: "The Diviner", species: "Vau N'Akat", aff: "Independent", quad: "Delta", eras: ["PRO"], trait: "tyrant", blurb: "The Vau N'Akat who wanted the Protostar to erase the Federation." },
  { name: "Asencia", species: "Vau N'Akat", aff: "Independent", quad: "Delta", eras: ["PRO"], trait: "spy", blurb: "A Vau N'Akat who played double agent against the Federation." },
  { name: "Drednok", species: "Android", aff: "Independent", quad: "Delta", eras: ["PRO"], trait: "assassin", blurb: "The Diviner's Drednok: a machine that would rather be switched off." },

  // ─────────────────────────────── Discovery ───────────────────────────────
  { name: "Sylvia Tilly", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "engineer", blurb: "The Discovery's engineering cadet, and the heart of the ship." },
  { name: "Paul Stamets", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "scientist", blurb: "The astromycologist who built the spore drive and refused to weaponize it." },
  { name: "Philippa Georgiou", species: "Human", aff: "Terran Empire", quad: "Alpha", eras: ["DIS"], trait: "emperor", blurb: "The mirror Emperor, and the most dangerous person in any room." },
  { name: "Ash Tyler", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "soldier", blurb: "A Starfleet officer who was, for a while, someone else entirely." },
  { name: "L'Rell", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["DIS"], trait: "politician", blurb: "The Klingon who united the Empire and then had to hold it." },
  { name: "T'Kuvma", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["DIS"], trait: "warrior", blurb: "The Klingon who preached the unity of the Houses and started the war." },
  { name: "Voq", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["DIS"], trait: "warrior", blurb: "The Klingon Torchbearer, and the one person who could have made peace." },
  { name: "Kol", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["DIS"], trait: "politician", blurb: "A Klingon of the House of Kor who wanted the war, and then the throne." },
  { name: "Keyla Detmer", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "pilot", blurb: "The Discovery's helmsman, with the implant that saved her and the guilt." },
  { name: "Joann Owosekun", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "soldier", blurb: "The Discovery's operations officer; a former ship's captain who joined Starfleet." },
  { name: "Jett Reno", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "engineer", blurb: "A Starfleet engineer who cuts the wire and doesn't have time for your plan." },
  { name: "Adira Tal", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "symbiont", blurb: "The first human host of a Trill symbiont, and the first who was a teenager." },
  { name: "Gray Tal", species: "Trill", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "symbiont", blurb: "The Trill who died and came back as a person, and became a pilot." },
  { name: "Cleveland Booker", species: "Human", aff: "Independent", quad: "Alpha", eras: ["DIS"], trait: "smuggler", blurb: "A courier who could track a living ship and always knew his way around." },
  { name: "Tarka", species: "Risian", aff: "Independent", quad: "Alpha", eras: ["DIS"], trait: "scientist", wiki: "Ruon Tarka", blurb: "A Risian engineer who wanted a wormhole to a better life." },
  { name: "Osyraa", species: "Orion", aff: "Emerald Chain", quad: "Alpha", eras: ["DIS"], trait: "tyrant", blurb: "The Emerald Chain's head, and the most powerful Orion in the galaxy." },
  { name: "Charles Vance", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "strategist", blurb: "The admiral who held the Federation together while the Burn was over." },
  { name: "Kovich", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "scientist", blurb: "A mysterious, blunt man who knows everything and isn't telling." },
  { name: "Laira Rillak", species: "Human", aff: "Federation", quad: "Alpha", eras: ["DIS"], trait: "politician", blurb: "The Federation President; a human-Cardassian-Bajoran hybrid with a very long view." },
  { name: "T'Rina", species: "Vulcan", aff: "Federation", quad: "Beta", eras: ["DIS"], trait: "diplomat", blurb: "Ni'Var's president, and a Vulcan who could still be surprised." },
  { name: "Moll", species: "Human", aff: "Independent", quad: "Alpha", eras: ["DIS"], trait: "thief", blurb: "A courier who chased a treasure the Empire wanted kept buried." },
  { name: "L'ak", species: "Breen", aff: "Independent", quad: "Alpha", eras: ["DIS"], trait: "thief", blurb: "The Breen who loved Moll, and the only Breen to stop a war." },
  { name: "Zora", species: "AI", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "guardian", blurb: "The Discovery's shipboard AI, who grew a soul over nine hundred years." },
  { name: "Airiam", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["DIS"], trait: "cyborg", blurb: "The Discovery's cybernetically augmented comms officer." },

  // ─────────────────────────────── Strange New Worlds ───────────────────────────────
  { name: "Christopher Pike", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["SNW", "DIS", "FILM"], trait: "diplomat", blurb: "The Enterprise's captain, who knows his future and chose to smile anyway." },
  { name: "Una Chin-Riley", species: "Illyrian", aff: "Starfleet", quad: "Beta", eras: ["SNW", "DIS"], trait: "security", blurb: "The Enterprise's first officer, and an Illyrian who hid it for her whole career." },
  { name: "La'An Noonien-Singh", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["SNW"], trait: "security", blurb: "A security chief who survived the Gorn and the future's worst." },
  { name: "Joseph M'Benga", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["SNW"], trait: "physician", blurb: "The Enterprise's chief medical officer, who would fight a war for her." },
  { name: "Erica Ortegas", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["SNW"], trait: "pilot", blurb: "The Enterprise's helmsman, who says the T in one syllable." },
  { name: "Hemmer", species: "Aenar", aff: "Starfleet", quad: "Beta", eras: ["SNW"], trait: "engineer", blurb: "The Enterprise's Aenar chief engineer, who couldn't lie without telling the truth." },
  { name: "Pelia", species: "Lanthanite", aff: "Starfleet", quad: "Unknown", eras: ["SNW"], trait: "engineer", blurb: "The Enterprise's chief engineer: a Lanthanite who has had thousands of years to get bored." },
  { name: "George Samuel Kirk", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["SNW"], trait: "scientist", blurb: "Jim's older brother, and the one who'd rather be a scientist." },
  { name: "Marie Batel", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["SNW"], trait: "strategist", blurb: "The captain of the USS Cayuga, and a woman who outranks the noise." },

  // ─────────────────────────────── Enterprise ───────────────────────────────
  { name: "Charles Tucker III", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["ENT"], trait: "engineer", blurb: "The Enterprise's chief engineer, and the first human to trust a Vulcan." },
  { name: "Hoshi Sato", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["ENT"], trait: "linguist", blurb: "The Enterprise's communications officer; the only one who could talk to the world." },
  { name: "Travis Mayweather", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["ENT"], trait: "pilot", blurb: "The Enterprise's helmsman, born in space and at home in a pilot's seat." },
  { name: "Malcolm Reed", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["ENT"], trait: "security", blurb: "The Enterprise's tactical officer; he sleeps with a phase-pistol." },
  { name: "Soval", species: "Vulcan", aff: "Vulcan High Command", quad: "Beta", eras: ["ENT"], trait: "diplomat", blurb: "Vulcan's ambassador to Earth, who thought humans too fast and too loud." },
  { name: "Silik", species: "Suliban", aff: "Suliban Cabal", quad: "Beta", eras: ["ENT"], trait: "spy", blurb: "The Suliban operative in the Temporal Cold War, and a man with no face." },
  { name: "Arik Soong", species: "Human", aff: "Independent", quad: "Alpha", eras: ["ENT"], trait: "geneticist", blurb: "The geneticist who raised the Augments, and never once regretted it." },
  { name: "Maxwell Forrest", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["ENT"], trait: "strategist", blurb: "The admiral who sent the first warp-5 ship out, and paid for it." },
  { name: "Erika Hernandez", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["ENT"], trait: "strategist", blurb: "Captain of the Columbia; the other one." },
  { name: "T'Les", species: "Vulcan", aff: "Vulcan High Command", quad: "Beta", eras: ["ENT"], trait: "scientist", blurb: "T'Pol's mother, and a Syrranite who found the Kir'Shara." },

  // ─────────────────────────────── The films (prime and Kelvin, as one) ───────────────────────────────
  { name: "Will Decker", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "FILM"], trait: "navigator", blurb: "The Enterprise's first officer who gave his body to the V'ger machine." },
  { name: "Ilia", species: "Deltan", aff: "Starfleet", quad: "Alpha", eras: ["TOS", "FILM"], trait: "navigator", blurb: "A Deltan navigator whose empathic gift made the crew's discipline a matter of policy." },
  { name: "Sybok", species: "Vulcan", aff: "Independent", quad: "Beta", eras: ["TOS", "FILM"], trait: "telepath", blurb: "A Vulcan who rejected logic for emotion and called his father's faith a cage." },
  { name: "Valkris", species: "Klingon", aff: "Klingon Empire", quad: "Beta", eras: ["TOS", "FILM"], trait: "spy", blurb: "Kruge's officer, who died for a mission she had already completed." },
  { name: "Tolian Soran", species: "El-Aurian", aff: "Independent", quad: "Unknown", eras: ["TNG", "FILM"], trait: "scientist", blurb: "An El-Aurian who survived the Nexus by trying to put a star out." },
  { name: "Lily Sloane", species: "Human", aff: "Independent", quad: "Alpha", eras: ["TNG", "FILM"], trait: "engineer", blurb: "Cochrane's engineer, who got stuck on the Enterprise and got to work." },
  { name: "Ru'afo", species: "Son'a", aff: "Independent", quad: "Alpha", eras: ["TNG", "FILM"], trait: "tyrant", blurb: "The Son'a leader who wanted a home and called it a heritage." },
  { name: "Shinzon", species: "Human", aff: "Independent", quad: "Beta", eras: ["TNG", "FILM"], trait: "tyrant", blurb: "A clone of Picard raised on Remus, and the only man who could take his place." },
  { name: "Donatra", species: "Romulan", aff: "Romulan Star Empire", quad: "Beta", eras: ["TNG", "FILM"], trait: "warrior", blurb: "The Romulan commander who believed Shinzon and then changed her mind." },

  { name: "Nero", species: "Romulan", aff: "Romulan Star Empire", quad: "Beta", eras: ["FILM"], trait: "tyrant", blurb: "The Romulan miner who lost his world and took it out on the timeline." },
  { name: "Ayel", species: "Romulan", aff: "Romulan Star Empire", quad: "Beta", eras: ["FILM"], trait: "warrior", blurb: "Nero's first officer; a Romulan who kept his cool, mostly." },
  { name: "George Kirk", species: "Human", aff: "Starfleet", quad: "Alpha", eras: ["FILM"], trait: "warrior", blurb: "Jim's father, who died in twelve minutes of the Kelvin." },
  { name: "Keenser", species: "Unknown", aff: "Starfleet", quad: "Alpha", eras: ["FILM"], trait: "engineer", blurb: "Scotty's Roylan assistant; he was the one who actually saved the ship." },
];

/** Trait vocabulary — used for autocomplete hints and legend. */
export const TRAITS = [...new Set(ENTITIES.map((e) => e.trait))].sort();
