import { saveDay } from "../store.js";
const section = (type, title, instructions, items) => ({
  type,
  title,
  instructions,
  items,
});
const wfd = (sentences) =>
  section(
    "WFD",
    "Write from Dictation",
    "每题播放一次，准确听写。每个正确且拼写准确的单词计1分（自评）。",
    sentences.map((s, i) => ({
      prompt: "Listen and type the sentence.",
      script: s,
      answer: s,
      explanation: "检查冠词、介词、拼写、复数词尾与单词顺序。",
    })),
  );
const rs = (sentences) =>
  section(
    "RS",
    "Repeat Sentence",
    "每题播放一次，15秒内复述。",
    sentences.map(([s, a]) => ({
      prompt: "Listen and repeat the sentence.",
      script: s,
      answer: s,
      explanation: "建议意群：" + a + "。内容、发音、流利度。",
    })),
  );
const vocab = (rows) =>
  section(
    "VOCAB",
    "Academic Vocabulary & Collocations",
    "选择最合适的单词；辅助练习，非官方题型。",
    rows.map(([p, a, coll, meaning, ex, en]) => ({
      prompt: p,
      choices: rows.map((r) => r[1]),
      answer: a + " — " + coll + "（" + meaning + "）",
      explanation:
        (en ? "English meaning: " + en + "\n" : "") + "Example: " + ex,
    })),
  );
const day = (n, title, topic, difficulty, minutes, goal, sections, review) => ({
  date: "2026-12-" + (21 + n),
  title: "Day " + n + " · " + title,
  topic,
  difficulty,
  minutes,
  goal,
  sections,
  review,
});
const days = [
  day(
    1,
    "Academic Life & Technology",
    "校园生活与科技",
    "基础",
    18,
    "听辨关键词、冠词和复数，练习自然口语节奏。",
    [
      wfd([
        "The university provides additional resources for international students.",
        "All research projects must follow the ethical guidelines.",
        "Students are encouraged to develop their critical thinking skills.",
      ]),
      rs([
        [
          "The lecture will focus on recent developments in artificial intelligence.",
          "The lecture will focus on / recent developments / in artificial intelligence",
        ],
        [
          "You should review the relevant literature before conducting your research.",
          "You should review / the relevant literature / before conducting your research",
        ],
        [
          "The results of the experiment were consistent with our expectations.",
          "The results of the experiment / were consistent with / our expectations",
        ],
      ]),
      section("RA", "Read Aloud", "准备30–40秒；自然朗读，保持稳定语速。", [
        {
          prompt:
            "Digital technology has significantly changed the way students access information. Online learning platforms provide flexible opportunities for education and enable students to collaborate with others. However, effective learning still requires critical thinking, independent research and careful evaluation of information.",
          answer:
            "Digital technology / has significantly changed / the way students access information.\nOnline learning platforms / provide flexible opportunities for education / and enable students to collaborate with others.\nHowever, / effective learning still requires critical thinking, / independent research / and careful evaluation of information.",
          explanation:
            "意群边界不必刻意停顿；注意 changed 词尾、语速和清晰度。现行规范为口语评分。",
        },
      ]),
      vocab([
        [
          "Researchers must ___ further experiments to verify their findings.",
          "conduct",
          "conduct research",
          "开展研究",
          "We need to conduct research before proposing a solution.",
          "do research",
        ],
        [
          "Students should consult ___ literature before writing an essay.",
          "relevant",
          "relevant literature",
          "相关文献",
          "The report reviews the relevant literature.",
          "related literature",
        ],
        [
          "The new system resulted in a ___ improvement in performance.",
          "significant",
          "significant improvement",
          "显著改善",
          "The updated algorithm achieved a significant improvement.",
          "important improvement",
        ],
        [
          "University students can ___ academic databases online.",
          "access",
          "access information",
          "获取信息",
          "Researchers can access information online.",
          "obtain information",
        ],
        [
          "It is necessary to ___ the reliability of information.",
          "evaluate",
          "evaluate evidence",
          "评估证据",
          "It is essential to evaluate evidence objectively.",
          "judge evidence",
        ],
        [
          "The latest findings are ___ with previous studies.",
          "consistent",
          "consistent with",
          "与……一致",
          "The experimental results are consistent with previous findings.",
          "in agreement",
        ],
      ]),
    ],
    "conduct research / collect data / draw conclusions",
  ),
  day(
    2,
    "Environmental Sustainability",
    "环境可持续性",
    "基础进阶",
    18,
    "识别连续语音中的单词及固定搭配，并自然回应校园情景。",
    [
      section(
        "FIB",
        "Listening Fill in the Blanks",
        "浏览7秒，播放一次，填写五个缺失词。",
        [
          {
            prompt:
              "Universities are increasingly looking for ways to reduce their environmental ___ (1). One effective approach is to encourage students to use public transport instead of private vehicles. Improving energy ___ (2) in campus buildings can also reduce operating costs. In addition, recycling programmes help institutions manage ___ (3) more effectively. Although these initiatives require initial ___ (4), they can provide considerable benefits over time. Their success depends on active ___ (5) from both students and university staff.",
            script:
              "Universities are increasingly looking for ways to reduce their environmental impact. One effective approach is to encourage students to use public transport instead of private vehicles. Improving energy efficiency in campus buildings can also reduce operating costs. In addition, recycling programmes help institutions manage waste more effectively. Although these initiatives require initial investment, they can provide considerable benefits over time. Their success depends on active participation from both students and university staff.",
            answer:
              "1. impact\n2. efficiency\n3. waste\n4. investment\n5. participation",
            explanation:
              "每个拼写正确的词计1分。注意 efficiency / efficient 及 participation / participate 的词性。",
          },
        ],
      ),
      rs([
        [
          "The university has introduced several measures to reduce energy consumption.",
          "The university / has introduced several measures / to reduce energy consumption",
        ],
        [
          "Public transport plays an important role in sustainable urban development.",
          "Public transport / plays an important role / in sustainable urban development",
        ],
        [
          "Further research is needed to understand the long-term effects of climate change.",
          "Further research is needed / to understand / the long-term effects of climate change",
        ],
      ]),
      section(
        "RTS",
        "Respond to a Situation",
        "准备10秒，作答40秒。直接向工作人员说话。",
        [
          {
            prompt:
              "Your university library is too noisy, and you are finding it difficult to prepare for an upcoming examination. You would like a member of staff to help you find a quieter study area. What would you say to the staff member?",
            answer:
              "Excuse me, could you please help me find a quieter place to study? I have an important examination coming up, but I am finding it difficult to concentrate because of the noise in this area. Is there a designated quiet study zone or an available individual study room in the library? I would really appreciate your help. Thank you.",
            explanation:
              "说明问题、原因，提出可行请求，礼貌自然；内容、发音、流利度。",
          },
        ],
      ),
      vocab([
        [
          "The government plans to ___ stricter environmental regulations.",
          "implement",
          "implement regulations",
          "实施法规",
          "The organisation will implement regulations to protect sensitive data.",
          "put into effect",
        ],
        [
          "Students should ___ waste by using reusable containers.",
          "reduce",
          "reduce waste",
          "减少浪费",
          "Cloud computing can help businesses reduce waste.",
          "decrease waste",
        ],
        [
          "Researchers must ___ the long-term consequences of this policy.",
          "assess",
          "assess consequences",
          "评估后果",
          "Developers should assess the consequences of system failures.",
          "judge effects",
        ],
        [
          "The project aims to improve energy ___.",
          "efficiency",
          "improve efficiency",
          "提高效率",
          "Automation can improve efficiency.",
          "increase efficiency",
        ],
        [
          "University students are encouraged to ___ in community activities.",
          "participate",
          "participate in activities",
          "参与活动",
          "Students are encouraged to participate in research activities.",
          "take part",
        ],
        [
          "Public transport can provide a practical ___ to driving.",
          "alternative",
          "an alternative to",
          "替代方案",
          "Open-source software offers an alternative to commercial products.",
          "another option",
        ],
      ]),
    ],
    "reduce energy consumption / plays an important role in / the long-term effects of",
  ),
  day(
    3,
    "Research Methods",
    "研究方法",
    "基础进阶",
    19,
    "从短句意群记忆过渡到学术讲座，记笔记并提取信息。",
    [
      wfd([
        "The researchers collected data from several independent sources.",
        "All participants were asked to complete an online questionnaire.",
        "The findings suggest that further investigation is required.",
      ]),
      section("RL", "Retell Lecture", "听一次，准备10秒，作答40秒。", [
        {
          prompt: "Research Methods — Listen and retell in your own words.",
          script:
            "When researchers investigate a problem, they often choose between quantitative and qualitative methods. Quantitative research involves collecting numerical data, which can be analysed statistically. For example, a researcher might measure how long students spend using an online learning platform. Qualitative research, in contrast, focuses on people's experiences and opinions. Researchers may conduct interviews to understand why students prefer certain learning methods. Both approaches have advantages and limitations. Combining them can provide a more comprehensive understanding of a research problem. However, researchers must select methods that are appropriate for their research objectives.",
          answer:
            "The lecture discusses two major research methods, quantitative and qualitative research. Quantitative research uses numerical data and statistical analysis, while qualitative research explores people's experiences through methods such as interviews. For example, researchers can measure students' usage of online platforms or investigate their learning preferences. Both methods have strengths and limitations, and combining them can provide a more comprehensive understanding of a research problem.",
          explanation:
            "对比两类研究、给出例子、说明结合的好处；内容、发音、流利度。避免逐字复述。",
        },
      ]),
      section(
        "ASQ",
        "Answer Short Question",
        "播放一次，10秒内用一个或几个词回答；现行评分计入听力。",
        [
          ["What instrument is used to measure temperature?", "A thermometer."],
          [
            "What do we call a person who studies the economy?",
            "An economist.",
          ],
          [
            "Which part of a research report presents its main findings at the end?",
            "The conclusion.",
          ],
        ].map(([script, answer]) => ({
          prompt: "Listen and answer briefly.",
          script,
          answer,
          explanation: "正确1分，错误0分；不必扩展长句。",
        })),
      ),
      vocab([
        [
          "Researchers need to ___ reliable data before analysing their results.",
          "collect",
          "collect data",
          "收集数据",
          "Researchers collect data from multiple sources.",
          "gather information",
        ],
        [
          "The study aims to ___ a potential problem with the existing system.",
          "identify",
          "identify a problem",
          "识别问题",
          "The team must identify potential problems.",
          "recognise an issue",
        ],
        [
          "The project team must ___ the proposed solution against specific criteria.",
          "evaluate",
          "evaluate a solution",
          "评估方案",
          "We need to evaluate the proposed solution.",
          "judge effectiveness",
        ],
        [
          "The researchers drew a ___ based on their experimental findings.",
          "conclusion",
          "draw a conclusion",
          "得出结论",
          "It is too early to draw a conclusion.",
          "reach a finding",
        ],
        [
          "The study employed an effective ___ to investigate user behaviour.",
          "method",
          "employ a method",
          "采用方法",
          "The study employed a quantitative method.",
          "use an approach",
        ],
        [
          "The system requires ___ maintenance to remain reliable.",
          "regular",
          "regular maintenance",
          "定期维护",
          "Servers require regular maintenance.",
          "routine upkeep",
        ],
      ]),
    ],
    "collect data from multiple sources / draw a conclusion based on evidence",
  ),
  day(
    4,
    "Community and Society",
    "社区与社会",
    "基础进阶",
    20,
    "区分主旨与细节，练习图表描述及意群记忆。",
    [
      section(
        "MC",
        "Listening Multiple Choice",
        "播放一次，选择最准确的主旨。",
        [
          {
            prompt: "What is the main point of the recording?",
            script:
              "Community libraries have changed considerably over the past decade. Although borrowing books remains an important service, many libraries now provide access to computers, language classes and employment support. These services can be particularly valuable for people who lack reliable internet access at home. Libraries also offer opportunities for residents to meet and exchange ideas. Rather than becoming less relevant in the digital age, many libraries are adapting their services to meet the changing needs of local communities.",
            choices: [
              "A. Libraries should replace printed books with digital resources.",
              "B. Libraries are adapting their services to changing community needs.",
              "C. Libraries primarily exist to provide employment opportunities.",
              "D. Digital technology has made libraries less useful.",
            ],
            answer:
              "B. Libraries are adapting their services to changing community needs.",
            explanation: "A未提及取代，C把细节误作主旨，D与结论相反。",
          },
        ],
      ),
      wfd([
        "Local communities can benefit from improved access to educational resources.",
        "The success of these initiatives depends on cooperation between different organisations.",
      ]),
      section("DI", "Describe Image", "准备25秒，作答40秒。", [
        {
          prompt:
            "Reasons for Visiting a Community Library — Percentage of survey respondents (original simulated data).",
          chart: [
            { label: "Borrow books", value: 40 },
            { label: "Study", value: 30 },
            { label: "Internet access", value: 20 },
            { label: "Community events", value: 10 },
          ],
          answer:
            "The bar chart illustrates the main reasons why people visit a community library. Borrowing books is the most common reason, accounting for 40 percent of respondents, followed by studying at 30 percent. Internet access represents 20 percent, while community events have the lowest proportion at just 10 percent. Overall, traditional library services remain the most popular, although digital access and community activities also play a role.",
          explanation: "准确描述主要数据和比较；不要虚构时间趋势。",
        },
      ]),
      rs([
        [
          "Access to public services can significantly improve the quality of life.",
          "Access to public services / can significantly improve / the quality of life",
        ],
        [
          "Local authorities are responsible for providing essential services to residents.",
          "Local authorities / are responsible for / providing essential services to residents",
        ],
      ]),
      vocab([
        [
          "The new programme aims to ___ social inequality.",
          "address",
          "address inequality",
          "应对不平等",
          "The policy aims to address inequality in education.",
          "deal with inequality",
        ],
        [
          "Local authorities must ___ sufficient resources to essential services.",
          "allocate",
          "allocate resources",
          "分配资源",
          "Project managers must allocate resources efficiently.",
          "assign resources",
        ],
        [
          "Public libraries make educational resources more ___ to residents.",
          "accessible",
          "accessible services",
          "易于获得的服务",
          "Websites should provide accessible services.",
          "easy to access",
        ],
        [
          "The organisation plans to ___ its services to meet increasing demand.",
          "expand",
          "expand services",
          "扩展服务",
          "The company intends to expand its services.",
          "increase availability",
        ],
        [
          "The project encourages ___ cooperation between community organisations.",
          "mutual",
          "mutual cooperation",
          "相互合作",
          "The project requires mutual cooperation between teams.",
          "working together",
        ],
        [
          "These measures could have a positive ___ on local communities.",
          "impact",
          "positive impact",
          "积极影响",
          "Technology can have a positive impact on productivity.",
          "beneficial effect",
        ],
      ]),
    ],
    "account for 40 percent / the highest proportion / meet the changing needs of",
  ),
  day(
    5,
    "AI in Group Projects",
    "人工智能在团队项目中的应用",
    "中等入门",
    19,
    "首次加入SGD，区分三位说话人的观点、分歧和共识。",
    [
      wfd([
        "The project requires effective communication between all team members.",
        "Students must acknowledge the sources used in their assignments.",
        "The proposed solution should be tested under different conditions.",
      ]),
      section(
        "SGD",
        "Summarize Group Discussion",
        "听一次三人讨论，准备10秒，作答120秒。",
        [
          {
            prompt:
              "Listen to three students discussing AI in a software development project and summarise their viewpoints and agreement.",
            script:
              "Emma: I think we should use artificial intelligence tools for our software development project. They could help us generate initial code, identify errors and complete routine tasks more quickly. We only have four weeks to finish the project.\n\nDaniel: I agree that these tools can save time, but I am concerned about reliability. Sometimes the generated code looks correct even though it contains serious errors. We still need to review and test everything ourselves.\n\nSophia: There is also the issue of academic integrity. We should check the university's guidelines before using artificial intelligence. We need to understand what is permitted and acknowledge our use of these tools appropriately.\n\nEmma: That's a fair point. We could use them primarily for brainstorming, debugging and documentation rather than allowing them to produce the entire project.\n\nDaniel: That sounds reasonable. We should also assign responsibility for reviewing every major component before integrating it into the final system.\n\nSophia: Agreed. Let's document how we use these tools and discuss our approach with the supervisor at our next meeting.",
            answer:
              "The discussion focuses on the use of artificial intelligence tools in a university software development project. Emma supports using these tools because they can help the team generate initial code, identify errors and complete routine tasks more efficiently, particularly given the limited project duration. Daniel agrees that artificial intelligence can improve productivity. However, he is concerned about the reliability of generated code and emphasises the importance of independent testing and review. Sophia raises concerns about academic integrity. She suggests checking university guidelines and properly acknowledging the use of artificial intelligence. Eventually, the three students agree to use these tools primarily for brainstorming, debugging and documentation. They also decide to review major software components, document their use of artificial intelligence and consult their supervisor. Overall, they recognise the benefits of artificial intelligence while emphasising responsible use and human oversight.",
            explanation:
              "覆盖三人观点、关系及共识：Emma效率，Daniel可靠性及测试，Sophia学术诚信；不要添加个人观点。使用同一系统朗读声音时，姓名有助区分说话人。",
          },
        ],
      ),
      vocab([
        [
          "The software must ___ with the university's security requirements.",
          "comply",
          "comply with requirements",
          "遵守要求",
          "All systems must comply with security requirements.",
          "follow requirements",
        ],
        [
          "Every team member should take ___ for their assigned tasks.",
          "responsibility",
          "take responsibility for",
          "对……负责",
          "Each developer should take responsibility for their work.",
          "accept responsibility",
        ],
        [
          "Developers need to ___ potential errors before deployment.",
          "detect",
          "detect errors",
          "检测错误",
          "Automated testing helps detect errors early.",
          "discover errors",
        ],
        [
          "The new feature must be carefully ___ into the existing system.",
          "integrated",
          "integrate into",
          "集成到……",
          "The new module will be integrated into the existing application.",
          "combine with",
        ],
        [
          "Researchers must properly ___ the sources of their information.",
          "acknowledge",
          "acknowledge sources",
          "注明来源",
          "Students must acknowledge their sources.",
          "give credit",
        ],
        [
          "The proposed solution is technically ___ within the available budget.",
          "feasible",
          "technically feasible",
          "技术上可行",
          "The proposed architecture is technically feasible.",
          "technically possible",
        ],
        [
          "The team should establish clear ___ for using artificial intelligence.",
          "guidelines",
          "establish guidelines",
          "制定指导规范",
          "Organisations should establish clear guidelines for data management.",
          "set rules",
        ],
      ]),
    ],
    "raise concerns about / emphasise the importance of / reach an agreement",
  ),
];
for (const d of days) console.log("Saved", await saveDay(d));
