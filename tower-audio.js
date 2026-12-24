(() => {
  if (window.__towerAudioButtonInstalled) return;
  window.__towerAudioButtonInstalled = true;

  const style = document.createElement("style");
  style.textContent = `
    #tower-audio-control{position:fixed;left:18px;bottom:18px;z-index:2147483647;
      display:flex;align-items:center;gap:10px;padding:10px 13px;
      color:#fff;background:#202938;border:1px solid #526176;border-radius:12px;
      box-shadow:0 4px 18px #0008;font:13px system-ui,sans-serif}
    #tower-audio-control button{border:0;border-radius:8px;padding:9px 13px;
      color:white;background:#2563eb;font-weight:650;cursor:pointer}
    #tower-audio-control button:disabled{opacity:.65;cursor:wait}
    #tower-audio-status{color:#d1d5db;max-width:190px}
  `;
  document.head.appendChild(style);

  const panel = document.createElement("div");
  panel.id = "tower-audio-control";
  panel.innerHTML = '<button type="button" id="tower-audio-toggle">Enable sound</button><span id="tower-audio-status">Desktop audio off</span>';
  document.body.appendChild(panel);

  const button = panel.querySelector("button");
  const status = panel.querySelector("span");
  let audioContext = null, socket = null, nextTime = 0;

  function disconnect() {
    if (socket) { socket.onclose = null; socket.close(); socket = null; }
    if (audioContext) { audioContext.close().catch(() => {}); audioContext = null; }
    nextTime = 0;
    button.textContent = "Enable sound";
    status.textContent = "Desktop audio off";
  }

  button.addEventListener("click", async () => {
    if (socket && socket.readyState === WebSocket.OPEN) { disconnect(); return; }
    button.disabled = true;
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)({sampleRate:48000});
      await audioContext.resume();
      const host = location.hostname.replace(/-6080(?=\.)/, "-6081");
      if (host === location.hostname) throw new Error("Open noVNC from forwarded port 6080.");
      const scheme = location.protocol === "https:" ? "wss:" : "ws:";
      socket = new WebSocket(scheme + "//" + host + "/");
      socket.binaryType = "arraybuffer";
      socket.onopen = () => {
        button.disabled = false;
        button.textContent = "Mute sound";
        status.textContent = "Sound connected";
      };
      socket.onmessage = event => {
        if (!(event.data instanceof ArrayBuffer) || !audioContext) return;
        const samples = new Int16Array(event.data);
        const frames = Math.floor(samples.length / 2);
        if (!frames) return;
        const buffer = audioContext.createBuffer(2, frames, 48000);
        const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
        for (let i = 0; i < frames; i++) {
          left[i] = samples[i * 2] / 32768;
          right[i] = samples[i * 2 + 1] / 32768;
        }
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        const startAt = Math.max(audioContext.currentTime + 0.04, nextTime);
        source.start(startAt);
        nextTime = startAt + buffer.duration;
      };
      socket.onerror = () => {
        status.textContent = "Audio connection failed — check port 6081";
        button.disabled = false;
        button.textContent = "Retry sound";
      };
      socket.onclose = () => {
        if (audioContext) audioContext.close().catch(() => {});
        audioContext = null; socket = null; nextTime = 0;
        button.disabled = false; button.textContent = "Enable sound";
        status.textContent = "Audio disconnected";
      };
    } catch (error) {
      status.textContent = error.message;
      button.disabled = false;
      button.textContent = "Retry sound";
    }
  });
})();