import type { PhotoId } from "@/lib/photos";
import type { SuspectId } from "@/lib/lineup";

type Suspect = { id: SuspectId; photo: PhotoId; name: string; crime: string; plain: string };

export const SUSPECTS: Suspect[] = [
  { id: "receipt", photo: "pig", name: "Trust me bro", crime: "Big claim. No source.", plain: "No source given" },
  { id: "bus", photo: "bus", name: "The whatabout bus", crime: "Turns up to change the subject.", plain: "Changes the subject" },
  { id: "goalposts", photo: "goalposts", name: "Moving goalposts", crime: "Proved wrong, so wants something else.", plain: "Moves the goalposts" },
  { id: "straw", photo: "scarecrow", name: "The straw man", crime: "Wins every argument against things nobody said.", plain: "Argues against something nobody said" },
  { id: "slope", photo: "slide", name: "The slippery slope", crime: "One small rule today, the end of the world by Friday.", plain: "Slippery slope" },
  { id: "professor", photo: "owl", name: "Professor Actually", crime: "Fixes your spelling. Skips your point.", plain: "Misses the point" },
];
