const clock = document.querySelector("[data-clock]");
const istanbulTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Istanbul",
  hourCycle: "h23",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});

function showIstanbulTime() {
  const parts = Object.fromEntries(
    istanbulTime.formatToParts().map(({ type, value }) => [type, Number(value)]),
  );
  clock.style.setProperty("--clock-hour", ((parts.hour % 12) * 30 + parts.minute / 2) + "deg");
  clock.style.setProperty("--clock-minute", (parts.minute * 6) + "deg");
  clock.style.setProperty("--clock-second", (parts.second * 6) + "deg");
}

showIstanbulTime();
window.setInterval(showIstanbulTime, 1000);
