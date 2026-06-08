/* FOUNDRY-BUILT · Bulk Media Batch Converter — Foundry Tools (web). Uses AudioConvCore.
   Queue many audio files, decode each locally and export them all as WAV in one batch.
   (Video → see the video tools; MP3 encode needs a WASM codec.) Nothing uploaded. */
(function () {
  "use strict";
  const { el, download, dropzone, bytes, readFile } = RW;
  const app = document.getElementById("app");
  let queue = [];

  function render() {
    const dz = el("div.rw-drop", null, "Drop multiple audio files, or click to choose. ",
      el("div.rw-note", { style: { marginTop: ".3rem" } }, "Converted locally — never uploaded."));
    dropzone(dz, add, { accept: "audio/*", multiple: true });
    app.replaceChildren(el("div.rw-card", null, dz,
      el("div.rw-row", { style: { marginTop: ".8rem" } },
        el("label.rw-label", { style: { margin: 0 } }, "Channels:"), sel("ch", [["keep", "Keep"], ["mono", "Mono"]], "keep"),
        el("button.rw-btn", { id: "go", onclick: run, disabled: "" }, "Convert all → WAV"),
        el("button.rw-btn.ghost", { onclick: () => { queue = []; list(); } }, "Clear")),
      el("div", { id: "list", style: { marginTop: ".8rem" } })));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    list();
  }
  function sel(id, opts, val) { const s = el("select", { id }); opts.forEach(([v, t]) => s.append(el("option", { value: v, selected: v === val ? "" : null }, t))); return s; }

  async function add(files) { for (const f of files) queue.push({ name: f.name, file: f, status: "queued" }); list(); document.getElementById("go").disabled = !queue.length; }
  function list() {
    const l = document.getElementById("list");
    if (!queue.length) { l.replaceChildren(el("p.rw-note", null, "No files yet.")); return; }
    l.replaceChildren(...queue.map((q, i) => el("div.rw-row", { id: "q" + i, style: { justifyContent: "space-between", padding: ".3rem 0", borderTop: i ? "1px solid var(--rw-line)" : "none" } },
      el("span", null, q.name), el("span.rw-note", { class: "st" }, q.status))));
  }
  async function run() {
    const mono = document.getElementById("ch").value === "mono";
    for (let i = 0; i < queue.length; i++) {
      const q = queue[i], st = document.querySelector("#q" + i + " .st"); if (q.status === "done") continue;
      st.textContent = "decoding…";
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const d = await ctx.decodeAudioData(await readFile(q.file, "buffer"));
        let chans = []; for (let c = 0; c < d.numberOfChannels; c++) chans.push(d.getChannelData(c));
        if (mono) chans = AudioConvCore.downmixMono(chans);
        const wav = AudioConvCore.encodeWav(chans, d.sampleRate);
        download(new Blob([wav], { type: "audio/wav" }), q.name.replace(/\.[^.]+$/, "") + ".wav");
        q.status = "done"; st.textContent = "✓ " + bytes(wav.length); st.className = "st rw-ok";
      } catch (e) { q.status = "error"; st.textContent = "✗ " + e.message; st.className = "st rw-err"; }
    }
  }
  render();
})();
