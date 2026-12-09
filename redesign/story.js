import {
  blendFields, chapterDefinitions, chapterEntry, chapterHandoff, chapterMotion, committees,
  committeeFocus, documents, firstFrames, openingProgress, openingScene, resolvePose, tableToTopic, topicViews,
  workflowFocus, workflowPosition, workflowTravel, workflowViews,
} from "./timeline.js";

const root = document.documentElement;
const story = document.querySelector(".story");
const scene = story.querySelector(".scene");
const header = document.querySelector(".header");
const pointerGrid = scene.querySelector(".pointer-grid");
const openingLink = story.querySelector(".scroll-link");
const openingChapter = story.querySelector(".opening");
const openingViews = story.querySelector(".opening-views");
const workflowStop = openingViews.querySelector(".workflow-stop");
const workflowButtons = [...openingViews.querySelectorAll(".workflow-select")];
const workflowTitle = story.querySelector(".workflow-title");
const floatToggle = story.querySelector(".float-toggle");
floatToggle.addEventListener("click", () => {
  const paused = scene.toggleAttribute("data-ambient-paused");
  floatToggle.setAttribute("aria-pressed", String(paused));
  floatToggle.setAttribute("aria-label", paused ? "Resume floating documents" : "Pause floating documents");
});
let activeOpeningTopic = -1;
const documentLayer = scene.querySelector(".files");
const lineNodes = [...scene.querySelectorAll(".scene-links i")];
const navLinks = [...document.querySelectorAll(".header a[href^='#']")];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const compact = matchMedia("(max-width: 767px)");
const shortViewport = matchMedia("(max-height: 620px)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
let copyChapter;
let pointerFrame = 0;
const documentNodes = new Map();

const chapters = chapterDefinitions.map((definition) => ({
  ...definition,
  element: story.querySelector(definition.selector),
}));

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const mix = (start, end, progress) => start + (end - start) * progress;

workflowButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    const opening = layout.chapters[0];
    window.scrollTo(0, layout.start + opening.start + chapterSpan(layout, 0) * workflowTravel(index));
  });
});

function smooth(value) {
  const progress = clamp(value);
  return progress * progress * (3 - 2 * progress);
}

for (const [id, asset] of Object.entries(documents)) {
  const documentNode = document.createElement("div");
  documentNode.className = "file";
  documentNode.dataset.document = id;
  documentNode.dataset.sourceId = asset.source;
  documentNode.dataset.versionId = asset.version;
  documentNode.dataset.format = asset.format ?? "page";
  documentNode.dataset.tone = asset.tone ?? "source";
  const rows = asset.rows?.map(([label, value]) =>
    `<div class="file-row"><span>${label}</span><span>${value}</span></div>`).join("");
  const chart = asset.chart?.map((value) => `<i style="--bar:${value}%"></i>`).join("");
  documentNode.innerHTML = `
    <div class="file-top"><span class="file-type">${asset.type}</span><span class="file-version">${asset.version}</span></div>
    <div class="file-body">
      <p class="file-title">${asset.title}</p>
      <p class="file-subtitle">${asset.subtitle}</p>
      ${rows ? `<div class="file-rows">${rows}</div>` : ""}
      ${chart ? `<div class="file-chart">${chart}</div>` : ""}
      ${asset.chip ? `<span class="file-chip">${asset.chip}</span>` : ""}
    </div>
    <div class="file-foot"><span>${asset.source}</span><span>${asset.page ? `p. ${asset.page}` : "Sample"}</span></div>
  `;
  documentNodes.set(id, documentNode);
  documentLayer.append(documentNode);
}

const explorer = story.querySelector(".explorer");
const committeeButtons = [...explorer.querySelectorAll("[data-committee]")];
const committeeTitle = explorer.querySelector("[data-committee-title]");
const committeeCopy = explorer.querySelector("[data-committee-copy]");
const committeeView = explorer.querySelector("[data-committee-view]");
const announcement = explorer.querySelector("[data-committee-announcement]");
let selectedCommittee = 0;
let scrollStep = -1;
let committeeOverride = false;

function selectCommittee(index, announce = false) {
  selectedCommittee = index;
  const { title, copy } = committees[index];
  committeeButtons.forEach((button, position) => button.setAttribute("aria-pressed", String(position === index)));
  committeeTitle.textContent = title;
  committeeCopy.textContent = copy;
  committeeView.textContent = topicViews[index];
  if (announce) announcement.textContent = `${title}. ${copy}`;
}

committeeButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    committeeOverride = true;
    selectCommittee(index, true);
    requestRender();
  });
  button.addEventListener("keydown", (event) => {
    const delta = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
    if (!delta) return;
    event.preventDefault();
    const target = committeeButtons[(index + delta + committeeButtons.length) % committeeButtons.length];
    target.focus({ preventScroll: true });
    target.click();
  });
});
explorer.hidden = false;
story.querySelector(".static-committees").hidden = true;

const sample = document.querySelector(".sample-dialog");
const citation = document.querySelector(".citation-dialog");
const citationTrigger = sample.querySelector("[data-open-citation]");
const reviewButton = sample.querySelector("[data-review]");
const reviewState = sample.querySelector("[data-review-state]");
let reviewed = false;

if (typeof sample.showModal === "function") {
  sample.setAttribute("data-enhanced", "");
  sample.querySelector("form").hidden = false;
  document.querySelectorAll('a[href="#evidence"]').forEach((link) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      sample.showModal();
    });
  });
  const openSampleFromHash = () => {
    if (location.hash === "#evidence" && !sample.open) sample.showModal();
  };
  window.addEventListener("hashchange", openSampleFromHash);
  openSampleFromHash();

  citationTrigger.addEventListener("click", () => {
    citation.showModal();
    citation.querySelector("[data-passage]").focus({ preventScroll: true });
  });
  citation.querySelector("[data-close-citation]").addEventListener("click", () => citation.close());
  citation.addEventListener("close", () => citationTrigger.focus({ preventScroll: true }));
  sample.querySelector(".static-citation").hidden = true;
} else {
  citationTrigger.hidden = true;
}

reviewButton.addEventListener("click", () => {
  reviewed = !reviewed;
  const label = reviewed ? "Reviewed by you · Sample" : "Pending human review";
  reviewState.textContent = label;
  reviewState.classList.toggle("reviewed", reviewed);
  reviewButton.textContent = reviewed ? "Reset sample review" : "Mark sample reviewed";
  const record = documentNodes.get("approval");
  record.dataset.reviewed = String(reviewed);
  record.querySelector(".file-chip").textContent = label;
});
sample.querySelector(".sample-actions").hidden = false;

let layout;
let frameRequest = 0;
let previousBeat;
let entranceStart;
let allowEntrance = scrollY < 3 && (!location.hash || location.hash === "#overview");
let pointerX = 0;
let pointerY = 0;

function requestRender() {
  if (!frameRequest) frameRequest = requestAnimationFrame(render);
}

function readLayout(preserve = false) {
  if (!root.classList.contains("motion")) {
    layout = undefined;
    requestRender();
    return;
  }

  const previous = layout;
  const scroll = window.scrollY;
  const headerHeight = header.offsetHeight;
  layout = {
    header: headerHeight,
    width: document.documentElement.clientWidth,
    height: window.innerHeight,
    scrollLimit: root.scrollHeight - window.innerHeight,
    panel: chapters[0].element.querySelector(".chapter-inner").offsetHeight,
    start: story.getBoundingClientRect().top + scroll - headerHeight,
    chapters: chapters.map(({ element }) => ({
      start: element.offsetTop,
      length: element.offsetHeight,
    })),
    dimensions: new Map([...documentNodes].map(([id, node]) => [id, [node.offsetWidth, node.offsetHeight]])),
  };
  layout.end = layout.chapters.at(-1).start + layout.chapters.at(-1).length;

  if (preserve && previous && scroll > previous.start + 1 && scroll < previous.start + previous.end) {
    const position = readProgress(previous, scroll);
    const geometry = layout.chapters[position.index];
    const oldGeometry = previous.chapters[position.index];
    const elapsed = scroll - previous.start - oldGeometry.start;
    const oldSpan = chapterSpan(previous, position.index);
    const span = chapterSpan(layout, position.index);
    const adjusted = elapsed <= oldSpan
      ? position.progress * span
      : span + (elapsed - oldSpan) / (oldGeometry.length - oldSpan) * (geometry.length - span);
    window.scrollTo(0, layout.start + geometry.start + adjusted);
  }
  requestRender();
}

function chapterSpan(geometry, index) {
  return Math.max(0, geometry.chapters[index].length - geometry.panel);
}

function readProgress(geometry, scroll) {
  const offset = Math.max(0, scroll - geometry.start);
  const index = geometry.chapters.reduce((current, chapter, position) => offset >= chapter.start - 1 ? position : current, 0);
  const chapter = geometry.chapters[index];
  const elapsed = Math.max(0, offset - chapter.start);
  const span = chapterSpan(geometry, index);
  return { offset, elapsed, index, span, progress: span ? clamp(elapsed / span) : 0 };
}

function updateActiveNavigation(index, workflowVisible) {
  const selector = workflowVisible ? "#governance-views" : chapters[index].selector;
  navLinks.forEach((link) => {
    const current = link.hash === selector;
    if (current === link.hasAttribute("aria-current")) return;
    if (current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function updateBeat(beat) {
  if (beat.id === previousBeat) return;
  previousBeat = beat.id;
  story.dataset.activeBeat = beat.id;
}

function committeeAt(progress) {
  const step = clamp(Math.floor((progress - .2) / .6 * committees.length), 0, committees.length - 1);
  if (step !== scrollStep) {
    // A manual choice made in the field carries into its first scroll step.
    if (scrollStep !== -1) committeeOverride = false;
    scrollStep = step;
    if (!committeeOverride) selectCommittee(step);
  }
}

function render(timestamp) {
  frameRequest = 0;
  if (!layout) {
    const index = chapters.reduce(
      (active, { element }, position) => element.getBoundingClientRect().top < innerHeight * .52 ? position : active, 0,
    );
    updateActiveNavigation(index);
    return;
  }

  const { offset, index, progress: travel, elapsed, span } = readProgress(layout, window.scrollY);
  const chapter = chapters[index];
  const opening = chapter.selector === "#overview";
  const problem = chapter.selector === "#problem";
  const platform = chapter.selector === "#platform";
  const progress = opening ? openingProgress(travel) : travel;
  const handoffStart = problem ? layout.panel * .55 : span;
  const tail = platform ? 0
    : clamp((elapsed - handoffStart) / Math.max(1, layout.chapters[index].length - handoffStart));
  const leaveCopy = 1 - smooth(tail / .19);
  const movingBetweenChapters = tail >= .22;
  const mobile = compact.matches;
  const mode = mobile ? "mobile" : "desktop";
  const beatIndex = Math.min(chapter.frames.length - 1, Math.floor(progress * chapter.frames.length));
  const beat = chapter.frames[beatIndex];
  const previous = chapter.frames[beatIndex - 1] ?? chapters[index - 1]?.frames.at(-1);
  const local = clamp(progress * chapter.frames.length - beatIndex);
  const phase = smooth((local - .13) / .44);

  if (platform) {
    if (beatIndex >= 1) committeeAt(progress);
    else if (scrollStep !== -1) {
      scrollStep = -1;
      committeeOverride = false;
      selectCommittee(0);
    }
  }
  else if (scrollStep !== -1) {
    scrollStep = -1;
    committeeOverride = false;
  }

  updateBeat(beat);
  root.style.setProperty("--reading", clamp(offset / (layout.scrollLimit - layout.start)));
  const internalPassage = beat.id === "A030" && !committeeOverride;
  const holdCopy = internalPassage ? 1 - smooth(local / .11) * (1 - smooth((local - .65) / .13)) : 1;
  const chapterCopy = leaveCopy * holdCopy;

  if (copyChapter !== chapter.element) {
    copyChapter?.style.removeProperty("--chapter-copy");
    copyChapter?.removeAttribute("data-copy-hidden");
    copyChapter = chapter.element;
  }
  copyChapter.style.setProperty("--chapter-copy", chapterCopy);
  copyChapter.toggleAttribute("data-copy-hidden", chapterCopy < .025);

  if (offset > 2) allowEntrance = false;
  if (allowEntrance && entranceStart === undefined) entranceStart = timestamp;
  const entrance = allowEntrance ? clamp((timestamp - entranceStart) / 940) : 1;
  if (entrance < 1) requestRender();

  const openingFrame = clamp(progress / .76);
  const textExit = smooth((openingFrame - .095) / .085);
  const tableEntry = smooth((openingFrame - .86) / .07) * (1 - smooth((progress - .746) / .038));
  const viewsEntry = smooth((progress - .86) / .024) * leaveCopy;
  const viewPosition = workflowPosition(progress);
  const viewIndex = Math.min(workflowViews.length - 1, Math.floor(viewPosition));
  const workflowVisible = opening && viewsEntry > .7 && !movingBetweenChapters;
  updateActiveNavigation(index, workflowVisible);
  scene.toggleAttribute("data-workflow", workflowVisible);
  const hovering = opening && openingFrame < .095;
  scene.toggleAttribute("data-ambient", hovering);
  floatToggle.hidden = !hovering;
  if (opening) {
    if (openingFrame < .20) story.dataset.opening = "field";
    else if (openingFrame < .57) story.dataset.opening = "ring";
    else if (openingFrame < .86) story.dataset.opening = "flight";
    else if (progress < .786) story.dataset.opening = "table";
    else if (progress < .87) story.dataset.opening = "handoff";
    else story.dataset.opening = "views";
    story.style.setProperty("--opening-title-opacity", 1 - textExit);
    story.style.setProperty("--opening-title-rise", `${-textExit * 106}%`);
    story.style.setProperty("--opening-copy-rise", `${-textExit * 20}px`);
    story.style.setProperty("--opening-table-opacity", tableEntry);
    story.style.setProperty("--opening-table-rise", `${(1 - tableEntry) * 32}px`);
    story.style.setProperty("--opening-views-opacity", viewsEntry);
    story.style.setProperty("--opening-views-rise", `${(1 - viewsEntry) * 28}px`);
    story.style.setProperty("--workflow-hover", `${Math.sin(viewPosition * Math.PI) * 7}px`);
    story.style.setProperty("--opening-foot-opacity", 1 - textExit);
    openingViews.inert = viewsEntry < .75;
    if (activeOpeningTopic !== viewIndex) {
      activeOpeningTopic = viewIndex;
      workflowButtons.forEach((button, position) => {
        const active = position === viewIndex;
        button.setAttribute("aria-pressed", String(active));
        button.closest(".workflow-card").toggleAttribute("data-active", active);
      });
      workflowTitle.textContent = workflowViews[viewIndex].caption;
    }
  } else {
    openingViews.inert = true;
  }
  const openingCopy = Math.max(1 - textExit, tableEntry, viewsEntry);
  const quiet = opening ? openingCopy < .025 : chapterCopy < .025;
  header.dataset.chrome = quiet ? "quiet" : "visible";
  story.dataset.copyState = quiet ? "quiet" : "copy";
  scene.dataset.theatre = String(opening || platform);

  const footerTravel = Math.max(1, layout.scrollLimit - layout.start - layout.chapters[index].start - span);
  const sceneVisibility = platform ? 1 - smooth((elapsed - span) / footerTravel) : 1;
  let target = beat[mode];
  let from = beatIndex === 0 && index > 0 ? chapterEntry(index, mobile) : previous?.[mode] ?? firstFrames[mode];

  if (opening) {
    const field = openingScene(openingFrame, mobile);
    const view = workflowFocus(viewIndex, mobile);
    const previousView = workflowFocus(Math.max(0, viewIndex - 1), mobile);
    const posedView = viewIndex === 0 ? view : blendFields(previousView, view, smooth((viewPosition - viewIndex) / .43));
    target = progress < .786 ? field
      : progress < .86 ? tableToTopic(field, posedView, (progress - .786) / .074, mobile)
        : posedView;
    from = target;
  } else if (platform) {
    const view = committeeFocus(selectedCommittee, mobile, beatIndex >= 3);
    if (committeeOverride || beatIndex === 0) {
      from = target = view;
    } else if (beatIndex < 4) {
      const stepProgress = (progress - .2) * committees.length / .6 - scrollStep;
      const former = committeeFocus(Math.max(0, selectedCommittee - 1), mobile, beatIndex === 3);
      from = target = selectedCommittee === 0 ? view : blendFields(former, view, smooth(stepProgress / .38));
    } else {
      from = view;
    }
  }

  if (movingBetweenChapters) {
    const next = chapterEntry(index + 1, mobile);
    target = chapterHandoff(target, next, (tail - .22) / .55, index + 1, mobile);
    from = target;
  }

  const cue = chapterMotion[index];
  const positions = new Map();
  let ordinal = 0;

  for (const [id, node] of documentNodes) {
    const to = resolvePose(id, target, from);
    const asset = documents[id];
    const start = from[id] ?? resolvePose(id, {}, {
      [id]: from[asset.parent] ?? target[asset.parent] ?? to,
    });
    const shift = Math.abs(start.x - to.x) + Math.abs(start.y - to.y) + Math.abs(start.scale - to.scale);
    const delay = cue ? (ordinal % 7) / 7 * cue.stagger : 0;
    const flightPhase = cue && shift > .02 ? smooth((local - .13 - delay) / (.44 - delay * .55)) : phase;
    const side = ordinal % 2 === 0 ? 1 : -1;
    const arc = cue ? Math.sin(flightPhase * Math.PI) * clamp(shift * 1.7) * (mobile ? .58 : 1) : 0;
    const x = mix(start.x, to.x, flightPhase) + arc * (cue?.swing ?? 0) * side;
    const y = mix(start.y, to.y, flightPhase) - arc * (cue?.lift ?? 0);

    const enter = smooth((entrance - (ordinal % 7) * .044) / .72);
    const sign = ordinal % 2 === 0 ? -1 : 1;
    const drift = finePointer.matches && index === 0 && beatIndex === 2 ? Math.sin(local * Math.PI) * 8 : 0;
    const [width, height] = layout.dimensions.get(id);
    const pixelX = x * layout.width + sign * (1 - enter) * layout.width * .13 + pointerX * drift;
    const pixelY = y * layout.height + (1 - enter) * layout.height * .16 + pointerY * drift;
    const opacity = mix(start.opacity, to.opacity, flightPhase) * sceneVisibility * mix(.12, 1, enter);
    const rotation = mix(start.rotation, to.rotation, flightPhase) + (1 - enter) * sign * 11;
    const tilt = mix(start.tilt, to.tilt, flightPhase) + arc * (cue?.yaw ?? 0) * side;
    const pitch = mix(start.pitch, to.pitch, flightPhase) + arc * (cue?.pitch ?? 0);
    const scale = mix(start.scale, to.scale, flightPhase);
    const layer = flightPhase < .52 ? start.layer : to.layer;

    positions.set(id, { x: pixelX, y: pixelY, opacity });
    node.style.transform = `translate3d(${pixelX - width / 2}px,${pixelY - height / 2}px,0) perspective(850px) rotateY(${tilt}deg) rotate(${rotation}deg) rotateX(${pitch}deg) scale(${scale})`;
    node.style.opacity = opacity;
    node.style.zIndex = layer;
    node.toggleAttribute("data-workflow-focus", workflowVisible && id === workflowViews[viewIndex].focus);
    node.toggleAttribute("data-hovering", hovering && to.opacity > 0);
    ordinal += 1;
  }

  const pairs = beat.links ?? previous?.links ?? [];
  const linkVisibility = leaveCopy * (beat.links ? (beatIndex === 0 ? 1 : smooth((local - .59) / .19)) : 1 - phase);
  lineNodes.forEach((node, position) => {
    const pair = pairs[position];
    if (!pair) {
      node.style.opacity = 0;
      return;
    }
    const from = positions.get(pair[0]);
    const to = positions.get(pair[1]);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy) * (.2 + .8 * linkVisibility);
    node.style.transform = `translate3d(${from.x}px,${from.y}px,0) rotate(${Math.atan2(dy, dx)}rad) scaleX(${length})`;
    node.style.opacity = Math.min(from.opacity, to.opacity) * linkVisibility;
  });
}

function configureMotion() {
  const enabled = !reducedMotion.matches && !shortViewport.matches;
  root.classList.toggle("motion", enabled);
  scene.hidden = !enabled;
  if (enabled) openingChapter.prepend(workflowStop);
  else openingViews.prepend(workflowStop);
  openingViews.inert = enabled;
  workflowButtons.forEach((button) => { button.hidden = !enabled; });
  openingLink.setAttribute("href", enabled ? "#document-ring" : "#problem");
  if (!enabled) {
    allowEntrance = false;
    root.style.removeProperty("--reading");
    header.removeAttribute("data-chrome");
    pointerGrid.removeAttribute("data-following");
    floatToggle.hidden = true;
    scene.removeAttribute("data-ambient");
  }
  readLayout();
}

window.addEventListener("scroll", requestRender, { passive: true });
window.addEventListener("resize", () => readLayout(true), { passive: true });
window.addEventListener("pageshow", () => readLayout());
window.addEventListener("pointermove", ({ clientX, clientY, pointerType }) => {
  if (!layout || compact.matches || !finePointer.matches || pointerType !== "mouse") return;
  pointerX = clientX / layout.width * 2 - 1;
  pointerY = clientY / layout.height * 2 - 1;
  if (!pointerFrame) {
    pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      if (!layout) return;
      const y = (pointerY + 1) * layout.height / 2 - layout.header;
      pointerGrid.style.setProperty("--pointer-x", `${(pointerX + 1) * layout.width / 2}px`);
      pointerGrid.style.setProperty("--pointer-y", `${y}px`);
      pointerGrid.toggleAttribute("data-following", y >= 0);
    });
  }
  if (previousBeat === "A003") requestRender();
}, { passive: true });
document.documentElement.addEventListener("pointerleave", () => {
  cancelAnimationFrame(pointerFrame);
  pointerFrame = 0;
  pointerGrid.removeAttribute("data-following");
});
reducedMotion.addEventListener("change", configureMotion);
shortViewport.addEventListener("change", configureMotion);
document.fonts.ready.then(() => readLayout());
configureMotion();
