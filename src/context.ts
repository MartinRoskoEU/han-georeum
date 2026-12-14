import { createContext, useContext } from "react";
import type { Progress } from "./model";
export type Page =
  | "Domov"
  | "Kurz"
  | "Písanie"
  | "Slovník"
  | "Nastavenia"
  | "Pokrok"
  | "Lekcia"
  | "Opakovanie"
  | "Skúška"
  | "Počúvanie"
  | "Rozhovor"
  | "Laboratórium";
export type Options = {
  target?: string;
  mode?: number;
  exam?: string;
  tab?: number;
};
type Store = {
  p: Progress;
  update: (d: Partial<Progress>) => void;
  go: (page: Page, o?: Options) => void;
  record: (s: number, ko: string, q: number) => void;
  audio: string[];
  refresh: () => Promise<void>;
  back: () => void;
};
export const Context = createContext<Store>(null!);
export const useApp = () => useContext(Context);
