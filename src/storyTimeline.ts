export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (start: number, end: number, progress: number) => {
 const t = clamp((progress - start) / (end - start));
 return t * t * (3 - 2 * t);
};
export function sceneState(progress: number) {
 const p = clamp(progress);
 return {
  progress: p,
  expand: smooth(.07, .285, p),
  burst: smooth(.285, .42, p),
  data: smooth(.41, .53, p),
  intelligence: smooth(.64, .75, p),
  impact: smooth(.84, .96, p),
  bubbleOpacity: 1 - smooth(.285, .335, p),
  particlesOpacity: smooth(.29, .34, p),
 };
}
export function chapterOpacity(progress: number, start: number, end: number) {
 return smooth(start, start + .045, progress) * (1 - smooth(end - .045, end, progress));
}

// Spatial motion follows scroll position directly, so every expansion also rewinds.
export function expansionState(progress: number) {
 const p=clamp(progress);
 return {
  panelGrowth: smooth(.025,.19,p),
  panelSpread: smooth(.07,.23,p),
  panelPresence: 1-smooth(.215,.29,p),
  streamPresence: smooth(.13,.22,p)*(1-smooth(.35,.45,p)),
  streamTravel: smooth(.13,.36,p),
  lakePresence: smooth(.37,.46,p)*(1-smooth(.635,.715,p)),
  lakeSpread: smooth(.44,.625,p),
  agentPresence: smooth(.65,.725,p)*(1-smooth(.855,.925,p)),
  agentSpread: smooth(.69,.85,p),
  chartGrowth: smooth(.875,.99,p),
  cameraPush: smooth(.04,.25,p)*(1-smooth(.33,.47,p)),
 };
}
