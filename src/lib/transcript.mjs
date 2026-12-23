/** Extract the spoken lines from this film's plain, untitled caption blocks at build time. */
import { readFileSync } from "node:fs";
import { PROMO } from "../content/promo.mjs";
import { assertLocale } from "../i18n/index.mjs";

export function transcript(locale) {
  const url = new URL(`../..${PROMO[assertLocale(locale)]}`, import.meta.url);
  const [, ...cues] = readFileSync(url, "utf8").trim().split(/\r?\n\r?\n/);
  return cues.map((cue) => cue.split(/\r?\n/).slice(1).join(" ")).join(" ");
}
