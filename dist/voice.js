// Spoken guidance. Built-in exercises play pre-recorded clips (generated with
// scripts/generate-voice.mjs and listed in audio/manifest.js); custom exercises,
// missing clips or playback errors fall back to the device's speech engine.

const VOICE_LINES = {
  halfway: 'Halfway. Switch sides if needed, and keep breathing.',
  complete: 'Movement complete. Ease down gently and let your breathing settle.',
};
const MODE_CLIP = {Gentle: 'gentle', Regular: 'regular', 'More challenge': 'challenge'};

// Every phrase the app can speak for the built-in exercises, with its clip name.
function voiceClips(list) {
  const out = [];
  for (const e of list) {
    const intro = `${e.name}. ${e.instructions} `;
    out.push({key: `${e.id}-gentle`, text: intro + e.easier}, {key: `${e.id}-regular`, text: intro + e.cue}, {key: `${e.id}-challenge`, text: intro + e.harder}, {key: `${e.id}-easier`, text: e.easier});
  }
  for (const [key, text] of Object.entries(VOICE_LINES)) out.push({key, text});
  return out;
}

let voiceAudio = null;
function deviceSpeak(text) {
  if (!('speechSynthesis' in window)) { toast('Speech is unavailable in this browser. Written guidance is shown.'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB'; u.rate = .9;
  speechSynthesis.speak(u);
}
function stopVoice() {
  if (voiceAudio) voiceAudio.pause();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}
// One shared <audio> element: once a tap has started it, iPhone Safari also lets
// it play the timer's later cues (halfway, complete) without another tap.
function speak(text, clip) {
  if (!state.settings.voice) return;
  const hash = clip && typeof VOICE_MANIFEST !== 'undefined' && VOICE_MANIFEST.clips[clip];
  if (!hash || typeof Audio === 'undefined') return deviceSpeak(text);
  stopVoice();
  voiceAudio = voiceAudio || new Audio();
  let fellBack = false;
  const fallback = () => { if (!fellBack) { fellBack = true; deviceSpeak(text); } };
  voiceAudio.onerror = fallback;
  voiceAudio.src = `audio/${clip}.m4a?v=${hash}`;
  const p = voiceAudio.play();
  if (p && p.catch) p.catch(fallback);
}
