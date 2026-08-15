const modes = {
  focus: { label: "Waktunya fokus", color: "#077b9e", minutes: 25 },
  short: { label: "Saatnya beristirahat", color: "#4b9b92", minutes: 5 },
  long: { label: "Istirahat lebih lama", color: "#617ab3", minutes: 15 }
};
const ring = document.querySelector("#progress");
const circumference = 2 * Math.PI * 142;
ring.style.strokeDasharray = circumference;

let mode = "focus", remaining, total, running = false, timerId;
let sessions = 1, complete = 0, focusMinutes = 0;
const $ = (selector) => document.querySelector(selector);

function resetTime() { total = modes[mode].minutes * 60; remaining = total; update(); }
function update() {
  const minutes = Math.floor(remaining / 60).toString().padStart(2, "0");
  const seconds = (remaining % 60).toString().padStart(2, "0");
  $("#time").textContent = `${minutes}:${seconds}`;
  $("#mode-label").textContent = modes[mode].label;
  ring.style.stroke = modes[mode].color;
  ring.style.strokeDashoffset = circumference * (1 - remaining / total);
  $("#session-count").textContent = sessions;
  document.title = `${minutes}:${seconds} — FocusFlow`;
}
function stop() { running = false; clearInterval(timerId); $("#start").innerHTML = 'Mulai <span>→</span>'; }
function finish() {
  stop();
  if (mode === "focus") { complete++; focusMinutes += modes.focus.minutes; $("#completed").textContent = `${complete} sesi`; $("#focus-total").textContent = `${focusMinutes} menit`; sessions = sessions === 4 ? 1 : sessions + 1; }
  if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
  alert(mode === "focus" ? "Sesi fokus selesai. Kerja bagus!" : "Istirahat selesai. Siap kembali fokus?");
  resetTime();
}
function tick() { if (remaining <= 0) return finish(); remaining--; update(); }
function chooseMode(next) { stop(); mode = next; document.querySelectorAll(".mode").forEach(b => b.classList.toggle("active", b.dataset.mode === mode)); resetTime(); }

document.querySelectorAll(".mode").forEach(button => button.addEventListener("click", () => chooseMode(button.dataset.mode)));
$("#start").addEventListener("click", () => { if (running) return stop(); running = true; $("#start").innerHTML = 'Jeda <span>Ⅱ</span>'; timerId = setInterval(tick, 1000); });
$("#reset").addEventListener("click", () => { stop(); resetTime(); });
$("#settings").addEventListener("click", () => $("#settings-dialog").showModal());
$("#save-settings").addEventListener("click", () => {
  modes.focus.minutes = +$("#focus-input").value || 25;
  modes.short.minutes = +$("#short-input").value || 5;
  modes.long.minutes = +$("#long-input").value || 15;
  stop(); resetTime();
});
$("#today").textContent = new Intl.DateTimeFormat("id-ID", { weekday:"long", day:"numeric", month:"long" }).format(new Date());
resetTime();