/* ---- Game-portal hooks (CrazyGames SDK v3) ----
   Everything here is safe to call anywhere: if the game isn't running on CrazyGames
   (or the SDK script didn't load), every function quietly does nothing and ads resolve at once. */

let SDK = null;
let active = false;      // true on CrazyGames (and in the SDK's 'local' test mode on localhost)
let playing = false;     // so gameplayStart/Stop are only sent on real changes
let hooks = { mute() {}, unmute() {} };

export async function initPlatform(h) {
  if (h) hooks = h;
  try {
    const cg = window.CrazyGames && window.CrazyGames.SDK;
    if (!cg) return;
    await cg.init();
    if (cg.environment === 'disabled') return;
    SDK = cg; active = true;
  } catch (e) { SDK = null; active = false; }
}

export const onPortal = () => active;

export function loadingStart() { try { active && SDK.game.loadingStart(); } catch (e) {} }
export function loadingStop() { try { active && SDK.game.loadingStop(); } catch (e) {} }

export function gameplayStart() {
  if (!active || playing) return;
  playing = true; try { SDK.game.gameplayStart(); } catch (e) {}
}
export function gameplayStop() {
  if (!active || !playing) return;
  playing = false; try { SDK.game.gameplayStop(); } catch (e) {}
}

function showAd(type) {
  return new Promise(resolve => {
    if (!active) return resolve(false);
    let done = false;
    const finish = ok => { if (done) return; done = true; hooks.unmute(); resolve(ok); };
    try {
      SDK.ad.requestAd(type, {
        adStarted: () => hooks.mute(),
        adFinished: () => finish(true),
        adError: () => finish(false),
      });
    } catch (e) { finish(false); }
  });
}

/* A short ad at a natural break (between races). The portal limits how often these really show. */
export const midgameAd = () => showAd('midgame');
/* Player chose to watch an ad for a bonus. Resolves true only if they watched it to the end. */
export const rewardedAd = () => showAd('rewarded');
