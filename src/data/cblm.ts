/**
 * CBLMs of the NSDA "Competency Based Training & Assessment (CBT&A) Methodology, Level 4" qualification.
 *
 * Titles and order: NSDA CBT&A Level-4 files page (V1 CBLMs),
 *   https://nsda.gov.bd/pages/files/6922db25933eb65569e089df
 * Unit codes: course accreditation document (CAD) for CBT&A Methodology (unofficial copy) — treat as indicative.
 */
export interface Cblm {
  no: string; // "01".."11"
  code: string; // unit code (unofficial source)
  title: string;
  short: string;
  covers: string;
}

export const CBLM_SOURCE_URL = "https://nsda.gov.bd/pages/files/6922db25933eb65569e089df";

export const CBLMS: Cblm[] = [
  { no: "01", code: "NSDASS01V1", title: "Work Effectively within TVET/Skills Sector", short: "TVET sector",
    covers: "BNQF levels, NSDP, quality assurance, NSDA and ISCs, RPL, apprenticeship, client-focused approach" },
  { no: "02", code: "NSDASS02V1", title: "Apply OSH in CBT&A Environment", short: "OSH",
    covers: "Hazards, risk rating, hierarchy of control, PPE, lockout, emergencies" },
  { no: "03", code: "NSDASS03V1", title: "Apply ICT to Facilitate Training and Assessment", short: "ICT",
    covers: "MS Word, PowerPoint, Excel and the internet for training" },
  { no: "04", code: "NSDASS04V1", title: "Practice Inclusivity in CBT&A Environment", short: "Inclusivity",
    covers: "Equity, access, individual differences, disability and literacy support, inclusive learning" },
  { no: "05", code: "NSDASS05V1", title: "Maintain Training Equipment and Facilities", short: "Equipment & facilities",
    covers: "Preventive and corrective maintenance, housekeeping, workshop layout" },
  { no: "06", code: "NSDASS06V1", title: "Maintain and Enhance Professional and Technical Competencies", short: "Professional development",
    covers: "Reflection, development plans, time and work management, networking" },
  { no: "07", code: "NSDAOT01V1", title: "Design and Modify CBLM", short: "Design CBLM",
    covers: "Competency standards, elements, PCs, dimensions of competency, task analysis, information and job sheets" },
  { no: "08", code: "NSDAOT02V1", title: "Organize Competency-Based Training Sessions", short: "Organize training",
    covers: "Training needs, learning outcomes, action verbs, delivery plan, session plan" },
  { no: "09", code: "NSDAOT03V1", title: "Deliver Competency-Based Training", short: "Deliver training",
    covers: "Learning domains and styles, adult learning, Gagne's events, training methods, session review" },
  { no: "10", code: "NSDAOA01V1", title: "Design and Develop Competency-Based Assessment", short: "Design assessment",
    covers: "Principles of assessment, rules of evidence, assessment methods, planning matrix, tools" },
  { no: "11", code: "NSDAOA02V1", title: "Organize and Conduct Competency-Based Assessment", short: "Conduct assessment",
    covers: "Preparing candidates, reasonable adjustment, evidence collection, decisions, feedback, recording" },
];

export function getCblm(no: string | undefined): Cblm | undefined {
  return no ? CBLMS.find((c) => c.no === no) : undefined;
}

/** "CBLM 07 · Design and Modify CBLM" */
export function cblmLabel(no: string | undefined): string {
  const c = getCblm(no);
  return c ? `CBLM ${c.no} · ${c.title}` : "";
}
