const tabList = document.querySelector("[data-project-tabs]");
const tabs = [...tabList.querySelectorAll("a")];
const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));
let selectedIndex = -1;

tabList.setAttribute("role", "tablist");
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panel.id);
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  panel.tabIndex = 0;
});

function selectTab(index) {
  if (index === selectedIndex) return;
  selectedIndex = index;
  tabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === index;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[tabIndex].hidden = !selected;
  });
}

function selectLinkedPanel() {
  const target = document.getElementById(window.location.hash.slice(1));
  const panel = target?.closest("[data-project-panel]");
  const index = panels.indexOf(panel);
  if (index < 0) return false;

  selectTab(index);
  const destination = target === panel ? tabList : target;
  window.requestAnimationFrame(() => destination.scrollIntoView({ block: "start", behavior: "instant" }));
  return true;
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectTab(index);
    if (window.location.hash !== tab.hash) window.history.pushState(null, "", tab.hash);
  });

  tab.addEventListener("keydown", (event) => {
    const targets = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (event.key === " ") {
      event.preventDefault();
      tab.click();
    } else if (Object.hasOwn(targets, event.key)) {
      event.preventDefault();
      tabs[targets[event.key]].focus();
    }
  });
});

if (!selectLinkedPanel()) selectTab(0);
window.addEventListener("hashchange", () => {
  if (!selectLinkedPanel() && ["", "#projects"].includes(window.location.hash)) selectTab(0);
});
