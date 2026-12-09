export const committees = [
  { id: "board", title: "Board", copy: "Board-book briefing, fund and adviser scans, and annual compliance review." },
  { id: "contract", title: "Contract", copy: "15(c) response review, FUSE analysis, and expense and peer comparisons." },
  { id: "cco", title: "Regulatory Oversight", copy: "CCO reports, liquidity, derivatives, codes of ethics and security scans." },
  { id: "audit", title: "Audit & Valuation", copy: "Semiannual reporting, auditor materials, financial statement issues, and Rule 2a-5 fair valuation." },
  { id: "fund", title: "CFO & Finance", copy: "CFO reports, sub-TA fees, turnover and securities lending." },
  { id: "minutes", title: "NGC", copy: "Meeting summaries, section callouts and governance action tracking." },
];

// Source versions and derived records share a source ID. Asset IDs remain unique.
const doc = (source, type, title, version, page, subtitle, extra = {}) =>
  ({ source, type, title, version, page, subtitle, ...extra });

export const documents = {
  board: doc("BB-03", "Trust materials", "Board book", "Version 03", "01", "Quarterly meeting materials", {
    tone: "cover", rows: [["Meeting agenda", "p. 02"], ["Adviser reports", "p. 09"], ["Items for review", "p. 18"]],
  }),
  board_prior: doc("BB-03", "Trust materials", "Board book", "Version 02", "01", "Prior meeting packet", {
    parent: "board", rows: [["Meeting agenda", "p. 02"], ["Adviser reports", "p. 08"]],
  }),
  board_old: doc("BB-03", "Trust materials", "Board book", "Version 01", "01", "Initial meeting packet", {
    parent: "board_prior", rows: [["Meeting agenda", "p. 02"], ["Items for review", "p. 12"]],
  }),
  contract: doc("15C-03", "Adviser submission", "15(c) response", "Current", "04", "The revised fee schedule adds a breakpoint described in Appendix A.", {
    rows: [["Fee schedule", "Appendix A"], ["Service arrangements", "Section II"], ["Comparative data", "Section III"]],
  }),
  contract_prior: doc("15C-03", "Adviser submission", "15(c) response", "Prior", "04", "The fee schedule appears in Appendix A.", {
    parent: "contract", rows: [["Fee schedule", "Appendix A"], ["Service arrangements", "Section II"]],
  }),
  cco: doc("CCO-01", "Compliance", "CCO report", "Version 01", "06", "Quarterly oversight review", {
    rows: [["Liquidity review", "Section 1"], ["Code of ethics", "Section 2"], ["Open matters", "Section 3"]],
  }),
  fund: doc("FIN-02", "CFO & Finance", "Fund data", "Version 02", "02", "Fee and expense materials", {
    tone: "analysis", chart: [46, 72, 55, 83, 62, 65, 89, 70],
    rows: [["Expense schedules", "Appendix A"], ["Service expenses", "Appendix B"]],
  }),
  minutes: doc("MIN-03", "Board records", "Committee minutes", "Draft", "03", "Quarterly governance meeting", {
    rows: [["Items discussed", "Section 1"], ["Follow-up owners", "Section 2"], ["Source materials", "Appendix"]],
  }),
  audit: doc("AUD-01", "Audit & Valuation", "Valuation memo", "Draft", "02", "Fair value oversight materials", {
    rows: [["Methodology", "Section 1"], ["Rule 2a-5 review", "Section 2"], ["Auditor materials", "Appendix"]],
  }),
  email: doc("EMAIL-01", "Provider email", "Materials due", "Inbox", "", "Request for the updated meeting package", { format: "fragment" }),
  email_copy: doc("EMAIL-01", "Provider email", "Re: Materials due", "Follow-up", "", "Copy of provider request", { parent: "email", format: "fragment" }),
  exception: doc("CCO-01", "Compliance note", "Late exception", "Unresolved", "06", "Flagged in the CCO report", {
    parent: "cco", tone: "exception", format: "fragment", chip: "Awaiting human review",
  }),
  action: doc("ACT-01", "Action register", "Review fee language", "Pending", "01", "Follow up on the adviser response", {
    parent: "contract", format: "fragment", chip: "Source: 15C-03 · p. 04",
  }),
  approval: doc("ACT-01", "Human review", "Trustee review", "Sample", "02", "Fee breakpoint comparison", {
    parent: "action", format: "fragment", chip: "Pending human review",
  }),
  comparison: doc("15C-03", "Version comparison", "Fee breakpoint", "Draft", "04", "Added in the current response", {
    parent: "contract", tone: "analysis", format: "fragment", chip: "Source: 15C-03 · p. 04",
  }),
  annotation: doc("15C-03", "Reviewer note", "Check Appendix A", "Draft", "04", "Confirm the added breakpoint language.", {
    parent: "contract", format: "fragment", chip: "15C-03 · p. 04",
  }),
  extract: doc("15C-03", "Extracted passage", "Revised fee schedule", "Draft", "04", "An additional fee breakpoint appears in Appendix A.", {
    parent: "contract", tone: "analysis", format: "fragment", chip: "15C-03 · p. 04",
  }),
  metadata: doc("15C-03", "Source metadata", "Adviser response", "Current", "04", "Permissioned intake · Contract materials", {
    parent: "contract", format: "fragment", chip: "Pending human validation",
  }),
  analytics: doc("15C-03", "Illustrative insight", "Source-linked action", "Draft", "04", "Review the added fee language before the meeting.", {
    parent: "action", tone: "analysis", format: "fragment", chip: "15C-03 · p. 04",
  }),
  answer: doc("15C-03", "Illustrative copilot", "What changed?", "Draft", "04", "The current response adds a fee breakpoint.", {
    parent: "contract", tone: "analysis", format: "fragment", chip: "Cited answer · 15C-03 · p. 04",
  }),
  workspace: doc("BB-03", "Illustrative workspace", "Governance review", "Preview", "01", "Quarterly board materials", {
    parent: "board", tone: "analysis", format: "wide",
    rows: [["15(c) response", "Source linked"], ["CCO report", "Exception flagged"], ["Trustee review", "Human decision"]],
  }),
};

// Coordinates are stage-relative. Typography occupies layer 5; deliberate foreground
// papers use layer 6. A hidden document keeps its ID and its last meaningful pose.
const p = (x, y, scale = 1, rotation = 0, layer = 2, tilt = 0, opacity = 1, pitch = 0) =>
  ({ x, y, scale, rotation, layer, tilt, opacity, pitch });
const frame = (id, desktop, mobile, options = {}) => ({ id, desktop, mobile, ...options });

const opening = {
  audit: p(.65, .28, .61, -17, 1, -9, .84),
  minutes: p(.89, .36, .61, 13, 2, 10, .83),
  board: p(.734, .47, 1.04, -10, 4, -9),
  fund: p(.627, .64, .79, -17, 3, 7),
  contract: p(.849, .62, .93, 11, 5, -7),
  action: p(.822, .796, .63, 5, 6),
};
const openingMobile = {
  board: p(.37, .57, .99, -13, 4, -8),
  contract: p(.66, .63, .87, 12, 5),
  fund: p(.42, .74, .68, -13, 3),
};

const ringOrder = ["board", "minutes", "audit", "email", "comparison", "board_prior",
  "cco", "contract_prior", "approval", "fund", "action", "contract"];
const mobileRingOrder = ["board", "minutes", "audit", "cco", "fund", "contract"];
const tableOrder = ["email", "audit", "board_prior", "approval", "comparison", "board",
  "contract", "cco", "minutes", "action", "fund", "contract_prior"];
const mobileTableOrder = ["audit", "board", "contract", "cco", "minutes", "fund"];

function ringPose(order, count, turn, mobile) {
  const angle = (order / count + turn) * Math.PI * 2;
  const depth = Math.sin(angle);
  const radius = mobile ? .31 : .32;
  const scale = (mobile ? .79 : .83) + depth * (mobile ? .16 : .24);
  const yaw = Math.atan2(Math.cos(angle), .34 + Math.abs(depth)) * 180 / Math.PI;
  return p(.50 + Math.cos(angle) * radius, .55 + depth * (mobile ? .128 : .177),
    scale, Math.cos(angle) * 7, 1 + Math.round((depth + 1) * 1.45),
    yaw, .84 + (depth + 1) * .08, -6 - depth * 5);
}

function ringField(mobile, turn = .08) {
  const ids = mobile ? mobileRingOrder : ringOrder;
  return Object.fromEntries(ids.map((id, order) => [id, ringPose(order, ids.length, turn, mobile)]));
}

function tableField(mobile) {
  const ids = mobile ? mobileTableOrder : tableOrder;
  const columns = mobile ? 3 : 4;
  return Object.fromEntries(ids.map((id, index) => {
    const column = index % columns - (columns - 1) / 2;
    const row = Math.floor(index / columns) - (mobile ? .5 : 1);
    const x = mobile ? .49 + column * .223 + row * .12 : .175 + column * .099 + row * .068;
    const y = mobile ? .45 - column * .05 + row * .16 : .56 - column * .109 + row * .172;
    const scale = (mobile ? .71 : .81) + row * .055;
    return [id, p(x, y, scale, -29, 1 + Math.floor(index / columns), 9, 1, 52)];
  }));
}

const unit = (number) => Math.min(1, Math.max(0, number));
const blend = (from, to, amount) => from + (to - from) * amount;
function ease(number) {
  const value = unit(number);
  return value * value * (3 - 2 * value);
}

function blendPose(from, to, amount) {
  return p(
    blend(from.x, to.x, amount), blend(from.y, to.y, amount),
    blend(from.scale, to.scale, amount), blend(from.rotation, to.rotation, amount),
    amount < .5 ? from.layer : to.layer, blend(from.tilt, to.tilt, amount),
    blend(from.opacity, to.opacity, amount), blend(from.pitch, to.pitch, amount),
  );
}

export function blendFields(from, to, amount) {
  const ids = new Set([...Object.keys(from), ...Object.keys(to)]);
  return Object.fromEntries([...ids].map((id) => [
    id, blendPose(resolvePose(id, from, to), resolvePose(id, to, from), amount),
  ]));
}

// The ring rotates on scroll. Each page then follows its own curve out of the ring
// and lands at a fixed cell of the same tilted plane.
// Physical scroll has extra travel at the two reading stops. The authored
// narrative positions stay stable so document identities and beat IDs carry through.
const openingPace = [
  [.00, .00], [.095, .15], [.29, .45], [.38, .6536],
  [.415, .707], [.635, .746], [.67, .786], [.736, .846],
  [.778, .884], [.875, .89], [1, 1],
];

export function openingProgress(travel) {
  const next = openingPace.findIndex(([end]) => travel <= end);
  if (next <= 0) return next === 0 ? 0 : 1;
  const [start, first] = openingPace[next - 1];
  const [end, last] = openingPace[next];
  return blend(first, last, (travel - start) / (end - start));
}

export function openingScene(progress, mobile) {
  const spread = mobile ? openingMobile : opening;
  if (progress <= .18) return spread;

  const ids = mobile ? mobileRingOrder : ringOrder;
  const turn = .08 + .24 * unit((progress - .25) / .33);
  const ring = ringField(mobile, turn);
  const table = tableField(mobile);
  if (progress < .43) return blendFields(spread, ring, ease((progress - .18) / .25));
  if (progress < .57) return ring;
  if (progress >= .86) return table;

  return Object.fromEntries(ids.map((id, index) => {
    const release = index / ids.length;
    const amount = ease((progress - .57 - release * .061) / .23);
    const from = ringPose(index, ids.length, .08 + .24 * unit((Math.min(progress, .58) - .25) / .33), mobile);
    const to = table[id];
    const shape = blendPose(from, to, amount);
    const lift = Math.sin(Math.PI * amount);
    const side = from.x < .5 ? -1 : 1;
    shape.x += side * lift * (mobile ? .12 : .24);
    shape.y -= lift * (mobile ? .25 : .40) * (.65 + release * .35);
    shape.pitch -= lift * 32;
    shape.rotation += side * lift * 23;
    return [id, shape];
  }));
}

export function tableToTopic(table, topic, progress, mobile) {
  const ids = [...new Set([...Object.keys(table), ...Object.keys(topic)])];
  return Object.fromEntries(ids.map((id, index) => {
    const delay = index / ids.length * .19;
    const amount = ease((progress - delay) / (1 - delay));
    const from = resolvePose(id, table, topic);
    const to = resolvePose(id, topic, table);
    const shape = blendPose(from, to, amount);
    const lift = Math.sin(amount * Math.PI);
    shape.y -= lift * (mobile ? .13 : .25) * (1 + delay);
    shape.x += lift * (from.x < .45 ? -.07 : .08);
    shape.pitch -= lift * 27;
    return [id, shape];
  }));
}

const problemField = {
  board_prior: p(.735, .44, .92, 9, 1, 6),
  board: p(.666, .49, 1.02, -14, 4, -8),
  email: p(.845, .60, .94, 13, 5),
  action: p(.755, .741, .83, -6, 6),
};
const problemMobile = {
  board_prior: p(.61, .64, .77, 10, 2),
  board: p(.399, .67, .92, -13, 4),
  action: p(.65, .778, .72, 8, 5),
};
const committeeInsights = [
  ["Meeting briefing", "Key sections for the upcoming board review."],
  ["Fee breakpoint review", "The current response adds a breakpoint description."],
  ["Compliance follow-up", "Open matters are listed in the quarterly CCO report."],
  ["Fair valuation materials", "Review the methodology and accompanying auditor materials."],
  ["Expense analysis", "Compare service expenses against the fee schedules."],
  ["Governance follow-up", "Confirm owners against the committee minutes."],
];
committeeInsights.forEach(([title, subtitle], index) => {
  const id = committees[index].id;
  const source = documents[id];
  documents[`insight_${id}`] = doc(source.source, "Illustrative insight", title, "Draft", source.page, subtitle, {
    parent: id, tone: "analysis", format: "fragment", chip: `${source.source} · p. ${source.page}`,
  });
});

const family = Object.fromEntries(committees.map(({ id }, index) => [
  id, p(.15 + index * .14, index % 2 === 0 ? .55 : .62, .64, (index - 2.5) * 5, 2),
]));

export const chapterDefinitions = [
  { selector: "#overview", frames: [
    frame("A001", opening, openingMobile),
    frame("A002", ringField(false), ringField(true)),
    frame("A003", tableField(false), tableField(true)),
    frame("A004", tableField(false), tableField(true)),
  ] },
  { selector: "#problem", frames: [frame("A009", problemField, problemMobile)] },
  { selector: "#platform", frames: [
    frame("A026", family, { board: p(.24, .47, .74, -10), cco: p(.50, .49, .82, 4, 3), fund: p(.76, .48, .73, 9) }),
    frame("A027", family, { board: p(.50, .49, .92, 0, 4) }),
    frame("A028", family, { board: p(.50, .49, .99, 0, 4) }),
    frame("A029", { ...family, analytics: p(.69, .55, .84, 5, 4) }, { board: p(.40, .48, .96, -4, 4), analytics: p(.70, .51, .66, 7, 4) }),
    frame("A030", {
      board: p(.68, .53, .77, -14, 2), audit: p(.74, .49, .76, 11, 2),
      contract: p(.77, .58, .93, -4, 4), analytics: p(.88, .69, .79, 5, 4),
    }, { board: p(.33, .42, .74, -12), analytics: p(.65, .47, .84, 5, 4) },
    { links: [["board", "contract"], ["contract", "analytics"]] }),
  ] },
];

const defaultHidden = p(.50, .58, .66, 0, 1, 0, 0);
export const firstFrames = { desktop: opening, mobile: openingMobile };

// The opening index tells a different story from the committee selector.
export const workflowViews = [
  { focus: "board", papers: ["board_prior", "minutes", "exception"], caption: "Board book versions" },
  { focus: "workspace", papers: ["analytics", "board", "fund"], caption: "Evidence in one workspace" },
  { focus: "approval", papers: ["answer", "comparison", "annotation"], caption: "Trustee review in context" },
  { focus: "audit", papers: ["cco", "fund", "minutes"], caption: "Evidence for every committee" },
];

const workflowStart = .89;
const workflowSpan = .106;

export function workflowPosition(progress) {
  return unit((progress - workflowStart) / workflowSpan) * workflowViews.length;
}

export function workflowTravel(index) {
  // Each card lands in the settled part of its view on the last pacing segment.
  const [start, first] = openingPace.at(-2);
  const [end, last] = openingPace.at(-1);
  const progress = workflowStart + (index + .58) / workflowViews.length * workflowSpan;
  return blend(start, end, (progress - first) / (last - first));
}

export function workflowFocus(index, mobile) {
  const { focus, papers } = workflowViews[index];
  const scale = documents[focus].format === "fragment" ? (mobile ? 1.35 : 1.54) : (mobile ? 1.04 : 1.16);
  const backdrop = mobile
    ? [p(.25, .33, .68, -16, 2, 22, .69), p(.76, .353, .64, 13, 2, -18, .66), p(.62, .30, .58, 10, 1, -13, .72)]
    : [p(.61, .50, .79, -15, 2, 22, .73), p(.89, .54, .81, 16, 3, -24, .72), p(.79, .455, .70, 8, 1, -12, .72)];
  return {
    ...Object.fromEntries(papers.map((id, order) => [id, backdrop[order]])),
    [focus]: p(mobile ? .52 : .747, mobile ? .365 : .62, scale, index % 2 ? 4 : -5, 4),
  };
}

export const topicViews = [
  "Board materials carousel", "Response comparison", "Compliance grid",
  "Valuation document stack", "Financial analysis", "Governance evidence trail",
];

export function committeeFocus(index, mobile, detailed) {
  const focus = committees[index];
  const insight = `insight_${focus.id}`;
  if (mobile) {
    return index === 0
      ? { minutes: p(.23, .40, .67, -13, 2, 32), board: p(.50, .44, .94, 0, 4), contract: p(.77, .40, .67, 13, 2, -32) }
      : {
        [focus.id]: p(.38, .42, .91, -5, 4),
        [detailed ? insight : ["", "contract_prior", "exception", "fund", "board", "action"][index]]: p(.67, .46, .70, 8, 3, 11),
      };
  }

  const views = [
    {
      minutes: p(.57, .59, .70, -13, 2, 48), fund: p(.64, .42, .61, -8, 1, 37),
      board: p(.73, .61, 1.06, -3, 4), cco: p(.83, .43, .65, 8, 2, -38),
      contract: p(.92, .57, .77, 11, 3, -46),
    },
    {
      contract_prior: p(.65, .54, .91, -7, 2), contract: p(.83, .52, 1.01, 5, 3),
      comparison: p(.78, .73, .69, -4, 4),
    },
    {
      cco: p(.64, .47, .81, -2, 4), fund: p(.83, .42, .69, -2, 2),
      exception: p(.64, .72, .76, -2, 4), action: p(.83, .65, .76, -2, 2),
    },
    {
      board: p(.70, .53, .84, -11, 2), fund: p(.80, .53, .84, 13, 2), audit: p(.75, .58, 1.06, -1, 4),
    },
    {
      fund: p(.67, .52, 1.05, -6, 4), contract: p(.86, .47, .78, 8, 2), analytics: p(.87, .71, .72, 4, 3),
    },
    {
      minutes: p(.61, .51, .83, -8, 4), action: p(.77, .58, .71, 0, 3), approval: p(.90, .65, .72, 9, 3),
    },
  ];
  return {
    ...views[index],
    ...(detailed ? { [insight]: p(.76, index === 0 ? .77 : .81, .72, index % 2 ? 4 : -4, 4) } : {}),
  };
}

// Different chapters give their papers different paths. The values control
// stagger, vertical arc, lateral deviation, yaw and pitch at mid-flight.
export const chapterMotion = [
  null,
  { stagger: .16, lift: .085, swing: .042, yaw: 34, pitch: -15 },
  { stagger: .13, lift: .084, swing: .029, yaw: 38, pitch: 15 },
];

export function chapterEntry(index, mobile) {
  if (chapterDefinitions[index].selector === "#platform") return committeeFocus(0, mobile, false);
  return chapterDefinitions[index].frames[0][mobile ? "mobile" : "desktop"];
}

export function chapterHandoff(from, to, progress, index, mobile) {
  const cue = chapterMotion[index];
  const ids = [...new Set([...Object.keys(from), ...Object.keys(to)])];
  const amplitude = mobile ? .62 : 1;
  return Object.fromEntries(ids.map((id, order) => {
    const delay = order / ids.length * .26;
    const amount = ease((progress - delay) / (1 - delay));
    const first = resolvePose(id, from, to);
    const last = resolvePose(id, to, from);
    const shape = blendPose(first, last, amount);
    const arc = Math.sin(amount * Math.PI) * amplitude;
    const side = order % 2 === 0 ? 1 : -1;
    // The odd and even documents peel away in different directions.
    shape.x += arc * cue.swing * side;
    shape.y -= arc * cue.lift * (.8 + delay);
    shape.tilt += arc * cue.yaw * side;
    shape.pitch += arc * cue.pitch;
    return [id, shape];
  }));
}

export function resolvePose(id, frame, previous = {}) {
  if (frame[id]) return frame[id];
  const position = previous[id] ?? frame[documents[id].parent] ?? defaultHidden;
  return { ...position, opacity: 0, scale: position.scale * .85 };
}
