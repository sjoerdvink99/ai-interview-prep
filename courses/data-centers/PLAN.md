# Data Centers: plan

A visual course on how data centers work. The reader has a computer science background and works on AI, but has no background in electrical, mechanical or civil engineering. Very easy and very clear explanations come before everything else.

The course follows one story. Power comes in, computing happens, heat goes out. Every lesson says where it sits in that story.

## Writing rules

- Use plain, short sentences. One idea per sentence. Define every technical word the first time it appears, in bold, in everyday words. Never use a word before it is defined.
- Spell out every abbreviation the first time, and say what the thing does, not only what it is called.
- No weasel words. No jargon where a plain word works. American English and American spelling. Metric units first.
- No dashes or colons in the middle of a sentence. A colon is fine right before a list, table or formula.
- Every number has a comparison a person can picture, such as a kettle, a home or a garden hose.
- Take every empirical number from the original source, link to it in the text, and date anything that changes. Say so when a number is invented for an example. If a number cannot be verified, leave it out.
- One formula per lesson at most, unless the lesson is about the calculation. Say it in words first, then write it, then use it with real numbers.

## Lesson shape

1. An opening question or small scene, two to four sentences.
2. `## The idea in plain words` with one everyday comparison.
3. Two to four short sections with the details. A visual sits between sections, right after the idea it shows, so there are never more than about 300 words without something to look at or do.
4. A worked `example` callout with real numbers.
5. A common mistake (`warn`) and one real case with a source (`field`).
6. A `plain` callout that sums up the lesson in three sentences or fewer.
7. `## Check yourself` with 3 to 5 questions.

Aim for 700 to 1,100 words before the questions. `0-basics/03-electricity-from-scratch.mdx` is the model lesson. Match its tone, length and density of visuals.

## Visuals

Every lesson has at least two visuals and at least one of them is interactive.

- `Flow` (`viz/Flow.tsx`) is a row of clickable steps, for a chain or a process.
- `Stepper` (`viz/Stepper.tsx`) is a drawing that changes as the reader clicks Next, for something that happens over time.
- `Figure` with sliders and readouts (`@core/viz/Figure`), for a relation between quantities.
- `Bars` and `Plane` for charts.

Draw things as they look. A rack looks like a rack, a pipe looks like a pipe, hot is rose and cold is blue. A figure computes its numbers, and calculations that a figure shares or that can go wrong live in `src/lib/<topic>.ts` with tests in `test/<topic>.test.ts`. Fixed colors are power amber, heat rose, cold and water blue, computing violet, healthy aqua. All text in a drawing stays readable at 390 px wide, so the `viewBox` of a new drawing is at most 360 wide and labels never overlap. Slider and readout labels are plain words. Figures work in light and dark mode through the `C` colors only.

A `try` callout after the main figure gives 3 or 4 concrete things to do and says what the reader will see.

## Curriculum

| # | Module id | Title | Lesson ids |
| --- | --- | --- | --- |
| 0 | `basics` | The basics | what-a-data-center-is · kinds-of-data-centers · electricity-from-scratch · heat-from-scratch |
| 1 | `datacenters` | The whole building | from-chip-to-campus · power-delivery · cooling · pue-and-efficiency · failures-at-scale · building-one |
| 2 | `equipment` | Inside the racks | servers-and-racks · storage · the-network · cables-and-fiber · workloads-and-power-draw |
| 3 | `power` | Power | transformers-and-switchgear · ups-and-batteries · generators · inside-the-rack · power-swings |
| 4 | `cooling` | Cooling | airflow · temperature-and-humidity · chillers-and-heat-rejection · liquid-cooling · reusing-the-heat |
| 5 | `reliability` | Reliability and safety | counting-the-nines · redundancy-and-tiers · how-outages-happen · fire · physical-security |
| 6 | `operations` | Running it | testing-before-opening · monitoring · maintenance-and-people · capacity-planning |
| 7 | `resources` | Resources | energy-per-query · training-and-lifetime-energy · the-grid · carbon · water · chips-and-materials · capital-and-the-gpu-hour · efficiency-and-rebound |
| 8 | `building` | Planning and building | from-idea-to-opening · neighbors-and-permits · laws-and-reporting · reading-an-announcement · design-your-own |

Modules 1 and 7 came from AI Systems Engineering. Module 1 is the tour. Modules 2 to 6 go one level deeper, link back to the tour and never repeat it.

### What each lesson must land

**0 The basics**
- `what-a-data-center-is`: a building that keeps computers powered, cool, connected and safe. Follow one search or chat message from a phone to a server and back. The four systems of the building. Why not keep the computers in an office.
- `kinds-of-data-centers`: enterprise, colocation, cloud (hyperscale), edge and AI sites. Who owns the building, who owns the computers, typical size. The apartment, hotel and own-house comparison.
- `electricity-from-scratch`: volts, amps and watts, why high voltage wastes less, AC and DC, three phases.
- `heat-from-scratch`: heat versus temperature, the three ways heat moves, flow times temperature rise, evaporation, why heat only flows downhill by itself.

**2 Inside the racks**
- `servers-and-racks`: what is in a server, rack units, the standard 19-inch rack, air and liquid racks, weight, how a rack is filled.
- `storage`: memory, flash, hard disks and tape as a ladder of speed and price, copies versus parity, why disks fail and data survives.
- `the-network`: switches, top of rack, leaf and spine, what oversubscription means, why AI clusters need a second network.
- `cables-and-fiber`: copper versus fiber, light in glass, reach versus speed, meet-me rooms, subsea cables, how messy cables block air.
- `workloads-and-power-draw`: idle versus busy power, nameplate versus measured, training versus inference over a day, why unused power is wasted money.

**3 Power**
- `transformers-and-switchgear`: how a transformer changes voltage, breakers and fuses, selectivity (only the nearest breaker trips), arc flash safety.
- `ups-and-batteries`: the seconds between grid and generator, UPS types, lead-acid versus lithium-ion, how to size a battery.
- `generators`: how a diesel starts and picks up load, fuel storage, monthly tests, emissions limits, gas and other options.
- `inside-the-rack`: PDU, busway, power shelf, 54 V and 800 V DC, two feeds, what happens to the load when one feed fails.
- `power-swings`: thousands of GPUs starting and stopping together, why the grid minds, smoothing with batteries, capacitors and software.

**4 Cooling**
- `airflow`: hot and cold aisles as a drawing, containment, recirculation and bypass, blanking panels, fan power grows with the cube of speed.
- `temperature-and-humidity`: safe ranges (ASHRAE), dew point, static, why warmer rooms save energy.
- `chillers-and-heat-rejection`: how a refrigerator works, coefficient of performance, cooling towers, dry coolers, hours of free cooling by climate.
- `liquid-cooling`: cold plate, CDU, two loops, water quality, leaks, immersion and two-phase, how much heat still goes to air.
- `reusing-the-heat`: district heating, temperature is the problem, heat pumps, distance, real cases with numbers.

**5 Reliability and safety**
- `counting-the-nines`: availability, downtime per year, parts in series and in parallel, why independence matters.
- `redundancy-and-tiers`: N, N+1, 2N drawn and broken by the reader, Uptime Tiers I to IV, availability zones, software redundancy as the alternative.
- `how-outages-happen`: main causes from the Uptime surveys, a real outage step by step, human error, cascades, postmortems without blame.
- `fire`: what burns, early smoke detection, gas and water mist, lithium-ion batteries, the OVHcloud Strasbourg fire of 2021.
- `physical-security`: layers from fence to rack, who gets in, insiders, destroying disks, how it differs from cybersecurity.

**6 Running it**
- `testing-before-opening`: commissioning levels 1 to 5, load banks, pulling the plug on purpose.
- `monitoring`: sensors, BMS and DCIM, alarms that matter, alarm floods, spotting a failing fan early.
- `maintenance-and-people`: shifts, written procedures, preventive versus predictive maintenance, lockout, remote hands, robots.
- `capacity-planning`: space, power, cooling and ports run out at different times, stranded capacity, when to order more.

**8 Planning and building**
- `from-idea-to-opening`: the timeline of a project, who does what, modular construction, long-lead equipment, the critical path.
- `neighbors-and-permits`: noise, water, land, jobs, taxes and electricity bills, both sides at their strongest, what makes projects fail or succeed.
- `laws-and-reporting`: the EU Energy Efficiency Directive and its reporting rules, the German Energy Efficiency Act, US state rules, the Dutch rules on hyperscale sites. Date every rule.
- `reading-an-announcement`: turn a press release into megawatts, GPUs, homes, water and money, and list what it leaves out.
- `design-your-own`: a final project in the page. The reader picks load, climate, cooling, redundancy and grid, and sees cost, water, energy, carbon and downtime.

Modules 1 and 7 keep their facts. Facility and resource numbers live in `src/lib/facility.ts`.

## How the curriculum was chosen

These courses and books cover the same ground, and the module list follows what they share.

- Barroso, Hölzle and Ranganathan, [The Data Center as a Computer](https://link.springer.com/book/9783031994883), 4th edition (2025), and [CSE 190](https://cseweb.ucsd.edu/classes/wi25/cse190-c/schedule.html) at UC San Diego, which teaches from it
- University of Pisa, [Data center design and operation](https://esami.unipi.it/esami2/ects_shortprogram.php?a=103090)
- UPC Barcelona, [Datacenter Design and Operations](https://www.upc.edu/content/master/guiadocent/pdf/ing/300108/datacenter-design-and-operations.pdf)
- University of Wisconsin–Madison, [Data Center Mechanical and Electrical Design and Operation](https://interpro.wisc.edu/courses/data-center-mechanical-and-electrical-design-and-operation/)
- [Certified Data Centre Design Professional](https://www.qa.com/course-catalogue/courses/certified-data-centre-design-professional-cdcdp-tpcdcdp-f/), the outline used by professional designers
- [AI Data Center Power & Liquid Cooling](https://leanpub.com/c/aidatacenterpowerliquidcooling), for what AI changes

## Main sources for modules 1 and 7

- IEA, *Energy and AI* (April 2025) and *Key questions on energy and AI* (2026 update)
- LBNL, *2024 United States Data Center Energy Usage Report* (Dec 2024)
- Uptime Institute, *Global Data Center Survey 2025*
- Google, *Measuring the environmental impact of AI inference* (Aug 2025, arXiv 2508.15734)
- Meta, *The Llama 3 Herd of Models* (2024) and the Llama 3.1 model card
- Patterson et al., *Carbon Emissions and Large Neural Network Training* (2021)
- NVIDIA, *HGX B200 Product Carbon Footprint summary* (2025) and its 800 V DC architecture posts
- Duke Nicholas Institute, *Rethinking Load Growth* (Feb 2025)
- CSO Ireland, *Data Centres Metered Electricity Consumption*
- Cost per GW from NVIDIA, Bernstein, Morgan Stanley and Epoch AI
