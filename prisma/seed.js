const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const PROJECTS = [
  { code: "web", name: "Website Redesign", dot: "filled" },
  { code: "app", name: "Mobile App", dot: "ring" },
  { code: "mkt", name: "Marketing", dot: "filled" },
  { code: "ops", name: "Internal Tools", dot: "ring" },
  { code: "res", name: "Research", dot: "filled" },
];

const MEMBER_CODES = ["am", "kr", "jt", "sl", "np", "dv"];

const FALLBACK_PEOPLE = [
  { name: "Aarav Sharma", email: "aarav.sharma@taskflow.in" },
  { name: "Diya Patel", email: "diya.patel@taskflow.in" },
  { name: "Vivaan Reddy", email: "vivaan.reddy@taskflow.in" },
  { name: "Ananya Iyer", email: "ananya.iyer@taskflow.in" },
  { name: "Aditya Nair", email: "aditya.nair@taskflow.in" },
  { name: "Saanvi Gupta", email: "saanvi.gupta@taskflow.in" },
];

const STATUS_MAP = { todo: "TODO", prog: "IN_PROGRESS", review: "IN_REVIEW", done: "DONE" };
const PRIORITY_MAP = { low: "LOW", medium: "MEDIUM", high: "HIGH" };

const RAW = [
  ["Finalize new pricing page layout", "web", "high", "prog", "2026-06-13", "am", "Design"],
  ["Audit onboarding flow drop-off points", "app", "high", "todo", "2026-06-14", "kr", "UX"],
  ["Write Q3 product launch announcement", "mkt", "medium", "review", "2026-06-16", "np", "Copy"],
  ["Migrate auth service to new gateway", "ops", "high", "prog", "2026-06-12", "jt", "Backend"],
  ["User interviews — power-user cohort", "res", "medium", "todo", "2026-06-18", "sl", "Research"],
  ["Refactor task list virtualization", "app", "low", "todo", "2026-06-24", "dv", "Frontend"],
  ["Design empty + error states for dashboard", "web", "medium", "prog", "2026-06-15", "am", "Design"],
  ["Set up A/B test for signup CTA", "mkt", "medium", "todo", "2026-06-20", "kr", "Growth"],
  ["Document component library tokens", "ops", "low", "review", "2026-06-19", "sl", "Docs"],
  ["Fix calendar timezone offset bug", "app", "high", "todo", "2026-06-14", "jt", "Bug"],
  ["Competitive teardown — 3 rivals", "res", "low", "done", "2026-06-09", "np", "Research"],
  ["Compress and lazy-load marketing imagery", "web", "low", "todo", "2026-06-27", "dv", "Perf"],
  ["Draft accessibility checklist for release", "ops", "medium", "todo", "2026-06-22", "am", "A11y"],
  ["Prototype command palette interaction", "app", "medium", "prog", "2026-06-17", "kr", "UX"],
  ["Review analytics instrumentation plan", "res", "low", "review", "2026-06-21", "jt", "Data"],
  ["Ship dark-mode token pass", "web", "medium", "done", "2026-06-08", "sl", "Design"],
  ["Set up error monitoring alerts", "ops", "high", "todo", "2026-06-15", "dv", "Infra"],
  ["Plan social rollout calendar", "mkt", "low", "todo", "2026-06-26", "np", "Social"],
  ["Consolidate duplicate API endpoints", "app", "medium", "todo", "2026-06-23", "jt", "Backend"],
  ["Run usability test on checkout v2", "res", "high", "prog", "2026-06-16", "am", "Research"],
  ["Update brand guidelines deck", "mkt", "low", "done", "2026-06-06", "sl", "Brand"],
  ["Add keyboard shortcuts to editor", "app", "low", "todo", "2026-06-28", "kr", "Frontend"],
  ["Triage inbound bug reports backlog", "ops", "medium", "todo", "2026-06-15", "dv", "Bug"],
  ["Wireframe team settings page", "web", "medium", "todo", "2026-06-19", "np", "Design"],
  ["Benchmark page-load on low-end devices", "res", "low", "todo", "2026-06-25", "jt", "Perf"],
  ["Polish notification preferences UI", "app", "low", "review", "2026-06-20", "am", "Frontend"],
];

function cap(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

function initialsOf(name) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[parts.length - 1]?.[0] || "")).toUpperCase();
}

async function fetchIndianPeople(count) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(
      `https://randomuser.me/api/?nat=in&results=${count}&inc=name,email`,
      { signal: controller.signal }
    );
    if (!res.ok) throw new Error(`status ${res.status}`);
    const json = await res.json();
    const people = (json.results || []).map((r) => {
      const name = `${cap(r.name.first)} ${cap(r.name.last)}`;
      return { name, email: String(r.email).toLowerCase(), initials: initialsOf(name) };
    });
    if (people.length < count) throw new Error("not enough results");
    console.log(`Fetched ${people.length} real users from randomuser.me (nat=in)`);
    return people;
  } catch (err) {
    console.log(`randomuser.me fetch failed (${err.message}); using fallback Indian names`);
    return FALLBACK_PEOPLE.map((p) => ({ ...p, initials: initialsOf(p.name) }));
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const password = await bcrypt.hash("password123", 10);
  const people = await fetchIndianPeople(6);

  let projects = await prisma.project.findMany();
  if (projects.length === 0) {
    await prisma.project.createMany({ data: PROJECTS.map((p) => ({ name: p.name, dot: p.dot })) });
    projects = await prisma.project.findMany();
  }
  const projByName = Object.fromEntries(projects.map((p) => [p.name, p.id]));
  const projId = Object.fromEntries(PROJECTS.map((p) => [p.code, projByName[p.name]]));

  await prisma.member.deleteMany();
  await prisma.member.createMany({
    data: people.map((p) => ({ name: p.name, initials: p.initials })),
  });
  const members = await prisma.member.findMany();
  const memByName = Object.fromEntries(members.map((m) => [m.name, m.id]));
  const memId = Object.fromEntries(MEMBER_CODES.map((code, i) => [code, memByName[people[i].name]]));

  const adminPerson = people[5];
  const primaryPerson = people[0];
  const extraPeople = [people[1], people[2], people[3]];

  const admin = await prisma.user.upsert({
    where: { email: "admin@taskflow.dev" },
    update: { name: adminPerson.name, role: "ADMIN" },
    create: { name: adminPerson.name, email: "admin@taskflow.dev", password, role: "ADMIN" },
  });
  const primary = await prisma.user.upsert({
    where: { email: "user@taskflow.dev" },
    update: { name: primaryPerson.name, role: "USER" },
    create: { name: primaryPerson.name, email: "user@taskflow.dev", password, role: "USER" },
  });
  const extras = [];
  for (const person of extraPeople) {
    const created = await prisma.user.upsert({
      where: { email: person.email },
      update: { name: person.name },
      create: { name: person.name, email: person.email, password, role: "USER" },
    });
    extras.push(created);
  }

  const toTask = (ownerId) => ([title, proj, priority, status, due, who, tag]) => ({
    title,
    priority: PRIORITY_MAP[priority],
    status: STATUS_MAP[status],
    dueDate: new Date(due),
    tag,
    projectId: projId[proj],
    assigneeId: memId[who],
    userId: ownerId,
  });

  const seededUserIds = [primary.id, admin.id, ...extras.map((e) => e.id)];
  await prisma.task.deleteMany({ where: { userId: { in: seededUserIds } } });

  await prisma.task.createMany({ data: RAW.map(toTask(primary.id)) });
  await prisma.task.createMany({ data: RAW.slice(0, 5).map(toTask(admin.id)) });
  await prisma.task.createMany({ data: RAW.slice(5, 11).map(toTask(extras[0].id)) });
  await prisma.task.createMany({ data: RAW.slice(11, 16).map(toTask(extras[1].id)) });
  await prisma.task.createMany({ data: RAW.slice(16, 21).map(toTask(extras[2].id)) });

  console.log("Seed complete.");
  console.log(`  Team members: ${people.map((p) => p.name).join(", ")}`);
  console.log("  Logins (password: password123):");
  console.log(`    admin@taskflow.dev   admin   ${adminPerson.name}`);
  console.log(`    user@taskflow.dev    user    ${primaryPerson.name}`);
  extras.forEach((e, i) => console.log(`    ${e.email}    user    ${extraPeople[i].name}`));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
