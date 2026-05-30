const QUESTIONS = {
  behavioral: [
    { id: 1,  text: "Tell me about yourself and how your background led you to learning design." },
    { id: 2,  text: "Why are you interested in instructional design or learning experience design right now?" },
    { id: 3,  text: "Describe a learning project you are especially proud of." },
    { id: 4,  text: "Tell me about a time you had to learn a new tool quickly to complete a project." },
    { id: 5,  text: "Tell me about a time you received critical feedback on your work. How did you respond?" },
    { id: 6,  text: "Describe a time when you had to manage multiple deadlines or priorities." },
    { id: 7,  text: "Tell me about a time you had to communicate a complex idea to a nontechnical audience." },
    { id: 8,  text: "Describe a time when a project did not go as planned. What did you do?" },
    { id: 9,  text: "Tell me about a time you helped a learner or stakeholder overcome confusion." },
    { id: 10, text: "What is one professional weakness you are actively working on?" },
    { id: 11, text: "How do you define success in a learning design role?" },
    { id: 12, text: "What kind of team environment helps you do your best work?" },
    { id: 13, text: "Tell me about a time you had to take initiative without being asked." },
    { id: 14, text: "How do you handle ambiguity at the beginning of a project?" },
    { id: 15, text: "What makes you a strong candidate for this role?" },
  ],
  process: [
    { id: 16, text: "Walk me through your instructional design process from needs analysis to launch." },
    { id: 17, text: "How do you decide whether training is the right solution to a performance problem?" },
    { id: 18, text: "How do you write measurable learning objectives?" },
    { id: 19, text: "How do you align objectives, activities, and assessments?" },
    { id: 20, text: "What does learner-centered design mean to you?" },
    { id: 21, text: "How would you redesign a lecture-heavy course into an interactive online module?" },
    { id: 22, text: "How do you use ADDIE, SAM, or another design model in practice?" },
    { id: 23, text: "How do you balance speed and quality when designing learning materials?" },
    { id: 24, text: "How do you approach designing for adult learners?" },
    { id: 25, text: "How do you decide what content to remove from a course or module?" },
    { id: 26, text: "How do you design practice activities that build real performance?" },
    { id: 27, text: "What is your process for prototyping a learning experience?" },
    { id: 28, text: "How do you iterate after a pilot or first launch?" },
    { id: 29, text: "How do you design learning for both beginners and more experienced learners?" },
    { id: 30, text: "How do you prevent cognitive overload in a learning experience?" },
  ],
  stakeholders: [
    { id: 31, text: "Tell me about your experience working with subject matter experts." },
    { id: 32, text: "How do you handle an SME who wants to include too much content?" },
    { id: 33, text: "How do you manage a stakeholder who changes the project scope late in the process?" },
    { id: 34, text: "How do you build trust with faculty, trainers, or business partners?" },
    { id: 35, text: "Describe a time you had to translate expert knowledge into learner-friendly content." },
    { id: 36, text: "How do you run an effective kickoff meeting for a learning project?" },
    { id: 37, text: "How do you gather requirements when stakeholders are not fully aligned?" },
    { id: 38, text: "How do you handle feedback from multiple reviewers?" },
    { id: 39, text: "How would you explain an instructional design decision to a skeptical stakeholder?" },
    { id: 40, text: "How do you keep a learning project moving when an SME is unavailable?" },
    { id: 41, text: "Tell me about a time you collaborated across different roles or departments." },
    { id: 42, text: "How do you document decisions during a learning design project?" },
    { id: 43, text: "How do you make sure stakeholders agree on what success looks like?" },
    { id: 44, text: "How do you handle conflict during a design project?" },
    { id: 45, text: "What questions do you ask an SME at the beginning of a project?" },
  ],
  assessment: [
    { id: 46, text: "How do you design assessments that measure learning objectives?" },
    { id: 47, text: "What is the difference between knowledge checks and performance assessments?" },
    { id: 48, text: "How do you evaluate whether a learning experience worked?" },
    { id: 49, text: "What learning data would you want after launching an online course?" },
    { id: 50, text: "How do you use learner feedback to improve a course?" },
    { id: 51, text: "Describe how you would measure behavior change after training." },
    { id: 52, text: "How do you approach Kirkpatrick-style evaluation?" },
    { id: 53, text: "How would you identify the root cause of low learner performance?" },
    { id: 54, text: "How do you create rubrics or criteria for evaluating learner work?" },
    { id: 55, text: "How do you balance qualitative and quantitative evidence when evaluating learning?" },
    { id: 56, text: "Tell me about your experience using research methods in education or design." },
    { id: 57, text: "How would you report learning impact to leadership?" },
    { id: 58, text: "What would you do if completion rates were high but performance did not improve?" },
    { id: 59, text: "How do you design assessments that are fair and inclusive?" },
    { id: 60, text: "How do you connect learning outcomes to business or organizational goals?" },
  ],
  technology: [
    { id: 61, text: "Tell me about your experience with Canvas or another LMS." },
    { id: 62, text: "How do you organize an online course so learners can navigate it easily?" },
    { id: 63, text: "What makes an eLearning module engaging without becoming distracting?" },
    { id: 64, text: "How do you decide which tool to use for a learning solution?" },
    { id: 65, text: "Describe your experience with Articulate Storyline, Camtasia, Adobe tools, Figma, Unity, or similar tools." },
    { id: 66, text: "How do you troubleshoot a learning technology issue during delivery?" },
    { id: 67, text: "How do you support instructors or facilitators using a new learning platform?" },
    { id: 68, text: "How would you convert in-person training into an online or blended format?" },
    { id: 69, text: "What quality checks do you perform before launching an online learning experience?" },
    { id: 70, text: "How do you design for mobile learning?" },
    { id: 71, text: "How do you make learning materials easy to maintain over time?" },
    { id: 72, text: "How do you use multimedia in a way that supports learning outcomes?" },
    { id: 73, text: "How do you design a self-paced course differently from a facilitated course?" },
    { id: 74, text: "What is your approach to version control or file organization for learning assets?" },
    { id: 75, text: "How do you handle technical constraints when designing learning experiences?" },
  ],
  accessibility: [
    { id: 76, text: "How do you design learning experiences that are accessible to diverse learners?" },
    { id: 77, text: "What accessibility checks would you apply to an online course?" },
    { id: 78, text: "How do you make multimedia content accessible?" },
    { id: 79, text: "How do you design for learners with different language backgrounds?" },
    { id: 80, text: "How do you create inclusive examples, scenarios, or case studies?" },
    { id: 81, text: "Tell me about a time you adapted instruction for learners with different needs." },
    { id: 82, text: "How do you balance consistency with flexibility in learning design?" },
    { id: 83, text: "How would you respond if a learner could not access a required activity?" },
    { id: 84, text: "How do you avoid bias in assessments or learning materials?" },
    { id: 85, text: "Why does accessibility matter beyond compliance?" },
  ],
  emerging: [
    { id: 86, text: "How would you use generative AI responsibly in learning design?" },
    { id: 87, text: "What are the risks of using AI-generated learning content?" },
    { id: 88, text: "How would you evaluate whether AI improves a learning workflow?" },
    { id: 89, text: "Tell me about your VR learning design experience and what you learned from it." },
    { id: 90, text: "When is VR or simulation a good fit for learning, and when is it not?" },
    { id: 91, text: "How do you apply TPACK or similar frameworks to educational technology decisions?" },
    { id: 92, text: "How would you design training for a technical product or software workflow?" },
    { id: 93, text: "How do you help learners practice skills in a safe, realistic environment?" },
    { id: 94, text: "How do you keep up with new learning technologies without chasing trends?" },
    { id: 95, text: "How would you design an AI-enabled learning activity while protecting learner privacy?" },
  ],
  resumeSpecific: [
    { id: 96,  text: "At Emporia State University, you supported educational tools and handled many support tickets. What did that teach you about learning design?" },
    { id: 97,  text: "You configured Canvas for 50 workshops at Teachers College. How did you make the LMS experience clear and usable?" },
    { id: 98,  text: "You taught Unity and Scratch to more than 60 students. How did you adapt instruction for different skill levels?" },
    { id: 99,  text: "Your JICA India role involved research and education with farmers. How does that experience transfer to instructional design?" },
    { id: 100, text: "Your background includes games, VR, LMS work, programming, and learning design. How do you bring those areas together in a practical role?" },
  ],
};

const CATEGORY_LABELS = {
  behavioral:    'Behavioral',
  process:       'ID Process',
  stakeholders:  'Stakeholders & SME',
  assessment:    'Assessment & Evaluation',
  technology:    'Learning Technology',
  accessibility: 'Accessibility & Inclusion',
  emerging:      'AI, VR & Emerging Tech',
  resumeSpecific:'Resume-Specific',
};

function selectSessionQuestions() {
  const used = JSON.parse(localStorage.getItem('usedQuestionIds') || '[]');

  function pickFrom(category, count) {
    const pool = QUESTIONS[category].filter(q => !used.includes(q.id));
    const src  = pool.length >= count ? pool : QUESTIONS[category];
    return [...src].sort(() => Math.random() - 0.5).slice(0, count).map(q => ({ ...q, category }));
  }

  const session = [
    ...pickFrom('behavioral',    2),
    ...pickFrom('process',       2),
    ...pickFrom('stakeholders',  1),
    ...pickFrom('assessment',    1),
    ...pickFrom('technology',    1),
    ...pickFrom('accessibility', 1),
    ...pickFrom('emerging',      1),
    ...pickFrom('resumeSpecific',1),
  ].sort(() => Math.random() - 0.5);

  const newUsed = [...new Set([...used, ...session.map(q => q.id)])];
  localStorage.setItem('usedQuestionIds', JSON.stringify(newUsed.length >= 100 ? [] : newUsed));

  return session;
}
