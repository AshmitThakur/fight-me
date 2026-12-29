/**
 * Every photo on the site. They are real, come from Wikimedia Commons, and are free to use if you name the maker.
 * /credits shows this list. We cut and shrank them, and changed nothing else. No photo here shows a famous person:
 * people appear as a crowd, a queue or an audience, which is what this site is about.
 */
type Credit = { alt: string; by: string; licence: string; file: string; width: number; height: number };

export const PHOTOS = {
  argue: { alt: "A man points at the sky while arguing with a crowd at Speakers' Corner in London, 1944", by: "Ministry of Information", licence: "Public domain", file: "The_Home_Front_in_Britain,_1944_TR2323.jpg", width: 802, height: 718 },
  switch: { alt: "A street in Stockholm full of people and cars, 1967", by: "Jan Collsiöö", licence: "Public domain", file: "Kungsgatan_1967.jpg", width: 960, height: 696 },
  wall: { alt: "A crowd standing on the Berlin Wall in 1989", by: "Lear 21", licence: "CC BY-SA 3.0", file: "West_and_East_Germans_at_the_Brandenburg_Gate_in_1989.jpg", width: 648, height: 486 },
  hands: { alt: "A crowd with its hands in the air", by: "Grey World", licence: "CC BY 2.0", file: "Hands_up_for_the_band.jpg", width: 960, height: 291 },
  voters: { alt: "A queue of voters outside a bright blue polling station in Kerala, 2011", by: "Election Commission of India", licence: "GODL-India", file: "A_long_queue_of_voters_at_a_polling_station_in_the_Kerala_Assembly_Election,_at_Thiruvananthapuram_on_April_13,_2011.jpg", width: 960, height: 639 },
  newspaper: { alt: "Three men reading newspapers on a public board in the street", by: "Stougard", licence: "CC BY-SA 3.0", file: "People_are_reading_newspaper_on_the_street.jpg", width: 960, height: 637 },
  crowd: { alt: "Thousands of people listening at a demonstration in Plauen, 1989", by: "Wolfgang Thieme, Bundesarchiv", licence: "CC BY-SA 3.0 de", file: "Bundesarchiv_Bild_183-1989-1106-405,_Plauen,_Demonstration_vor_dem_Rathaus.jpg", width: 573, height: 428 },
  audience: { alt: "A full theatre, with everybody talking to somebody else", by: "David Shankbone", licence: "CC BY-SA 3.0", file: "Batsheva_theater_crowd_in_Tel_Aviv_by_David_Shankbone.jpg", width: 960, height: 498 },
  clerks: { alt: "Clerks sorting post by hand around 1900", by: "Archives New Zealand", licence: "CC BY-SA 2.0", file: "General_Post_Office_mail_sorting_room,_Wellington_c.1900s.jpg", width: 960, height: 467 },
  emu: { alt: "An emu walking past", by: "JJ Harrison", licence: "CC BY-SA 4.0", file: "Emu_1_-_Tidbinbilla.jpg", width: 946, height: 860 },
  phones: { alt: "An orange and a grey telephone in a Moscow museum", by: "Mikel Vidal", licence: "CC BY-SA 2.0", file: "Red_Telephone_Moscow_(2985065872).jpg", width: 960, height: 355 },
  seal: { alt: "A carved wooden seal, opened up", by: "Austin Mills", licence: "CC BY-SA 2.0", file: "Bugged-great-seal-open.jpg", width: 960, height: 662 },
  pluto: { alt: "Pluto, with its pale heart", by: "NASA, Johns Hopkins APL, SwRI, Alex Parker", licence: "Public domain", file: "Pluto_in_True_Color_-_High-Res.png", width: 936, height: 935 },
  moon: { alt: "The full Moon", by: "Gregory H. Revera", licence: "CC BY-SA 3.0", file: "FullMoon2010.jpg", width: 960, height: 910 },
  bucket: { alt: "An old bucket hanging on a chain in a tower in Modena", by: "Alien life form", licence: "CC BY-SA 3.0", file: "SecchiaRapita.JPG", width: 814, height: 617 },
  pizza: { alt: "A pizza cut into eight slices", by: "igorovsyannykov", licence: "CC0", file: "Pizza-3007395.jpg", width: 801, height: 837 },
  rabbit: { alt: "A rabbit looking straight at you", by: "euqirneto", licence: "CC BY 4.0", file: "Oryctolagus_cuniculus_-_euqirneto_-_419737670_(cropped).jpeg", width: 865, height: 935 },
  cobra: { alt: "A cobra with its hood open", by: "Pavan Kumar N", licence: "CC BY-SA 3.0", file: "Indian_Cobra,_crop.jpg", width: 864, height: 776 },
  fries: { alt: "A pile of fries with salt", by: "StockSnap", licence: "CC0", file: "French_Fries.JPG", width: 625, height: 415 },
  donut: { alt: "Two jam doughnuts, one cut open", by: "Rainer Zenz", licence: "CC BY-SA 3.0", file: "Berliner-Pfannkuchen.jpg", width: 960, height: 642 },
  pen: { alt: "A space pen in its box", by: "Cpg100", licence: "CC BY-SA 3.0", file: "AG-7_Space_Pen.JPG", width: 960, height: 649 },
  helmet: { alt: "An iron Viking helmet in a museum", by: "NTNU Vitenskapsmuseet", licence: "CC BY 2.0", file: "Gjermundbu_helmet_-_cropped.jpg", width: 717, height: 806 },
  greatwall: { alt: "The Great Wall of China running over green hills", by: "Severin.stalder", licence: "CC BY-SA 3.0", file: "The_Great_Wall_of_China_at_Jinshanling-edit.jpg", width: 960, height: 636 },
  bath: { alt: "A white bathtub on four feet", by: "Yannick Trottier", licence: "CC BY-SA 3.0", file: "Clawfoot_bathtub.jpg", width: 960, height: 695 },
  pig: { alt: "A pig with mud on its nose, smiling", by: "kallerna", licence: "CC BY-SA 4.0", file: "Pig_farm_Vampula_1.jpg", width: 960, height: 595 },
  lion: { alt: "A lion walking in the Gir forest", by: "0720reemagupta", licence: "CC BY-SA 4.0", file: "Lions.Gir5_(cropped).jpg", width: 960, height: 701 },
  ship: { alt: "A big red research ship in Liverpool", by: "Rodhullandemu", licence: "CC BY-SA 4.0", file: "RRS_Sir_David_Attenborough_at_Liverpool_Cruise_Terminal_4.jpg", width: 960, height: 563 },
  scarecrow: { alt: "Scarecrows with their arms out in a field", by: "Unknown", licence: "Public domain", file: "Kakashi2.jpg", width: 531, height: 504 },
  dog: { alt: "A brown labrador looking up", by: "Dktue", licence: "CC0", file: "Portrait_of_a_labrador_retriever.jpg", width: 960, height: 753 },
  beach: { alt: "A beach in Samoa", by: "Neil", licence: "CC BY 2.0", file: "Lalomanu_Beach_-_Samoa.jpg", width: 939, height: 499 },
  owl: { alt: "An owl with orange eyes staring at you", by: "Rhododendrites", licence: "CC BY-SA 4.0", file: "Eurasian_eagle-owl_(44088).jpg", width: 960, height: 778 },
  bus: { alt: "A red London bus coming round the corner", by: "Martin Ruthe", licence: "CC BY-SA 2.0", file: "Abellio_LT157_(LTZ1157)_Holborn_Viaduct_20.01.2024.jpg", width: 951, height: 667 },
  polarbear: { alt: "A polar bear walking on ice", by: "Alan Wilson", licence: "CC BY-SA 3.0", file: "Polar_Bear_-_Alaska_(cropped).jpg", width: 545, height: 548 },
  declaration: { alt: "The signed Declaration of Independence", by: "William Stone", licence: "Public domain", file: "United_States_Declaration_of_Independence.jpg", width: 788, height: 561 },
  hat: { alt: "An old French hat with two corners", by: "LACMA", licence: "Public domain", file: "Man's_Bicorne_LACMA_M.2010.33.1_(1_of_4).jpg", width: 960, height: 533 },
  kettle: { alt: "A shiny kettle", by: "Holger Ellgaard", licence: "CC BY-SA 3.0", file: "Bernadotte_Wasserkessel.jpg", width: 947, height: 906 },
  brioche: { alt: "A loaf of brioche", by: "Unknown", licence: "CC BY-SA 3.0", file: "Brioche.jpg", width: 887, height: 763 },
  rocket: { alt: "A Soviet missile on parade in Moscow", by: "US government", licence: "Public domain", file: "SS-9.JPEG", width: 960, height: 390 },
  stuckship: { alt: "The Ever Given, stacked with containers", by: "S.J. de Waard", licence: "CC BY-SA 3.0", file: "IMO_9811000_EVER_GIVEN_(09).JPG", width: 960, height: 469 },
  rhino: { alt: "A rhino walking on grass", by: "Mayank1704", licence: "CC BY-SA 4.0", file: "Great-Indian-one-horned-rhinoceros-at-Kaziranga-national-park-in-Assam-India.jpg", width: 960, height: 618 },
  cat: { alt: "A cat that knows something", by: "Alvesgaspar", licence: "CC BY-SA 3.0", file: "Cat_November_2010-1a.jpg", width: 631, height: 870 },
  submarine: { alt: "A submarine pushing through the waves", by: "US Navy", licence: "Public domain", file: "Cuban_Foxtrot_submarine.jpg", width: 960, height: 639 },
  duck: { alt: "A duck, looking offended", by: "Charles Homler", licence: "CC BY-SA 3.0", file: "Mallard-Portrait-Snow.jpg", width: 876, height: 823 },
  orbiter: { alt: "A painting of the Mars Climate Orbiter above Mars", by: "NASA, JPL, Corby Waste", licence: "Public domain", file: "Mars_Climate_Orbiter_2.jpg", width: 960, height: 869 },
  island: { alt: "Hans Island, a bare rock in blue water", by: "Toubletap", licence: "CC BY-SA 3.0", file: "HansIsland.png", width: 922, height: 639 },
  dictionary: { alt: "A row of thick dictionaries", by: "Dan (mrpolyonymous)", licence: "CC BY 2.0", file: "OED2_volumes.jpg", width: 960, height: 713 },
  slide: { alt: "A very long water slide", by: "Koala:Bear", licence: "CC BY-SA 2.0", file: "Wet'n'Wild_Water_World_Australia_Mach_5.jpg", width: 960, height: 599 },
  goalposts: { alt: "Goalposts lying flat on the grass", by: "Basher Eyre", licence: "CC BY-SA 2.0", file: "Fallen_goalposts_at_the_cricket_field_-_geograph.org.uk_-_930246.jpg", width: 275, height: 167 },
  bins: { alt: "Three steel bins in a Japanese station", by: "Hyeonyoung Lee 21", licence: "CC BY-SA 4.0", file: "Waste_container_in_Japan.jpg", width: 940, height: 730 },
  pie: { alt: "A pie with the sign for pi on it", by: "Shisma", licence: "CC BY 4.0", file: "Pi_Day_pie.jpg", width: 705, height: 767 },
  apple: { alt: "A red apple", by: "Abhijit Tembhekar", licence: "CC BY 2.0", file: "Red_Apple.jpg", width: 960, height: 867 },
  calendar: { alt: "A golden desk calendar", by: "Asprey, The Met", licence: "CC0", file: "Calendar_(part_of_a_set)_MET_DP-13486-011.jpg", width: 673, height: 795 },
  village: { alt: "Maienfeld, a Swiss village a short walk from Liechtenstein", by: "Claus Ableiter", licence: "CC BY-SA 3.0", file: "Maienfeld,_Graubünden,_Szene_im_Ort_1.jpg", width: 960, height: 717 },
  castle: { alt: "The castle of Vaduz in Liechtenstein", by: "Rainer Ebert", licence: "CC BY-SA 2.0", file: "Schloss_Vaduz.jpg", width: 634, height: 701 },
  enclaves: { alt: "A map of the border between India and Bangladesh", by: "Jeroen", licence: "CC BY-SA 3.0", file: "Cooch-behar-enclaves-schematisch.png", width: 481, height: 374 },
} satisfies Record<string, Credit>;

export type PhotoId = keyof typeof PHOTOS;

export const PHOTO_IDS = Object.keys(PHOTOS) as PhotoId[];
export const commonsPage = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;

const LICENCES: Record<string, string> = {
  "CC0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "GODL-India": "https://data.gov.in/government-open-data-license-india",
};
/** "CC BY-SA 3.0 de" has its text at creativecommons.org/licenses/by-sa/3.0/de/. Public domain has no licence to link to. */
export function licenceUrl(licence: string): string | null {
  const [, kind, version, country] = licence.match(/^CC (BY(?:-SA)?) (\d\.\d)(?: (\w+))?$/) ?? [];
  if (kind) return `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/${country ? `${country}/` : ""}`;
  return LICENCES[licence] ?? null;
}
