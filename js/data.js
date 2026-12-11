/* CyberCraft Academy - content definitions.
   Tracks, levels, rooms, glossary and mini-task answers live here so the
   UI code never has to change when lessons are added. */

window.CC_DATA = (function () {
  "use strict";

  // Track definitions. "levels" groups rooms by difficulty within a track.
  const TRACKS = {
    beginner: {
      id: "beginner",
      name: "Beginner Roadmap",
      tagline: "Start here. Step-by-step order for total beginners.",
      icon: "map",
      levels: [
        { id: "b1", label: "Core Foundations", rooms: ["ip-dns", "passwords", "phishing", "web-login", "soc-triage"] },
      ],
    },
    ethical: {
      id: "ethical",
      name: "Ethical Hacking Track",
      tagline: "Authorized, safe labs. Learn why weaknesses exist and how to patch them.",
      icon: "shield-half",
      levels: [
        { id: "e1", label: "Level 1 · Beginner", rooms: ["web-login"] },
        { id: "e2", label: "Level 2 · Intermediate", rooms: ["passwords"] },
      ],
    },
    blue: {
      id: "blue",
      name: "Blue Team & Defense",
      tagline: "Read logs, spot suspicious alerts, and respond like a defender.",
      icon: "radar",
      levels: [
        { id: "d1", label: "Level 1 · Beginner", rooms: ["phishing", "soc-triage"] },
        { id: "d2", label: "Level 2 · Intermediate", rooms: ["ip-dns"] },
      ],
    },
  };

  // Room metadata. Each room has the shared lesson structure.
  const ROOMS = {
    "ip-dns": {
      id: "ip-dns",
      title: "How the Internet & IPs Talk",
      short: "DNS & HTTP",
      icon: "globe",
      color: "cyan",
      bigPicture:
        "Before a page loads, your computer must find the server's address. It works like looking up a friend's phone number in a contact book, then sending a letter that gets an answer.",
      analogy:
        "Typing a website name is like asking a city directory for a shop's street address, then walking there and reading the sign the shopkeeper gives you back.",
      steps: [
        "You type learn.cybercraft.edu and press Enter.",
        "DNS looks up the name and returns the server's IP address.",
        "Your browser sends an HTTP request, and the server replies with a status code.",
      ],
      defense:
        "Defenders keep DNS records accurate and monitor for lookups to unknown domains. Servers return clear status codes so problems are easy to diagnose.",
      nextSteps: [
        "Learn what an IP address and a port are",
        "Use the browser DevTools Network tab",
        "Read a list of common HTTP status codes",
      ],
      task: {
        question: "A server answers with 403 Forbidden. What does that mean in plain English?",
        options: [
          "The page was found and loaded fine",
          "The server refuses to let you access that resource",
          "The page does not exist",
          "The server crashed",
        ],
        answer: 1,
        hint: "403 is the 'you are not allowed in' code. 404 is 'room not found'.",
        xp: 100,
      },
    },
    passwords: {
      id: "passwords",
      title: "Password & Hashing Lab",
      short: "Hashing",
      icon: "key-round",
      color: "emerald",
      bigPicture:
        "Good websites never store your real password. They store a hash: a scrambled fingerprint that is easy to compute but almost impossible to reverse.",
      analogy:
        "A one-way blender. Drop a strawberry in and you always get the same smoothie, but nobody can unblend it back into a strawberry.",
      steps: [
        "You create a password on a sign-up form.",
        "The site runs it through SHA-256, producing a fixed-length fingerprint.",
        "Only the fingerprint is stored, and compared again at login.",
      ],
      defense:
        "Use slow, salted hashes designed for passwords (bcrypt, Argon2), encourage long passphrases, and enable multi-factor authentication.",
      nextSteps: [
        "Learn what a salt is and why it matters",
        "Compare SHA-256 with bcrypt and Argon2",
        "Try a password manager",
      ],
      task: {
        question: "Which password is strongest for its length?",
        options: ["P@ss1", "password123", "correct-horse-battery-staple-42", "Summer2020!"],
        answer: 2,
        hint: "Length beats weird symbols. More characters means more possible combinations.",
        xp: 100,
      },
    },
    phishing: {
      id: "phishing",
      title: "Phishing Detective Room",
      short: "Phishing",
      icon: "mail-search",
      color: "rose",
      bigPicture:
        "Attackers rarely break machines; they break people. Phishing uses fake urgency, lookalike domains and spoofed links to make you act before you think.",
      analogy:
        "A con artist wearing a fake uniform and carrying a clipboard. Everything looks official until you check the badge number closely.",
      steps: [
        "A message creates urgency or excitement.",
        "The sender or link pretends to be a trusted organisation.",
        "If you click and log in, your details go straight to the attacker.",
      ],
      defense:
        "Never act on urgency alone. Type the official address yourself, check the real sender domain, and report suspicious messages to IT.",
      nextSteps: [
        "Learn how to read email headers",
        "Hover over links before clicking",
        "Study SPF, DKIM and DMARC basics",
      ],
      task: {
        question: "Which sign is the strongest red flag in an email?",
        options: [
          "It uses a friendly greeting",
          "It says a payment must be made within 2 hours via an unfamiliar link",
          "It has a logo",
          "It is written in plain text",
        ],
        answer: 1,
        hint: "Urgency plus an unfamiliar link is the classic combo.",
        xp: 100,
      },
    },
    "web-login": {
      id: "web-login",
      title: "Safe Auth & Input Flaw Lab",
      short: "Input Safety",
      icon: "lock",
      color: "rose",
      bigPicture:
        "Login forms send what you type to a database. If the site pastes your text straight into a database question, clever text can change what the question means. This lab shows the idea safely in a simulation.",
      analogy:
        "A robot clerk who obeys any note you hand over. A careful clerk checks each note and only reads the name on it.",
      steps: [
        "You type a username and password.",
        "The site builds a database question from your text.",
        "The database answers yes or no based on that question.",
      ],
      defense:
        "Validate input, and use parameterized (prepared) queries so input is always treated as data, never as commands.",
      nextSteps: [
        "Learn basic SQL SELECT statements",
        "Read the OWASP Top 10 injection entry",
        "Practise prepared statements in PHP or Python",
      ],
      task: {
        question: "What is the best defense against unsafe database questions built from user input?",
        options: [
          "Make the password box bigger",
          "Use parameterized queries and validate input",
          "Turn off the database",
          "Ask users to type faster",
        ],
        answer: 1,
        hint: "Treat input as data, never as part of the command.",
        xp: 100,
      },
    },
    "soc-triage": {
      id: "soc-triage",
      title: "SOC Alert & Log Triage Room",
      short: "Log Triage",
      icon: "scroll-text",
      color: "amber",
      bigPicture:
        "Security teams read logs all day. Most events are normal; the job is to spot patterns like many failed logins from one address, or activity at odd hours.",
      analogy:
        "A building security guard reviewing the door log. One late visitor is fine. A hundred failed key attempts in a minute is worth a closer look.",
      steps: [
        "Logs record every login attempt with a time, a source and a result.",
        "Analysts scan for repeated failures, unusual hours and unknown sources.",
        "Each event is marked Normal or Investigate, and suspicious patterns are escalated.",
      ],
      defense:
        "Set alert thresholds (for example, 5 failed logins in 5 minutes), review them regularly, and document every investigation.",
      nextSteps: [
        "Learn common log formats and timestamps",
        "Practise SIEM searches on sample data",
        "Study the incident response lifecycle",
      ],
      task: {
        question: "A single source IP has 12 failed logins in 3 minutes. What should you do?",
        options: ["Ignore it, it's normal", "Mark it Investigate and check the source", "Delete the logs", "Give that user admin rights"],
        answer: 1,
        hint: "Repeated failures from one source in a short time is a classic brute-force pattern.",
        xp: 100,
      },
    },
  };

  // Log events used by the SOC triage room. Classification is the teaching answer.
  const LOG_EVENTS = [
    { time: "09:02:11", ip: "10.0.4.21", event: "Login success", user: "maya", status: "OK", verdict: "normal" },
    { time: "09:05:37", ip: "203.0.113.45", event: "Login failed x12", user: "admin", status: "FAILED", verdict: "investigate" },
    { time: "09:14:52", ip: "10.0.4.33", event: "File download", user: "jon", status: "OK", verdict: "normal" },
    { time: "02:48:09", ip: "198.51.100.7", event: "Login success", user: "svc-backup", status: "OK", verdict: "investigate" },
    { time: "10:21:30", ip: "10.0.4.21", event: "Password changed", user: "maya", status: "OK", verdict: "normal" },
    { time: "10:33:02", ip: "192.0.2.88", event: "Port scan detected", user: "-", status: "BLOCKED", verdict: "investigate" },
    { time: "11:07:44", ip: "10.0.4.50", event: "Logout", user: "lee", status: "OK", verdict: "normal" },
  ];

  // Phishing inbox used by the phishing room.
  const EMAILS = [
    {
      id: "e1",
      from: "Scholarship Office <awards@uni-scholarship-help.co>",
      subject: "URGENT: Your scholarship expires in 2 hours!",
      body: [
        "Dear Student,",
        "Your scholarship will expire in 2 hours unless you verify your account right now.",
        "Renew here: https://portal.university.edu.login-verify.co/renew",
        "Scholarship Office Team",
      ],
      clues: [
        { id: "urgency", text: "2 hours", tip: "Fake urgency pushes you to act without thinking." },
        { id: "link", text: "login-verify.co/renew", tip: "The real domain is login-verify.co, not university.edu." },
        { id: "sender", text: "uni-scholarship-help.co", tip: "Lookalike sender domain, not the official university domain." },
      ],
      verdict: "phish",
    },
    {
      id: "e2",
      from: "Parcel Service <notice@courier-fee-pay.net>",
      subject: "Your parcel is held. Pay a £1.99 fee.",
      body: [
        "Hello,",
        "Your parcel is on hold. Pay within 24 hours or it returns to sender.",
        "Pay here: http://pay-courier-fee.net/secure",
        "Courier Team",
      ],
      clues: [
        { id: "urgency", text: "24 hours", tip: "Deadlines and threats of return create panic." },
        { id: "link", text: "http://pay-courier-fee.net", tip: "Plain HTTP and an unrelated domain for a payment page." },
        { id: "sender", text: "courier-fee-pay.net", tip: "Unknown lookalike domain, not an official courier." },
      ],
      verdict: "phish",
    },
    {
      id: "e3",
      from: "IT Services <it@university.edu>",
      subject: "Scheduled maintenance this Saturday",
      body: [
        "Hi everyone,",
        "Routine maintenance on the student email system is planned for Saturday, 02:00 to 04:00. No action is needed.",
        "Status page: https://status.university.edu/maintenance",
        "IT Services",
      ],
      clues: [
        { id: "link", text: "status.university.edu", tip: "Official domain, and no password is requested." },
        { id: "sender", text: "university.edu", tip: "Sender uses the official university domain." },
      ],
      verdict: "safe",
    },
  ];

  // Glossary entries (drawer). Each has a plain analogy.
  const GLOSSARY = [
    { term: "SQLi (SQL Injection)", def: "Tricking a database by typing extra database instructions into a normal input field.", analogy: "Writing a hidden extra order on a restaurant note." },
    { term: "Hashing", def: "A one-way scramble of data into a fixed-length fingerprint.", analogy: "A one-way blender: you cannot unblend the smoothie." },
    { term: "Salt", def: "Random text added before hashing so identical passwords get different hashes.", analogy: "A unique seasoning on every dish, so the same recipe never tastes identical." },
    { term: "HTTP Status Codes", def: "Three-digit server answers: 200 OK, 403 Forbidden, 404 Not Found, 500 Server Error.", analogy: "A receptionist saying 'come in', 'not allowed', or 'room not found'." },
    { term: "Phishing", def: "Fake messages that trick people into giving away passwords or money.", analogy: "A fake uniform and clipboard used to get past a security desk." },
    { term: "XSS (Cross-Site Scripting)", def: "Injecting a script into a page so it runs in other visitors' browsers.", analogy: "Slipping a sticky note with hidden instructions onto a shared notice board." },
  ];

  // Beginner roadmap order (shown in the Roadmap tab and drawer).
  const ROADMAP = [
    { step: "1. How the Internet & IPs Talk", room: "ip-dns" },
    { step: "2. Passwords & Hashing", room: "passwords" },
    { step: "3. Phishing & Human Tricks", room: "phishing" },
    { step: "4. Web & Login Flaws", room: "web-login" },
    { step: "5. Defensive Monitoring & Logs", room: "soc-triage" },
  ];

  const LEVELS = [
    { min: 0, title: "Level 1: Cyber Apprentice" },
    { min: 250, title: "Level 2: Packet Scout" },
    { min: 500, title: "Level 3: Threat Hunter" },
    { min: 750, title: "Level 4: Blue Team Guardian" },
  ];

  const PRESETS = [
    { id: "beginner-explorer", name: "Beginner Explorer", track: "beginner", icon: "compass" },
    { id: "blue-team", name: "Blue Team Trainee", track: "blue", icon: "radar" },
    { id: "ethical", name: "Ethical Hacking Track", track: "ethical", icon: "shield-half" },
  ];

  return { TRACKS, ROOMS, LOG_EVENTS, EMAILS, GLOSSARY, ROADMAP, LEVELS, PRESETS };
})();