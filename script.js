// 1. "Field": "skills | companies". Add your own line (skills in small letters).
const DATA = {
  "IT & Software": "python,java,javascript,html,css,sql,git,testing|TCS,Infosys,Wipro,HCLTech",
  "Data & Analytics": "excel,sql,python,power bi,tableau,statistics,data analysis|Fractal,Mu Sigma,Tiger Analytics,LatentView",
  "Cyber Security": "networking,linux,cyber security,firewall,ethical hacking,encryption|Quick Heal,Tech Mahindra,Deloitte,IBM",
  "Mechanical Engineering": "autocad,solidworks,ansys,manufacturing,thermodynamics,maintenance,quality control|Larsen & Toubro,Bharat Forge,Thermax,Cummins India",
  "Civil Engineering": "autocad,staad pro,surveying,estimation,site supervision,construction,revit|L&T Construction,Tata Projects,Shapoorji Pallonji,Afcons",
  "Electrical Engineering": "power systems,plc,scada,matlab,switchgear,electrical maintenance|Siemens,ABB,Schneider Electric,NTPC",
  "Electronics & Communication": "embedded systems,pcb design,arduino,vlsi,iot,matlab,microcontroller|Bharat Electronics,Tata Electronics,Dixon Technologies,Texas Instruments",
  "Chemical Engineering": "process engineering,chemical,safety,distillation,quality control,aspen|Reliance Industries,Tata Chemicals,Pidilite,Aarti Industries",
  "Automobile Engineering": "automobile,catia,solidworks,engine,vehicle testing,manufacturing|Tata Motors,Maruti Suzuki,Mahindra,Bajaj Auto",
  "Textile Engineering": "textile,spinning,weaving,dyeing,fabric,garment,quality control|Arvind,Raymond,Vardhman Textiles,Welspun Living",
  "Metallurgy & Mining": "metallurgy,mining,steel,casting,welding,safety|Tata Steel,JSW Steel,Coal India,Hindalco",
  "Biotechnology": "biotechnology,microbiology,molecular biology,cell culture,pcr,laboratory|Biocon,Serum Institute of India,Syngene,Bharat Biotech",
  "Architecture & Interiors": "autocad,revit,sketchup,interior design,3ds max,space planning|Morphogenesis,Hafeez Contractor,CP Kukreja,Livspace",
  "Agriculture": "agriculture,agronomy,soil,crop,horticulture,dairy|IFFCO,ITC,Godrej Agrovet,Amul",
  "Science & Research": "research,laboratory,data analysis,physics,chemistry,mathematics|ISRO,DRDO,CSIR,TIFR",
  "Design & Creative": "figma,canva,photoshop,illustrator,video editing,typography|Tata Elxsi,Titan,Ogilvy,Publicis Sapient",
  "Fashion": "fashion design,garment,fabric,styling,merchandising,sketching|Aditya Birla Fashion,Myntra,Trent,Shahi Exports",
  "Marketing": "seo,social media,content writing,market research,branding,google analytics|Hindustan Unilever,Dentsu,Nykaa,Dabur",
  "Sales & Business Development": "sales,negotiation,crm,lead generation,cold calling,client relationship|Asian Paints,Marico,Nestle India,ITC",
  "Finance & Accounting": "accounting,tally,gst,taxation,auditing,excel,budgeting|Deloitte,EY,KPMG,PwC",
  "Banking & Insurance": "banking,kyc,loan processing,insurance,cash handling,customer service|State Bank of India,HDFC Bank,ICICI Bank,LIC",
  "Human Resources": "recruitment,onboarding,payroll,employee engagement,training,hr policies|TeamLease,Randstad,Quess Corp,Adecco",
  "Teaching & Education": "teaching,lesson planning,classroom management,curriculum,mentoring,tutoring|Delhi Public School,Kendriya Vidyalaya,Physics Wallah,Vedantu",
  "Healthcare": "patient care,nursing,first aid,medical records,clinical,diagnosis|Apollo Hospitals,Fortis,Max Healthcare,Manipal Hospitals",
  "Pharmacy": "pharmacy,pharmacology,drug safety,gmp,formulation,quality control|Sun Pharma,Cipla,Dr. Reddy's,Lupin",
  "Hospitality & Tourism": "hospitality,guest service,housekeeping,food safety,event management,reservations|Taj Hotels,Oberoi Hotels,ITC Hotels,Marriott",
  "Aviation": "aviation,cabin crew,ground staff,ticketing,safety,customer service|IndiGo,Air India,Akasa Air,GMR Group",
  "Customer Support": "customer service,communication,problem solving,crm,call handling,email support|Concentrix,Teleperformance,Genpact,Tech Mahindra",
  "Operations & Logistics": "ms office,excel,data entry,scheduling,inventory,logistics,vendor management|Delhivery,Blue Dart,DHL,Flipkart",
  "Retail": "retail,billing,inventory,merchandising,store operations,sales|Reliance Retail,DMart,Trent,Shoppers Stop",
  "Media & Writing": "content writing,editing,journalism,proofreading,copywriting,research|Times Group,Network18,NDTV,The Hindu",
  "Law & Compliance": "legal research,drafting,compliance,contracts,litigation,documentation|Cyril Amarchand Mangaldas,Khaitan & Co,AZB & Partners,Trilegal",
};
const FIELDS = {}, COMPANIES = {};
for (const [name, value] of Object.entries(DATA)) {
  const [skills, companies] = value.split("|");
  FIELDS[name] = skills.split(",");
  COMPANIES[name] = companies.split(",");
}
const SKILLS = [...new Set([...Object.values(FIELDS).flat(), "communication", "teamwork", "problem solving", "leadership", "time management"])];

const el = (id) => document.getElementById(id);

function has(text, word) {
  const safe = word.replace(/[+.]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9+#])${safe}($|[^a-z0-9+#])`, "i").test(text);
}

// 2. Get text out of the file
async function readFile(file) {
  const type = file.name.split(".").pop().toLowerCase();
  if (type === "txt") return file.text();
  const data = await file.arrayBuffer();
  if (type === "docx") return (await mammoth.extractRawText({ arrayBuffer: data })).value;
  if (type !== "pdf") throw new Error("Unsupported file");
  const CDN = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/";
  const pdfjs = await import(CDN + "pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = CDN + "pdf.worker.min.mjs";
  const pdf = await pdfjs.getDocument({ data }).promise;
  let text = "";
  for (let n = 1; n <= pdf.numPages; n++) {
    const content = await (await pdf.getPage(n)).getTextContent();
    text += content.items.map((item) => item.str).join(" ") + "\n";
  }
  return text;
}

// Helpers to build page elements
function make(tag, text = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
const fill = (id, nodes) => el(id).replaceChildren(...nodes);
const chips = (id, list) => fill(id, (list.length ? list : ["Nothing yet"]).map((t) => make("li", t)));
function meter(title, percent, note) {
  const box = make("div");
  const bar = make("progress");
  bar.max = 100;
  bar.value = percent;
  box.append(make("h3", `${title}: ${percent}%`), bar, make("div", note));
  return box;
}

// Detailed help for each check: [why it matters, how to fix, example]
const GUIDE = {
  "Email address": ["Recruiters need an easy way to reply.", "Put it under your name. Use your name, not a nickname.", "Before: coolgirl99@... → After: priya.sharma@..."],
  "Phone number": ["Many recruiters call before they email.", "Add one active number next to your email.", "+91 XXXXX XXXXX"],
  "LinkedIn or portfolio": ["It shows more proof of your work.", "Tech: GitHub. Design: Behance. Other fields: LinkedIn with a photo and headline.", "linkedin.com/in/your-name"],
  "Summary": ["It is read first and tells your goal.", "Write 2 or 3 lines: who you are, your top strengths and the role you want.", "B.Com graduate skilled in Tally and GST, looking for an accounts assistant role."],
  "Education": ["Employers check the minimum qualification.", "List the newest first: degree, institute, year and marks if they are good.", "B.Com, XYZ College, 2023–2026"],
  "Experience": ["It shows you have used your skills in real situations.", "Add role, place, dates and 2 or 3 points. Freshers can use internships, part-time or volunteer work.", "Volunteer, College Fest: Coordinated 12 volunteers for registration."],
  "Skills section": ["Recruiters and screening software look for it.", "Add a Skills heading and group it: tools, job skills and people skills.", "Tools: Excel, Tally | Job: GST, Auditing | People: Communication"],
  "Projects or achievements": ["They set you apart from people with the same degree.", "Add 1 to 3 items: what you did, how you did it and the result.", "Science exhibition: Built a water-saving model and won 2nd prize."],
  "Certifications or training": ["It shows you keep learning.", "Add course name, provider and year. List only what you completed.", "First Aid Certificate, Red Cross, 2025"],
  "Action words": ["Strong verbs show what you actually did.", "Start each point with a verb such as Led, Taught, Sold, Built or Organised.", "Before: Was in charge of billing → After: Handled billing at a busy counter"],
  "Measurable results": ["Numbers show the size and impact of your work.", "Ask yourself: how many, how much, how often, how fast? Use only true figures.", "Before: Taught students → After: Taught maths to 25 students"],
  "No overused phrases": ["Everyone writes them, so they prove nothing.", "Replace the claim with one real moment that shows it.", "Before: Team player → After: Worked with 5 classmates to finish a project early"],
  "Suitable length": ["Too short looks empty and too long gets skimmed.", "Freshers: aim for 1 page. Keep recent, relevant points and use short lines.", "Remove old school hobbies. Keep work, skills and results."],
  "At least 4 skills": ["With very few skills it is hard to match you to a job.", "Open 3 job posts you like, note repeated skills and list the ones you have.", "Sales: Negotiation, CRM, Lead generation, Communication"],
  "At least 7 skills": ["A fuller list matches more job posts.", "Add relevant tools and strengths. Learn a missing skill before you list it.", "Teaching: Lesson planning, Classroom management, Mentoring"],
};

// 3. The analysis
let lastText = "";

function analyze(raw) {
  lastText = raw;
  const text = raw.replace(/\b(html|css)\d/gi, "$1 ").replace(/github/gi, "github git").replace(/mysql/gi, "mysql sql");
  const skills = SKILLS.filter((s) => has(text, s));
  const words = raw.split(/\s+/).filter(Boolean).length;
  const count = (pattern) => (text.match(pattern) || []).length;
  const actions = count(/\b(achieved|built|coordinated|created|delivered|designed|developed|handled|improved|increased|launched|led|managed|organi[sz]ed|planned|prepared|reduced|resolved|served|sold|supervised|taught|trained)\b/gi);
  const numbers = count(/\d+\s?%|(₹|\$|\brs\.?)\s?\d+|\b\d+\+?\s(students|customers|clients|patients|guests|people|members|employees|users|orders|calls|events|projects|accounts|records|lakh)\b/gi);
  const phone = (text.match(/\+?\d[\d ()-]{8,}\d/g) || []).some((m) => /^\d{10,13}$/.test(m.replace(/\D/g, "")));
  const cliches = ["hardworking", "hard working", "team player", "responsible for", "passionate"].filter((c) => has(text, c));

  // [group, points, passed, name, how to fix]
  const checks = [
    ["Contact", 8, /\S+@\S+\.\S+/.test(text), "Email address", "Add a professional email at the top."],
    ["Contact", 6, phone, "Phone number", "Add a phone number with at least 10 digits."],
    ["Contact", 6, /linkedin|portfolio|behance|github\.com/i.test(raw), "LinkedIn or portfolio", "Add a link where employers can learn more about you."],
    ["Sections", 6, /\b(summary|objective|profile|about me)\b/i.test(text), "Summary", "Add 2 lines on who you are and the role you want."],
    ["Sections", 8, /\b(education|qualifications?)\b/i.test(text), "Education", "Add your qualification, institute and year."],
    ["Sections", 10, /\b(experience|employment|internships?|volunteer(ing)?)\b/i.test(text), "Experience", "Add jobs, internships, part-time or volunteer work."],
    ["Sections", 8, has(text, "skills"), "Skills section", "Add a clear Skills heading."],
    ["Sections", 4, /\b(projects?|achievements?|awards?)\b/i.test(text), "Projects or achievements", "Mention work or results you are proud of."],
    ["Sections", 4, /\b(certifications?|certificates?|training|licen[cs]es?)\b/i.test(text), "Certifications or training", "Add relevant courses or licences you actually have."],
    ["Writing", 8, actions >= 3, "Action words", `Found ${actions}. Start points with words like Managed, Organised or Improved.`],
    ["Writing", 8, numbers >= 2, "Measurable results", `Found ${numbers}. Example: "Handled 30 customers a day".`],
    ["Writing", 4, !cliches.length, "No overused phrases", `Replace "${cliches.join('", "')}" with a real example.`],
    ["Writing", 4, words >= 150 && words <= 800, "Suitable length", `It has ${words} words. Aim for 150 to 800.`],
    ["Skills", 10, skills.length >= 4, "At least 4 skills", `Found ${skills.length}. List skills you really have.`],
    ["Skills", 6, skills.length >= 7, "At least 7 skills", `Found ${skills.length}. Add more that match your target job.`],
  ];
  const points = (list) => list.reduce((sum, c) => sum + c[1], 0);
  const passed = checks.filter((c) => c[2]);
  const failed = checks.filter((c) => !c[2]).sort((a, b) => b[1] - a[1]);
  const score = points(passed);

  el("score").textContent = score;
  el("verdict").textContent = score >= 80 ? "Strong resume" : score >= 60 ? "Good, with a few gaps"
    : score >= 40 ? "Needs improvement" : "Needs major revision";
  chips("stats", [`${words} words`, `${skills.length} skills`, `${actions} action words`, `${numbers} measurable results`]);

  fill("meters", ["Contact", "Sections", "Writing", "Skills"].map((group) => {
    const all = checks.filter((c) => c[0] === group);
    const ok = all.filter((c) => c[2]);
    return meter(group, Math.round((points(ok) / points(all)) * 100), `${ok.length} of ${all.length} checks passed`);
  }));
  fill("fixes", failed.map(([, pts, , name, fix], index) => {
    const [why, how, example] = GUIDE[name];
    const level = pts >= 8 ? "High" : pts >= 6 ? "Medium" : "Low";
    const item = make("li"), card = make("details");
    card.open = index === 0; // the most important one starts open
    const sample = make("p", example);
    sample.className = "example";
    card.append(make("summary", `${name} · ${level} priority · +${pts} points`), make("p", fix),
      make("h3", "Why it matters"), make("p", why),
      make("h3", "How to fix it"), make("p", how),
      make("h3", "Example"), sample);
    item.append(card);
    return item;
  }));
  if (!failed.length) fill("fixes", [make("li", "These checks found nothing to fix.")]);
  chips("strengths", passed.map((c) => c[3]));
  chips("skills", skills);

  // 4. Career match: your chosen field, or the best 3
  const target = el("field").value;
  const matches = Object.entries(FIELDS).map(([name, need]) => {
    const have = need.filter((s) => skills.includes(s));
    return { name, have, add: need.filter((s) => !skills.includes(s)), percent: Math.round((have.length / need.length) * 100) };
  });
  const shown = target ? matches.filter((m) => m.name === target)
    : matches.filter((m) => m.have.length >= 2).sort((a, b) => b.percent - a.percent || b.have.length - a.have.length).slice(0, 3);
  fill("jobs", shown.map((m) => {
    const box = meter(m.name, m.percent,
      `Found: ${m.have.join(", ") || "none yet"}. Add only if true: ${m.add.slice(0, 4).join(", ") || "nothing"}.`);
    const list = make("ul");
    list.className = "chips";
    list.append(...COMPANIES[m.name].map((company) => {
      const item = make("li"), link = make("a", company);
      link.href = "https://www.google.com/search?q=" + encodeURIComponent(company + " careers");
      link.target = "_blank";
      link.rel = "noopener";
      item.append(link);
      return item;
    }));
    box.append(make("div", "Companies to explore (click to search openings):"), list);
    return box;
  }));
  if (!shown.length) el("jobs").textContent = "Not enough keywords to suggest a field. Choose a target field.";
  el("result").hidden = false;
}

async function handle(file) {
  if (!file) return;
  lastText = "";
  el("result").hidden = true;
  el("message").textContent = "Analyzing your resume...";
  try {
    const text = await readFile(file);
    if (!text.trim()) return (el("message").textContent = "No text found. This may be a scanned or photo resume.");
    analyze(text);
    el("message").textContent = "Reviewed: " + file.name;
  } catch (error) {
    console.error(error);
    el("message").textContent = "Could not read this file. Use PDF, DOCX or TXT and check your internet.";
  }
}

el("field").append(...Object.keys(FIELDS).map((name) => make("option", name)));
el("field").addEventListener("change", () => lastText && analyze(lastText));
el("file").addEventListener("change", (e) => handle(e.target.files[0]));
el("drop").addEventListener("dragover", (e) => e.preventDefault());
el("drop").addEventListener("drop", (e) => {
  e.preventDefault();
  handle(e.dataTransfer.files[0]);
});
