/* FOUNDRY-BUILT · Audio Converter — shared core engine (pure, zero dependencies).
   Our own 16-bit PCM RIFF/WAVE encoder. (Decoding to PCM is done by the browser's Web
   Audio decodeAudioData; lossy re-encode to MP3/OGG needs a WASM codec — documented in UI.)
   UMD: window.AudioConvCore / require. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AudioConvCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  function encodeWav(channels, sampleRate) {
    const numCh = channels.length, len = channels[0] ? channels[0].length : 0;
    const blockAlign = numCh * 2, dataSize = len * blockAlign;
    const buf = new ArrayBuffer(44 + dataSize), dv = new DataView(buf); let p = 0;
    const str = s => { for (let i = 0; i < s.length; i++) dv.setUint8(p++, s.charCodeAt(i)); };
    const u32 = v => { dv.setUint32(p, v, true); p += 4; }, u16 = v => { dv.setUint16(p, v, true); p += 2; };
    str("RIFF"); u32(36 + dataSize); str("WAVE"); str("fmt "); u32(16); u16(1); u16(numCh);
    u32(sampleRate); u32(sampleRate * blockAlign); u16(blockAlign); u16(16); str("data"); u32(dataSize);
    for (let i = 0; i < len; i++) for (let c = 0; c < numCh; c++) { let s = channels[c][i]; s = s < -1 ? -1 : s > 1 ? 1 : s; dv.setInt16(p, s < 0 ? s * 0x8000 : s * 0x7FFF, true); p += 2; }
    return new Uint8Array(buf);
  }
  function downmixMono(channels) {
    if (channels.length === 1) return [channels[0]];
    const n = channels[0].length, out = new Float32Array(n);
    for (let i = 0; i < n; i++) { let s = 0; for (const ch of channels) s += ch[i]; out[i] = s / channels.length; }
    return [out];
  }
  return { encodeWav, downmixMono };
});
