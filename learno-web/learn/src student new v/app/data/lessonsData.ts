export interface Chapter {
  id: string;
  title: string;
  duration: number;
  completed: boolean;
  content: LessonBlock[];
}

export type LessonBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "keyterm"; term: string; definition: string }
  | { type: "diagram"; label: string; nodes: string[]; color: string }
  | { type: "callout"; icon: string; title: string; text: string; color: string }
  | { type: "list"; items: string[] };

export interface Lesson {
  id: string;
  title: string;
  subject: string;
  emoji: string;
  gradient: string;
  cardGradient: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  progress: number;
  totalDuration: number;
  lastStudied: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  xp: number;
  rating: number;
  totalStudents: number;
  summary: string;
  keyPoints: string[];
  keyTerms: { term: string; definition: string }[];
  chapters: Chapter[];
}

export const lessons: Lesson[] = [
  {
    id: "bio-1",
    title: "Cell Division & Mitosis",
    subject: "Biology",
    emoji: "🧬",
    gradient: "from-[#8FB8E0] to-[#6FA8DC]",
    cardGradient: "from-[#EAF4FB] to-[#D6EAF8]",
    accentBg: "bg-[#EAF4FB]",
    accentText: "text-[#4A8CC0]",
    accentBorder: "border-[#D6EAF8]",
    progress: 75,
    totalDuration: 25,
    lastStudied: "2 hours ago",
    difficulty: "Intermediate",
    xp: 120,
    rating: 4.8,
    totalStudents: 1432,
    summary: "Explore how cells divide through mitosis, creating two genetically identical daughter cells essential for growth, development, and tissue repair.",
    keyPoints: [
      "Mitosis produces two genetically identical daughter cells",
      "4 phases: Prophase, Metaphase, Anaphase, Telophase (PMAT)",
      "Cell division is controlled by the cell cycle",
      "Chromosomes must duplicate before division begins",
      "Errors in mitosis can trigger cancer development",
    ],
    keyTerms: [
      { term: "Mitosis", definition: "Type of cell division producing two identical daughter cells from one parent cell" },
      { term: "Chromosome", definition: "Thread-like structure carrying genetic information (DNA) in cell nuclei" },
      { term: "Chromatid", definition: "One half of a duplicated chromosome, joined to its sister at the centromere" },
      { term: "Cytokinesis", definition: "Physical splitting of the cytoplasm following nuclear division" },
      { term: "Centromere", definition: "Point where two sister chromatids are joined together" },
    ],
    chapters: [
      {
        id: "bio-1-1",
        title: "What is Cell Division?",
        duration: 5,
        completed: true,
        content: [
          { type: "heading", text: "Why Do Cells Divide?" },
          { type: "paragraph", text: "Every living organism is made of cells — and those cells can't last forever. Cell division is nature's way of creating new cells to replace old or damaged ones, and to allow organisms to grow. Without cell division, you couldn't heal a cut, grow taller, or even exist!" },
          { type: "callout", icon: "💡", title: "Key Insight", text: "A human body replaces roughly 330 billion cells every single day through cell division.", color: "sky" },
          { type: "heading", text: "Types of Cell Division" },
          { type: "list", items: ["Mitosis – for growth and repair (asexual)", "Meiosis – for reproduction (produces sex cells)", "Binary Fission – used by bacteria"] },
          { type: "paragraph", text: "In this lesson, we focus on mitosis, which is the most common type in multicellular organisms like humans. It always produces two daughter cells with the exact same number of chromosomes as the parent." },
        ],
      },
      {
        id: "bio-1-2",
        title: "Phases of Mitosis (PMAT)",
        duration: 8,
        completed: true,
        content: [
          { type: "heading", text: "The Four Phases" },
          { type: "paragraph", text: "Mitosis is divided into four sequential phases, often remembered by the acronym PMAT. Each phase has a distinct job in ensuring the chromosomes are properly duplicated and separated." },
          { type: "diagram", label: "Mitosis Phases", nodes: ["Prophase", "Metaphase", "Anaphase", "Telophase"], color: "teal" },
          { type: "keyterm", term: "Prophase", definition: "Chromosomes condense and become visible. The nuclear envelope breaks down. Spindle fibers begin to form." },
          { type: "keyterm", term: "Metaphase", definition: "Chromosomes line up at the cell's equator (metaphase plate). This is the easiest phase to count chromosomes." },
          { type: "keyterm", term: "Anaphase", definition: "Sister chromatids are pulled apart toward opposite poles of the cell by spindle fibers." },
          { type: "keyterm", term: "Telophase", definition: "Nuclear envelopes reform around each set of chromosomes. Chromosomes begin to decondense." },
          { type: "callout", icon: "🎯", title: "Exam Tip", text: "Metaphase is the best phase to count chromosomes since they're clearly aligned at the cell's middle.", color: "amber" },
        ],
      },
      {
        id: "bio-1-3",
        title: "Cell Cycle Regulation",
        duration: 7,
        completed: false,
        content: [
          { type: "heading", text: "The Cell Cycle" },
          { type: "paragraph", text: "Mitosis doesn't just happen randomly — it's part of a carefully controlled sequence called the cell cycle. The cycle includes two main stages: Interphase (preparation) and Mitotic phase (division)." },
          { type: "diagram", label: "Cell Cycle", nodes: ["G1 Phase", "S Phase", "G2 Phase", "Mitosis"], color: "blue" },
          { type: "paragraph", text: "Checkpoints act like quality control gates. If DNA is damaged or the cell isn't ready, the cycle pauses until problems are fixed. These checkpoints are crucial for preventing mutations." },
          { type: "callout", icon: "⚠️", title: "Important", text: "The S-phase is when DNA replication occurs — the cell makes an exact copy of all its DNA before dividing.", color: "orange" },
        ],
      },
      {
        id: "bio-1-4",
        title: "When It Goes Wrong: Cancer",
        duration: 5,
        completed: false,
        content: [
          { type: "heading", text: "Mitosis Errors and Cancer" },
          { type: "paragraph", text: "When checkpoint controls fail, cells can divide uncontrollably — this is cancer. Mutations in genes that regulate the cell cycle (proto-oncogenes and tumor suppressors) are the root cause." },
          { type: "list", items: ["Proto-oncogenes accelerate cell division (when mutated, become oncogenes)", "Tumor suppressor genes slow or stop division (p53 is the most important)", "DNA repair genes fix damaged DNA between cycles", "Loss of contact inhibition leads to tumor growth"] },
          { type: "callout", icon: "🔬", title: "Research Connection", text: "The p53 gene is mutated in over 50% of all human cancers, making it the most studied tumor suppressor gene.", color: "teal" },
        ],
      },
    ],
  },
  {
    id: "math-1",
    title: "Quadratic Equations",
    subject: "Mathematics",
    emoji: "📐",
    gradient: "from-[#A7C7E7] to-[#8FB8E0]",
    cardGradient: "from-[#EAF4FB] to-[#D6EAF8]",
    accentBg: "bg-[#EAF4FB]",
    accentText: "text-[#6FA8DC]",
    accentBorder: "border-[#D6EAF8]",
    progress: 90,
    totalDuration: 30,
    lastStudied: "Yesterday",
    difficulty: "Intermediate",
    xp: 140,
    rating: 4.9,
    totalStudents: 2891,
    summary: "Master solving quadratic equations using factoring, the quadratic formula, and completing the square — essential algebra skills for higher math.",
    keyPoints: [
      "A quadratic equation has the form ax² + bx + c = 0",
      "Three solving methods: factoring, quadratic formula, completing the square",
      "The discriminant (b²-4ac) tells you how many real solutions exist",
      "Parabolas are the graphical representation of quadratic functions",
      "Real-world applications include projectile motion and optimization",
    ],
    keyTerms: [
      { term: "Quadratic", definition: "An equation where the highest power of the variable is 2 (squared)" },
      { term: "Discriminant", definition: "The value b²-4ac that determines the number and type of solutions" },
      { term: "Vertex", definition: "The highest or lowest point of a parabola" },
      { term: "Roots/Zeros", definition: "The x-values where the quadratic function equals zero (crosses the x-axis)" },
      { term: "Parabola", definition: "The U-shaped curve produced when you graph a quadratic function" },
    ],
    chapters: [
      {
        id: "math-1-1",
        title: "What is a Quadratic?",
        duration: 5,
        completed: true,
        content: [
          { type: "heading", text: "The Standard Form" },
          { type: "paragraph", text: "A quadratic equation is any equation that can be written in the standard form ax² + bx + c = 0, where a ≠ 0. The key feature is the squared term (x²), which gives the equation its curved parabolic shape when graphed." },
          { type: "callout", icon: "📌", title: "Standard Form", text: "ax² + bx + c = 0  where a, b, c are real numbers and a ≠ 0", color: "sky" },
          { type: "heading", text: "Recognizing Quadratics" },
          { type: "list", items: ["x² - 5x + 6 = 0 ✓ (standard form)", "3x² - 12 = 0 ✓ (b = 0)", "x² = 9 ✓ (can be rewritten)", "2x + 3 = 0 ✗ (linear, not quadratic)"] },
        ],
      },
      {
        id: "math-1-2",
        title: "Solving by Factoring",
        duration: 8,
        completed: true,
        content: [
          { type: "heading", text: "The Factoring Method" },
          { type: "paragraph", text: "Factoring is the fastest method when it works. You rewrite the quadratic as a product of two binomials, then use the Zero Product Property: if (A)(B) = 0, then A = 0 or B = 0." },
          { type: "callout", icon: "🔢", title: "Example", text: "x² - 5x + 6 = 0  →  (x-2)(x-3) = 0  →  x = 2 or x = 3", color: "blue" },
          { type: "paragraph", text: "The trick is finding two numbers that multiply to 'c' AND add to 'b'. Practice with simple examples before moving to harder ones." },
          { type: "list", items: ["Step 1: Write in standard form", "Step 2: Find factors of ac that sum to b", "Step 3: Factor into two binomials", "Step 4: Set each factor = 0 and solve"] },
        ],
      },
      {
        id: "math-1-3",
        title: "The Quadratic Formula",
        duration: 10,
        completed: true,
        content: [
          { type: "heading", text: "The Universal Solver" },
          { type: "paragraph", text: "The quadratic formula works for EVERY quadratic equation, even when factoring fails. It's derived by completing the square on the general form ax² + bx + c = 0." },
          { type: "callout", icon: "⭐", title: "The Formula", text: "x = (-b ± √(b²-4ac)) / 2a", color: "sky" },
          { type: "heading", text: "The Discriminant" },
          { type: "diagram", label: "Discriminant Cases", nodes: ["b²-4ac > 0\n2 real roots", "b²-4ac = 0\n1 real root", "b²-4ac < 0\nNo real roots"], color: "blue" },
        ],
      },
      {
        id: "math-1-4",
        title: "Graphing Parabolas",
        duration: 7,
        completed: false,
        content: [
          { type: "heading", text: "From Equation to Graph" },
          { type: "paragraph", text: "Every quadratic function y = ax² + bx + c graphs as a parabola. The direction (up/down), width, and vertex position all depend on the values of a, b, and c." },
          { type: "list", items: ["If a > 0: parabola opens upward (U-shape)", "If a < 0: parabola opens downward (∩-shape)", "Vertex x-coordinate: x = -b/2a", "Axis of symmetry passes through the vertex"] },
          { type: "callout", icon: "💡", title: "Real World", text: "Parabolas describe the path of thrown balls, water from fountains, and satellite dish shapes!", color: "amber" },
        ],
      },
    ],
  },
  {
    id: "hist-1",
    title: "World War II: Causes & Events",
    subject: "History",
    emoji: "📜",
    gradient: "from-[#C2DFF5] to-[#A7C7E7]",
    cardGradient: "from-[#F7FBFF] to-[#EAF4FB]",
    accentBg: "bg-[#EAF4FB]",
    accentText: "text-[#8FB8E0]",
    accentBorder: "border-[#D6EAF8]",
    progress: 45,
    totalDuration: 35,
    lastStudied: "3 days ago",
    difficulty: "Intermediate",
    xp: 150,
    rating: 4.7,
    totalStudents: 1876,
    summary: "Understand the complex web of political, economic, and social factors that led to WWII, and trace the major events from 1939–1945 that shaped our modern world.",
    keyPoints: [
      "Treaty of Versailles (1919) created economic hardship enabling extremism",
      "Rise of Fascism in Germany, Italy, and Japan",
      "War began with Germany's invasion of Poland on September 1, 1939",
      "Allied powers: UK, France, USA, Soviet Union (vs. Axis: Germany, Italy, Japan)",
      "Holocaust: genocide of 6 million Jewish people and millions of others",
    ],
    keyTerms: [
      { term: "Fascism", definition: "A far-right authoritarian political ideology emphasizing national unity, dictatorship, and militarism" },
      { term: "Blitzkrieg", definition: "German 'lightning war' — rapid coordinated attacks using tanks, aircraft, and infantry" },
      { term: "Holocaust", definition: "The systematic genocide of six million Jews and millions of others by Nazi Germany" },
      { term: "D-Day", definition: "June 6, 1944 — the Allied invasion of Normandy, France, marking the beginning of the end of Nazi rule" },
      { term: "Appeasement", definition: "The policy of giving concessions to aggressive nations to avoid war, notably practiced by Britain toward Hitler" },
    ],
    chapters: [
      { id: "hist-1-1", title: "Seeds of War (1919–1933)", duration: 8, completed: true, content: [
        { type: "heading", text: "The Aftermath of World War I" },
        { type: "paragraph", text: "The seeds of WWII were sown in the ashes of WWI. The Treaty of Versailles (1919) placed full blame for WWI on Germany, imposing massive reparations and territorial losses. This economic devastation created deep resentment and left millions unemployed — fertile ground for extremist ideologies." },
        { type: "callout", icon: "📌", title: "Key Date", text: "1929 – The Great Depression devastated the global economy, accelerating the rise of extremist parties promising national revival.", color: "amber" },
        { type: "list", items: ["Germany lost 13% of territory and 10% of population", "Required to pay 132 billion gold marks in reparations", "Military limited to 100,000 soldiers", "War guilt clause humiliated the German people"] },
      ]},
      { id: "hist-1-2", title: "Rise of the Axis Powers", duration: 10, completed: false, content: [
        { type: "heading", text: "Hitler and the Nazi Party" },
        { type: "paragraph", text: "Adolf Hitler rose to power through democratic means, becoming Chancellor in 1933. Using emergency powers and propaganda, he dismantled democracy and established a totalitarian state. His vision: a racially 'pure' German empire across Europe." },
        { type: "diagram", label: "Axis Alliance", nodes: ["Germany\nHitler", "Italy\nMussolini", "Japan\nHirohito"], color: "orange" },
      ]},
      { id: "hist-1-3", title: "The War Begins (1939–1941)", duration: 9, completed: false, content: [
        { type: "heading", text: "Invasion of Poland" },
        { type: "paragraph", text: "On September 1, 1939, Germany launched Blitzkrieg against Poland. Britain and France declared war two days later. Within weeks, Poland was divided between Germany and the Soviet Union. The world had entered its deadliest conflict." },
      ]},
      { id: "hist-1-4", title: "Turning Points & Victory", duration: 8, completed: false, content: [
        { type: "heading", text: "The Tide Turns" },
        { type: "paragraph", text: "Three events turned the war against the Axis: the Battle of Stalingrad (1942-43), D-Day (June 6, 1944), and the US entry after Pearl Harbor (December 7, 1941). Germany surrendered on May 8, 1945 (V-E Day). Japan surrendered September 2, 1945 after atomic bombs were dropped on Hiroshima and Nagasaki." },
        { type: "callout", icon: "🕊️", title: "Legacy", text: "WWII resulted in 70-85 million deaths, the formation of the United Nations, and the beginning of the Cold War between the US and Soviet Union.", color: "amber" },
      ]},
    ],
  },
  {
    id: "phys-1",
    title: "Newton's Laws of Motion",
    subject: "Physics",
    emoji: "⚡",
    gradient: "from-[#8FB8E0] to-[#6FA8DC]",
    cardGradient: "from-[#EAF4FB] to-[#D6EAF8]",
    accentBg: "bg-[#EAF4FB]",
    accentText: "text-[#4A8CC0]",
    accentBorder: "border-[#C2DFF5]",
    progress: 60,
    totalDuration: 28,
    lastStudied: "1 day ago",
    difficulty: "Beginner",
    xp: 110,
    rating: 4.6,
    totalStudents: 2103,
    summary: "Discover the three fundamental laws that govern motion in the physical world, from the stillness of objects at rest to the forces behind rocket launches.",
    keyPoints: [
      "First Law: Objects stay at rest or in motion unless acted on by a force (Inertia)",
      "Second Law: F = ma — Force equals mass times acceleration",
      "Third Law: Every action has an equal and opposite reaction",
      "Newton's laws apply to everyday objects and space travel alike",
      "These laws were published in Principia Mathematica in 1687",
    ],
    keyTerms: [
      { term: "Inertia", definition: "The tendency of an object to resist any change in its state of motion" },
      { term: "Force", definition: "A push or pull acting on an object, measured in Newtons (N)" },
      { term: "Acceleration", definition: "The rate of change of velocity over time (m/s²)" },
      { term: "Mass", definition: "The amount of matter in an object, measured in kilograms (kg)" },
      { term: "Net Force", definition: "The total force acting on an object after all forces are added together" },
    ],
    chapters: [
      { id: "phys-1-1", title: "First Law: Inertia", duration: 7, completed: true, content: [
        { type: "heading", text: "Objects Resist Change" },
        { type: "paragraph", text: "Newton's First Law states that an object at rest stays at rest, and an object in motion stays in motion at the same speed and direction — unless acted on by an unbalanced external force. This property is called inertia." },
        { type: "callout", icon: "🚗", title: "Everyday Example", text: "When a car stops suddenly, you lurch forward. Your body wanted to keep moving — that's inertia! Seatbelts apply the stopping force.", color: "violet" },
        { type: "list", items: ["A book on a table stays put until you push it", "A rolling ball slows due to friction (an external force)", "In space, with no friction, objects truly move forever", "More massive objects have greater inertia"] },
      ]},
      { id: "phys-1-2", title: "Second Law: F = ma", duration: 8, completed: true, content: [
        { type: "heading", text: "Force, Mass & Acceleration" },
        { type: "paragraph", text: "The Second Law gives us the most powerful equation in classical mechanics: F = ma. Force (in Newtons) equals mass (in kg) multiplied by acceleration (in m/s²). This explains why it's harder to push a truck than a bicycle." },
        { type: "callout", icon: "⚖️", title: "The Formula", text: "F = ma  |  Force (N) = Mass (kg) × Acceleration (m/s²)", color: "purple" },
        { type: "paragraph", text: "Doubling the force doubles the acceleration. Doubling the mass halves the acceleration for the same force. This relationship is the foundation of all engineering calculations." },
      ]},
      { id: "phys-1-3", title: "Third Law: Action-Reaction", duration: 7, completed: false, content: [
        { type: "heading", text: "Forces Come in Pairs" },
        { type: "paragraph", text: "For every action, there is an equal and opposite reaction. Forces always come in pairs — when object A pushes on object B, object B pushes back on object A with equal force in the opposite direction." },
        { type: "diagram", label: "Action-Reaction Pairs", nodes: ["Rocket pushes\ngas backward", "Gas pushes\nrocket forward", "Equal & Opposite"], color: "purple" },
        { type: "callout", icon: "🚀", title: "Space Application", text: "Rockets work entirely on the Third Law. Burning fuel ejects gas downward, pushing the rocket upward. No air needed!", color: "violet" },
      ]},
      { id: "phys-1-4", title: "Real-World Applications", duration: 6, completed: false, content: [
        { type: "heading", text: "Laws in Action" },
        { type: "paragraph", text: "Newton's three laws are used in everything from car design (safety features, engine power) to sports biomechanics, architecture, and aerospace engineering. They remain the foundation of classical mechanics." },
        { type: "list", items: ["Car airbags reduce deceleration time (Law 2)", "Swimmers push water backward to move forward (Law 3)", "Skateboarders lean to maintain balance (Law 1)", "Roller coaster loops are calculated using F=ma (Law 2)"] },
      ]},
    ],
  },
  {
    id: "eng-1",
    title: "Shakespeare's Hamlet",
    subject: "English",
    emoji: "📖",
    gradient: "from-[#C2DFF5] to-[#A7C7E7]",
    cardGradient: "from-[#F7FBFF] to-[#EAF4FB]",
    accentBg: "bg-[#EAF4FB]",
    accentText: "text-[#8FB8E0]",
    accentBorder: "border-[#D6EAF8]",
    progress: 30,
    totalDuration: 40,
    lastStudied: "5 days ago",
    difficulty: "Advanced",
    xp: 180,
    rating: 4.5,
    totalStudents: 987,
    summary: "Analyze Shakespeare's most famous tragedy — exploring themes of revenge, mortality, madness, and the complexity of human nature through Prince Hamlet's journey.",
    keyPoints: [
      "Written around 1600-1601, set in Denmark's fictional royal court",
      "Central theme: the moral cost and psychological toll of revenge",
      "Famous soliloquy: 'To be, or not to be — that is the question'",
      "Hamlet's tragic flaw is excessive contemplation (hamartia)",
      "The play explores appearance vs. reality, corruption, and mortality",
    ],
    keyTerms: [
      { term: "Soliloquy", definition: "A speech where a character speaks their thoughts aloud while alone on stage" },
      { term: "Hamartia", definition: "The tragic flaw of the hero that leads to their downfall" },
      { term: "Foil", definition: "A character who contrasts with the protagonist to highlight their qualities" },
      { term: "Iambic Pentameter", definition: "Shakespeare's verse: 10 syllables per line with alternating unstressed/stressed beats" },
      { term: "Catharsis", definition: "The emotional release audiences feel through a tragic hero's downfall" },
    ],
    chapters: [
      { id: "eng-1-1", title: "Plot Overview", duration: 10, completed: true, content: [
        { type: "heading", text: "The Story of Hamlet" },
        { type: "paragraph", text: "Prince Hamlet of Denmark is visited by his father's ghost, who reveals he was murdered by Hamlet's uncle Claudius — who has now married Hamlet's mother Gertrude and taken the throne. Hamlet vows revenge, but his inability to act decisively leads to tragic consequences for everyone." },
        { type: "diagram", label: "Tragic Chain", nodes: ["Ghost reveals murder", "Hamlet delays revenge", "Mistaken actions", "Tragic deaths"], color: "rose" },
        { type: "callout", icon: "💀", title: "The Body Count", text: "By the play's end, 8 characters die: Polonius, Ophelia, Laertes, Gertrude, Claudius, Hamlet, Rosencrantz, and Guildenstern.", color: "rose" },
      ]},
      { id: "eng-1-2", title: "Major Themes", duration: 10, completed: false, content: [
        { type: "heading", text: "Core Themes" },
        { type: "list", items: ["Revenge vs. Justice: Is revenge ever morally justified?", "Mortality: 'To be or not to be' questions the value of life itself", "Corruption: Claudius represents moral rot spreading through Denmark", "Madness: Both real (Ophelia) and feigned (Hamlet) madness drive the plot", "Appearance vs. Reality: Nothing in the court is what it seems"] },
        { type: "callout", icon: "🎭", title: "Famous Quote", text: "'To be, or not to be, that is the question: Whether 'tis nobler in the mind to suffer the slings and arrows of outrageous fortune...'", color: "pink" },
      ]},
      { id: "eng-1-3", title: "Characters Analysis", duration: 12, completed: false, content: [
        { type: "heading", text: "Key Characters" },
        { type: "keyterm", term: "Hamlet", definition: "Prince of Denmark. Intelligent, philosophical, indecisive. His delay in revenge drives the tragedy." },
        { type: "keyterm", term: "Claudius", definition: "Hamlet's uncle and antagonist. Murdered the king for power. Represents political corruption." },
        { type: "keyterm", term: "Ophelia", definition: "Hamlet's love interest. Her madness and death symbolize the collateral damage of court corruption." },
        { type: "keyterm", term: "Horatio", definition: "Hamlet's loyal friend. Serves as foil to Hamlet — rational where Hamlet is emotional." },
      ]},
      { id: "eng-1-4", title: "Literary Devices", duration: 8, completed: false, content: [
        { type: "heading", text: "How Shakespeare Writes" },
        { type: "paragraph", text: "Shakespeare uses a rich toolkit of literary devices to convey meaning. Understanding these devices helps you analyze any Shakespeare text more deeply." },
        { type: "list", items: ["Soliloquy: Hamlet's internal monologues reveal his psychology", "Dramatic Irony: Audience knows Claudius is guilty before others do", "Foreshadowing: Early scenes hint at the deaths to come", "Metaphor: 'Denmark is a prison' — corruption traps everyone", "Aside: Characters speak directly to the audience"] },
      ]},
    ],
  },
  {
    id: "bio-2",
    title: "Photosynthesis Deep Dive",
    subject: "Biology",
    emoji: "🌿",
    gradient: "from-[#A7C7E7] to-[#6FA8DC]",
    cardGradient: "from-[#EAF4FB] to-[#D6EAF8]",
    accentBg: "bg-[#EAF4FB]",
    accentText: "text-[#6FA8DC]",
    accentBorder: "border-[#D6EAF8]",
    progress: 20,
    totalDuration: 22,
    lastStudied: "1 week ago",
    difficulty: "Beginner",
    xp: 95,
    rating: 4.7,
    totalStudents: 1654,
    summary: "Understand how plants convert sunlight, water, and CO₂ into glucose and oxygen — the chemical engine that powers almost all life on Earth.",
    keyPoints: [
      "Photosynthesis converts light energy into chemical energy (glucose)",
      "Equation: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂",
      "Occurs in chloroplasts, specifically in the thylakoid membranes",
      "Two stages: Light Reactions and Calvin Cycle (dark reactions)",
      "Chlorophyll absorbs red and blue light, reflects green",
    ],
    keyTerms: [
      { term: "Chlorophyll", definition: "Green pigment in plants that absorbs light energy for photosynthesis" },
      { term: "Chloroplast", definition: "Organelle in plant cells where photosynthesis takes place" },
      { term: "Calvin Cycle", definition: "The second stage of photosynthesis where CO₂ is used to make glucose (no light needed)" },
      { term: "ATP", definition: "Adenosine Triphosphate — the energy currency of cells" },
      { term: "Stomata", definition: "Tiny pores in leaves that allow CO₂ in and O₂ out" },
    ],
    chapters: [
      { id: "bio-2-1", title: "What is Photosynthesis?", duration: 5, completed: true, content: [
        { type: "heading", text: "The Foundation of Life" },
        { type: "paragraph", text: "Photosynthesis is the process by which plants, algae, and some bacteria convert light energy from the sun into chemical energy stored in glucose. It's essentially how life on Earth 'eats' sunlight." },
        { type: "callout", icon: "☀️", title: "The Equation", text: "6CO₂ + 6H₂O + Light Energy → C₆H₁₂O₆ (glucose) + 6O₂", color: "green" },
      ]},
      { id: "bio-2-2", title: "Light Reactions", duration: 8, completed: false, content: [
        { type: "heading", text: "Capturing Light Energy" },
        { type: "paragraph", text: "In the thylakoid membranes, chlorophyll absorbs sunlight and uses that energy to split water molecules, releasing oxygen as a byproduct. The energy is stored as ATP and NADPH for use in the next stage." },
        { type: "diagram", label: "Light Reactions Flow", nodes: ["Sunlight", "Splits H₂O", "O₂ released", "ATP + NADPH"], color: "green" },
      ]},
      { id: "bio-2-3", title: "Calvin Cycle", duration: 9, completed: false, content: [
        { type: "heading", text: "Building Sugar" },
        { type: "paragraph", text: "The Calvin Cycle happens in the stroma of the chloroplast. It uses ATP and NADPH from the light reactions to 'fix' CO₂ from the air into sugar molecules. No direct light is needed for this stage." },
        { type: "callout", icon: "🔄", title: "Carbon Fixation", text: "CO₂ from air is combined with a 5-carbon molecule (RuBP) and — through a 3-step cycle — converted into G3P, which builds glucose.", color: "teal" },
      ]},
    ],
  },
];