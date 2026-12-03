(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var soundOn = true;
  var audioUnlocked = false;
  var idx = 0;
  var isFlipping = false;
  var flipLockAt = 0;
  var flipWatchdog = 0;
  var PAGES = [
    { id: 'cover', label: 'Cover', roman: 'I' },
    { id: 'about', label: 'About', roman: 'II' },
    { id: 'experience', label: 'Experience', roman: 'III' },
    { id: 'projects', label: 'Projects', roman: 'IV' },
    { id: 'skills', label: 'Skills', roman: 'V' },
    { id: 'github', label: 'GitHub', roman: 'VI' },
    { id: 'education', label: 'Education', roman: 'VII' },
    { id: 'connect', label: 'Connect', roman: 'VIII' },
    { id: 'colophon', label: 'Colophon', roman: 'IX' }
  ];

  function skillPill(name, slug) {
    var icon = slug
      ? '<img src="https://cdn.simpleicons.org/' + slug + '" alt="" loading="lazy" class="h-3.5 w-3.5 shrink-0" onerror="this.style.display=\'none\'" />'
      : '';
    return '<span class="skill-pill">' + icon + '<span>' + name + '</span></span>';
  }

  function skillRow(label, items) {
    return '<div class="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-3 sm:items-start sm:gap-4 sm:p-5">' +
      '<span class="font-mono text-xs uppercase tracking-wider text-rose-600 dark:text-magenta-400">' + label + '</span>' +
      '<div class="flex flex-wrap gap-1.5 sm:col-span-2">' +
      items.map(function (it) { return skillPill(it[0], it[1]); }).join('') +
      '</div></div>';
  }

  var STACK_LEDGER_HTML =
    skillRow('Languages', [['Python', 'python'], ['Go', 'go']]) +
    skillRow('ML / AI / NLP', [['PyTorch', 'pytorch'], ['Scikit-learn', 'scikitlearn'], ['XGBoost', ''], ['ASR / WER', ''], ['Speech Curation', ''], ['SBERT / BERT', ''], ['SpaCy / NLTK', 'spacy'], ['Pandas', 'pandas'], ['NumPy', 'numpy']]) +
    skillRow('LLM / RAG', [['LLM Integration', ''], ['Prompt & Template Design', ''], ['RAG', '']]) +
    skillRow('Databases', [['MongoDB', 'mongodb'], ['Redis', 'redis'], ['Milvus', 'milvus'], ['FAISS', '']]) +
    skillRow('Backend', [['FastAPI', 'fastapi'], ['Docker', 'docker'], ['REST', ''], ['WebSockets', ''], ['LiveKit', ''], ['WebRTC', 'webrtc'], ['SIP', '']]) +
    skillRow('Authentication', [['OAuth 2.0', ''], ['OIDC', 'openid'], ['Microsoft Entra ID', ''], ['JWT', 'jsonwebtokens'], ['SSO', '']]) +
    skillRow('Healthcare', [['FHIR', ''], ['athenahealth EMR', ''], ['Oracle Cerner EMR', ''], ['Clinical Triage', '']]) +
    skillRow('Cloud', [['AWS S3', 'amazons3'], ['AWS SQS', 'amazonsqs'], ['AWS Lambda', 'awslambda'], ['GCP Vertex AI', 'googlecloud']]) +
    skillRow('Tools', [['Git', 'git'], ['GitHub', 'github'], ['pytest', 'pytest'], ['Grafana', 'grafana'], ['OneUptime', ''], ['Linear', 'linear']]);

  var CONTENT = {
    cover:
      '<header class="flex min-h-[42vh] flex-col justify-center md:min-h-[50vh]">' +
      '<h1 class="mt-2 font-display text-4xl font-medium italic leading-[0.95] tracking-tight text-inklight dark:text-vellum sm:mt-4 sm:text-5xl md:text-7xl lg:text-8xl">Devyani<br/><span class="font-display font-medium italic bg-gradient-to-r from-cyan-600 via-stone-700 to-rose-500 bg-clip-text text-transparent dark:from-cyan-300 dark:via-vellum dark:to-magenta-400">Arya</span></h1>' +
      '<p class="mt-5 max-w-2xl text-base font-medium leading-relaxed text-stone-700 dark:text-[#F7F1E8] sm:mt-7 sm:text-lg md:text-xl">Software Engineer, Product \u00b7 Healthcare AI &amp; Distributed Systems</p>' +
      '<p class="mt-3 max-w-xl text-sm font-light leading-relaxed text-stone-600 dark:text-[#C8BDB4] sm:text-base">Building production clinical infrastructure\u2014multi-tenant FHIR pipelines, real-time WebRTC/SIP voice agents, enterprise SSO, and LLM automation.</p>' +
      '<div class="mt-7 flex flex-wrap gap-2.5 sm:mt-10">' +
      '<button type="button" data-go="7" class="cover-cta-primary min-h-[44px] rounded-full border border-stone-800/15 bg-stone-900 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-cream shadow-editorial transition hover:bg-stone-800 sm:px-7 dark:border-cyan-400/50 dark:bg-cyan-500/15 dark:text-cyan-300 dark:hover:bg-cyan-500/25">Let\u2019s connect</button>' +
      '<a href="devyani-arya-resume.pdf" download="devyani-arya-resume.pdf" class="cover-cta-secondary flex min-h-[44px] items-center rounded-full border border-stone-300/80 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-stone-700 transition hover:border-cyan-600/40 hover:bg-white/80 sm:px-7 dark:border-white/20 dark:text-[#EAE0D5] dark:hover:border-cyan-400/50 dark:hover:bg-white/5">R\u00e9sum\u00e9 PDF</a>' +
      '<a href="https://github.com/devyani08" target="_blank" rel="noopener noreferrer" class="cover-cta-secondary flex min-h-[44px] items-center rounded-full border border-stone-300/80 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-stone-700 transition hover:border-cyan-600/40 hover:bg-white/80 dark:border-white/20 dark:text-[#EAE0D5] dark:hover:border-cyan-400/50 dark:hover:bg-white/5">GitHub</a>' +
      '<a href="https://linkedin.com/in/devyani-arya-4a8500210/" target="_blank" rel="noopener noreferrer" class="cover-cta-secondary flex min-h-[44px] items-center rounded-full border border-stone-300/80 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-stone-700 transition hover:border-cyan-600/40 hover:bg-white/80 dark:border-white/20 dark:text-[#EAE0D5] dark:hover:border-cyan-400/50 dark:hover:bg-white/5">LinkedIn</a>' +
      '</div>' +
      '</header>',

    about:
      '<section class="flex min-h-0 flex-col">' +
      '<p class="font-mono text-[0.6rem] uppercase tracking-[0.35em] text-cyan-700 dark:text-cyan-400">II \u00b7 About</p>' +
      '<h2 class="mt-4 font-display text-3xl font-medium italic text-inklight dark:text-vellum sm:text-4xl md:text-5xl">Summary</h2>' +
      '<div class="mt-6 grid grid-cols-1 items-start gap-8 md:mt-8 md:grid-cols-[1fr_14.5rem] lg:grid-cols-[1fr_16rem]">' +
      '<div class="space-y-5 text-[0.95rem] leading-[1.85] text-stone-700 dark:text-[#EAE0D5] sm:space-y-6 sm:text-base sm:leading-[1.9] md:text-lg">' +
      '<p>2 years of experience in building healthcare AI systems that span <strong class="text-inklight dark:text-white">clinical data ingestion, EMR integrations, real-time voice workflows, and LLM-powered automation</strong>.</p>' +
      '<p>Worked on multi-tenant patient data pipelines, FHIR resource processing, enterprise SSO, browser and SIP-based clinical calling, and automated clinical summarization\u2014taking features from design and implementation through testing, integration, and deployment across interconnected services.</p>' +
      '</div>' +
      '<figure class="mx-auto w-full max-w-[15rem] md:mx-0">' +
      '<div class="portrait-frame aspect-[4/5] w-full">' +
      '<img src="devyani.jpg" alt="Devyani Arya" class="portrait-img h-full w-full" />' +
      '<div class="portrait-vignette"></div>' +
      '</div>' +
      '<figcaption class="mt-2.5 flex items-center justify-between font-mono text-[0.6rem] uppercase tracking-[0.18em] text-stone-500 dark:text-[#C8BDB4]"><span>Devyani Arya</span><span class="text-rose-600 dark:text-magenta-400">Bengaluru</span></figcaption>' +
      '</figure>' +
      '</div></section>',

    experience:
      '<section class="flex min-h-0 flex-1 flex-col md:overflow-hidden">' +
      '<p class="font-mono text-[0.6rem] uppercase tracking-[0.35em] text-rose-600 dark:text-magenta-400">III \u00b7 Experience</p>' +
      '<h2 class="mt-4 shrink-0 font-display text-3xl font-medium italic text-inklight dark:text-vellum sm:text-4xl md:text-5xl">Career</h2>' +
      '<div class="experience-scroll mt-6 min-h-0 flex-1 space-y-6 md:mt-8 md:overflow-y-auto">' +
      '<article class="experience-card rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-stone-50/90 to-cream/70 p-5 shadow-sm dark:border-white/12 dark:from-plum/50 dark:to-void/90 md:p-8">' +
      '<div class="flex flex-wrap items-start justify-between gap-3">' +
      '<div><h3 class="font-display text-2xl italic text-inklight dark:text-vellum">Software Engineer, Product <span class="font-sans text-sm not-italic text-stone-500 dark:text-[#C8BDB4]">(Full-time)</span></h3><p class="mt-1 font-mono text-xs text-stone-600 dark:text-[#C8BDB4] sm:text-sm">Outcomes AI \u00b7 Dec 2025 \u2014 Present</p></div>' +
      '<span class="rounded-full border border-cyan-500/25 bg-cyan-500/8 px-3 py-1 font-mono text-[0.6rem] text-cyan-700 dark:border-cyan-400/35 dark:bg-cyan-400/12 dark:text-cyan-300">Current</span></div>' +
      '<div class="mt-5 h-px w-full overflow-hidden bg-stone-200/80 dark:bg-white/10"><div class="pipeline-shimmer h-full w-full"></div></div>' +
      '<ul class="mt-6 space-y-3 text-[0.92rem] leading-relaxed text-stone-700 dark:text-[#EAE0D5]">' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Engineered a multi-tenant patient ingestion pipeline (FastAPI, S3, SQS, MongoDB) validating CSV/Excel uploads, mapping tenant catalogs to FHIR resources, and tracking stages with retries and Slack alerts.</span></li>' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Shipped Microsoft Entra ID SSO alongside Google in an OIDC service with ID-token verification, nonce/state handling, per-tenant IdP policies, and single-use desktop handoff codes.</span></li>' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Delivered in-browser WebRTC clinical calling (authenticated APIs, LiveKit token minting, per-call speech settings) and a triage QA calling tool supporting SIP dial-out, recording playback, and disposition capture.</span></li>' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Onboarded a virtual-care client onto the voice platform\u2014shipping an Android LiveKit client, bedside avatar agents, integration docs, and Helm deployment.</span></li>' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Replaced a low-code summarization pipeline with a template-driven LLM service on AWS Lambda (parallel completions, retries, JSON/Markdown/HTML outputs verified for parity).</span></li>' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Integrated streaming speech-to-text with fallback in a Go WebSocket service, resolved concurrent-write panics, migrated AWS access to IRSA, and fixed a Redis race condition dropping triage disposition rationales.</span></li>' +
      '</ul>' +
      '<div class="mt-5 flex flex-wrap gap-1.5">' +
      skillPill('Python', 'python', 'net') + skillPill('Go', 'go', 'net') + skillPill('FastAPI', 'fastapi', 'net') + skillPill('LiveKit', '', 'speech') + skillPill('WebRTC', 'webrtc', 'net') + skillPill('SIP', '', 'speech') + skillPill('AWS', 'amazonwebservices', 'ops') + skillPill('MongoDB', 'mongodb', 'db') + skillPill('Redis', 'redis', 'db') +
      '</div></article>' +
      '<article class="experience-card rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-stone-50/90 to-cream/70 p-5 shadow-sm dark:border-white/12 dark:from-plum/50 dark:to-void/90 md:p-8">' +
      '<div class="flex flex-wrap items-start justify-between gap-3">' +
      '<div><h3 class="font-display text-2xl italic text-inklight dark:text-vellum">Data Curation &amp; Fine-tuning Engineer <span class="font-sans text-sm not-italic text-stone-500 dark:text-[#C8BDB4]">(Intern)</span></h3><p class="mt-1 font-mono text-xs text-stone-600 dark:text-[#C8BDB4] sm:text-sm">Outcomes AI \u00b7 Jan 2025 \u2014 Dec 2025</p></div>' +
      '</div>' +
      '<div class="mt-5 h-px w-full overflow-hidden bg-stone-200/80 dark:bg-white/10"><div class="pipeline-shimmer h-full w-full"></div></div>' +
      '<ul class="mt-6 space-y-3 text-[0.92rem] leading-relaxed text-stone-700 dark:text-[#EAE0D5]">' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Built an S3-to-alignment speech curation pipeline, publishing 3,474 clinical utterances (~17 hours) for speech-model training.</span></li>' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Benchmarked ASR systems on a 610-utterance clinical gold set using Word Error Rate (WER) and medical-term error rate to guide model selection.</span></li>' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Extended AI-facing FHIR query APIs with leaner JSON payloads (null-stripping, LOINC decoding) and Redis-cached medical history summaries.</span></li>' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Built EMR comprehension for athenahealth and Oracle Cerner across 16 FHIR resource types, adding field-level encryption and a Motor-to-PyMongo migration.</span></li>' +
      '</ul>' +
      '<div class="mt-5 flex flex-wrap gap-1.5">' +
      skillPill('Python', 'python', 'net') + skillPill('PyTorch', 'pytorch', 'brain') + skillPill('ASR / WER', '', 'speech') + skillPill('FHIR', '', 'health') + skillPill('athenahealth', '', 'health') + skillPill('Oracle Cerner', '', 'health') + skillPill('Redis', 'redis', 'db') + skillPill('MongoDB', 'mongodb', 'db') +
      '</div></article>' +
      '<article class="experience-card rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-stone-50/90 to-cream/70 p-5 shadow-sm dark:border-white/12 dark:from-plum/50 dark:to-void/90 md:p-8">' +
      '<div class="flex flex-wrap items-start justify-between gap-3">' +
      '<div><h3 class="font-display text-2xl italic text-inklight dark:text-vellum">Machine Learning Engineer <span class="font-sans text-sm not-italic text-stone-500 dark:text-[#C8BDB4]">(Intern)</span></h3><p class="mt-1 font-mono text-xs text-stone-600 dark:text-[#C8BDB4] sm:text-sm">Alcyone Technologies \u00b7 Jun 2023 \u2014 Jul 2023</p></div>' +
      '</div>' +
      '<div class="mt-5 h-px w-full overflow-hidden bg-stone-200/80 dark:bg-white/10"><div class="pipeline-shimmer h-full w-full"></div></div>' +
      '<ul class="mt-6 space-y-3 text-[0.92rem] leading-relaxed text-stone-700 dark:text-[#EAE0D5]">' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Cleaned and unified datasets across 10 sources using Python, Pandas, and Scikit-learn for downstream modeling.</span></li>' +
      '<li class="flex gap-3"><span class="mt-[2px] text-cyan-600 dark:text-cyan-400">\u25c6</span><span>Trained and tuned Scikit-learn and XGBoost classifiers, documenting ROC-AUC and precision-recall benchmarks for the research team.</span></li>' +
      '</ul>' +
      '<div class="mt-5 flex flex-wrap gap-1.5">' +
      skillPill('Python', 'python', 'net') + skillPill('Scikit-learn', 'scikitlearn', 'brain') + skillPill('XGBoost', '', 'xgboost') + skillPill('Pandas', 'pandas', 'xgboost') + skillPill('NumPy', 'numpy', 'xgboost') +
      '</div></article>' +
      '</div></section>',

    projects:
      '<section class="projects-section flex min-h-0 flex-1 flex-col md:overflow-y-auto">' +
      '<p class="font-mono text-[0.6rem] uppercase tracking-[0.35em] text-cyan-700 dark:text-cyan-400">IV \u00b7 Projects</p>' +
      '<h2 class="mt-4 font-display text-3xl font-medium italic text-inklight dark:text-vellum sm:text-4xl md:text-5xl">Artifacts</h2>' +
      '<div class="mt-6 space-y-5 sm:mt-8">' +
      '<article class="project-card">' +
      '<p class="project-card-kicker">01 \u00b7 Real-Time Voice</p>' +
      '<h3 class="project-card-title">Navigator Voice Pipeline</h3>' +
      '<p class="project-card-description">Clinical voice runtime supporting browser WebRTC dispositions without telephony transfers while keeping phone calls on SIP.</p>' +
      '<div class="mt-4 flex flex-wrap gap-1.5">' +
      skillPill('Python', 'python') + skillPill('LiveKit', '') + skillPill('WebRTC', 'webrtc') + skillPill('SIP', '') + skillPill('Redis', 'redis') +
      '</div>' +
      '<details class="project-arch mt-4 border-t border-stone-200/70 pt-3 dark:border-white/10">' +
      '<summary class="flex min-h-[36px] items-center justify-between font-mono text-[0.65rem] uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300"><span>Architecture notes</span><span class="arch-chevron">\u25b8</span></summary>' +
      '<p class="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-[#EAE0D5]">Resolved a dual-writer Redis race with an atomic <code>WATCH</code> merge, added a heuristic retrieval fallback when vector lookup fails, and configured bedside avatar agents (pain reassessment, vitals, patient redirect, ambient scribe) for a client rollout.</p>' +
      '</details></article>' +
      '<article class="project-card">' +
      '<p class="project-card-kicker">02 \u00b7 Healthcare Data Infrastructure</p>' +
      '<h3 class="project-card-title">FHIR Patient Ingestion Pipeline</h3>' +
      '<p class="project-card-description">Event-driven S3-to-SQS ingestion architecture mapping tenant catalogs to validated FHIR resources.</p>' +
      '<div class="mt-4 flex flex-wrap gap-1.5">' +
      skillPill('Python', 'python') + skillPill('FastAPI', 'fastapi') + skillPill('AWS S3', 'amazons3') + skillPill('SQS', 'amazonsqs') + skillPill('MongoDB', 'mongodb') + skillPill('FHIR', '') +
      '</div>' +
      '<details class="project-arch mt-4 border-t border-stone-200/70 pt-3 dark:border-white/10">' +
      '<summary class="flex min-h-[36px] items-center justify-between font-mono text-[0.65rem] uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300"><span>Architecture notes</span><span class="arch-chevron">\u25b8</span></summary>' +
      '<p class="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-[#EAE0D5]">S3 uploads trigger SQS messages processed concurrently by a long-polling consumer, requeuing only transient failures. Supports strict or partial validation, patient upserts, per-stage metadata tracking, and presigned URLs for rejected rows.</p>' +
      '</details></article>' +
      '<article class="project-card">' +
      '<p class="project-card-kicker">03 \u00b7 Serverless LLM Automation</p>' +
      '<h3 class="project-card-title">Clinical Call Summarization Service</h3>' +
      '<p class="project-card-description">Template-driven AWS Lambda LLM summarizer replacing a low-code workflow with parity-tested outputs.</p>' +
      '<div class="mt-4 flex flex-wrap gap-1.5">' +
      skillPill('Python', 'python') + skillPill('AWS Lambda', 'awslambda') + skillPill('Docker', 'docker') + skillPill('LLMs', '') +
      '</div>' +
      '<details class="project-arch mt-4 border-t border-stone-200/70 pt-3 dark:border-white/10">' +
      '<summary class="flex min-h-[36px] items-center justify-between font-mono text-[0.65rem] uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300"><span>Architecture notes</span><span class="arch-chevron">\u25b8</span></summary>' +
      '<p class="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-[#EAE0D5]">Runs two parallel LLM completions with exponential backoff and jitter, returning JSON, Markdown, and HTML from a single request. Validated via a batch parity harness and decoupled template storage from inference so new templates ship without redeploys.</p>' +
      '</details></article>' +
      '</div></section>',

    skills:
      '<section class="relative flex min-h-0 flex-1 flex-col md:overflow-hidden">' +
      '<div class="relative z-10 flex flex-wrap items-end justify-between gap-4">' +
      '<div>' +
      '<p class="font-mono text-[0.6rem] uppercase tracking-[0.35em] text-rose-600 dark:text-magenta-400">V \u00b7 Skills</p>' +
      '<h2 class="mt-4 font-display text-3xl font-medium italic text-inklight dark:text-vellum sm:text-4xl md:text-5xl">Skills</h2>' +
      '</div>' +
      '<div class="hidden items-center rounded-full border border-stone-300/70 bg-white/70 p-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] dark:border-white/15 dark:bg-void/60 md:inline-flex" role="group" aria-label="Skills view">' +
      '<button type="button" data-skills-view="globe" class="skills-view-btn rounded-full bg-stone-900 px-3.5 py-1.5 text-cream transition dark:bg-cyan-500/25 dark:text-cyan-300">Globe</button>' +
      '<button type="button" data-skills-view="index" class="skills-view-btn rounded-full px-3.5 py-1.5 text-stone-600 transition hover:text-inklight dark:text-[#C8BDB4] dark:hover:text-vellum">Skills</button>' +
      '</div>' +
      '</div>' +
      '<div id="skillsGlobeView" class="relative mt-4 hidden min-h-[340px] flex-1 md:block">' +
      '<canvas id="skillsCanvas" class="h-full w-full cursor-grab active:cursor-grabbing"></canvas>' +
      '</div>' +
      '<div id="skillsLedgerView" class="mt-6 divide-y divide-stone-200/70 overflow-y-auto rounded-2xl border border-stone-200/80 bg-white/80 dark:divide-white/12 dark:border-white/15 dark:bg-ink/85 sm:mt-8 md:hidden">' +
      STACK_LEDGER_HTML +
      '</div></section>',

    github:
      '<section class="flex min-h-0 flex-1 flex-col">' +
      '<p class="font-mono text-[0.6rem] uppercase tracking-[0.35em] text-cyan-700 dark:text-cyan-400">VI \u00b7 GitHub</p>' +
      '<h2 class="mt-4 font-display text-3xl font-medium italic text-inklight dark:text-vellum sm:text-4xl md:text-5xl">Contributions</h2>' +
      '<p class="mt-3 max-w-2xl text-sm text-stone-600 dark:text-[#C8BDB4]">Live contribution ledger from <a class="underline decoration-cyan-500/45 dark:text-cyan-300" href="https://github.com/devyani089" target="_blank" rel="noopener noreferrer">github.com/devyani089</a>.</p>' +
      '<div class="mt-5 rounded-2xl border border-stone-200/70 bg-white/75 p-4 sm:mt-8 dark:border-white/12 dark:bg-void/60 md:p-6">' +
      '<div class="mb-4 flex flex-wrap items-center justify-between gap-3">' +
      '<p id="github-total" class="font-mono text-xs text-stone-500 dark:text-[#EAE0D5]">Loading contribution totals...</p>' +
      '<a href="https://github.com/devyani089" target="_blank" rel="noopener noreferrer" class="font-mono text-xs uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">View profile \u2197</a>' +
      '</div>' +
      '<div id="github-years" class="mb-3 flex flex-wrap gap-2"></div>' +
      '<div id="github-graph" class="overflow-x-auto rounded-xl border border-stone-200/60 p-3 dark:border-white/12" style="background:var(--gh-surface)"><p class="py-6 text-center font-mono text-xs text-stone-500 dark:text-[#C8BDB4]">Loading tiles...</p></div>' +
      '<div class="mt-4 flex items-center justify-end gap-2 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-stone-500 dark:text-[#C8BDB4]">' +
      '<span>Less</span>' +
      '<span class="h-3 w-3 rounded-[2px]" style="background:var(--gh-tile-0);border:1px solid var(--gh-tile-stroke)"></span>' +
      '<span class="h-3 w-3 rounded-[2px]" style="background:var(--gh-tile-1);border:1px solid var(--gh-tile-stroke)"></span>' +
      '<span class="h-3 w-3 rounded-[2px]" style="background:var(--gh-tile-2);border:1px solid var(--gh-tile-stroke)"></span>' +
      '<span class="h-3 w-3 rounded-[2px]" style="background:var(--gh-tile-3);border:1px solid var(--gh-tile-stroke)"></span>' +
      '<span class="h-3 w-3 rounded-[2px]" style="background:var(--gh-tile-4);border:1px solid var(--gh-tile-stroke)"></span>' +
      '<span>More</span>' +
      '</div>' +
      '</div></section>',

    education:
      '<section>' +
      '<p class="font-mono text-[0.6rem] uppercase tracking-[0.35em] text-cyan-700 dark:text-cyan-400">VII \u00b7 Education &amp; Certifications</p>' +
      '<h2 class="mt-4 font-display text-3xl font-medium italic text-inklight dark:text-vellum sm:text-4xl md:text-5xl">Foundation</h2>' +
      '<div class="mt-6 grid gap-4 sm:mt-8 sm:gap-6 md:grid-cols-2">' +
      '<div class="rounded-2xl border border-stone-200/80 bg-white/90 p-5 shadow-sm sm:p-8 dark:border-white/12 dark:bg-ink/80">' +
      '<p class="font-mono text-[0.6rem] text-cyan-700 dark:text-cyan-400">B.Tech \u00b7 Computer Science &amp; Engineering</p>' +
      '<h3 class="mt-2 font-display text-xl italic dark:text-vellum sm:text-2xl">Truba Institute of Engineering and Information Technology</h3>' +
      '<p class="mt-3 font-mono text-xs text-stone-500 dark:text-[#C8BDB4] sm:mt-4">Dec 2020 \u2014 Jun 2024 \u00b7 CGPA 8.35 / 10.0</p></div>' +
      '<div class="rounded-2xl border border-stone-200/80 bg-white/90 p-5 shadow-sm sm:p-8 dark:border-white/12 dark:bg-ink/80">' +
      '<p class="font-mono text-[0.6rem] text-rose-600 dark:text-magenta-400">Certifications (Oracle \u00b7 2025)</p>' +
      '<ul class="mt-3 space-y-2.5 text-sm text-stone-700 dark:text-[#EAE0D5]">' +
      '<li class="flex gap-2.5"><span class="text-cyan-600 dark:text-cyan-400">\u25c6</span><a href="https://www.linkedin.com/in/devyani-arya-4a8500210/details/certifications/" target="_blank" rel="noopener noreferrer" class="underline decoration-cyan-500/35 underline-offset-4 hover:text-cyan-700 dark:hover:text-cyan-300">OCI Certified Foundations Associate \u2197</a></li>' +
      '<li class="flex gap-2.5"><span class="text-cyan-600 dark:text-cyan-400">\u25c6</span><a href="https://www.linkedin.com/in/devyani-arya-4a8500210/details/certifications/" target="_blank" rel="noopener noreferrer" class="underline decoration-cyan-500/35 underline-offset-4 hover:text-cyan-700 dark:hover:text-cyan-300">OCI AI Foundations Associate \u2197</a></li>' +
      '<li class="flex gap-2.5"><span class="text-cyan-600 dark:text-cyan-400">\u25c6</span><a href="https://www.linkedin.com/in/devyani-arya-4a8500210/details/certifications/" target="_blank" rel="noopener noreferrer" class="underline decoration-cyan-500/35 underline-offset-4 hover:text-cyan-700 dark:hover:text-cyan-300">Oracle Database Management Foundations Associate \u2197</a></li>' +
      '</ul></div></div>' +
      '</section>',

    connect:
      '<section class="flex min-h-0 flex-1 flex-col">' +
      '<p class="font-mono text-[0.6rem] uppercase tracking-[0.35em] text-rose-600 dark:text-magenta-400">VIII \u00b7 Connect</p>' +
      '<h2 class="mt-4 font-display text-3xl font-medium italic text-inklight dark:text-vellum sm:text-4xl md:text-5xl">Let\u2019s connect</h2>' +
      '<p class="mt-4 max-w-2xl text-sm text-stone-600 dark:text-[#EAE0D5] sm:mt-6 sm:text-base">I build production healthcare AI, real-time voice platforms, and backend data systems. Open to engineering roles and technical conversations\u2014reach out directly.</p>' +
      '<form id="workForm" class="mt-6 max-w-lg space-y-4 sm:mt-8 sm:space-y-5">' +
      '<input type="hidden" name="access_key" value="2e6951be-fc65-443a-b2b1-e1c6478b0bdd" />' +
      '<input type="hidden" name="subject" value="Portfolio Inquiry" />' +
      '<input type="hidden" name="from_name" value="Portfolio Contact Form" />' +
      '<div class="hidden"><input type="checkbox" name="botcheck" /></div>' +
      '<div><label class="font-mono text-[0.55rem] uppercase tracking-wider text-stone-500 dark:text-[#C8BDB4]" for="wfName">Name</label><input id="wfName" name="name" type="text" required class="mt-2 w-full rounded-xl border border-stone-200/90 bg-white px-4 py-3 text-inklight placeholder:text-stone-400 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 dark:border-white/15 dark:bg-void/70 dark:text-vellum dark:placeholder:text-[#C8BDB4]/50" placeholder="Your name" /></div>' +
      '<div><label class="font-mono text-[0.55rem] uppercase tracking-wider text-stone-500 dark:text-[#C8BDB4]" for="wfEmail">Email</label><input id="wfEmail" name="email" type="email" required class="mt-2 w-full rounded-xl border border-stone-200/90 bg-white px-4 py-3 text-inklight focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 dark:border-white/15 dark:bg-void/70 dark:text-vellum" placeholder="you@domain.com" /></div>' +
      '<div><label class="font-mono text-[0.55rem] uppercase tracking-wider text-stone-500 dark:text-[#C8BDB4]" for="wfMsg">Message</label><textarea id="wfMsg" name="message" rows="4" required class="mt-2 w-full resize-none rounded-xl border border-stone-200/90 bg-white px-4 py-3 text-inklight focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 dark:border-white/15 dark:bg-void/70 dark:text-vellum" placeholder="Role, timeline, what you are building\u2026"></textarea></div>' +
      '<button type="submit" id="wfSubmit" class="magnetic min-h-[44px] w-full rounded-full border border-stone-900 bg-stone-900 py-3 font-mono text-xs uppercase tracking-[0.2em] text-cream transition hover:bg-stone-800 dark:border-cyan-400/50 dark:bg-cyan-500/20 dark:text-cyan-300 dark:hover:bg-cyan-500/30">Send inquiry</button>' +
      '<p id="wfStatus" class="mt-3 px-4 py-2 font-mono text-xs flex items-center gap-2" style="display:none;opacity:0;transition:opacity 0.4s ease"></p>' +
      '</form>' +
      '<div class="mt-6 flex flex-wrap items-center gap-3 border-t border-stone-200/80 pt-6 sm:mt-8 sm:pt-8 dark:border-white/12">' +
      '<a href="mailto:devyaniarya77@gmail.com" class="flex h-11 w-11 items-center justify-center rounded-full border border-stone-200/80 bg-white/90 text-stone-700 transition hover:border-cyan-500/35 hover:text-cyan-700 dark:border-white/15 dark:bg-ink/80 dark:text-[#EAE0D5] dark:hover:border-cyan-400/50 dark:hover:text-cyan-300" aria-label="Email"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></a>' +
      '<a href="https://github.com/devyani08" target="_blank" rel="noopener noreferrer" class="flex h-11 w-11 items-center justify-center rounded-full border border-stone-200/80 bg-white/90 text-stone-700 transition hover:border-cyan-500/35 hover:text-cyan-700 dark:border-white/15 dark:bg-ink/80 dark:text-[#EAE0D5] dark:hover:border-cyan-400/50 dark:hover:text-cyan-300" aria-label="GitHub"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5A11.5 11.5 0 0 0 .5 12.2c0 5.2 3.3 9.6 8 11.2.6.1.8-.2.8-.6v-2.1c-3.3.8-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1-.7.1-.7.1-.7 1.1.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.4-5.5-6 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2 1-.3 2-.4 3-.4s2 .1 3 .4c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.3 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6a11.5 11.5 0 0 0 8-11.2A11.5 11.5 0 0 0 12 .5z"/></svg></a>' +
      '<a href="https://linkedin.com/in/devyani-arya-4a8500210/" target="_blank" rel="noopener noreferrer" class="flex h-11 w-11 items-center justify-center rounded-full border border-stone-200/80 bg-white/90 text-stone-700 transition hover:border-cyan-500/35 hover:text-cyan-700 dark:border-white/15 dark:bg-ink/80 dark:text-[#EAE0D5] dark:hover:border-cyan-400/50 dark:hover:text-cyan-300" aria-label="LinkedIn"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45H16.9v-5.57c0-1.33 0-3.04-1.85-3.04s-2.14 1.45-2.14 2.94v5.67H9.36V9h3.4v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43A2.06 2.06 0 1 1 5.34 3.3a2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg></a>' +
      '<a href="https://x.com/TheCorruptFile" target="_blank" rel="noopener noreferrer" class="flex h-11 w-11 items-center justify-center rounded-full border border-stone-200/80 bg-white/90 text-stone-700 transition hover:border-cyan-500/35 hover:text-cyan-700 dark:border-white/15 dark:bg-ink/80 dark:text-[#EAE0D5] dark:hover:border-cyan-400/50 dark:hover:text-cyan-300" aria-label="X / Twitter"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></a>' +
      '</div></section>',

    colophon:
      '<section class="flex min-h-[40vh] flex-col justify-end">' +
      '<p class="font-mono text-[0.6rem] uppercase tracking-[0.35em] text-stone-500 dark:text-magenta-400">IX \u00b7 Colophon</p>' +
      '<p class="mt-4 font-mono text-[0.65rem] uppercase tracking-[0.45em] text-cyan-700 dark:text-cyan-400">Printed in the Neural Cloud</p>' +
      '<p class="mt-6 text-sm text-stone-600 dark:text-[#EAE0D5]">Bengaluru \u00b7 India</p>' +
      '<p class="mt-8 font-mono text-[0.55rem] text-stone-400 dark:text-[#C8BDB4]">\u00a9 2026 Devyani Arya</p>' +
      '</section>'
  };

  var LOBEHUB_CDN = 'https://cdn.jsdelivr.net/npm/@lobehub/icons-static-png@latest/dark';
  var NODE_ICON_1 = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80' fill='none' stroke='%23E5BD76' stroke-width='3'%3E%3Ccircle cx='24' cy='24' r='12'/%3E%3Ccircle cx='56' cy='56' r='12'/%3E%3Cline x1='33' y1='33' x2='47' y2='47'/%3E%3C/svg%3E";
  var NODE_ICON_2 = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80' fill='none' stroke='%235ED3E8' stroke-width='3'%3E%3Ccircle cx='20' cy='40' r='12'/%3E%3Ccircle cx='60' cy='40' r='16'/%3E%3Cline x1='32' y1='40' x2='44' y2='40'/%3E%3C/svg%3E";
  var GLOBE_SKILLS = [
    { name: 'Python', slug: 'python', color: '#3776AB' },
    { name: 'Go', slug: 'go', color: '#00ADD8' },
    { name: 'FastAPI', slug: 'fastapi', color: '#009688' },
    { name: 'LiveKit', slug: '', color: '#5ED3E8', iconUrl: NODE_ICON_2 },
    { name: 'WebRTC', slug: 'webrtc', color: '#E5BD76' },
    { name: 'PyTorch', slug: 'pytorch', color: '#EE4C2C' },
    { name: 'Gemini', slug: 'googlegemini', color: '#4285F4' },
    { name: 'Milvus', slug: 'milvus', color: '#00B8A9' },
    { name: 'FAISS', slug: '', color: '#5ED3E8', iconUrl: NODE_ICON_1 },
    { name: 'Redis', slug: 'redis', color: '#DC382D' },
    { name: 'MongoDB', slug: 'mongodb', color: '#47A248' },
    { name: 'Docker', slug: 'docker', color: '#2496ED' },
    { name: 'AWS', slug: 'aws', color: '#FF9900', iconUrl: LOBEHUB_CDN + '/aws.png' },
    { name: 'Git', slug: 'git', color: '#F05032' },
    { name: 'RAG / LLM', slug: '', color: '#E5BD76', iconUrl: NODE_ICON_1 },
    { name: 'FHIR / HL7', slug: '', color: '#5ED3E8', iconUrl: NODE_ICON_2 }
  ];

  var stack = document.getElementById('stack');
  var allChapters = document.getElementById('allChapters');
  var tpl = document.getElementById('tPage');
  var ribbon = document.getElementById('ribbon');
  var pgLabel = document.getElementById('pgLabel');
  var skillsThree = { scene: null, renderer: null, camera: null, planets: [], globe: null, anim: 0, ro: null, active: false };
  var skillsViewMode = 'globe';
  var githubLoaded = false;
  var flipAudioPool = [];

  function releaseFlipLock() {
    isFlipping = false;
    flipLockAt = 0;
    if (flipWatchdog) {
      clearTimeout(flipWatchdog);
      flipWatchdog = 0;
    }
  }

  function build() {
    PAGES.forEach(function (p, i) {
      var frag = tpl.content.cloneNode(true);
      var sheet = frag.querySelector('.page-sheet');
      sheet.dataset.i = String(i);
      sheet.style.zIndex = String(20 + i);
      frag.querySelector('.page-inner').innerHTML = CONTENT[p.id];
      stack.appendChild(frag);
      if (allChapters) {
        var wrap = document.createElement('div');
        wrap.id = 'scan-' + p.id;
        wrap.className = 'border-b border-stone-200/50 pb-10 dark:border-white/10';
        wrap.innerHTML = CONTENT[p.id];
        allChapters.appendChild(wrap);
      }
    });
    PAGES.forEach(function (p, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'flex min-h-[40px] w-full items-baseline justify-between gap-2 rounded-md px-2 py-2 text-left text-stone-600 transition hover:bg-stone-200/60 hover:text-cyan-800 dark:text-vellum/70 dark:hover:bg-white/5 dark:hover:text-cyan-200';
      b.innerHTML = '<span>' + p.label + '</span><span class="tabular-nums text-cyan-700 dark:text-cyan-400/80">' + p.roman + '</span>';
      b.addEventListener('click', function () {
        if (window.matchMedia('(max-width: 767px)').matches) {
          var target = document.getElementById('scan-' + p.id);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          go(i);
        }
        closeToc();
      });
      document.getElementById('tocNav').appendChild(b);
    });
    stack.querySelectorAll('.skills-view-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        skillsViewMode = btn.getAttribute('data-skills-view') || 'globe';
        var globeView = stack.querySelector('#skillsGlobeView');
        var ledgerView = stack.querySelector('#skillsLedgerView');
        stack.querySelectorAll('.skills-view-btn').forEach(function (b) {
          var on = b.getAttribute('data-skills-view') === skillsViewMode;
          b.className = on
            ? 'skills-view-btn rounded-full bg-stone-900 px-3.5 py-1.5 text-cream transition dark:bg-cyan-500/25 dark:text-cyan-200'
            : 'skills-view-btn rounded-full px-3.5 py-1.5 text-stone-600 transition hover:text-inklight dark:text-vellum/65 dark:hover:text-vellum';
        });
        if (globeView && ledgerView) {
          if (skillsViewMode === 'index') {
            globeView.classList.remove('md:block');
            globeView.classList.add('hidden');
            ledgerView.classList.remove('md:hidden');
            ledgerView.classList.add('block');
            if (skillsThree.stop) skillsThree.stop();
          } else {
            globeView.classList.add('md:block');
            ledgerView.classList.add('md:hidden');
            ledgerView.classList.remove('block');
            if (skillsThree.start) skillsThree.start();
          }
        }
      });
    });
    var wf = document.getElementById('workForm');
    if (wf) {
      wf.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = document.getElementById('wfSubmit');
        var status = document.getElementById('wfStatus');
        if (!btn || !status) return;

        btn.disabled = true;
        btn.textContent = 'Sending...';
        status.style.display = 'none';
        status.style.opacity = '0';

        function showStatus(html, borderClass) {
          status.innerHTML = html;
          status.className = 'mt-3 px-4 py-2 font-mono text-xs flex items-center gap-2 ' + borderClass;
          status.style.display = 'flex';
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { status.style.opacity = '1'; });
          });
          setTimeout(function () {
            status.style.opacity = '0';
            setTimeout(function () { status.style.display = 'none'; }, 400);
          }, 3000);
        }

        var formData = new FormData(wf);

        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        })
          .then(function (r) { return r.json(); })
          .then(function (data) {
            if (data.success) {
              showStatus(
                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>' +
                '<span>Message sent, thank you!</span>',
                'text-cyan-700 dark:text-cyan-300'
              );
              wf.reset();
            } else {
              throw new Error(data.message || 'Submission failed');
            }
          })
          .catch(function () {
            showStatus(
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>' +
              '<span>Something went wrong. Please try again or email directly.</span>',
              'text-rose-700 dark:text-rose-300'
            );
          })
          .finally(function () {
            btn.disabled = false;
            btn.textContent = 'Send inquiry';
          });
      });
    }
  }

  function sheets() { return stack.querySelectorAll('.page-sheet'); }

  function layout() {
    sheets().forEach(function (el, i) {
      el.style.position = 'absolute';
      el.style.inset = '0';
      var on = i === idx;
      el.style.transform = on ? 'rotateY(0deg) translateZ(0)' : i < idx ? 'rotateY(-92deg) translateZ(-20px)' : 'rotateY(92deg) translateZ(-20px)';
      el.style.opacity = on ? '1' : '0';
      el.style.pointerEvents = on ? 'auto' : 'none';
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }

  function wrap(n) {
    var L = PAGES.length;
    if (n < 0) return L - 1;
    if (n >= L) return 0;
    return n;
  }

  function ensureFlipAudio() {
    if (flipAudioPool.length) return;
    for (var i = 0; i < 3; i++) {
      var a = new Audio('./page-flip.mp3');
      a.preload = 'auto';
      a.volume = 0.5;
      flipAudioPool.push(a);
    }
  }

  function playFlipSound() {
    if (reduced || !soundOn) return;
    try {
      ensureFlipAudio();
      var a = flipAudioPool.find(function (el) { return el.paused || el.ended; }) || flipAudioPool[0];
      a.currentTime = 0;
      a.play();
    } catch (e) {}
  }

  function buildPath(from, to) {
    var L = PAGES.length;
    var fwd = (to - from + L) % L;
    var back = (from - to + L) % L;
    var steps = [];
    var cur = from;
    if (fwd <= back) {
      while (cur !== to) {
        var next = (cur + 1) % L;
        steps.push({ from: cur, to: next });
        cur = next;
      }
    } else {
      while (cur !== to) {
        var prev = (cur - 1 + L) % L;
        steps.push({ from: cur, to: prev });
        cur = prev;
      }
    }
    return steps;
  }

  function flipDir(from, to) {
    var L = PAGES.length;
    return to === (from + 1) % L ? 1 : -1;
  }

  function runFlipSteps(steps, i, speed) {
    var S = sheets();
    var pace = speed || { out: 0.58, inn: 0.72, finalOut: 0.58, finalInn: 0.72 };
    if (i >= steps.length) {
      syncRest();
      if (S[idx]) S[idx].style.pointerEvents = 'auto';
      updateUi();
      setDynamicPageActive();
      releaseFlipLock();
      return;
    }
    var step = steps[i];
    var from = step.from;
    var to = step.to;
    var isLast = i === steps.length - 1;
    if (idx !== from) {
      idx = from;
      layout();
    }
    var outEl = S[from];
    var inEl = S[to];
    if (!outEl || !inEl) {
      idx = to;
      layout();
      runFlipSteps(steps, i + 1, pace);
      return;
    }
    var dir = flipDir(from, to);
    try {
      playFlipSound();
      inEl.style.pointerEvents = 'none';
      if (!window.gsap) {
        idx = to;
        layout();
        runFlipSteps(steps, i + 1, pace);
        return;
      }
      gsap.timeline({
        onComplete: function () {
          idx = to;
          syncRest();
          if (isLast) {
            inEl.style.pointerEvents = 'auto';
            updateUi();
            setDynamicPageActive();
            releaseFlipLock();
          } else {
            runFlipSteps(steps, i + 1, pace);
          }
        }
      })
        .to(outEl, { duration: isLast ? pace.finalOut : pace.out, rotateY: dir * -88, opacity: 0.08, ease: 'power2.in', filter: 'brightness(0.65)' })
        .set(outEl, { rotateY: dir * -92, opacity: 0 })
        .add(function () { outEl.style.pointerEvents = 'none'; })
        .fromTo(inEl, { rotateY: dir * 88, opacity: 0, filter: 'brightness(1.08)' }, { duration: isLast ? pace.finalInn : pace.inn, rotateY: 0, opacity: 1, filter: 'brightness(1)', ease: 'power3.out' });
    } catch (err) {
      idx = to;
      layout();
      updateUi();
      setDynamicPageActive();
      releaseFlipLock();
    }
  }

  function go(n) {
    if (isFlipping && Date.now() - flipLockAt < 2200) return;
    if (isFlipping && Date.now() - flipLockAt >= 2200) releaseFlipLock();
    var target = wrap(n);
    if (target === idx) return;
    var steps = buildPath(idx, target);
    if (!steps.length) return;
    isFlipping = true;
    flipLockAt = Date.now();
    if (reduced || !window.gsap) {
      idx = target;
      playFlipSound();
      layout();
      updateUi();
      setDynamicPageActive();
      releaseFlipLock();
      return;
    }
    var jump = steps.length;
    var pace;
    if (jump >= 3) {
      pace = {
        out: 0.12,
        inn: 0.16,
        finalOut: 0.2,
        finalInn: 0.28
      };
    } else if (jump === 2) {
      pace = {
        out: 0.28,
        inn: 0.34,
        finalOut: 0.34,
        finalInn: 0.42
      };
    } else {
      pace = {
        out: 0.58,
        inn: 0.72,
        finalOut: 0.58,
        finalInn: 0.72
      };
    }
    var expectedMs = Math.ceil((((jump - 1) * (pace.out + pace.inn)) + (pace.finalOut + pace.finalInn)) * 1000) + 900;
    flipWatchdog = setTimeout(function () {
      releaseFlipLock();
    }, Math.max(2200, expectedMs));
    sheets().forEach(function (el) { el.style.pointerEvents = 'none'; });
    runFlipSteps(steps, 0, pace);
  }

  function syncRest() {
    if (!window.gsap) return;
    sheets().forEach(function (el, i) {
      if (i === idx) return;
      gsap.set(el, { rotateY: i < idx ? -92 : 92, opacity: 0 });
      el.style.pointerEvents = 'none';
    });
  }

  function updateUi() {
    ribbon.style.height = ((idx + 1) / PAGES.length) * 100 + '%';
    pgLabel.textContent = PAGES[idx].label;
    document.title = PAGES[idx].label + ' \u2014 Devyani Arya';
  }

  function initNetCanvas() {
    var c = document.getElementById('netCanvas');
    if (!c || reduced) return;
    var ctx = c.getContext('2d');
    var w, h, nodes = [], time = 0;
    var COUNT = Math.min(70, Math.floor(innerWidth / 18));
    var CONN = 180;
    function size() {
      w = c.width = innerWidth;
      h = c.height = innerHeight;
      if (nodes.length) return;
      for (var i = 0; i < COUNT; i++) {
        nodes.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: 1.2 + Math.random() * 1.5,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    size();
    addEventListener('resize', function () { w = c.width = innerWidth; h = c.height = innerHeight; });
    function loop() {
      time += 0.012;
      ctx.clearRect(0, 0, w, h);
      var light = document.documentElement.getAttribute('data-theme') === 'light';
      nodes.forEach(function (n) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;
      });
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < CONN) {
            var a = (1 - d / CONN) * (light ? 0.18 : 0.14);
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = light
              ? 'rgba(78,95,105,' + a + ')'
              : 'rgba(194,160,107,' + a + ')';
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
      for (var k = 0; k < nodes.length; k++) {
        var nd = nodes[k];
        var pulse = 0.5 + 0.5 * Math.sin(time * 1.8 + nd.phase);
        var radius = nd.r * (0.6 + 0.4 * pulse);
        if (light) {
          ctx.fillStyle = 'rgba(78,95,105,' + (0.35 * pulse) + ')';
          ctx.shadowColor = 'rgba(78,95,105,0.2)';
          ctx.shadowBlur = 4;
        } else {
          ctx.fillStyle = 'rgba(194,160,107,' + (0.5 * pulse) + ')';
          ctx.shadowColor = 'rgba(194,160,107,0.4)';
          ctx.shadowBlur = 8;
        }
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  function initFloatCanvas() {
    var c = document.getElementById('floatCanvas');
    if (!c || reduced) return;
    var ctx = c.getContext('2d');
    var w, h, orbs = [], time = 0;
    var ORB_COUNT = Math.min(30, Math.floor(innerWidth / 50));
    function size() {
      w = c.width = innerWidth;
      h = c.height = innerHeight;
      if (orbs.length) return;
      for (var i = 0; i < ORB_COUNT; i++) {
        orbs.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.15,
          vy: -0.08 - Math.random() * 0.18,
          r: 2 + Math.random() * 4,
          phase: Math.random() * Math.PI * 2,
          drift: 0.3 + Math.random() * 0.7
        });
      }
    }
    size();
    addEventListener('resize', function () { w = c.width = innerWidth; h = c.height = innerHeight; });
    function loop() {
      time += 0.008;
      ctx.clearRect(0, 0, w, h);
      var light = document.documentElement.getAttribute('data-theme') === 'light';
      for (var i = 0; i < orbs.length; i++) {
        var o = orbs[i];
        o.x += o.vx + Math.sin(time * 0.7 + o.phase) * o.drift * 0.15;
        o.y += o.vy;
        if (o.y < -30) { o.y = h + 30; o.x = Math.random() * w; }
        if (o.x < -30) o.x = w + 30;
        if (o.x > w + 30) o.x = -30;
        var pulse = 0.4 + 0.6 * Math.sin(time * 1.2 + o.phase);
        var r = o.r * (0.7 + 0.3 * pulse);
        var grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, r * 3);
        if (light) {
          grad.addColorStop(0, 'rgba(78,95,105,' + (0.2 * pulse) + ')');
          grad.addColorStop(0.5, 'rgba(95,114,126,' + (0.08 * pulse) + ')');
          grad.addColorStop(1, 'rgba(95,114,126,0)');
        } else {
          grad.addColorStop(0, 'rgba(194,160,107,' + (0.35 * pulse) + ')');
          grad.addColorStop(0.5, 'rgba(111,131,142,' + (0.14 * pulse) + ')');
          grad.addColorStop(1, 'rgba(194,160,107,0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, r * 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = light
          ? 'rgba(78,95,105,' + (0.4 * pulse) + ')'
          : 'rgba(241,234,226,' + (0.55 * pulse) + ')';
        ctx.beginPath();
        ctx.arc(o.x, o.y, r * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  function ambientLines() {
    if (reduced) return;
    var host = document.getElementById('ambient');
    var lines = [
      'retrieve(q) \u2192 embed \u00b7 corpus', 'P(y|x) \u221d exp(\u2212L)',
      'FHIR :: Patient', 'loss = \u2212\u03a3 y log \u0177',
      'embed \u2192 index \u2192 retrieve', '\u2207\u03b8 L(\u03b8)',
      'attention(Q,K,V)', 'f(x) = Wx + b'
    ];
    for (var i = 0; i < 8; i++) {
      var p = document.createElement('div');
      p.className = 'ambient-line';
      p.textContent = lines[i % lines.length];
      p.style.left = Math.random() * 80 + '%';
      p.style.top = Math.random() * 85 + '%';
      p.style.animationDelay = (i * 3.5) + 's';
      p.style.animationDuration = (22 + Math.random() * 14) + 's';
      host.appendChild(p);
    }
  }

  function magneticInit() {
    if (reduced) return;
    document.querySelectorAll('.magnetic').forEach(function (btn) {
      if (btn.dataset.magBound) return;
      btn.dataset.magBound = '1';
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.1) + 'px)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    });
  }

  function initSkillsThree() {
    var canvas = document.getElementById('skillsCanvas');
    if (!canvas || !window.THREE || reduced) return;
    if (skillsThree.cleanup) skillsThree.cleanup();
    var container = canvas.parentElement;
    if (!container) return;
    var tip = document.getElementById('skillTooltip');
    if (tip) {
      tip.classList.remove('vis');
      tip.hidden = true;
    }
    var mode = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    var theme = mode === 'light'
      ? {
        sphere1: '#3D342C',
        sphere2: '#434E57',
        sphere3: '#54493F',
        glow1: [0.94, 0.89, 0.82],
        glow2: [0.83, 0.87, 0.90],
        ring1: '#2E2A24',
        ring2: '#38434B',
        ring3: '#4A4138',
        ringOpacity: [0.22, 0.18, 0.14],
        particles: ['#4A4138', '#49535D', '#5A5148', '#6D5F54', '#231B17'],
        label: '#231B17',
        spriteBlend: THREE.NormalBlending,
        particleBlend: THREE.NormalBlending
      }
      : {
        sphere1: '#E5BD76',
        sphere2: '#5ED3E8',
        sphere3: '#E5BD76',
        glow1: [0.18, 0.12, 0.30],
        glow2: [0.06, 0.24, 0.32],
        ring1: '#E5BD76',
        ring2: '#5ED3E8',
        ring3: '#E5BD76',
        ringOpacity: [0.24, 0.18, 0.14],
        particles: ['#E5BD76', '#5ED3E8', '#F7F1E8', '#8CE8F5', '#FFFBF5'],
        label: '#F7F1E8',
        spriteBlend: THREE.AdditiveBlending,
        particleBlend: THREE.AdditiveBlending
      };

    var W = container.clientWidth;
    var H = container.clientHeight || 550;
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(45, W / H, 1, 1000);
    camera.position.z = 300;

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(W, H, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    var group = new THREE.Group();
    scene.add(group);

    var sphereGeo = new THREE.IcosahedronGeometry(90, 2);
    var sphereMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color(theme.sphere1) },
        uColor2: { value: new THREE.Color(theme.sphere2) },
        uColor3: { value: new THREE.Color(theme.sphere3) }
      },
      vertexShader: 'varying vec3 vPosition; void main() { vPosition = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uTime; uniform vec3 uColor1; uniform vec3 uColor2; uniform vec3 uColor3; varying vec3 vPosition; void main() { float t = sin(uTime * 0.5 + vPosition.y * 0.02) * 0.5 + 0.5; vec3 color = mix(uColor1, uColor2, t); color = mix(color, uColor3, sin(uTime * 0.3 + vPosition.x * 0.015) * 0.5 + 0.5); gl_FragColor = vec4(color, 0.15); }',
      wireframe: true,
      transparent: true,
      depthWrite: false
    });
    group.add(new THREE.Mesh(sphereGeo, sphereMat));

    var glowGeo = new THREE.SphereGeometry(60, 32, 32);
    var glowMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uGlow1: { value: new THREE.Vector3(theme.glow1[0], theme.glow1[1], theme.glow1[2]) },
        uGlow2: { value: new THREE.Vector3(theme.glow2[0], theme.glow2[1], theme.glow2[2]) }
      },
      vertexShader: 'varying vec3 vNormal; void main() { vNormal = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uTime; uniform vec3 uGlow1; uniform vec3 uGlow2; varying vec3 vNormal; void main() { float intensity = pow(0.85 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 4.0); vec3 color = mix(uGlow1, uGlow2, sin(uTime * 0.4) * 0.5 + 0.5); gl_FragColor = vec4(color, intensity * 0.12); }',
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide
    });
    group.add(new THREE.Mesh(glowGeo, glowMat));

    function addRing(radius, rotX, rotY, color, opacity) {
      var ringGeo = new THREE.TorusGeometry(radius, 0.3, 8, 120);
      var ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: opacity });
      var ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = rotX;
      ring.rotation.y = rotY;
      group.add(ring);
      return ring;
    }
    var ring1 = addRing(105, Math.PI / 2, 0, theme.ring1, theme.ringOpacity[0]);
    var ring2 = addRing(108, Math.PI / 3, Math.PI / 6, theme.ring2, theme.ringOpacity[1]);
    var ring3 = addRing(102, -Math.PI / 4, Math.PI / 3, theme.ring3, theme.ringOpacity[2]);

    var particleCount = 200;
    var particleGeo = new THREE.BufferGeometry();
    var particlePositions = new Float32Array(particleCount * 3);
    var particleColors = new Float32Array(particleCount * 3);
    var palette = theme.particles.map(function (hex) { return new THREE.Color(hex); });
    for (var i = 0; i < particleCount; i++) {
      var phi = Math.random() * Math.PI * 2;
      var theta = Math.random() * Math.PI;
      var r = 80 + Math.random() * 80;
      particlePositions[i * 3] = r * Math.sin(theta) * Math.cos(phi);
      particlePositions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      particlePositions[i * 3 + 2] = r * Math.cos(theta);
      var c = palette[Math.floor(Math.random() * palette.length)];
      particleColors[i * 3] = c.r;
      particleColors[i * 3 + 1] = c.g;
      particleColors[i * 3 + 2] = c.b;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
    var particleMat = new THREE.PointsMaterial({
      size: 1.5,
      transparent: true,
      opacity: 0.6,
      vertexColors: true,
      depthWrite: false,
      blending: theme.particleBlend
    });
    var particles = new THREE.Points(particleGeo, particleMat);
    group.add(particles);

    var N = GLOBE_SKILLS.length;
    var RADIUS = 100;
    var goldenAngle = Math.PI * (3 - Math.sqrt(5));
    var positions = GLOBE_SKILLS.map(function (_, iPos) {
      var y = 1 - (iPos / (N - 1)) * 2;
      var rr = Math.sqrt(1 - y * y);
      var theta = goldenAngle * iPos;
      return new THREE.Vector3(
        Math.cos(theta) * rr * RADIUS,
        y * RADIUS,
        Math.sin(theta) * rr * RADIUS
      );
    });

    function createSprite(skill, pos) {
      var size = 160;
      var c = document.createElement('canvas');
      c.width = size;
      c.height = size + 32;
      var ctx = c.getContext('2d');
      var texture = new THREE.CanvasTexture(c);
      var mat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        blending: theme.spriteBlend
      });
      var sprite = new THREE.Sprite(mat);
      sprite.position.copy(pos);
      sprite.scale.set(32, 38.4, 1);
      group.add(sprite);

      function renderLabel() {
        var f = 18;
        ctx.font = '600 ' + f + 'px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
        while (ctx.measureText(skill.name).width > size && f > 12) {
          f--;
          ctx.font = '600 ' + f + 'px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
        }
        ctx.fillStyle = theme.label;
        ctx.textAlign = 'center';
        ctx.fillText(skill.name, size / 2, size + 16);
      }

      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        ctx.drawImage(img, (size - 80) / 2, 8, 80, 80);
        renderLabel();
        texture.needsUpdate = true;
      };
      img.onerror = function () {
        ctx.fillStyle = skill.color;
        ctx.font = 'bold 48px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(skill.name.charAt(0), size / 2, size / 2 + 16);
        renderLabel();
        texture.needsUpdate = true;
      };
      img.src = skill.iconUrl || 'https://cdn.simpleicons.org/' + skill.slug + '/' + skill.color.replace('#', '');
    }

    GLOBE_SKILLS.forEach(function (skill, idxSkill) { createSprite(skill, positions[idxSkill]); });

    var isDragging = false;
    var prevMouse = { x: 0, y: 0 };
    var rotVelocity = { x: 0.003, y: 0.005 };
    var onPointerDown = function (e) {
      isDragging = true;
      prevMouse = { x: e.clientX, y: e.clientY };
      canvas.style.cursor = 'grabbing';
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    var onPointerMove = function (e) {
      if (!isDragging) return;
      var dx = e.clientX - prevMouse.x;
      var dy = e.clientY - prevMouse.y;
      rotVelocity.y = dx * 0.002;
      rotVelocity.x = dy * 0.002;
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    var onPointerUp = function () {
      isDragging = false;
      canvas.style.cursor = 'grab';
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.style.cursor = 'grab';

    var clock = new THREE.Clock();
    function tick() {
      if (!skillsThree.active) return;
      skillsThree.anim = requestAnimationFrame(tick);
      var elapsed = clock.getElapsedTime();
      sphereMat.uniforms.uTime.value = elapsed;
      glowMat.uniforms.uTime.value = elapsed;
      if (mode === 'light') {
        ring1.material.color.setHSL((elapsed * 0.03 + 0.09) % 1, 0.42, 0.32);
        ring2.material.color.setHSL((elapsed * 0.03 + 0.22) % 1, 0.44, 0.34);
        ring3.material.color.setHSL((elapsed * 0.03 + 0.35) % 1, 0.44, 0.36);
        particleMat.opacity = 0.3 + Math.sin(elapsed * 1.5) * 0.1;
      } else {
        ring1.material.color.setHSL((elapsed * 0.05) % 1, 0.7, 0.6);
        ring2.material.color.setHSL((elapsed * 0.05 + 0.33) % 1, 0.7, 0.6);
        ring3.material.color.setHSL((elapsed * 0.05 + 0.66) % 1, 0.7, 0.6);
        particleMat.opacity = 0.4 + Math.sin(elapsed * 1.5) * 0.2;
      }
      if (!isDragging) {
        rotVelocity.x += (0.001 - rotVelocity.x) * 0.02;
        rotVelocity.y += (0.003 - rotVelocity.y) * 0.02;
      }
      group.rotation.x += rotVelocity.x;
      group.rotation.y += rotVelocity.y;
      group.children.forEach(function (child) {
        if (child.isSprite) {
          var worldPos = new THREE.Vector3();
          child.getWorldPosition(worldPos);
          var dist = worldPos.distanceTo(camera.position);
          var scale = THREE.MathUtils.mapLinear(dist, 200, 400, 1.1, 0.6);
          child.material.opacity = THREE.MathUtils.mapLinear(dist, 200, 400, 1, 0.3);
          child.scale.set(28 * scale, 32 * scale, 1);
        }
      });
      renderer.render(scene, camera);
    }

    function resize() {
      var w = container.clientWidth;
      var h = container.clientHeight || 550;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }

    skillsThree.scene = scene;
    skillsThree.camera = camera;
    skillsThree.renderer = renderer;
    skillsThree.globe = group;
    skillsThree.ro = new ResizeObserver(resize);
    skillsThree.ro.observe(container);
    skillsThree.cleanup = function () {
      skillsThree.active = false;
      if (skillsThree.anim) cancelAnimationFrame(skillsThree.anim);
      if (skillsThree.ro) skillsThree.ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (renderer) renderer.dispose();
    };
    resize();

    function start() {
      if (skillsThree.anim) cancelAnimationFrame(skillsThree.anim);
      skillsThree.active = true;
      tick();
    }
    function stop() {
      skillsThree.active = false;
      if (skillsThree.anim) cancelAnimationFrame(skillsThree.anim);
    }
    skillsThree.start = start;
    skillsThree.stop = stop;
  }

  function initGithubContributions() {
    if (githubLoaded) return;
    var container = document.getElementById('github-graph');
    var totalEl = document.getElementById('github-total');
    if (!container || !totalEl) return;
    githubLoaded = true;
    fetch('https://github-contributions-api.jogruber.de/v4/devyani089')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var points = Array.isArray(data.contributions) ? data.contributions : [];
        if (!points.length) throw new Error('no-data');
        var yearsEl = document.getElementById('github-years');
        var byYear = {};
        points.forEach(function (p) {
          var y = String(p.date).slice(0, 4);
          if (!byYear[y]) byYear[y] = [];
          byYear[y].push(p);
        });
        var years = Object.keys(byYear).sort(function (a, b) { return Number(b) - Number(a); });
        if (!years.length) throw new Error('no-year-data');
        var nowYear = String(new Date().getFullYear());
        var activeYear = byYear[nowYear] ? nowYear : years[0];

        function paintYearButtons() {
          if (!yearsEl) return;
          Array.prototype.forEach.call(yearsEl.querySelectorAll('button[data-year]'), function (btn) {
            var on = btn.getAttribute('data-year') === activeYear;
            btn.style.cssText = on
              ? 'border-color:var(--gh-tile-4);background:var(--gh-tile-4);color:var(--theme-bg);'
              : 'border-color:var(--border-subtle);background:transparent;color:var(--text-muted);';
          });
        }

        function renderYear(yearKey) {
          var tileData = (byYear[yearKey] || []).slice().sort(function (a, b) {
            return new Date(a.date) - new Date(b.date);
          });
          if (!tileData.length) return;
          var total = tileData.reduce(function (sum, p) { return sum + (Number(p.count) || 0); }, 0);
          var isMobile = window.innerWidth < 768;
          if (isMobile && tileData.length > 112) {
            tileData = tileData.slice(-112);
            totalEl.innerHTML = '<strong>' + total.toLocaleString() + '</strong> contributions in ' + yearKey + ' (showing recent 16 weeks)';
          } else {
            totalEl.innerHTML = '<strong>' + total.toLocaleString() + '</strong> contributions in ' + yearKey;
          }

          var first = new Date(tileData[0].date + 'T00:00:00Z');
          var padding = first.getUTCDay();
          var totalCols = Math.ceil((padding + tileData.length) / 7);
          var maxW = Math.max(container.clientWidth - 8, 220);
          var gap = isMobile ? 3 : (maxW < 420 ? 1.5 : 3);
          var cell = isMobile ? 14 : (maxW - (totalCols - 1) * gap) / totalCols;
          if (!isMobile && cell < 2) {
            gap = 1;
            cell = (maxW - (totalCols - 1) * gap) / totalCols;
          }
          cell = Number(Math.max(1, cell).toFixed(2));

          var monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          var monthStarts = [];
          var cur = -1;
          tileData.forEach(function (p, i) {
            var m = parseInt(p.date.slice(5, 7), 10) - 1;
            if (m !== cur) {
              cur = m;
              monthStarts.push({ name: monthNames[m], col: Math.floor((i + padding) / 7) });
            }
          });

          var labels = document.createElement('div');
          labels.style.cssText = 'display:grid;grid-template-columns:repeat(' + totalCols + ',' + cell + 'px);gap:' + gap + 'px;margin-bottom:6px;font-family:"IBM Plex Mono",monospace;font-size:0.62rem;color:var(--text-muted);';
          for (var c = 0; c < totalCols; c++) {
            var lab = document.createElement('div');
            var entry = monthStarts.find(function (m) { return m.col === c; });
            if (entry) lab.textContent = entry.name;
            labels.appendChild(lab);
          }

          var grid = document.createElement('div');
          grid.style.cssText = 'display:grid;grid-template-rows:repeat(7,' + cell + 'px);grid-template-columns:repeat(' + totalCols + ',' + cell + 'px);grid-auto-flow:column;gap:' + gap + 'px;';
          for (var pi = 0; pi < padding; pi++) grid.appendChild(document.createElement('div'));
          tileData.forEach(function (p) {
            var count = Number(p.count || 0);
            var level = 0;
            if (count > 0 && count <= 2) level = 1;
            else if (count > 2 && count <= 5) level = 2;
            else if (count > 5 && count <= 9) level = 3;
            else if (count > 9) level = 4;
            var tile = document.createElement('div');
            tile.style.cssText = 'box-sizing:border-box;border-radius:2px;background:var(--gh-tile-' + level + ');box-shadow:inset 0 0 0 1px var(--gh-tile-stroke);';
            tile.title = count + ' contributions on ' + p.date;
            grid.appendChild(tile);
          });

          container.innerHTML = '';
          var wrap = document.createElement('div');
          wrap.style.cssText = 'width:100%;';
          wrap.appendChild(labels);
          wrap.appendChild(grid);
          container.appendChild(wrap);
        }

        if (yearsEl) {
          yearsEl.innerHTML = '';
          years.forEach(function (y) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.setAttribute('data-year', y);
            btn.className = 'rounded-full border px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] transition';
            btn.textContent = y;
            btn.addEventListener('click', function () {
              activeYear = y;
              renderYear(activeYear);
              paintYearButtons();
            });
            yearsEl.appendChild(btn);
          });
        }

        renderYear(activeYear);
        paintYearButtons();
        window.addEventListener('resize', function () { renderYear(activeYear); });
      })
      .catch(function () {
        totalEl.textContent = 'Contribution data unavailable right now.';
        container.innerHTML = '<p class="py-6 text-center font-mono text-xs text-stone-500 dark:text-vellum/45">Could not load contribution tiles.</p>';
      });
  }

  function setDynamicPageActive() {
    var si = PAGES.map(function (p) { return p.id; }).indexOf('skills');
    var gi = PAGES.map(function (p) { return p.id; }).indexOf('github');
    if (skillsThree.start) {
      if (idx === si && skillsViewMode === 'globe' && !window.matchMedia('(max-width: 767px)').matches) skillsThree.start();
      else skillsThree.stop();
    }
    if (idx === gi || window.matchMedia('(max-width: 767px)').matches) initGithubContributions();
  }

  var tocEl = document.getElementById('toc');
  var tocBtn = document.getElementById('tocToggle');
  function closeToc() {
    if (matchMedia('(max-width:767px)').matches) {
      tocEl.classList.add('-translate-x-full');
      tocBtn.setAttribute('aria-expanded', 'false');
    }
  }
  tocBtn.addEventListener('click', function () {
    var open = tocEl.classList.toggle('-translate-x-full');
    tocBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
  });

  function applyTheme(light) {
    var root = document.documentElement;
    if (light) {
      root.setAttribute('data-theme', 'light');
      root.classList.remove('dark');
      document.getElementById('iconSun').classList.add('hidden');
      document.getElementById('iconMoon').classList.remove('hidden');
    } else {
      root.removeAttribute('data-theme');
      root.classList.add('dark');
      document.getElementById('iconSun').classList.remove('hidden');
      document.getElementById('iconMoon').classList.add('hidden');
    }
    try { localStorage.setItem('codexTheme', light ? 'light' : 'dark'); } catch (e) {}
    var si = PAGES.map(function (p) { return p.id; }).indexOf('skills');
    if (idx === si && skillsViewMode === 'globe' && document.getElementById('skillsCanvas')) {
      initSkillsThree();
      if (skillsThree.start) skillsThree.start();
    }
  }
  document.getElementById('themeToggle').addEventListener('click', function () {
    applyTheme(!document.documentElement.getAttribute('data-theme'));
  });
  try {
    if (localStorage.getItem('codexTheme') === 'light') applyTheme(true);
    else applyTheme(false);
  } catch (e) {
    applyTheme(false);
  }

  document.getElementById('soundBtn').addEventListener('click', function () {
    soundOn = !soundOn;
    this.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    this.setAttribute('aria-label', soundOn ? 'Page turn sound on' : 'Page turn sound off');
    this.textContent = soundOn ? '\u266a' : '\u00f8';
  });

  document.getElementById('prev').addEventListener('click', function () { go(idx - 1); });
  document.getElementById('next').addEventListener('click', function () { go(idx + 1); });
  addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(idx + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(idx - 1); }
  });
  (function initSwipe() {
    var sx = 0, sy = 0;
    stack.addEventListener('touchstart', function (e) {
      var t = e.touches[0];
      sx = t.clientX; sy = t.clientY;
    }, { passive: true });
    stack.addEventListener('touchend', function (e) {
      var t = e.changedTouches[0];
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
      if (dx < 0) go(idx + 1);
      else go(idx - 1);
    }, { passive: true });
  })();
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-go')) {
      var targetIdx = parseInt(t.getAttribute('data-go'), 10);
      if (window.matchMedia('(max-width: 767px)').matches && PAGES[targetIdx]) {
        var el = document.getElementById('scan-' + PAGES[targetIdx].id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        go(targetIdx);
      }
    }
    if (!audioUnlocked) {
      audioUnlocked = true;
      try {
        ensureFlipAudio();
        flipAudioPool.forEach(function (a) { a.load(); });
      } catch (err) {}
    }
  });

  var codexPanel = document.getElementById('codexPanel');
  var codexFab = document.getElementById('codexFab');
  var codexInput = document.getElementById('codexQ');
  var codexThread = document.getElementById('codexThread');

  function openCodex() {
    codexPanel.classList.remove('hidden');
    codexPanel.classList.add('flex');
    codexFab.setAttribute('aria-expanded', 'true');
    setTimeout(function () { codexInput.focus(); }, 80);
  }
  function closeCodex() {
    codexPanel.classList.add('hidden');
    codexPanel.classList.remove('flex');
    codexFab.setAttribute('aria-expanded', 'false');
  }

  document.getElementById('codexClose').addEventListener('click', closeCodex);
  codexFab.addEventListener('click', function () {
    if (codexPanel.classList.contains('hidden')) openCodex();
    else closeCodex();
  });

  var FAQ = [
    { k: ['work', 'outcomes', 'job', 'company', 'role'], a: 'Software Engineer, Product at OutcomesAI (Dec 2025\u2014Present): multi-tenant FHIR pipelines, LiveKit WebRTC/SIP voice agents, Microsoft Entra ID SSO, and AWS Lambda LLM summarization.' },
    { k: ['voice', 'livekit', 'webrtc', 'sip', 'navigator'], a: 'Navigator Voice Pipeline: real-time WebRTC & SIP clinical calling runtime with atomic Redis WATCH merges, heuristic retrieval fallback, and bedside avatar agents.' },
    { k: ['fhir', 'ingestion', 'emr', 'epic', 'athena', 'cerner', 'health', 'clinical'], a: 'Multi-tenant FHIR patient ingestion (FastAPI, S3, SQS, MongoDB) and EMR integrations across athenahealth and Oracle Cerner (16 FHIR resource types).' },
    { k: ['llm', 'summar', 'lambda', 'ai', 'rag'], a: 'Template-driven LLM summarization on AWS Lambda with parallel completions, plus RAG (Milvus, FAISS, SBERT) and ASR evaluation (WER).' },
    { k: ['sso', 'entra', 'oidc', 'auth'], a: 'Implemented Microsoft Entra ID SSO beside Google in a Node.js OIDC service with per-tenant IdP policies and single-use desktop handoff codes.' },
    { k: ['email', 'contact', 'reach', 'hire', 'connect'], a: 'devyaniarya77@gmail.com \u2014 open to engineering roles and technical conversations.' },
    { k: ['skill', 'stack', 'tech', 'language', 'tool'], a: 'Python, Go, FastAPI, LiveKit, WebRTC, SIP, PyTorch, Milvus, FAISS, MongoDB, Redis, AWS (S3, SQS, Lambda), GCP (Vertex AI).' },
    { k: ['education', 'degree', 'university', 'college', 'cert'], a: 'B.Tech in CSE from Truba Institute of Engineering and IT (CGPA 8.35/10), plus 3 Oracle 2025 Foundations certifications (OCI, OCI AI, Oracle DB).' },
    { k: ['who', 'about', 'intro', 'tell'], a: 'Devyani Arya \u2014 2 years of experience building healthcare AI systems spanning clinical data ingestion, EMR integrations, real-time voice workflows, and LLM automation.' },
    { k: ['experience', 'intern', 'alcyone'], a: 'Previously Data Curation & Fine-tuning Engineer Intern at OutcomesAI (2025) and ML Engineer at Alcyone Technologies (2023).' },
    { k: ['github', 'contribution', 'repo'], a: 'Repos at github.com/devyani08 and live contribution ledger at github.com/devyani089.' },
    { k: ['resume', 'cv', 'pdf'], a: 'Download the r\u00e9sum\u00e9 PDF from the Cover chapter.' }
  ];

  function appendBubble(text, isUser) {
    if (!codexThread) return;
    var msg = document.createElement('div');
    msg.className = isUser
      ? 'ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-stone-900 px-3.5 py-2 text-xs text-cream dark:bg-cyan-500/25 dark:text-cyan-100'
      : 'mr-auto max-w-[92%] rounded-2xl rounded-bl-sm border border-stone-200/70 bg-white/85 px-3.5 py-2.5 text-xs leading-relaxed text-inklight dark:border-white/12 dark:bg-white/5 dark:text-vellum/90';
    msg.textContent = text;
    codexThread.appendChild(msg);
    codexThread.scrollTop = codexThread.scrollHeight;
  }

  function answerCodex(preset) {
    var raw = typeof preset === 'string' ? preset : codexInput.value;
    var q = (raw || '').trim();
    if (!q) return;
    appendBubble(q, true);
    if (typeof preset !== 'string') codexInput.value = '';
    var lower = q.toLowerCase();
    var ans = '';
    outer: for (var i = 0; i < FAQ.length; i++) {
      for (var j = 0; j < FAQ[i].k.length; j++) {
        if (lower.indexOf(FAQ[i].k[j]) !== -1) { ans = FAQ[i].a; break outer; }
      }
    }
    if (!ans) ans = 'Try asking about FHIR, LiveKit, Entra ID SSO, LLM summarization, skills, or education.';
    appendBubble(ans, false);
  }

  document.querySelectorAll('[data-codex-chip]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      answerCodex(chip.getAttribute('data-codex-chip') || '');
    });
  });
  document.getElementById('codexAsk').addEventListener('click', function () { answerCodex(); });
  codexInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); answerCodex(); }
  });

  build();
  layout();
  updateUi();
  ambientLines();
  requestAnimationFrame(magneticInit);
  if (window.gsap && !reduced) {
    gsap.set(sheets(), { transformPerspective: 1600 });
    syncRest();
  }
  initNetCanvas();
  initFloatCanvas();
  initSkillsThree();
  setDynamicPageActive();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && skillsThree.stop) skillsThree.stop();
    else setDynamicPageActive();
  });
})();
