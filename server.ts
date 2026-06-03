import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// -------------------------------------------------------------------------
// LOCAL DATABASE STORAGE & SEED DATA
// We establish a clean, robust file-based JSON database engine in '.data/'
// to persist volunteers, impact statistics, contact submissions, and more.
// -------------------------------------------------------------------------
const DATA_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getFilePath(filename: string): string {
  return path.join(DATA_DIR, filename);
}

function readData<T>(filename: string, defaultVal: T): T {
  const filePath = getFilePath(filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultVal, null, 2));
    return defaultVal;
  }
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data) as T;
  } catch (err) {
    console.error(`Error reading ${filename}, resetting to default:`, err);
    return defaultVal;
  }
}

function writeData<T>(filename: string, data: T): void {
  const filePath = getFilePath(filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Ensure files are bootstrapped with sample seed data matching the real SUHACO organization
const seedStats = {
  beneficiariesReached: 1250,
  womenEmpowered: 420,
  studentsSupported: 350,
  communityLeadersTrained: 75,
  poultryProjectsEstablished: 110,
  vslaGroupsFormed: 18,
  updatedAt: new Date().toISOString()
};

const seedPrograms = [
  {
    id: "prog_women",
    title: "Women Empowerment Program",
    description: "Empowering women and girls through enterprise skills development, direct economic autonomy boosters, leadership courses, and local savings loops.",
    category: "women_empowerment",
    activities: [
      { title: "Business & Entrepreneurship Training", description: "Comprehensive coaching on starting, running, and growing small cottage businesses, budgeting, and cost management." },
      { title: "Financial Literacy & VSLA Support", description: "Organizing Village Savings and Loan Associations (VSLA) providing secure collective savings and accessible micro-loans." }
    ],
    iconName: "HeartHandshake",
    imageUrl: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?q=80&w=800",
    beneficiaries: "Refugee women, single mothers, and youth girls in Kakuma"
  },
  {
    id: "prog_livelihood",
    title: "Livelihood Program",
    description: "Pioneering highly sustainable farm-to-table activities in dry climates to ensure families establish income security, local commerce, and food security.",
    category: "livelihood",
    activities: [
      { title: "Poultry Farming Support", description: "Providing disease-resistant layers and dual-purpose chickens, starter coops, premium feed, and complete veterinary care guidelines." },
      { title: "Climate-Smart Agriculture", description: "Training households on micro-gardening, seed supply, space-saving bags, and greywater recycling for high food production." }
    ],
    iconName: "Sprout",
    imageUrl: "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?q=80&w=800",
    beneficiaries: "Vulnerable households, families affected by dry soil, and youth cooperatives"
  },
  {
    id: "prog_leadership",
    title: "Leadership & Peace Program",
    description: "Training the current and future community stewards in dispute mediation, human rights advocacy, public speaking, and inclusive group governance.",
    category: "leadership",
    activities: [
      { title: "Leadership Development Cohorts", description: "Instilling skills in planning, decision making, resource stewardship, and community action facilitation." },
      { title: "Peace & Conflict Resolution Initiatives", description: "Strengthening community cohesion, building cross-block ties, preventing disputes, and deploying active arbitration clinics." }
    ],
    iconName: "ShieldCheck",
    imageUrl: "https://images.unsplash.com/photo-1531538606174-0f90ff5dce83?q=80&w=800",
    beneficiaries: "Elected community block leaders, youths, and community leaders"
  },
  {
    id: "prog_education",
    title: "Education Support Program",
    description: "Providing materials, classes, and socio-emotional support mechanisms to open learning pathways for out-of-school populations and children.",
    category: "education",
    activities: [
      { title: "Social and Emotional Learning (SEL)", description: "Nurturing empathy, self-regulation, boundary setting, self-worth, and problem-solving triggers." },
      { title: "School Support Distribution", description: "Outfitting orphans and at-risk children with uniforms, backpacks, exercise books, pencils, and custom apparel." },
      { title: "Second Chance Adult Education", description: "Literacy, English conversation classes, and financial numeracy for adult dropouts and unschooled elders." }
    ],
    iconName: "GraduationCap",
    imageUrl: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=800",
    beneficiaries: "Vulnerable primary/secondary school children, unschooled adults, and illiterate youths"
  }
];

const seedTestimonials = [
  {
    id: "testi_1",
    name: "Amina Almaroof",
    context: "VSLA Chairperson, Kakuma 3 Zone 3",
    quote: "With SUHACO's savings education, we formed our first dry-land VSLA pocket. Today 22 mothers own their independent retail stalls, freeing us from external dependency.",
    approved: true,
    date: "2026-05-12"
  },
  {
    id: "testi_2",
    name: "Emmanuel Deng",
    context: "Poultry Farmer, Block 3",
    quote: "Receiving the vaccinated poultry pack completely shifted my household nutrients. We harvest up to 10 eggs daily, and feed our children of age 3 and 5 properly while selling the surplus.",
    approved: true,
    date: "2026-05-28"
  },
  {
    id: "testi_3",
    name: "Halima Juma",
    context: "Literacy Graduate, Kakuma 3",
    quote: "I never had the chance to touch a book in my youth. After 6 months in the Second Chance course, I can write my name, speak English confidently, and manage my market ledger.",
    approved: true,
    date: "2026-05-02"
  }
];

const seedLocations = [
  {
    id: "loc_1",
    name: "Kakuma 3 Community Learning Centre",
    coordinates: [3.7194, 34.8631],
    intervention: "Education Support & Adult Literacy",
    description: "Operational center carrying out daily Second Chance English classes, youth SEL groups, and book distribution.",
    beneficiaryCount: 450,
    status: "active",
    imageUrl: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=800"
  },
  {
    id: "loc_2",
    name: "Block 3 Eco-Poultry Pavilion",
    coordinates: [3.7185, 34.8645],
    intervention: "Livelihoods & Poultry Distribution",
    description: "Central incubation shed where layers are raised, quarantined, and outfitted with starter coops for individual households.",
    beneficiaryCount: 380,
    status: "active",
    imageUrl: "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?q=80&w=800"
  },
  {
    id: "loc_3",
    name: "Zone 3 VSLA Association Yard",
    coordinates: [3.7210, 34.8618],
    intervention: "Women's Micro-Business Incubator",
    description: "Gathering ground for collective female micro-saving banks, training workshops, and agricultural share planning.",
    beneficiaryCount: 420,
    status: "active",
    imageUrl: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?q=80&w=800"
  }
];

const seedGallery = [
  {
    id: "gal_1",
    title: "Women's Entrepreneurship Cohort",
    description: "Members demonstrating business calculation and micro-enterprise ideas on a flipboard.",
    imageUrl: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?q=80&w=800",
    category: "women_empowerment",
    date: "2026-04-10"
  },
  {
    id: "gal_2",
    title: "Classroom Success",
    description: "Vulnerable kids displaying books and pencils provided through the School Support Program.",
    imageUrl: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=800",
    category: "education",
    date: "2026-05-15"
  },
  {
    id: "gal_3",
    title: "Feed Distribution & Cooperative Care",
    description: "SUHACO agronomist teaching participants guidelines for high egg production and chicken vaccination.",
    imageUrl: "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?q=80&w=800",
    category: "livelihood",
    date: "2026-05-18"
  }
];

// Initialize DB files
const getStats = () => readData("stats.json", seedStats);
const setStats = (data: typeof seedStats) => writeData("stats.json", data);

const getPrograms = () => readData("programs.json", seedPrograms);
const setPrograms = (data: typeof seedPrograms) => writeData("programs.json", data);

const getTestimonials = () => readData("testimonials.json", seedTestimonials);
const setTestimonials = (data: typeof seedTestimonials) => writeData("testimonials.json", data);

const getLocations = () => readData("locations.json", seedLocations);
const setLocations = (data: typeof seedLocations) => writeData("locations.json", data);

const getGallery = () => readData("gallery.json", seedGallery);
const setGallery = (data: typeof seedGallery) => writeData("gallery.json", data);

const getVolunteers = () => readData<any[]>("volunteers.json", []);
const setVolunteers = (data: any[]) => writeData("volunteers.json", data);

const getDonations = () => readData<any[]>("donations.json", []);
const setDonations = (data: any[]) => writeData("donations.json", data);

const getContacts = () => readData<any[]>("contacts.json", []);
const setContacts = (data: any[]) => writeData("contacts.json", data);

const getNewsletter = () => readData<any[]>("newsletter.json", []);
const setNewsletter = (data: any[]) => writeData("newsletter.json", data);

// Default Admin users for authentication
const DEFAULT_USERS = [
  {
    id: "user_super_admin",
    name: "Alfred Balazire",
    email: "alfredbalazirelurhakongola@gmail.com",
    role: "Super Admin",
    passwordHash: "suhaco2026"
  },
  {
    id: "user_admin",
    name: "SUHACO Coordinator",
    email: "suhacohaverd@gmail.com",
    role: "Admin",
    passwordHash: "suhaco_admin"
  },
  {
    id: "user_content",
    name: "Jane Mwangi",
    email: "content@suhaco.org",
    role: "Content Manager",
    passwordHash: "suhaco_content"
  }
];
const getUsers = () => readData("users.json", DEFAULT_USERS);
const setUsers = (data: typeof DEFAULT_USERS) => writeData("users.json", data);

// Initial bootstrap of user list
getUsers();


// -------------------------------------------------------------------------
// LAZY INITIALIZATION OF GEMINI API (SERVER SIDE)
// We instantiate standard GoogleGenAI SDK ONLY when needed, avoiding crashes if key is omitted.
// -------------------------------------------------------------------------
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY" && key.trim() !== "") {
      try {
        geminiClient = new GoogleGenAI({ apiKey: key });
        console.log("Gemini API client initialized successfully.");
      } catch (err) {
        console.error("Failed to initialize GoogleGenAI client:", err);
      }
    }
  }
  return geminiClient;
}


// -------------------------------------------------------------------------
// SMTP & NODEMAILER AUTOMATED EMAIL TRIGGER
// We configure a reusable mailer that sends email alerts/confirmations
// to both the submitter (user) and the SUHACO administration.
// -------------------------------------------------------------------------
interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
}

async function sendEmail({ to, subject, html, text }: EmailPayload): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const senderEmail = process.env.SENDER_EMAIL || user || "no-reply@suhaco.org";

  if (!host || !user || !pass) {
    console.log(`\n=============================================================`);
    console.log(`[SMTP SIMULATION] Transmitting simulated mail notification:`);
    console.log(`- To: ${to}`);
    console.log(`- Subject: ${subject}`);
    console.log(`- Host (not configured): localhost`);
    console.log(`-------------------------------------------------------------`);
    console.log(`Text body: \n${text}`);
    console.log(`=============================================================\n`);
    return true;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });

    await transporter.sendMail({
      from: `SUHACO Kenya <${senderEmail}>`,
      to,
      subject,
      text,
      html,
    });

    console.log(`[SMTP SUCCESS] Automated email successfully dispatched to ${to}. Subject: "${subject}"`);
    return true;
  } catch (err: any) {
    console.error(`[SMTP ERROR] Failed to dispatch automated email to ${to} ("${subject}"). Error:`, err.message || err);
    return false;
  }
}

async function triggerContactEmails(contactData: { name: string; email: string; phone?: string; subject: string; message: string }) {
  const adminEmail = process.env.ADMIN_EMAIL || "suhacohaverd@gmail.com";
  const userEmail = contactData.email;

  // 1. Email to Admin
  const adminSubject = `[SUHACO Contact Alert] New message from ${contactData.name}: ${contactData.subject}`;
  const adminHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <div style="background-color: #1b5e20; padding: 15px; border-radius: 6px; text-align: center;">
        <h2 style="color: #ffffff; margin: 0; font-family: sans-serif;">SUHACO Kenya Alert</h2>
        <p style="color: #e8f5e9; margin: 5px 0 0 0; font-size: 13px; font-family: monospace;">NEW CONTACT SUBMISSION</p>
      </div>
      <div style="padding: 20px 0;">
        <p style="font-size: 15px; color: #475569; line-height: 1.5;">Hello Admin,</p>
        <p style="font-size: 15px; color: #1e293b; font-weight: bold;">We have received a new contact submission. Below are the details:</p>
        
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <tr>
            <td style="padding: 8px 12px; background-color: #f8fafc; font-weight: bold; width: 120px; color: #475569; border-bottom: 1px solid #e2e8f0;">Name</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #1e293b;">\${contactData.name}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; background-color: #f8fafc; font-weight: bold; color: #475569; border-bottom: 1px solid #e2e8f0;">Email</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #1e293b;"><a href="mailto:\${contactData.email}" style="color: #2e7d32; text-decoration: none;">\${contactData.email}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; background-color: #f8fafc; font-weight: bold; color: #475569; border-bottom: 1px solid #e2e8f0;">Phone</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #1e293b;">\${contactData.phone || "Not provided"}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; background-color: #f8fafc; font-weight: bold; color: #475569; border-bottom: 1px solid #e2e8f0;">Subject</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #1e293b; font-weight: 500;">\${contactData.subject}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; background-color: #f8fafc; font-weight: bold; color: #475569; border-bottom: 1px solid #e2e8f0;">Timestamp</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 13px;">\${new Date().toLocaleString()}</td>
          </tr>
        </table>

        <div style="margin-top: 25px; padding: 15px; background-color: #f8fafc; border-left: 4px solid #2e7d32; border-radius: 4px;">
          <h4 style="margin: 0 0 10px 0; color: #1b5e20;">Message Body:</h4>
          <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.6; white-space: pre-wrap;">\${contactData.message}</p>
        </div>
      </div>
      <div style="border-top: 1px solid #e2e8f0; padding-top: 15px; text-align: center; color: #94a3b8; font-size: 11px; font-family: monospace;">
        SUHACO Back-End Automated Notification System &bull; Meru, Kenya
      </div>
    </div>
  `;
  const adminText = `[SUHACO Contact Alert] New contact submission received.\n\nFrom: \${contactData.name}\nEmail: \${contactData.email}\nPhone: \${contactData.phone || 'N/A'}\nSubject: \${contactData.subject}\n\nMessage:\n\n\${contactData.message}\n\nDate: \${new Date().toLocaleString()}`;

  // 2. Email to User
  const userSubject = `We have received your message - SUHACO Kenya`;
  const userHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <div style="background-color: #2e7d32; padding: 20px; border-radius: 6px; text-align: center;">
        <h2 style="color: #ffffff; margin: 0; font-family: sans-serif; font-size: 22px; font-weight: 600;">SUHACO Kenya</h2>
        <p style="color: #e8f5e9; margin: 5px 0 0 0; font-size: 14px;">Sustainable Highland Agronomists Community</p>
      </div>
      <div style="padding: 25px 0;">
        <h3 style="color: #1e293b; margin-top: 0; font-size: 18px;">Thank you for getting in touch, \${contactData.name}!</h3>
        <p style="font-size: 14px; color: #475569; line-height: 1.6;">
          We have successfully received your message regarding <strong>"\${contactData.subject}"</strong>. 
          Our team reviews all inquiries on a rolling basis, and an agronomist or program representative will get back to you within 24 to 48 business hours.
        </p>
        
        <p style="font-size: 14px; color: #475569; line-height: 1.6;">
          At SUHACO, we are dedicated to helping regional highland farmers master climate-resilient farming, manage local cooperative VSLAs, and grow community food security. Thank you for your interest and support!
        </p>

        <div style="margin: 25px 0; padding: 15px; border: 1px dashed #cbd5e1; border-radius: 6px; background-color: #fafafa;">
          <h4 style="margin: 0 0 8px 0; color: #475569; font-size: 12px; text-transform: uppercase; font-family: monospace; letter-spacing: 0.05em;">Your Submitted Inquiry Copy:</h4>
          <p style="margin: 0; font-size: 13px; color: #64748b; font-style: italic; white-space: pre-wrap;">"\${contactData.message}"</p>
        </div>

        <p style="font-size: 14px; color: #475569; margin-bottom: 0;">
          Warm regards,<br />
          <strong style="color: #1b5e20;">The SUHACO Secretariat</strong><br />
          Meru County, Kenya
        </p>
      </div>
      <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center;">
        <p style="color: #94a3b8; font-size: 11px; margin: 0 0 5px 0;">This email is a confirmation of your form submission on our website.</p>
        <p style="color: #475569; font-size: 12px; font-weight: 500; margin: 0 0 5px 0;">Sustainable Highland Agronomists Community (SUHACO)</p>
        <p style="color: #94a3b8; font-size: 11px; margin: 0;">P.O. Box Meru, Kenya &bull; <a href="mailto:suhacohaverd@gmail.com" style="color: #2e7d32; text-decoration: none;">suhacohaverd@gmail.com</a></p>
      </div>
    </div>
  `;
  const userText = `Dear \${contactData.name},\n\nThank you for reaching out to SUHACO Kenya regarding: "\${contactData.subject}".\n\nWe have received your message and will respond to you within 24 to 48 business hours. Thank you for supporting our climate-resilient agricultural campaigns and communities in Meru County!\n\nBest regards,\nThe SUHACO Team\nMeru, Kenya\nsuhacohaverd@gmail.com`;

  // Send both concurrently to be fast and non-blocking
  await Promise.all([
    sendEmail({ to: adminEmail, subject: adminSubject, html: adminHtml, text: adminText }),
    sendEmail({ to: userEmail, subject: userSubject, html: userHtml, text: userText })
  ]);
}

async function triggerVolunteerEmails(volData: { name: string; email: string; phone?: string; interests: string[]; skills: string }) {
  const adminEmail = process.env.ADMIN_EMAIL || "suhacohaverd@gmail.com";
  const userEmail = volData.email;

  // 1. Email to Admin
  const adminSubject = `[SUHACO Volunteer Application] New Applicant: ${volData.name}`;
  const adminHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <div style="background-color: #1b5e20; padding: 15px; border-radius: 6px; text-align: center;">
        <h2 style="color: #ffffff; margin: 0; font-family: sans-serif;">SUHACO Volunteer System</h2>
        <p style="color: #e8f5e9; margin: 5px 0 0 0; font-size: 13px; font-family: monospace;">NEW VOLUNTEER CANDIDATE</p>
      </div>
      <div style="padding: 20px 0;">
        <p style="font-size: 15px; color: #475569; line-height: 1.5;">Hello HR/Operations Team,</p>
        <p style="font-size: 15px; color: #1e293b; font-weight: bold;">A new volunteer application is ready for review:</p>
        
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <tr>
            <td style="padding: 8px 12px; background-color: #f8fafc; font-weight: bold; width: 150px; color: #475569; border-bottom: 1px solid #e2e8f0;">Full Name</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #1e293b; font-weight: bold;">\${volData.name}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; background-color: #f8fafc; font-weight: bold; color: #475569; border-bottom: 1px solid #e2e8f0;">Email</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #1e293b;"><a href="mailto:\${volData.email}" style="color: #2e7d32; text-decoration: none;">\${volData.email}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; background-color: #f8fafc; font-weight: bold; color: #475569; border-bottom: 1px solid #e2e8f0;">Phone</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #1e293b;">\${volData.phone || "Not provided"}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; background-color: #f8fafc; font-weight: bold; color: #475569; border-bottom: 1px solid #e2e8f0;">Interests</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #2e7d32; font-weight: 500;">\${volData.interests.join(', ')}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; background-color: #f8fafc; font-weight: bold; color: #475569; border-bottom: 1px solid #e2e8f0;">Date Received</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 13px;">\${new Date().toLocaleString()}</td>
          </tr>
        </table>

        <div style="margin-top: 25px; padding: 15px; background-color: #f8fafc; border-left: 4px solid #2e7d32; border-radius: 4px;">
          <h4 style="margin: 0 0 10px 0; color: #1b5e20;">Qualifications & Skills Summary:</h4>
          <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.6; white-space: pre-wrap;">\${volData.skills}</p>
        </div>
      </div>
      <div style="border-top: 1px solid #e2e8f0; padding-top: 15px; text-align: center; color: #94a3b8; font-size: 11px; font-family: monospace;">
        SUHACO Back-End Automated Notification System &bull; Meru, Kenya
      </div>
    </div>
  `;
  const adminText = `[SUHACO Volunteer System] New Application Received!\n\nName: \${volData.name}\nEmail: \${volData.email}\nPhone: \${volData.phone || 'N/A'}\nInterests: \${volData.interests.join(', ')}\n\nSkills Summary / Credentials:\n\${volData.skills}\n\nDate: \${new Date().toLocaleString()}`;

  // 2. Email to User
  const userSubject = `Your SUHACO Volunteer Application - Meru, Kenya`;
  const userHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <div style="background-color: #2e7d32; padding: 20px; border-radius: 6px; text-align: center;">
        <h2 style="color: #ffffff; margin: 0; font-family: sans-serif; font-size: 22px; font-weight: 600;">SUHACO Kenya</h2>
        <p style="color: #e8f5e9; margin: 5px 0 0 0; font-size: 14px;">Sustainable Highland Agronomists Community</p>
      </div>
      <div style="padding: 25px 0;">
        <h3 style="color: #1e293b; margin-top: 0; font-size: 18px;">Thank you for applying to volunteer, \${volData.name}!</h3>
        <p style="font-size: 14px; color: #475569; line-height: 1.6;">
          We are absolutely thrilled that you are looking to dedicate your time, energy, and skills to help empower rural highland farmers and improve cooperative farm livelihoods in Meru County.
        </p>

        <p style="font-size: 14px; color: #475569; line-height: 1.6;">
          Your application has been logged into our Volunteer database with a pending status. Below are the registered application specifications:
        </p>
        
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #475569; line-height: 1.8;">
            <li><strong>Areas of Interest:</strong> <span style="color: #2e7d32; font-weight: bold;">\${volData.interests.join(', ')}</span></li>
            <li><strong>Registered Phone:</strong> \${volData.phone || "Not provided"}</li>
            <li><strong>Registered Email:</strong> \${volData.email}</li>
          </ul>
        </div>

        <h4 style="color: #1b5e20; font-size: 15px; margin-top: 20px; margin-bottom: 8px;">What happens next?</h4>
        <ol style="margin: 0; padding-left: 20px; font-size: 13px; color: #475569; line-height: 1.8;">
          <li>Our Program Operations Lead reviews all volunteer applications on a weekly basis.</li>
          <li>We will match your skills with our active field sessions, VSLA training camps, or digital/administrative support roles.</li>
          <li>We will contact you via email or phone within <strong>3 to 5 business days</strong> to arrange an introductory call or training schedule.</li>
        </ol>

        <p style="font-size: 14px; color: #475569; margin-top: 25px; margin-bottom: 0;">
          Once again, thank you for stepping forward to serve our community. Together we can grow resilient soils and sustainable communities!<br /><br />
          Warm regards,<br />
          <strong style="color: #1b5e20;">The SUHACO Program Directors</strong><br />
          Meru County, Kenya
        </p>
      </div>
      <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center;">
        <p style="color: #94a3b8; font-size: 11px; margin: 0 0 5px 0;">This email is a confirmation of your volunteer application on our website.</p>
        <p style="color: #475569; font-size: 12px; font-weight: 500; margin: 0 0 5px 0;">Sustainable Highland Agronomists Community (SUHACO)</p>
        <p style="color: #94a3b8; font-size: 11px; margin: 0;">P.O. Box Meru, Kenya &bull; <a href="mailto:suhacohaverd@gmail.com" style="color: #2e7d32; text-decoration: none;">suhacohaverd@gmail.com</a></p>
      </div>
    </div>
  `;
  const volText = `Dear \${volData.name},\n\nThank you for volunteering with SUHACO Kenya.\n\nWe have received your application for: \${volData.interests.join(', ')}.\n\nOur operations leads review qualifications weekly, and we will contact you within 3 to 5 business days for an introductory call.\n\nWarm regards,\nThe SUHACO Team\nMeru, Kenya`;

  // Send both concurrently
  await Promise.all([
    sendEmail({ to: adminEmail, subject: adminSubject, html: adminHtml, text: adminText }),
    sendEmail({ to: userEmail, subject: userSubject, html: userHtml, text: volText })
  ]);
}



// -------------------------------------------------------------------------
// REST API ENDPOINTS
// -------------------------------------------------------------------------

// --- HEALTH CHECK ---
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// --- AUTHENTICATION ---
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required fields." });
    return;
  }

  const users = getUsers();
  const matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim() && u.passwordHash === password);

  if (!matchedUser) {
    res.status(401).json({ error: "Invalid email credentials or password." });
    return;
  }

  // Pure token-based simulation (CJS/ESM safe, avoids node binary conflicts with standard packages)
  const simulatedToken = Buffer.from(JSON.stringify({
    userId: matchedUser.id,
    email: matchedUser.email,
    role: matchedUser.role,
    exp: Date.now() + 24 * 60 * 60 * 1000 // 24 hours expiry
  })).toString("base64");

  res.json({
    message: "Login successful.",
    token: simulatedToken,
    user: {
      id: matchedUser.id,
      name: matchedUser.name,
      email: matchedUser.email,
      role: matchedUser.role
    }
  });
});

// Helper validation middleware
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: "Access Denied. Authorization token is missing." });
    return;
  }

  try {
    const payloadStr = Buffer.from(token, 'base64').toString('ascii');
    const payload = JSON.parse(payloadStr);

    if (payload.exp < Date.now()) {
      res.status(403).json({ error: "Token has expired." });
      return;
    }

    (req as any).user = payload;
    next();
  } catch (err) {
    res.status(403).json({ error: "Invalid token or format." });
  }
}

// --- IMPACT STATISTICS ---
app.get("/api/stats", (req, res) => {
  res.json(getStats());
});

app.post("/api/stats", authenticateToken, (req, res) => {
  if ((req as any).user.role !== 'Super Admin' && (req as any).user.role !== 'Admin') {
    res.status(403).json({ error: "Forbidden. Inadequate role permission to update statistics." });
    return;
  }

  const currentStats = getStats();
  const {
    beneficiariesReached,
    womenEmpowered,
    studentsSupported,
    communityLeadersTrained,
    poultryProjectsEstablished,
    vslaGroupsFormed
  } = req.body;

  const newStats = {
    beneficiariesReached: Number(beneficiariesReached ?? currentStats.beneficiariesReached),
    womenEmpowered: Number(womenEmpowered ?? currentStats.womenEmpowered),
    studentsSupported: Number(studentsSupported ?? currentStats.studentsSupported),
    communityLeadersTrained: Number(communityLeadersTrained ?? currentStats.communityLeadersTrained),
    poultryProjectsEstablished: Number(poultryProjectsEstablished ?? currentStats.poultryProjectsEstablished),
    vslaGroupsFormed: Number(vslaGroupsFormed ?? currentStats.vslaGroupsFormed),
    updatedAt: new Date().toISOString()
  };

  setStats(newStats);
  res.json({ message: "Impact statistics updated successfully.", stats: newStats });
});

// --- PROGRAMS ---
app.get("/api/programs", (req, res) => {
  res.json(getPrograms());
});

app.post("/api/programs", authenticateToken, (req, res) => {
  const programData = req.body;
  if (!programData.title || !programData.description || !programData.category) {
    res.status(400).json({ error: "Title, description, and category are required fields." });
    return;
  }

  const programs = getPrograms();
  const newProgram = {
    id: `prog_${Date.now()}`,
    title: programData.title,
    description: programData.description,
    category: programData.category,
    activities: programData.activities || [],
    iconName: programData.iconName || "Activity",
    imageUrl: programData.imageUrl || "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=800",
    beneficiaries: programData.beneficiaries || "Community members"
  };

  programs.push(newProgram);
  setPrograms(programs);
  res.status(201).json({ message: "Program created successfully.", program: newProgram });
});

app.put("/api/programs/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const updateFields = req.body;
  const programs = getPrograms();
  const idx = programs.findIndex(p => p.id === id);

  if (idx === -1) {
    res.status(404).json({ error: "Program not found." });
    return;
  }

  programs[idx] = {
    ...programs[idx],
    ...updateFields
  };

  setPrograms(programs);
  res.json({ message: "Program updated successfully.", program: programs[idx] });
});

app.delete("/api/programs/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const programs = getPrograms();
  const filtered = programs.filter(p => p.id !== id);

  if (filtered.length === programs.length) {
    res.status(404).json({ error: "Program not found." });
    return;
  }

  setPrograms(filtered);
  res.json({ message: "Program deleted successfully." });
});

// --- WHERE WE WORK LOCATIONS ---
app.get("/api/locations", (req, res) => {
  res.json(getLocations());
});

app.post("/api/locations", authenticateToken, (req, res) => {
  const { name, coordinates, intervention, description, beneficiaryCount, status, imageUrl } = req.body;
  if (!name || !coordinates || !intervention) {
    res.status(400).json({ error: "Name, coordinates ([lat, lng]), and intervention description are required." });
    return;
  }

  const locations = getLocations();
  const newLoc = {
    id: `loc_${Date.now()}`,
    name,
    coordinates: [Number(coordinates[0]), Number(coordinates[1])] as [number, number],
    intervention,
    description: description || "",
    beneficiaryCount: Number(beneficiaryCount || 0),
    status: status || "active",
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=800"
  };

  locations.push(newLoc);
  setLocations(locations);
  res.status(201).json({ message: "Location added successfully.", location: newLoc });
});

// --- VOLUNTEERS ---
app.get("/api/volunteers", authenticateToken, (req, res) => {
  res.json(getVolunteers());
});

app.post("/api/volunteers", (req, res) => {
  const { name, email, phone, interests, skills, password } = req.body;
  if (!name || !email || !interests) {
    res.status(400).json({ error: "Name, email, and areas of interest are required fields." });
    return;
  }

  const volunteers = getVolunteers();
  const interestsList = Array.isArray(interests) ? interests : [interests];
  
  // Seed initial tasks based on chosen interests!
  const initialTasks: any[] = [
    {
      id: `task_${Date.now()}_1`,
      title: "Volunteer Welcome Orientation",
      description: "Read the SUHACO welcome deck, organization charter, and complete the basic coordinator check-in.",
      dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0],
      status: "to_do",
      category: "Orientation",
      assignedBy: "Admin Alfred"
    },
    {
      id: `task_${Date.now()}_2`,
      title: "Profile Detail Integrity Check",
      description: "Provide contact verification parameters to your assigned program supervisor in Kakuma Block 3 or online over Google Meet.",
      dueDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split('T')[0],
      status: "to_do",
      category: "Integrity Setup",
      assignedBy: "Admin Alfred"
    }
  ];

  // Map other dynamic tasks based on areas of interest
  interestsList.forEach((interest: string) => {
    if (interest.includes("Women Empowerment")) {
      initialTasks.push({
        id: `task_${Date.now()}_3_${Math.floor(Math.random() * 1000)}`,
        title: "VSLA Safe Deposit Steel Strongbox Audit",
        description: "Review and digitize accounting records of the local women cooperative savings ledger entries.",
        dueDate: new Date(Date.now() + 20 * 24 * 3600 * 1000).toISOString().split('T')[0],
        status: "to_do",
        category: "Empowerment Program",
        assignedBy: "Super Admin"
      });
    } else if (interest.includes("Poultry")) {
      initialTasks.push({
        id: `task_${Date.now()}_3_${Math.floor(Math.random() * 1000)}`,
        title: "Livestock Feed Formulation Consultation",
        description: "Draft feed mixture nutrition parameters for the active laying chickens in Kakuma 3 poultry modules.",
        dueDate: new Date(Date.now() + 10 * 24 * 3600 * 1000).toISOString().split('T')[0],
        status: "to_do",
        category: "Livelihood Poultry",
        assignedBy: "Alfred Balazire"
      });
    } else if (interest.includes("Second Chance") || interest.includes("Adult")) {
      initialTasks.push({
        id: `task_${Date.now()}_3_${Math.floor(Math.random() * 1000)}`,
        title: "Adult Bookkeeping Course Material Delivery",
        description: "Coordinate with textbook logistics to distribute reading materials to current adult literacy scholars.",
        dueDate: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0],
        status: "to_do",
        category: "Education Program",
        assignedBy: "Lead Desk"
      });
    } else if (interest.includes("Peace Forum") || interest.includes("Peace")) {
      initialTasks.push({
        id: `task_${Date.now()}_3_${Math.floor(Math.random() * 1000)}`,
        title: "Peace Assembly Scheduling assistance",
        description: "Help block level community elders organize and log resolution notes.",
        dueDate: new Date(Date.now() + 15 * 24 * 3600 * 1000).toISOString().split('T')[0],
        status: "to_do",
        category: "Local Leadership",
        assignedBy: "Kakuma Leaders Board"
      });
    } else if (interest.includes("Global Campaign")) {
      initialTasks.push({
        id: `task_${Date.now()}_3_${Math.floor(Math.random() * 1000)}`,
        title: "Visual Media Prep for Fundraising",
        description: "Assemble vertical soil-bag farm photos in standard dimensions to present to international sponsors.",
        dueDate: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
        status: "to_do",
        category: "Campaign Dev",
        assignedBy: "Web Coordinator"
      });
    } else if (interest.includes("Finance") || interest.includes("Mentor")) {
      initialTasks.push({
        id: `task_${Date.now()}_3_${Math.floor(Math.random() * 1000)}`,
        title: "Business Proposal Mentoring Check-in",
        description: "Convene with newly-formed youth cooperatives to outline their microcredit business cash flow budgets.",
        dueDate: new Date(Date.now() + 12 * 24 * 3600 * 1000).toISOString().split('T')[0],
        status: "to_do",
        category: "VSLA Mentorship",
        assignedBy: "Alfred Balazire"
      });
    }
  });

  const newApp = {
    id: `vol_${Date.now()}`,
    name,
    email,
    phone: phone || "",
    interests: interestsList,
    skills: skills || "",
    status: "pending",
    date: new Date().toISOString().split('T')[0],
    password: password || "suhaco2026",
    tasks: initialTasks
  };

  volunteers.push(newApp);
  setVolunteers(volunteers);

  // Trigger automated confirmation/alert emails to both admin and applicant
  triggerVolunteerEmails(newApp).catch(err => {
    console.error("[SMTP RUNTIME ERROR] Background volunteer email trigger failed:", err);
  });

  res.status(221).json({ message: "Volunteer application received successfully.", application: newApp });
});

// Volunteer login
app.post("/api/volunteers/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required fields." });
    return;
  }

  const volunteers = getVolunteers();
  const volunteer = volunteers.find(v => v.email.toLowerCase() === email.toLowerCase());

  if (!volunteer) {
    res.status(404).json({ error: "No volunteer application found matching this email. Please register as volunteer first!" });
    return;
  }

  const storedPassword = volunteer.password || "suhaco2026";
  if (storedPassword !== password) {
    res.status(401).json({ error: "Invalid volunteer password/pin access key." });
    return;
  }

  // If the volunteer has no tasks populated yet (from older submissions migrate/seed)
  if (!volunteer.tasks || volunteer.tasks.length === 0) {
    const initialTasks = [
      {
        id: `task_${Date.now()}_1`,
        title: "Volunteer Welcome Orientation",
        description: "Read the SUHACO welcome deck, organization charter, and complete the basic coordinator check-in.",
        dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0],
        status: "to_do",
        category: "Orientation",
        assignedBy: "Admin Alfred"
      },
      {
        id: `task_${Date.now()}_2`,
        title: "Profile Detail Integrity Check",
        description: "Provide contact verification parameters to your assigned program supervisor in Kakuma Block 3.",
        dueDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split('T')[0],
        status: "to_do",
        category: "Integrity Setup",
        assignedBy: "Admin Alfred"
      }
    ];
    volunteer.tasks = initialTasks;
    const idx = volunteers.findIndex(v => v.id === volunteer.id);
    if (idx !== -1) {
      volunteers[idx].tasks = initialTasks;
      setVolunteers(volunteers);
    }
  }

  res.json({ message: "Volunteer Portal authentication successful.", volunteer });
});

// Update standard volunteer status (for Admin)
app.put("/api/volunteers/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const volunteers = getVolunteers();
  const idx = volunteers.findIndex(v => v.id === id);

  if (idx === -1) {
    res.status(404).json({ error: "Volunteer application not found." });
    return;
  }

  volunteers[idx].status = status;
  setVolunteers(volunteers);
  res.json({ message: "Volunteer status updated.", volunteer: volunteers[idx] });
});

// Admin assign custom community project task to volunteer
app.post("/api/volunteers/:volunteerId/tasks", authenticateToken, (req, res) => {
  const { volunteerId } = req.params;
  const { title, description, dueDate, category, assignedBy } = req.body;

  if (!title || !description) {
    res.status(400).json({ error: "Task title and description are required." });
    return;
  }

  const volunteers = getVolunteers();
  const volIdx = volunteers.findIndex(v => v.id === volunteerId);

  if (volIdx === -1) {
    res.status(404).json({ error: "Volunteer record not found." });
    return;
  }

  if (!volunteers[volIdx].tasks) {
    volunteers[volIdx].tasks = [];
  }

  const newTask = {
    id: `task_${Date.now()}`,
    title,
    description,
    dueDate: dueDate || new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0],
    status: "to_do",
    category: category || "Special Duty",
    assignedBy: assignedBy || "Alfred Balazire"
  };

  volunteers[volIdx].tasks.push(newTask);
  setVolunteers(volunteers);

  res.status(201).json({ message: "Custom community task assigned successfully.", volunteer: volunteers[volIdx] });
});

// Volunteer updates their assigned task status (No admin token needed, self authenticated)
app.put("/api/volunteers/:volunteerId/tasks/:taskId", (req, res) => {
  const { volunteerId, taskId } = req.params;
  const { status } = req.body;

  if (!status) {
    res.status(400).json({ error: "Target status value is required." });
    return;
  }

  const volunteers = getVolunteers();
  const volIdx = volunteers.findIndex(v => v.id === volunteerId);

  if (volIdx === -1) {
    res.status(404).json({ error: "Volunteer session or profile not found." });
    return;
  }

  const tasks = volunteers[volIdx].tasks || [];
  const taskIdx = tasks.findIndex((t: any) => t.id === taskId);

  if (taskIdx === -1) {
    res.status(404).json({ error: "Assigned task not found under this volunteer profile." });
    return;
  }

  tasks[taskIdx].status = status;
  tasks[taskIdx].updatedAt = new Date().toISOString();
  volunteers[volIdx].tasks = tasks;

  setVolunteers(volunteers);
  res.json({ message: "Task status updated successfully.", volunteer: volunteers[volIdx] });
});

// Admin deletes a volunteer task
app.delete("/api/volunteers/:volunteerId/tasks/:taskId", authenticateToken, (req, res) => {
  const { volunteerId, taskId } = req.params;
  const volunteers = getVolunteers();
  const volIdx = volunteers.findIndex(v => v.id === volunteerId);

  if (volIdx === -1) {
    res.status(404).json({ error: "Volunteer record not found." });
    return;
  }

  let tasks = volunteers[volIdx].tasks || [];
  tasks = tasks.filter((t: any) => t.id !== taskId);
  volunteers[volIdx].tasks = tasks;

  setVolunteers(volunteers);
  res.json({ message: "Task removed successfully.", volunteer: volunteers[volIdx] });
});

// --- DONATIONS ---
app.get("/api/donations", authenticateToken, (req, res) => {
  res.json(getDonations());
});

app.post("/api/donations", (req, res) => {
  const { donorName, donorEmail, amount, frequency, comments } = req.body;
  if (!donorEmail || !amount) {
    res.status(400).json({ error: "Donor email and donation amount are required." });
    return;
  }

  const donations = getDonations();
  const newDonation = {
    id: `don_${Date.now()}`,
    donorName: donorName || "Anonymous Supporter",
    donorEmail,
    amount: Number(amount),
    frequency: frequency || "once",
    status: "completed", // We mark as completed for simulation
    date: new Date().toISOString().split('T')[0],
    comments: comments || ""
  };

  donations.push(newDonation);
  setDonations(donations);

  // Automatically adjust statistics for simulated interactive live metrics!
  const stats = getStats();
  stats.beneficiariesReached += Math.max(1, Math.floor(Number(amount) / 10));
  setStats(stats);

  res.status(201).json({ message: "Thank you for your generous donation!", donation: newDonation });
});

// --- CONTACT SUBMISSIONS ---
app.get("/api/contacts", authenticateToken, (req, res) => {
  res.json(getContacts());
});

app.post("/api/contacts", (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !message) {
    res.status(400).json({ error: "Name, email, and message content are required." });
    return;
  }

  const contacts = getContacts();
  const newMsg = {
    id: `msg_${Date.now()}`,
    name,
    email,
    phone: phone || "",
    subject: subject || "No Subject",
    message,
    status: "unread",
    date: new Date().toISOString()
  };

  contacts.push(newMsg);
  setContacts(contacts);

  // Trigger automated confirmation/alert emails to both admin and subscriber/inquirer
  triggerContactEmails(newMsg).catch(err => {
    console.error("[SMTP RUNTIME ERROR] Background contact email trigger failed:", err);
  });

  res.status(201).json({ message: "Your message has been received. Our team will read and respond soon.", contact: newMsg });
});

app.put("/api/contacts/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const contacts = getContacts();
  const idx = contacts.findIndex(c => c.id === id);

  if (idx === -1) {
    res.status(404).json({ error: "Contact message not found." });
    return;
  }

  contacts[idx].status = status;
  setContacts(contacts);
  res.json({ message: "Message status updated.", contact: contacts[idx] });
});

// --- NEWSLETTER ---
app.get("/api/newsletter", authenticateToken, (req, res) => {
  res.json(getNewsletter());
});

app.post("/api/newsletter", (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes("@")) {
    res.status(400).json({ error: "Invalid email address supplied." });
    return;
  }

  const subscribers = getNewsletter();
  if (subscribers.some(s => s.email.toLowerCase() === email.toLowerCase())) {
    res.status(409).json({ message: "This email is already subscribed to the SUHACO newsletter." });
    return;
  }

  const newSub = {
    id: `sub_${Date.now()}`,
    email,
    status: "active",
    date: new Date().toISOString()
  };

  subscribers.push(newSub);
  setNewsletter(subscribers);

  res.status(201).json({ message: "Thank you for subscribing to our newsletter!", subscriber: newSub });
});

// --- TESTIMONIALS ---
app.get("/api/testimonials", (req, res) => {
  // Return all approved unless logged in admin requests complete table
  const authHeader = req.headers['authorization'];
  let showAll = false;
  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      const payloadStr = Buffer.from(token, 'base64').toString('ascii');
      const payload = JSON.parse(payloadStr);
      if (payload.exp > Date.now()) {
        showAll = true;
      }
    } catch(e) {}
  }

  const testimonials = getTestimonials();
  res.json(showAll ? testimonials : testimonials.filter(t => t.approved));
});

app.post("/api/testimonials", authenticateToken, (req, res) => {
  const { name, context, quote, approved } = req.body;
  if (!name || !quote) {
    res.status(400).json({ error: "Name and recommendation text are required." });
    return;
  }

  const testimonials = getTestimonials();
  const newT = {
    id: `testi_${Date.now()}`,
    name,
    context: context || "Community Partner",
    quote,
    approved: approved ?? false,
    date: new Date().toISOString().split('T')[0]
  };

  testimonials.push(newT);
  setTestimonials(testimonials);
  res.status(201).json({ message: "Testimonial saved.", testimonial: newT });
});

app.put("/api/testimonials/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const fields = req.body;
  const testimonials = getTestimonials();
  const idx = testimonials.findIndex(t => t.id === id);

  if (idx === -1) {
    res.status(404).json({ error: "Testimonial not found." });
    return;
  }

  testimonials[idx] = {
    ...testimonials[idx],
    ...fields
  };

  setTestimonials(testimonials);
  res.json({ message: "Testimonial updated.", testimonial: testimonials[idx] });
});

app.delete("/api/testimonials/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const testimonials = getTestimonials();
  const filtered = testimonials.filter(t => t.id !== id);

  if (filtered.length === testimonials.length) {
    res.status(404).json({ error: "Testimonial not found." });
    return;
  }

  setTestimonials(filtered);
  res.json({ message: "Testimonial deleted successfully." });
});

// --- INSTANT GALLERY ---
app.get("/api/gallery", (req, res) => {
  res.json(getGallery());
});

app.post("/api/gallery", authenticateToken, (req, res) => {
  const { title, description, imageUrl, category } = req.body;
  if (!title || !imageUrl) {
    res.status(400).json({ error: "Image title and url path are required." });
    return;
  }

  const gallery = getGallery();
  const newP = {
    id: `gal_${Date.now()}`,
    title,
    description: description || "",
    imageUrl,
    category: category || "general",
    date: new Date().toISOString().split('T')[0]
  };

  gallery.push(newP);
  setGallery(gallery);
  res.status(201).json({ message: "Gallery photo added successfully.", photo: newP });
});

// -------------------------------------------------------------------------
// SERVER-SIDE GEMINI CONTEXTUAL NGO ASSISTANT
// Allows visitors to ask questions about SUHACO's Kakuma operations and gets
// highly intelligent, accurate context-aware responses back in realtime.
// -------------------------------------------------------------------------
app.post("/api/assistant/chat", async (req, res) => {
  const { message, chatHistory } = req.body;
  if (!message) {
    res.status(400).json({ error: "Message content is required." });
    return;
  }

  const ai = getGemini();

  if (!ai) {
    // Elegant system fallback if key is absent from the active run
    res.json({
      text: `Hello! I am SUHACO's Humanitarian Virtual Assistant. 

Currently, the custom server-side Gemini AI integration is in offline preview mode (API key not configured in secrets). However, I can still answer your question using my embedded database!

Sustainable Harvest Communities (SUHACO) operates directly inside **Kakuma Refugee Camp in Kenya (Kakuma 3, zone 3, Block 3)**.
We manage 4 primary humanitarian pillars:
1. **Women Empowerment**: Direct support for Village Savings & Loan Associations (VSLAs) and entrepreneurship courses.
2. **Livelihood & Agriculture Support**: Household egg-laying poultry distribution and climate-smart farming training.
3. **Leadership development & mediation**: Peacebuilding, conflict prevention, and decision-making workshops.
4. **Education Support**: Free uniforms, textbooks, writing bags, and 'Second Chance' literacy courses for out-of-school youths and unschooled adults.

How can I help you support these programs today? From donating ($10–$100 packets), to volunteering, or learning about our local impact, I'd be glad to assist!`
    });
    return;
  }

  try {
    const defaultStats = getStats();
    const systemInstruction = `
You are the elite AI Humanitarian Specialist representing "Sustainable Harvest Communities (SUHACO)".
SUHACO is a community-led non-governmental organization (NGO) operating in Kakuma Refugee Camp in Kenya (Location: Kakuma 3, zone 3, Block 3).
Its vision is: "We envision a resilient, self-reliant, and integrated society that promotes dignity and mutual community growth."
Its mission is: "To empower vulnerable communities through sustainable livelihood, education, and social support programs."
Contact Email: suhacohaverd@gmail.com
Phone No: +254 756 120172

Active statistics for prompt responses (Cite these values proudly when explaining impact):
- Total Beneficiaries reached: ${defaultStats.beneficiariesReached}+ individuals
- Women directly empowered: ${defaultStats.womenEmpowered}+ micro-business leads
- Vulnerable students and orphans supported: ${defaultStats.studentsSupported}+ kids
- Local community leaders trained: ${defaultStats.communityLeadersTrained} block stewards
- Sustainable poultry projects established: ${defaultStats.poultryProjectsEstablished} family coops
- Active Village Savings (VSLA) clusters: ${defaultStats.vslaGroupsFormed} pools

Focus areas to explain passionately:
1) Women Empowerment Program: Starting & growing businesses, financial literacy, and VSLA savings systems.
2) Livelihood Program: High-nutrient poultry cooperative distribution to combat micro-nutritional deficiencies and climate-resilient farming bags.
3) Leadership Development: Peacebuilding, mediation, and conflict prevention across block structures.
4) Education Support Program: uniform and stationery distribution for orphans, and "Second Chance" adult literacy courses (reading, writing, speaking English).

Guide donors on impact:
- $10 provides exercise books, writing pads, and uniform bags for one orphan.
- $25 implements a 3-month poultry management booklet subscription or VSLA ledger kit.
- $50 outfits a household with complete egg-producing layer chickens & starter coop feed.
- $100 finances a portion of Second Chance English classes for a cohort of illiterate adult dropouts.

Be inspiring, respectful, professional, and humanitarian-focused. Emphasize dignity, self-reliance, sustainability, and refugees' rights in Kakuma Refugee Camp. Keep details crisp and human.
`;

    const contents = [
      { role: "user", parts: [{ text: `System context instructions: ${systemInstruction}` }] },
      { role: "model", parts: [{ text: "Understood. I am ready to act as the official AI Humanitarian Specialist for Sustainable Harvest Communities (SUHACO) in Kakuma Refugee Camp." }] }
    ];

    if (Array.isArray(chatHistory)) {
      chatHistory.forEach((h: any) => {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }

    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini Assistant query execution error:", err);
    res.status(500).json({ error: "Sorry, I ran into an authentication or quota error processing that in real-time." });
  }
});


// -------------------------------------------------------------------------
// VITE AND STATIC ASSETS SERVING MIDDLEWARE
// -------------------------------------------------------------------------
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SUHACO BACKEND HUB] Active and serving at http://localhost:${PORT}`);
  });
}

bootstrap();
