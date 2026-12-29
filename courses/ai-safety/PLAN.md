# AI Safety & Regulation: plan

A visual course on what can go wrong with AI, how developers try to make it safe, and how governments regulate it. The reader has a solid ML background but no background in AI safety research or law.

The structure follows the two standard curricula in the field, cut down to what a technically literate non-lawyer needs: a technical safety track (BlueDot’s Technical AI Safety course; Hendrycks, *Introduction to AI Safety, Ethics, and Society*, 2025) and a governance track (BlueDot’s Frontier AI Governance course; the IAPP AI Governance Professional body of knowledge v2.1, 2026: foundations, laws and standards, the AI lifecycle, operational governance).

## Principles

- **Visual first.** Every lesson has at least one interactive figure, and the figure carries the main idea. The prose explains what to look at and the `try` callout gives 3–4 concrete things to do with it.
- **Plain words first.** Every lesson opens with a short intro and a `## The idea in plain words` section. Every legal or technical term is defined in plain words the first time it is used, and listed in the lesson’s `terms`.
- **Even-handed.** Present the strongest version of each side: safety advocates and sceptics, regulators and industry, EU and US approaches. Use `debate` callouts for genuine disagreements. Never editorialise about political parties or politicians.
- **Dated and sourced.** Laws change often. Every legal claim says when it applies and its status “as of late 2026”. Every empirical claim names the study or document and its year. Prefer the primary text; flag uncertainty. Never invent provisions, numbers, article numbers or dates: if unsure, say less.
- **Checkable.** Goals at the top, 3–4 questions with hidden answers at the bottom, progress saved in `progress.json`.

## Site structure

| Route | Purpose |
|---|---|
| `/` | Hero, timeline, module grid |
| `/timeline` | AI safety and regulation milestones, 2016–2028 (`src/lib/events.ts`) |
| `/compare` | Jurisdictions side by side (`src/lib/jurisdictions.ts`) |
| `/glossary` | Every lesson’s `terms`, searchable |
| `/learn/<module>/<lesson>` | Lessons |
| `/cheatsheet/<module>` | One page per module with key ideas, terms, numbers and rules of thumb |

## Curriculum

| # | Module id | Lessons |
|---|---|---|
| 0 | `foundations` | the-risk-landscape · harms-today · thinking-about-risk · the-ai-value-chain |
| 1 | `alignment` | training-for-alignment · specification-gaming · deception-and-scheming · jailbreaks-and-robustness |
| 2 | `evaluation` | dangerous-capability-evals · interpretability-and-monitoring · reading-a-system-card |
| 3 | `safeguards` | safeguards-and-control · securing-model-weights · open-weights |
| 4 | `frameworks` | frontier-safety-frameworks · risk-management-standards · incidents-and-whistleblowers |
| 5 | `eu` | how-the-act-works · prohibited-practices · high-risk-systems · transparency-duties · general-purpose-models |
| 6 | `us` | federal-policy · frontier-model-laws · state-laws-and-preemption |
| 7 | `global` | china · other-national-approaches · international-coordination · compute-and-export-controls |
| 8 | `practice` | ai-governance-in-an-organisation · impact-assessments · human-oversight · open-questions |

### What each lesson must land

**0 Foundations**
- `the-risk-landscape`: four sources of harm (misuse, misalignment, mistakes, structural; Google DeepMind 2025); tracked domains (CBRN, cyber, autonomy and AI R&D, manipulation); a threat model as a chain of probabilities. Figure: threat-model chain.
- `harms-today`: harms already happening and documented: discrimination in automated decisions (e.g. hiring, credit, the Dutch childcare benefits scandal as an algorithmic-profiling case), privacy and data protection (GDPR’s automated-decision rules), misinformation and deepfakes (non-consensual intimate imagery, voice-clone fraud), over-reliance and hallucination (lawyers sanctioned for fake citations), harms to children and companion chatbots, labour and copyright disputes. The “AI ethics vs AI safety” divide and why it is mostly a false choice. Figure: base rates and fairness, e.g. a classifier threshold slider showing that equal error rates and equal selection rates cannot both hold when base rates differ.
- `thinking-about-risk`: risk = likelihood × severity; risk matrices and their limits; heavy tails, where rare events dominate expected harm; irreversibility and option value; uncertainty and the precautionary vs proactionary principles; defence in depth (Swiss cheese) as a preview; risk tolerance and who sets it (other industries: aviation 10⁻⁹ per flight hour, nuclear). Figure: light- vs heavy-tailed harm distribution, showing what share of total harm comes from the worst 1% of events.
- `the-ai-value-chain`: the lifecycle (data → pre-training → post-training → evaluation → deployment → monitoring); the actors (compute providers, model developers, downstream providers who build on a model, deployers, end users, affected people); open vs API distribution; which actor can fix which problem, and why law assigns duties to “providers” and “deployers”. Figure: a clickable value chain: pick a harm and see which actors can prevent, detect or remedy it.

**1 Alignment**
- `training-for-alignment`: what “aligned” means (intent alignment, helpful/honest/harmless); pre-training gives capabilities, post-training shapes behaviour; supervised fine-tuning, RLHF with a reward model (Christiano et al. 2017, InstructGPT 2022), constitutional AI and RL from AI feedback (Anthropic 2022), model specs and constitutions published by labs; scalable oversight (debate, weak-to-strong generalisation) for when humans can no longer judge outputs. Figure: Bradley–Terry preference model: drag reward difference, see probability a labeller prefers A; or labeller noise vs learned reward accuracy.
- `specification-gaming`: Goodhart, reward hacking, sycophancy rollback 2025, emergent misalignment.
- `deception-and-scheming`: alignment faking, anti-scheming training, evaluation awareness, rare-event sampling.
- `jailbreaks-and-robustness`: adversarial examples to jailbreaks; role-play, many-shot jailbreaking (Anthropic 2024), automated attacks (GCG, Zou et al. 2023), best-of-N jailbreaking (Hughes et al. 2024: success grows as a power law with attempts); prompt injection as the agent version; robustness is unsolved, so defences are layered; constitutional classifiers and bug bounties. Figure: attack success vs number of attempts N for per-attempt success p, 1−(1−p)^N, with a power-law fit option.

**2 Testing and understanding models**
- `dangerous-capability-evals`: evals, elicitation, uplift trials, sandbagging, METR time horizons.
- `interpretability-and-monitoring`: probes, SAEs, circuits, chain-of-thought monitoring.
- `reading-a-system-card`: what a system card or model card contains (capabilities, dangerous-capability results, safeguards, red teaming, alignment and welfare sections, third-party evaluations); Mitchell et al. 2019 model cards; who writes them and who checks them; questions to ask: elicitation effort, what changed between versions, what is missing, who had pre-deployment access (UK AISI, US CAISSI); EU model documentation and SB 53 transparency reports as the legal versions. Figure: an interactive annotated mock system card (fictional model) where the reader toggles “red flags” and sees what each section can and cannot tell you.

**3 Safeguards**
- `safeguards-and-control`: defence in depth, correlated layers, AI control, human oversight basics.
- `securing-model-weights`: why weights are the asset (training cost vs copy cost); RAND 2024 (38 attack vectors, five security levels SL1–SL5 from amateurs to top nation states); insider threats; confidential computing; frameworks tying security levels to capability thresholds; EU Code of Practice security commitments. Figure: attacker capability vs security level, with the attack vectors each level closes.
- `open-weights`: benefits (research, transparency, competition, local control, sovereignty) vs risks (safeguards can be fine-tuned away, release is irreversible); the marginal-risk framework (Kapoor et al. 2024); the gap between open and closed frontier models; staged release; how laws treat open models (EU exemptions for open-source GPAI without systemic risk). Figure: capability over time for closed and open frontier with an adjustable lag, and a threshold line: when does an open model cross a capability that closed models crossed earlier?

**4 Frameworks and standards**
- `frontier-safety-frameworks`: if-then commitments; DeepMind FSF, Anthropic RSP, OpenAI Preparedness; alert thresholds; critiques.
- `risk-management-standards`: NIST AI RMF 1.0 (2023; Govern, Map, Measure, Manage) and its Generative AI Profile (2024); ISO/IEC 42001 (2023, certifiable AI management system), ISO/IEC 23894 (risk), the plan–do–check–act loop; EU harmonised standards from CEN-CENELEC JTC 21 giving a presumption of conformity; how standards turn principles into audits. Figure: the risk-management loop: pick a risk, choose controls, see residual risk vs tolerance.
- `incidents-and-whistleblowers`: what counts as an AI incident; the AI Incident Database and OECD AI Incidents Monitor; legal reporting duties (EU serious incidents, SB 53 critical safety incidents within 15 days or 24 hours, RAISE); lessons from aviation and medicine (blameless reporting, near misses); whistleblower protections (SB 53, EU whistleblower directive); the 2024 “right to warn” letter. Figure: reporting funnel: incidents happen → noticed → reported → acted on, with sliders for detection and reporting rates; or a near-miss pyramid.

**5 The EU AI Act**
- `how-the-act-works`: regulation as product safety law (CE marking); definition of an AI system; the four risk tiers; providers vs deployers; extraterritorial reach; the phased timeline after the Digital Omnibus (Regulation 2026/1744, in force 27 July 2026): bans Feb 2025, GPAI Aug 2025, enforcement Aug 2026, Annex III high-risk Dec 2027, Annex I Aug 2028; governance (AI Office, AI Board, national authorities, scientific panel); fines; sandboxes. Figure: the risk pyramid with a classifier: pick a use case and answer questions to see its tier and the date its duties apply.
- `prohibited-practices`: Article 5 bans in force since 2 Feb 2025: harmful manipulation and exploitation of vulnerabilities, social scoring, predictive policing based solely on profiling, untargeted face scraping, emotion recognition at work and in education, biometric categorisation to infer sensitive traits, real-time remote biometric identification by police in public with narrow exceptions; the Omnibus ban on systems generating CSAM or non-consensual intimate imagery from 2 Dec 2026; Commission guidelines (Feb 2025); fines up to €35M or 7%. Figure: case cards: the reader decides banned / allowed / high-risk and gets the reasoning.
- `high-risk-systems`: Annex I (products under EU safety law) and Annex III (biometrics, critical infrastructure, education, employment, essential services and credit, law enforcement, migration, justice and democracy); the Article 6(3) filter; provider duties (risk management, data governance, technical documentation, logging, transparency to deployers, human oversight, accuracy and robustness, quality management, conformity assessment, CE mark, EU database); deployer duties (use as instructed, oversight, monitoring, fundamental rights impact assessment for public bodies and some others); new dates Dec 2027 / Aug 2028. Figure: a hiring-tool walkthrough: toggle duties done, see what is missing before it can go on the market.
- `transparency-duties`: Article 50: tell people they are interacting with AI; machine-readable marking of synthetic content (with a grace period to 2 Dec 2026 for systems already on the market); deepfake labelling by deployers; AI-generated text on matters of public interest; emotion recognition and biometric categorisation notices; the Code of Practice on transparency of AI-generated content (2026); watermarking and C2PA content credentials, and why watermarks can be stripped. Figure: watermark detection: a statistical text watermark (green-list tokens) with a z-score that grows with text length and falls with paraphrasing.
- `general-purpose-models`: GPAI duties for all providers; systemic-risk models above 10^25 FLOP; the GPAI Code of Practice and its Safety and Security chapter; enforcement since Aug 2026; legacy models by Aug 2027. Figure: compute threshold.

**6 The United States**
- `federal-policy`: no comprehensive federal AI law; EO 14110 (2023) and its revocation (Jan 2025); the AI Action Plan (July 2025); NIST and its testing center CAISSI (called CAISI until autumn 2026); OMB rules for federal agency use of AI; existing law still applies (FTC Act, civil rights, product liability, FDA for medical AI); the TAKE IT DOWN Act (2025); export controls as the main hard lever. Figure: a map of federal levers: law, executive order, agency guidance, procurement, export controls, by bindingness and reach.
- `frontier-model-laws`: SB 1047’s veto (2024) and SB 53 (signed Sept 2025, in force Jan 2026): thresholds (10^26 operations; large developers above $500M revenue), frameworks, transparency reports, critical safety incidents to Cal OES within 15 days or 24 hours, whistleblowers, $1M penalties; New York’s RAISE Act (signed Dec 2025, amended Mar 2026 to align with SB 53, effective 1 Jan 2027, overseen by the Department of Financial Services); comparison with the EU’s GPAI rules. Figure: a developer checker: training compute and revenue → which duties apply in California, New York and the EU.
- `state-laws-and-preemption`: the patchwork: hiring (NYC Local Law 144, Illinois), Colorado (2024 act, delays, xAI lawsuit and DOJ intervention, April 2026 enforcement pause, May 2026 repeal and replacement by a narrower automated-decision law effective 2027), Texas TRAIGA, Utah disclosure law, deepfake and election laws, companion chatbot laws (California SB 243); federal preemption: the failed 2025 moratorium, EO 14365 (Dec 2025), the DOJ task force, the March 2026 White House legislative framework, why an executive order cannot itself preempt state law; arguments for a single national standard vs states as laboratories. Figure: counts of state AI laws by topic, or a preemption decision tree.

**7 The rest of the world**
- `china`: vertical, iterative rule-making by the Cyberspace Administration of China: algorithm recommendation rules (2022) and the algorithm registry, deep synthesis rules (2023), generative AI interim measures (Aug 2023) with security assessments and filing, labelling measures (Sept 2025) with explicit and implicit labels, national standards; content controls; AI Safety Governance Framework (2024, 2.0 in 2025); a comprehensive AI law still only proposed. Figure: the launch pipeline of a public generative AI service in China vs the EU vs the US.
- `other-national-approaches`: UK (principles-based, sector regulators, AI Security Institute, no AI bill as of late 2026); South Korea’s AI Basic Act (in force 22 Jan 2026, high-impact AI, generative AI labels, at least a year of grace before fines); Japan’s AI Promotion Act (2025); Canada (AIDA died in 2025); Brazil, India and others briefly; the “Brussels effect” and whether it is happening. Figure: a two-axis map of jurisdictions: bindingness vs breadth, with a compare link.
- `international-coordination`: OECD AI Principles (2019) and G7 Hiroshima Process (2023); Council of Europe Framework Convention (2024, the first binding treaty); the summit series: Bletchley (2023), Seoul (2024, Frontier AI Safety Commitments), Paris (2025), New Delhi (Feb 2026); the network of AI safety and security institutes; the UN Independent International Scientific Panel and Global Dialogue on AI Governance (2025–26); the International AI Safety Report (2025, 2026); proposals for an “IAEA for AI”; why coordination is hard (races, verification). Figure: a two-player race game: each side chooses safety investment; see payoffs and how verification changes the equilibrium.
- `compute-and-export-controls`: why compute is governable (detectable, excludable, quantifiable, concentrated supply chain); US export controls from Oct 2022, 2023 and 2024 updates; the AI Diffusion rule rescinded May 2025; H20/H200 licensing in 2025–26; smuggling and cloud access; compute thresholds in law (10^25, 10^26) and their limits as algorithms improve; know-your-customer for cloud; hardware-enabled mechanisms. Figure: effective compute over time: a fixed threshold vs algorithmic efficiency gains: how many years until a model below the threshold matches one above it?

**8 Governing AI in practice**
- `ai-governance-in-an-organisation`: an AI inventory; roles (board, AI governance committee, owners, three lines of defence); policies (acceptable use, procurement, third-party and vendor risk); AI literacy (EU Article 4, in force Feb 2025); model risk management from banking (SR 11-7); lifecycle gates; documentation; ISO 42001 certification; agents add new problems (permissions, logging). Figure: a lifecycle with gates: drag a project through and see which reviews trigger.
- `impact-assessments`: algorithmic and fundamental-rights impact assessments (EU FRIA for deployers), data protection impact assessments (GDPR Art. 35), bias audits (NYC LL144: impact ratios and the four-fifths rule); measuring fairness; consulting affected people. Figure: a bias audit calculator: selection rates by group, impact ratio, four-fifths rule.
- `human-oversight`: what “human oversight” means in the EU Act (Art. 14) and why it is hard: automation bias, approval fatigue, deskilling (the colonoscopy study in the International AI Safety Report 2026), vigilance decrement; designing oversight that works (explanations, friction for risky actions, sampling for audit); scalable oversight; what HCI and human–AI researchers contribute (uplift studies, oversight studies, persuasion and manipulation studies, evaluation with people). Figure: a reviewer simulation: error rate of AI, reviewer attention decaying with volume, end-to-end error caught.
- `open-questions`: the main live disagreements, each with the strongest case on both sides: how soon and how far capabilities go (timelines); whether catastrophic risk deserves priority over present harms; open vs closed weights; whether to slow down (pause letters) or race; compute thresholds vs use-based regulation; self-regulation vs law; national vs international control; who should decide. Ends with how to keep up: primary sources, trackers, reports. Figure: an interactive “cruxes” map: set your beliefs on a few sliders (timelines, alignment difficulty, misuse risk, value of openness) and see which policies those beliefs favour.

## Conventions

- Lessons: `src/content/<n>-<module-id>/<nn>-<slug>.mdx`, exporting `meta = { title, summary, goals, terms }`. `terms` rows are `[term, meaning in plain words, short example]`, plain text (no TeX), 4–8 per lesson.
- Lesson shape: imports; `meta`; a 1–2 paragraph intro; `## The idea in plain words`; 2–5 content sections (tables welcome); `## See it` with the figure; `<Callout type="try">` with a numbered list; `<Callout type="plain">` summary; one or two of `<Callout type="now">` (where things stand, dated), `<Callout type="debate">` (both sides), `<Callout type="think">` (a hard question and what a strong answer contains), `<Callout type="practice">` (how it shows up in real organisations); `## Check yourself` with 3–4 `<Question>` blocks, each with an `<Answer>`. About 100–140 lines.
- Components available in every lesson without import: `Callout` (`idea`, `plain`, `try`, `why`, `now`, `compare`, `debate`, `think`, `practice`, `note`, `warn`), `Question`, `Answer`, `Breakdown`, `M`. Math with `$...$` works (KaTeX) but use it only where a formula helps; a dollar sign for money must be written `\$`.
- Figures: one file per figure in `src/viz/<module-id>/`, a named export `<Name>Viz`, built on `Figure`, `Slider`, `Readout`, `Segmented`, `Toggle`, `Formula`, `Divider`, `ControlLabel` (`@core/viz/Figure`), `Plane`, `Dot`, `Arrow`, `Path`, `Label`, `Handle`, `Segment`, `C` (`@core/viz/Plane`) and `Bars` (`@core/viz/Bars`), or plain SVG with a `viewBox` and the CSS classes already used by existing figures. Helpers in `@core/lib/math`. Look at the existing figures in `src/viz/` before writing one.
- Colors: theme variables only via `C` (`C.blue`, `C.orange`, `C.aqua`, `C.violet`, `C.rose`, `C.amber`, `C.ink`, `C.muted`, `C.faint`), so figures work in light and dark mode. Fixed meanings where they apply: harm and failure rose, safeguards aqua, law and regulators blue, developers amber, capability violet.
- No comments in code. No new dependencies. TypeScript strict, no unused variables.
- Cross-link lessons with `[text](#/learn/<module-id>/<slug>)`; link to the systems course with `[text](/courses/ai-systems/#/learn/<module-id>/<slug>)`.
- Spelling: British-leaning as in the existing lessons (“defence”, “organisation”), curly apostrophes in prose are fine.

## Sources

Technical safety
- Google DeepMind, *An Approach to Technical AGI Safety and Security* (Apr 2025); *Frontier Safety Framework* v3 (Sept 2025), v3.1 (Apr 2026).
- Anthropic, *Responsible Scaling Policy* v3.0 (Feb 2026) and point releases to v3.4 (Jul 2026); ASL-3 activation (May 2025).
- OpenAI, *Preparedness Framework* v2 (Apr 2025).
- METR time-horizon papers (2025) and Nov 2026 update.
- Greenblatt et al., *Alignment faking in large language models* (Dec 2024); Apollo Research and OpenAI, anti-scheming (Sept 2025); Korbak et al., *Chain of Thought Monitorability* (Jul 2025); Greenblatt et al., *AI Control* (2023); RAND, *Securing AI Model Weights* (2024).
- Christiano et al. 2017; Ouyang et al. (InstructGPT) 2022; Bai et al. (Constitutional AI) 2022; Zou et al. (GCG) 2023; Anil et al. (many-shot jailbreaking) 2024; Hughes et al. (best-of-N jailbreaking) 2024; Betley et al. (emergent misalignment) 2025; Mitchell et al. (model cards) 2019; Kapoor et al. (open foundation models, marginal risk) 2024.
- International AI Safety Report (Jan 2025; Feb 2026, chaired by Yoshua Bengio).
- Hendrycks, *Introduction to AI Safety, Ethics, and Society* (2025).

Law and policy (status as of late November 2026)
- EU AI Act, Regulation (EU) 2024/1689; Digital Omnibus on AI, Regulation (EU) 2026/1744 (Parliament 16 Jun 2026, Council 29 Jun 2026, in force 27 Jul 2026): Annex III high-risk to 2 Dec 2027, Annex I to 2 Aug 2028, new Article 5 ban on CSAM and non-consensual intimate imagery generation from 2 Dec 2026, Article 50(2) marking grace period to 2 Dec 2026 for systems already on the market. GPAI Code of Practice (Jul 2025); Code of Practice on transparency of AI-generated content (Jun 2026). AI Office enforcement for GPAI from 2 Aug 2026; fines up to €15M or 3% for GPAI; legacy models by 2 Aug 2027.
- California SB 53 (signed 29 Sept 2025, in force 1 Jan 2026). New York RAISE Act (signed 19 Dec 2025; chapter amendment S8828 signed 27 Mar 2026; effective 1 Jan 2027; DFS oversight).
- US: EO 14110 (Oct 2023, revoked Jan 2025); AI Action Plan (Jul 2025); EO 14365 on state AI laws (Dec 2025); DOJ AI litigation task force (Jan 2026); White House legislative recommendations on a national framework (20 Mar 2026, not enacted); no federal statute preempting state AI laws as of Nov 2026.
- Colorado: SB 24-205 (2024), xAI lawsuit (Apr 2026) with DOJ intervention, stipulated enforcement pause (27 Apr 2026), repealed and replaced by SB 26-189 on automated decision-making (May 2026), obligations from 1 Jan 2027.
- China: CAC algorithm recommendation provisions (2022), deep synthesis provisions (2023), generative AI interim measures (Aug 2023), labelling measures and GB 45438-2025 (in force 1 Sept 2025); amended Cybersecurity Law (1 Jan 2026); hundreds of generative AI services filed by early 2026.
- South Korea AI Basic Act (in force 22 Jan 2026, grace period of at least one year for fines, max about KRW 30M). Japan AI Promotion Act (May 2025). UK: no AI-specific law; AI Security Institute (renamed Feb 2025).
- US export controls: Oct 2022, Oct 2023, Dec 2024 rules; AI Diffusion rule rescinded (May 2025); H200 case-by-case licensing rule (Jan 2026).
- International: OECD AI Principles (2019); G7 Hiroshima code of conduct (2023); Bletchley (Nov 2023), Seoul (May 2024), Paris (Feb 2025), New Delhi AI Impact Summit (Feb 2026, non-binding declaration endorsed by about 88 countries and organisations); Council of Europe Framework Convention (opened Sept 2024).
- NIST AI RMF 1.0 (Jan 2023) and Generative AI Profile (Jul 2024); ISO/IEC 42001 (Dec 2023); ISO/IEC 23894 (2023).
- IAPP AIGP body of knowledge v2.1 (effective Feb 2026); BlueDot Impact Technical AI Safety and Frontier AI Governance courses.
