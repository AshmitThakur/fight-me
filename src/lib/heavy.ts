/**
 * War, deaths and abuse are not funny. If a text is about one of them, the page shows it plainly: no jokes, no bingo.
 * The list is broad on purpose. If it is wrong about something harmless, we only lose a joke. The other way round
 * would be a joke about somebody's death.
 */
const HEAVY =
  /\b(kill\w*|dead|deadly|deaths?|die[sd]?|dying|murder\w*|manslaughter|massacre\w*|genocid\w*|holocaust|assassinat\w*|execut(?:ed|ions?)|hang(?:ed|ing)|behead\w*|bomb\w*|explo(?:sions?|d\w+)|shoot\w*|shot|gunfire|gunm[ae]n|stabb\w*|terror\w*|suicid\w*|self-harm|crash\w*|derail\w*|collaps\w*|capsiz\w*|sank|sinking|shipwreck|caught fire|wildfires?|earthquakes?|tsunamis?|floods?|cyclones?|hurricanes?|famine|starv\w*|epidemics?|pandemics?|cancer|wars?|warfare|battles?|invad\w*|invasions?|airstrikes?|strikes? on|military strikes?|attack\w*|missiles?|troops|hostages?|kidnap\w*|rap(?:e[sd]?|ists?)|sexual\w*|abus\w*|assault\w*|slave\w*|lynch\w*|tortur\w*|imprison\w*|persecut\w*|deport\w*|concentration camps?|apartheid|riots?|wound\w*|injur\w*|casualt\w*|victims?|disasters?|body)\b/i;

export const isHeavy = (...texts: string[]) => texts.some((text) => HEAVY.test(text));
