# Change log

Generated from `meta.changelog` in the data file by `tools/build.py`. Newest first.

## 10.48.2 (2026-12-30)

- Source fix: "SAP Learning: Account determination in billing" linked to a lesson about goods-movement account determination. It now opens the billing course lesson on account determination, which covers revenue account determination and says VAT accounts are set in Financial Accounting, not in Sales. The facts citing it (revenue account determination VKOA, tax accounts OB40) are unchanged.

## 10.48.1 (2026-12-29)

- Correction: the balance carryforward (FAGLGVTR) card and the year-end scenario said to run the carryforward again after late postings to the old year. SAP Learning says such postings correct the carried-forward balances automatically and a repeat is generally not needed; the card, the scenario's common problem and its interview answer now say so, with that lesson as a source.

## 10.48.0 (2026-12-29)

- Month-end close simulation: run a month-end or year-end close like a closing cockpit. Phases follow the guide's close sequence (lock periods, subledger closing, valuation, allocations, reporting, year end); each phase opens when the one before is done.
- Posting tasks (depreciation run, GR/IR reposting, PO accruals, foreign currency valuation, overhead, assessment, order settlement and more) run the guide's sourced scenario simulators and post into your practice ledger, so the trial balance and process map fill up. Some runs fail with one of that scenario's common problems, which you fix before running again. Status tasks (OB52, MMPV, OKP1, FAA_CLOSE_FISC_YEARS, FAGLGVTR) show what they change. At the end: a close summary and a runbook export (Markdown).

## 10.47.0 (2026-12-29)

- Study plan: a daily plan for a role path (FI consultant, MM/SD consultant or Solution architect) over 14 to 60 days. Each day has one topic to read, its interview questions and, where the guide has one, a journal entry to build. Every seventh day is a review day (questions of everything so far, a design case or process twin, a mock exam), and the last two days lead to a final mock exam for the role.
- The plan shows a calendar of days with done, missed and review days, catch-up links for missed days, a streak, and ticks that come from your progress elsewhere in the guide (design cases, process twins, ledger challenges, passed exams). Add the whole plan to your own calendar as an .ics file. No new SAP facts: the plan only arranges content the guide already has.

## 10.46.0 (2026-12-28)

- Project simulation: run a practice S/4HANA project from Prepare to Run. Pick the transition path (new implementation, system conversion or selective data transition) and the modules in scope; each SAP Activate phase lists tasks that open the guide's topics, design cases, scenarios, ledger challenges, process twins, mock exams and monitoring T-codes, and ends with a quality gate decision.
- A project health score reacts to your gate decisions and to tasks you skip, and the end screen gives a go-live verdict. The score is a rule of the simulation, not an SAP measure. Export the project plan with your progress as Markdown.

## 10.45.0 (2026-12-28)

- Tables and technical field names on 40 more T-code cards: cost element groups (KAH1-3), commitments (KSB2, KOB2N), variances and WIP (KKS1, KKS6, KKAS, KKAT, KKAQ), Basis tools (SE80, SE16, SM30, SM64, SM69, RZ10, RZ12, SMLG, SP11, SP12, SCC3, BD54, SPAM, SPAU, SPDD, SE06, STMS), forms (Smart Forms, Adobe forms), IDoc ports (WE21), MRP lists (MD45), capacities (CR11, CR13), cheque lots (FCHI), assets (EC08, ABLDT) and materials (ME2ON, MB5T, MIBC, MM19). Now 634 of 760 cards.
- 26 new tables in the table dictionary (third-party data dictionary mirror, tier 4); every field name and meaning was checked against the table's page.
- The remaining cards without tables are mostly monitors and tools whose data sits in memory or files (work processes, locks, traces, system log), Fiori/OData tools and IMG activities with no table we could confirm.

## 10.44.0 (2026-12-28)

- Mind maps for the whole guide and for every module (Finance, Controlling, Logistics and the rest): module → topics → key ideas, process steps, T-codes, tables, setup, scenarios, watch-outs and connected topics, all built from the guide's own sourced content.
- Open and close branches, search, tap a leaf to open its T-code card, table or topic. Download a map as a picture (SVG), a Markdown outline or OPML for mind-map apps such as XMind or MindNode. Open it from the header, from the button on any topic, or with #mindmap / #mindmap-fin in the address.

## 10.43.0 (2026-12-23)

- Process map in the practice ledger (the process-mining view planned with the process twin): each scenario run you post is a case, each document an event. The map shows which step directly followed which and how many cases took each path; reversals (rework) are red; variants are listed with their share; tap a step for where cases came from and went to.
- Generate practice runs: post 20 runs of one scenario with amounts varied by up to 30% and about one run in six reversed, to see patterns. Download the map as SVG; the OCEL 2.0 export stays on the Export tab.

## 10.42.0 (2026-12-23)

- Checked your list of reversal and cancellation T-codes. Already correct, no change: FB08, FBRA, MR8M, VF11, VL09, QA12, PCP0.
- New cards: F.80 (mass reversal), AB08 (reverse asset document), CN29 (cancel network confirmation), QAC2 (transfer inspection stock). MBST added to the old-code lookup: removed in S/4HANA, cancel in MIGO.
- Deeper: CO13 (goods movements posted back; where to look when none appear, SAP KBA 3379004), IW45 (cancel from the confirmation list), MIGO cancellation (Cancellation › Material document, movement type 102 for 101; cancel fields in MATDOC).

## 10.41.0 (2026-12-19)

- Tables and technical field names on 88 more T-code cards: maintenance (task lists, equipment BOMs, serial numbers, maintenance plans, notifications, confirmations), quality (usage decisions, defects, master inspection characteristics, methods, catalogs), production (production versions, routings, BOM reports, planned independent requirements), purchasing and inventory (invoice list, change documents, batches, subcontractor stock), sales (inquiries, quotations, contracts, invoice lists, inbound deliveries) and Basis tools (dictionary, programs, function modules, RFC destinations, update requests, application log, clients, partner profiles, qRFC queues, process chains, Note Assistant).
- 30 new tables in the table dictionary (third-party data dictionary mirror, tier 4); every field name and meaning was checked against the table's page.
- New weekly source link check in both GitHub repositories.
- Source links: a new weekly check found 103 SAP Learning lessons that SAP moved or removed. 91 were matched to the lesson's new address (same lesson, checked by its title) and updated; 16 are no longer online and are now marked as such in the source list (the statements were checked when the page was online).
- Third-party-only statements: 42 rows that rested only on a third-party or contributed source now also cite SAP's Fiori apps library, which lists the T-code; 8 Build & extend rows now also cite SAP's released API list for the CDS views they name.

## 10.40.0 (2026-12-19)

- New My progress (header button): a mastery heatmap of every topic, built from your interview recall, ledger challenges, mock exams and design cases on this device. Weakest topics come with a one-tap practice session, and the heatmap can colour the map itself.
- Role paths in Learn mode: FI consultant (19 topics), MM/SD consultant (14) and Solution architect (22), each with the design cases and process twins that fit, ending in a mock exam on the path's topics.
- Timed mock exams: choose the scope (all, an area or a role path), the number of questions, the time and the pass mark. Multiple choice with no feedback until you submit, flag questions for review, then see your score by area, every answer with its sources, and send the ones you missed to interview practice. Questions come only from the guide's own sourced question bank (no exam questions are copied).
- Role paths are reading orders over existing topics; every topic, case and twin keeps its own sources.

## 10.39.0 (2026-12-19)

- New Case lab (header button): 11 architect design cases (transition path for several ECC systems, cloud package, a custom field under clean core, reading data in ABAP Cloud, routing IDocs through middleware, SAC model types, migration approach, custom code scoping, controlling area for a new company code, fit-to-standard change requests, exposing an API to a partner). Read the situation, pick an option, write your reasoning, then see how each option plays out, which decision drivers your reasoning covered and the sourced model answer with the risks to watch.
- Your answers are saved on this device and included in the progress backup. Export any case as a decision record (Markdown: context, options, decision, reasoning, consequences, risks, sources).
- Every option, outcome and model answer restates the sourced statements of an existing scenario (same sources).

## 10.38.0 (2026-12-19)

- New Process twin (header button): two end-to-end processes run one set of numbers through every stage across modules: Buy, stock and sell a trading good (purchasing, inventory, payables, sales, receivables) and Make to stock and sell (production, product costing, sales, receivables). Each stage shows its T-code, the tables it writes, its journal entry or why nothing posts, the documents so far and the running balances; at the end you see what is still open and the margin. What-if inputs (price control, invoice price, what the customer pays, costs) change every later stage. Post the whole case to the practice ledger as one run.
- Every posting reuses the lines of an existing sourced scenario simulator (Invoice price differs from the purchase order, Order to cash, Customer pays a little less, One production order, Finished production order settled with a variance).

## 10.37.0 (2026-12-19)

- New Structure designer (header button and Enterprise structure topic): build an organizational structure (operating concern, controlling area, company, company codes, plants, storage locations, purchasing and sales organizations with sales areas), see it as a diagram, and get it checked against 11 sourced assignment rules. Each object shows its configuration T-codes and the table that stores it. The design is saved on this device, included in the progress backup, and can be exported as a diagram (SVG).
- Table TKA02 (controlling area assignment, sapdatasheet.org, tier 4).

## 10.36.0 (2026-12-19)

- New Data model explorer (header button): every table with its fields, the T-codes and scenario steps that write it, and a link map. Trace a document follows a scenario through its tables and shows the fields that carry the link from one step to the next. Find a field lists every table that holds a technical field.
- 266 check-table links on 114 tables (field to check table, from the Check table column of each table's sapdatasheet.org page, tier 4); links between scenario steps are derived from the fields both steps store and are labelled that way.

## 10.35.0 (2026-12-19)

- Offline and install (Plan 11.0): Settings › Save backup file / Restore from file moves all progress (interview schedule, practice ledger, challenge score, visited topics, corrections, settings) between browsers and copies.
- On the hosted GitHub Pages site the guide can be installed as an app (manifest + service worker) that opens without internet and updates when online.
- About › Use it offline: download the offline copy (ZIP), install as an app, or carry progress with a backup file.

## 10.34.0 (2026-12-19)

- 17 new tables from sapdatasheet.org (tier 4): TBTCO/TBTCP (background jobs), SNAP (short dumps), TSP01 (spool requests), TSP03 (output devices), E070/E071 (transport requests), HRP1000/HRP1001 (org objects and relationships), PA0000 (actions), PA0015 (additional payments), PA2001/PA2002/PA2006 (absences, attendances, quotas), T569V (payroll control record), HRPY_RGDIR and PCL2 (payroll results).
- 37 table rows on 24 Basis and HCM cards.

## 10.33.0 (2026-12-19)

- 11 new HCM T-code cards from SAP Learning HCM for S/4HANA lessons (organizational management, time recording, data maintenance, payroll reports, correction run): PPOME, PA60, PA61, PTMW, PT50, PA20, PA70, PA03, PC00_M99_CALC, PU01, PC_PAYRESULT.

## 10.32.0 (2026-12-19)

- 46 new Basis T-code cards from SAP Learning system administration lessons that name them (tracing and logging, AS ABAP, profile parameters, printing, output devices, client copy): ST22, ST01, STAUTHTRACE, ST05, ST11, SM50, SM66, SM51, SM04, AL08, SM12, SMENQ, SM13, SM02, SMGW, SMICM, SMMS, ST06, ST02, RZ20, SMLG, DBACOCKPIT, SMX, SLG1, RZ10, RZ11, TU02, SP01, SP02, SPAD, SP11, SP12, SCC1N, SCCLN, SCC9N, SCC8N, SCC7N, SCC5N, SCC3, SCC_CLIENT_SIZE, STC01, STC02, RZ12, BD54, SE01, SE09.

## 10.31.0 (2026-12-19)

- 28 new EWM T-code cards: /SCWM/GR, /SCWM/IDN, /SCWM/ODR, /SCWM/TODLV_O, /SCWM/TODLV_I, /SCWM/ADPROD, /SCWM/ADHU, /SCWM/TO_DISP, /SCWM/POST_GI_ODO, /SCWM/ADGI, /SCWM/POST, /SCWM/PACK, /SCWM/LOAD, /SCWM/UNLOAD, /SCWM/TU, /SCWM/REPL, /SCWM/PI_CREATE, /SCWM/PI_COUNT, /SCWM/PI_PROCESS, /SCWM/WM_ADJUST, /SCWM/ISU, /SCWM/LS10, /SCWM/LS11, /SCWM/SBUP, /SCWM/SBST, /SCWM/LS03, /SCWM/GWL, /SCWM/WAVETMP. Names and purpose from SAP's Fiori apps library; process steps from the SAP Learning EWM lessons where one covers them (they name no T-codes).
- 15 new Basis and HCM cards from SAP Learning lessons that name them: SM36, SM36WIZ, SM37, SM37C, SA38, SM64, SM62, SM69, SM65, SM21, AL11, SPAM, SU3, PA30, PA40.

## 10.30.0 (2026-12-19)

- Interview practice: new question type Tables and fields, built from the guide's sourced tables. Which table a scenario step writes (from the values it stores), and which technical field holds a value in a table.

## 10.29.0 (2026-12-19)

- Follow-ups from the user's research check of the 10.28 audit. New tables (sapdatasheet.org, tier 4) where the removed fields really sit: EKKN (PO account assignment), EBKN (requisition account assignment), ANLZ (time-dependent asset assignments), EKET (PO schedule lines), VBKD (payment terms, Incoterms), MAST (material-BOM link), CRTX (work center texts).
- 17 card rows and 18 scenario step rows added with these tables.
- Wording: AFKO-GASMG header scrap vs AFPO-PSAMG item scrap; AFPO-DWERK item plant vs AUFK-WERKS header plant; BKPF-LDGRP vs ACDOCA-RLDNR; FINSC_LEDGER table vs transaction; EWM tables are EWM-only and /SCWM/AQUA is available quantity, not the quant table; settlement entries labelled as the FI view with the standard-price condition.
- CSKS-SEGMENT removed (only one third-party source; not in the second mirror).

## 10.28.0 (2026-12-19)

- Accuracy audit: every table field (163 of 169 tables) cross-checked against a second data dictionary mirror (sapdatasheet.org). ACDOCA, MATDOC, PRCD_ELEMENTS, FINSC_LEDGER and two EWM tables are S/4HANA-only and have no second mirror.
- 27 field meanings corrected (for example T011 net profit/loss items were swapped, T090NA METHBT is the maximum amount method, AFKO GASMG is scrap quantity, REGUH UIBAN is our house bank IBAN).
- 39 fields removed or replaced because that table does not hold them (for example cost center sits in EKKN/EBKN/ANLZ, not EKPO/EBAN/ANLA; payment terms and Incoterms sit in VBKD, not VBAK); 115 card and step rows updated.
- Scenarios co88var and pccsettle: variance settlement now credits the inventory change account and debits the price difference account, as the settlement lesson states.
- Repeated source tags removed on 11 scenarios.

## 10.27.0 (2026-12-19)

- Tables suggested by the user, each checked against a data dictionary mirror before use: T090NP (period control), T090NS/T090NSG (multilevel methods), T042/T042A/T042B/T042E/T042Z (payment program), FINSC_LEDGER (ledgers), T030H (exchange rate difference accounts), T683 (procedures), T399X (order type parameters), TCJED (project coding mask) from se80.co.uk; TVAP (item categories) from sapdatasheet.org (tier 4). T030 on OB53, T683S on OBYZ, T001K on OMWM.
- 17 card table rows on configuration cards.

## 10.26.0 (2026-12-19)

- Table dictionary +20 configuration tables: T880 (companies), T001U (clearing between company codes), TKA3A (default account assignment), T001D/T001Q (validations, substitutions), T011 (financial statement versions), T040 (dunning keys), T047M (dunning areas), T056P (interest rate values), TCURF (translation ratios), TCK03 (costing variants), TBP1C (budget profiles), TSPA/TVTW (divisions, channels), T093C (Asset Accounting company codes), ANKB (asset class depreciation areas), T090NA (depreciation keys), TCJ_C_JOURNALS/TCJ_TRANSACTIONS (cash journal), T049L (lockboxes). Field names from se80.co.uk (tier 4).
- 22 card table rows on configuration cards.

## 10.25.0 (2026-12-19)

- Table dictionary +22 configuration tables: T012 (house banks), T043T/T043G/T043S (tolerance groups), T074 (special G/L accounts), T047A (dunning procedures), T040S (dunning blocks), T056 (interest indicators), T683S (pricing procedure steps), T024W, TVKWZ, TVSWZ (plant assignments), TVSTZ (shipping point determination), T030K (tax accounts), ANKA (asset classes), T095 (asset accounts), TCJ41 (project profiles), TKB1A (settlement profiles), TJ20 (status profiles), T157D (movement reasons), TSKD/TSKM (tax classifications). Field names from se80.co.uk (tier 4).
- 27 card table rows on configuration cards.

## 10.24.0 (2026-12-19)

- Table dictionary +18 configuration tables: NRIV (number ranges), T077D/T077K/T077S (account groups), T004 (charts of accounts), T009 (fiscal year variants), T134 (material types), T023 (material groups), T024 (purchasing groups), T024E (purchasing organizations), T001L (storage locations), TVST (shipping points), TVEP (schedule line categories), T683V (pricing procedure determination), T003O (order types), TVTA (sales areas), T169G (invoice tolerances), T001K (valuation areas). Field names from se80.co.uk (tier 4).
- 28 card table rows on configuration cards (number ranges, account groups, org units, SD and MM settings).

## 10.23.0 (2026-12-18)

- Table dictionary +12: FEBKO, FEBEP (bank statements and lockbox), T030 (automatic account determination), T007A (tax codes), T003 (document types), TBSL (posting keys), T052 (payment terms), T001 (company codes), T001W (plants), TVKO (sales organizations), TKA01 (controlling areas), T811C (allocation cycles). Field names from se80.co.uk (tier 4).
- 127 card table rows and 14 scenario step rows: clearing, asset, bank statement, CO reposting, display and key configuration cards now show their tables.

## 10.22.0 (2026-12-18)

- Table dictionary +18: IKPF, ISEG (physical inventory), MHND (dunning), PAYR (cheques), WITH_ITEM (withholding tax items, India challan fields), AGR_USERS, USR02 (roles and users), VBKPF (parked documents), IMPTT, IMRG (measuring points and readings), KONH, KONP (condition records), CDHDR, CDPOS (change documents), MARV (MM periods), T001B (posting periods), TCURR (exchange rates), QAMR (inspection results), QMFE (notification items). Field names from se80.co.uk (tier 4), checked against each table's full field list.
- 97 card table rows and 16 scenario step rows added, so physical inventory, dunning, cheque, TDS challan, parking, condition, change log, period and QM steps now show where data is stored.

## 10.21.0 (2026-12-18)

- Table dictionary: MATDOC, PRCD_ELEMENTS, COBRB (settlement rules), BPGE and BPEJ (budgets), /SCWM/ORDIM_O and /SCWM/AQUA (EWM) with field names (third-party dictionary se80.co.uk, tier 4; MATDOC and PRCD_ELEMENTS also backed by SAP KBAs).
- 22 card table rows and 64 scenario step rows added: goods movements now show MATDOC, sales and billing show PRCD_ELEMENTS, settlement shows COBRB, budgets show BPEJ/BPGE, EWM shows warehouse tasks and stock.
- Build & extend: released CDS views for MM, PP, PM, QM, EWM and SD pricing, checked against SAP's own released-API list on GitHub.

## 10.20.0 (2026-12-18)

- 18 new scenarios: revenue reposting (KB41N), collective conversion (CO41), budget return (KO26), collective requisition release (ME55), late receipt after MMPV, voided cheque (FCH9), changed assessment cycle (KSU2), scheduling agreement (ME31L), WBS settlement rules (CJB2), order overhead and revaluation (CO43, MFN2), frozen count with recount (MI33, MI11), new price record (VK31), background billing (VF06, VF31), cost center lock (KS01, KS02), payment block (FB02), TDS challan reversal (J1INREV), time-based maintenance plan (IP41), valuation delta reversal (MRN9DELTA).
- Each step shows its entry or why there is none; each scenario has a simulator.

## 10.19.0 (2026-12-18)

- 13 new scenarios: parked PO invoice (MIR7), parked credit memo (FV65, FBV0), dunning run (F150), automatic GR/IR clearing (F.13), PO release (ME29N), contract release order (ME31K), collective delivery and billing (VL10, VF04), hand-written cheque (FCH5), manual bank statement (FF67), line item reposting (KB61), year-end carryforward and asset close (FAGLGVTR, FAA_CLOSE_FISC_YEARS, OKP1), TDS correction (J1INJV), reviewed PO accrual (ACEPROPOSALRUN).
- Each step shows its entry or why there is none; each scenario has a simulator.

## 10.18.0 (2026-12-18)

- 6 new scenarios that use the new cards: manual inspection lot (QA01, QE01, QF01, QA11), counter-based maintenance (IK01, IP43, IK11, IP10, IW41), reservation then goods issue (MB21, MIGO), planned order to purchase (MD11, MD14, ME21N, MIGO), year-end batch count (MI31, MI32, MI34, MI37), order budget supplement (KO22, KO24, FB60).
- Each step shows its entry or why there is none; each scenario has a simulator.

## 10.17.0 (2026-12-18)

- 62 new Production, Quality and Maintenance T-code cards: CS12, CS13, CS14, CS20, CA11, CA13, CR11, CR13, CO14, CO15, CO12, CO16N, CO07, CO08, MD11, MD12, MD14, MD62, MD63, MD09, MD45, QA01, QA02, QA12, QA13, QA16, QE01, QE03, QF01, QF03, QM02, QM10, QM11, QS24, QS41, QS42, IA01, IA03, IA05, IA07, IB01, IB03, IK01, IK03, IK11, IK13, IP02, IP12, IP19, IP24, IP41, IP42, IP43, IW28, IW34, IW43, IW45, IW49, IE05, IH08, IH06, IQ09.
- Covers BOM and routing displays, capacities, production confirmations, planned orders and planned independent requirements, inspection lots, usage decisions, results and defects, quality notifications, catalogs, task lists, equipment BOMs, measuring points, maintenance plans and strategies, and maintenance lists.

## 10.16.0 (2026-12-18)

- 51 new Materials Management and Sales T-code cards: ME14, ME15, ME1W, ME04, ME06, ME3N, ME35K, ME32L, ME33L, MI02, MI03, MI05, MI06, MI11, MI31, MI32, MI33, MI34, MI37, MICN, MIBC, MMPV, MMRV, MB21, MB22, MB23, MB24, MB53, MB59, MB5L, MBLB, MM04, MM19, MIR5, VA11, VA13, VA15, VA22, VA45, V.01, V.14, V.15, VL06F, VL31N, VL33N, VK31, VK32, VK33, VF21, VF23, VF26.
- Covers physical inventory (batch creation, blocking, freezing, recounts, cycle counting), info records, source lists, outline agreements, MM period control, reservations, stock displays, inquiries, sales lists, condition maintenance and invoice lists.

## 10.15.0 (2026-12-18)

- 34 new Controlling T-code cards: KO24, KO26, KO25, KO27, KOB4, KO30, KO32, KB61, KB63, KB64, KB41N, KB13N, KB14N, KB33N, KB34N, CO43, MFN2, CPTD, CO8A, KKAS, KKAT, KKAQ, KKS6, KKS1, KOB3, KSB5N, KSB2, KOB2N, KP27, KAH2, KAH3, KSU6, KSV6, KE24.
- Covers internal order budget updates and availability control, line item and revenue repostings, period-end steps for manufacturing orders (template allocation, revaluation, overhead, co-product presettlement, WIP, variances) and the main displays.

## 10.14.0 (2026-12-18)

- 17 new Finance T-code cards: FB03L, FB04, FBU3, FK10N, F.08, FBV5, FBZ8, FBD3, F.15, FF7AN, FF7BN, FF65, FB07, FBS1, F.81, FBD1, F.14.
- Two new scenarios: accrual entered with FBS1 and reversed with F.81; monthly rent posted by the recurring entry program (FBD1, F.14).
- New source: SAP Learning lesson on posting accruals and deferrals.

## 10.13.0 (2026-12-18)

- 6 second scenarios: F-92 asset sold at a loss, IW41 partial and final confirmation, F-44 invoice against two credit memos, F-03 clearing with a small difference, KO8G settlement to assets under construction, FV60 parked supplier invoice posted with FBV0.
- Each step shows its entry or why there is none, plus tables; each scenario has a simulator.

## 10.12.0 (2026-12-18)

- 9 second scenarios: F.19 invoiced not delivered, J1INCHLN one challan for two suppliers, KB11N cost center to order, CO11N partial and final confirmation, FAGLF101 customer credit balance, F.52 interest income, TBB1 fixed-term deposit, VL06O goods issue for two deliveries, KB31N headcount then assessment.
- Each step shows its entry or why there is none, plus tables; each scenario has a simulator.

## 10.11.0 (2026-12-18)

- New scenario: customer pays a 20% advance (request F-37, receipt and clearing with the Fiori apps Post Customer Down Payment and Clear Customer Down Payment, final payment F-28).
- New T-code cards F-37 (customer down payment request) and F-54 (clear supplier down payment); the supplier advance scenario now names F-54 for its clearing step.
- F-29 and F-39 are not in SAP's 2025 Fiori apps library list of classic transactions, so the guide names the Fiori apps from SAP Learning instead.

## 10.10.0 (2026-12-18)

- 7 second scenarios: ABAVN fully depreciated asset, AIAB and AIBU split to two assets, FBCJ customer cash and bank deposit, VL09 quantity correction, MR8M invoice with a price variance, MRRL two receipts in one run, KGI2 material overhead.
- Each step shows its entry or why there is none, plus tables; each scenario has a simulator.

## 10.9.0 (2026-12-18)

- 10 new scenarios: F-02 accrual, F-04 and FB05 post with clearing, F-32 on-account clearing, KSPI and KP26 plan prices used in actual allocations, F110S scheduled payment run, AS11 sub-number with F-90 and AS02, MI07 shortage, FAGL_FCV supplier valuation.
- Each step shows its entry or why there is none, plus tables; each scenario has a simulator.

## 10.8.0 (2026-12-18)

- 8 second scenarios for T-codes that had only one: KSU5 (fixed percentages), KSV5 (electricity), CO88 (variance), CK24 (price down), MR21 (moving average), MRKO (monthly settlement), KB21N (to an order), QA11 (lot accepted).
- Each step shows its entry or why there is none, plus tables; each scenario has a simulator.

## 10.7.0 (2026-12-18)

- 10 new scenarios for posting T-codes that had none: KO8G, KK87, CK40N, IW31/IW32/IW42, IW44, VF02, MRN9, /SCWM/PRDI and /SCWM/TO_CONF, FLB2 and FLB1, MF60 and CO27.
- Each step shows its entry or why there is none, plus tables; each scenario has a simulator.
- Ask the guide: "run MRP" leads with MD01N again.

## 10.6.0 (2026-12-18)

- 14 new Finance scenarios for T-codes that had none: FB75, F-44 and FBRA, FBV0, FB01, F-03, F-92, ABUMN, AIBU, ABZU, ACEPOSTINGRUN, FAGLF101, FBU8, FF.5 and FEBAN, F.52.
- Each step shows its entry or why there is none, plus tables; each scenario has a simulator.

## 10.5.0 (2026-12-18)

- Plan 10 complete: every scenario step in the guide now shows its accounting entry or why there is none (142 steps added in this batch), and 197 of 364 steps list their tables.
- New tables with field names: BUT000 (business partner), EDIDC (IDoc control record), PA0001 and PA0008 (HR master data).
- The BP card shows the partner table; WE02 and PCP0 show theirs.
- Build & extend tabs on SuccessFactors, Ariba, Customer Experience and Integration.
- PDF: each scenario step shows its entry or no-entry reason and tables, cards show where the data goes, plus new appendices Table dictionary and Build & extend.

## 10.4.0 (2026-12-18)

- Plan 10, Production, Quality, Maintenance, Warehouse: 16 new tables with field names (AFKO, AFPO, RESB, AFRU, STKO, STPO, CRHD, PLAF, PLKO, QALS, QAVE, QMEL, EQUI, IFLOT, AFIH, MPLA).
- 62 cards show where the data goes.
- Every Production, Quality, Maintenance and Warehouse scenario step shows its entry or why there is none, plus tables (27 of 31 steps with tables).
- 3 new scenarios: a production order table by table, an inspection lot rejected and scrapped, preventive maintenance from a plan.
- 18 new cards: CO40, CO41, CO13, MD05, MD06, MD13, CS11, CS15, CM01, QA03, QM03, IW23, IW29, IW33, IW39, IW47, IP03, IH01.
- Build & extend tabs on PP, QM, PM and EWM. No EWM table field names yet (no reachable source).

## 10.3.0 (2026-12-18)

- Plan 10, Sales: new tables with field names (VBAK, VBAP, VBEP, LIKP, LIPS, VBRK, VBRP, VBFA, KNA1, KNVV).
- 29 cards show where the data goes, including the document flow (VBFA) from order to delivery to invoice; the BP card shows the customer and supplier views it fills.
- Every Sales scenario step shows its entry or why there is none, plus tables (25 of 29 steps with tables).
- 3 new scenarios: quotation to invoice with the document flow, reversing a goods issue (VL09), order on billing block.
- 12 new cards: VA23, VA25, VA43, VA14L, V.02, V23, VL06G, VL06P, VL22N, VF05, VF31, VL09.
- Build & extend tab on Sales: RICEFW, ABAP (I_SalesOrder, I_BillingDocument, simplified data model) and SAP BTP.

## 10.2.0 (2026-12-18)

- Plan 10, Materials Management: new tables with field names (MARA, MARC, MARD, EBAN, EKBE, RBKP, RSEG, EINA, EINE, LFA1, EORD).
- 46 MM T-code cards show where the data goes (MIRO now also shows the invoice document RBKP/RSEG and the PO history EKBE).
- Every MM scenario step shows its entry or why there is none, plus tables (22 of 30 steps with tables).
- 3 new scenarios: requisition to invoice table by table, physical inventory surplus, invoice blocked for payment and released.
- 22 new cards: ME51N, ME53N, ME22N, ME2N, ME1L, ME1M, ME3M, ME3L, ME39, ME2K, ME9F, MEK3, MB5S, MR51, MM01, MM03, MSC3N, MI01, MI04, MI20, MI07, MRBR.
- Build & extend tab on MM: RICEFW, ABAP (I_Supplier, MATDOC) and SAP BTP.

## 10.1.0 (2026-12-18)

- Plan 10, Controlling: new tables with field names (CSKS, CEPC, AUFK, CSLA, KEKO, KEPH, MBEW) and Controlling fields on ACDOCA (KOKRS, RKCUR, PPRCTR, PSEGMENT, RASSC).
- 37 Controlling T-code cards show where the data goes.
- Every Controlling scenario step shows its entry or why there is none, plus tables (35 of 44 steps with tables).
- 4 new scenarios: distribution of rent, manual cost reposting, overhead on a production order, work in process at month-end.
- 11 new cards: KB11N, KO03, KOB1, KO23, KE5Z, CK13N, CKM3N, KSBT, KSV3, KSU3, KAH1.
- Build & extend tab on Controlling: RICEFW, ABAP (I_CostCenter, I_ProfitCenter) and SAP BTP.

## 10.0.0 (2026-12-18)

- Plan 10, Finance pilot: a table dictionary with technical field names (ACDOCA, BKPF, REGUH, ANLA, LFB1, KNB1, SKB1, EKKO, EKPO).
- Finance T-code cards show where the data goes: tables and fields written or read.
- Every Finance scenario step now shows its accounting entry or why there is none, and the tables and fields it writes (58 of 69 steps with tables).
- New Build & extend tab on Financial Accounting: RICEFW examples, ABAP (released CDS view I_JournalEntryItem, clean core) and SAP BTP.
- 3 new Finance scenarios (journal entry verification, evaluated receipt settlement, invoice cancellation) and 8 new cards (FB03, FBL3N, F-02, F-04, FV50, FBV2, FBV3, FB09).
- Field names come from a third-party table reference (tier 4) because SAP's own pages rarely list them; each shows its source.

## 9.22.0 (2026-12-17)

- People: performance form route maps, step types and rating scales; recruiting applicant status sets and rules.
- Customer experience: service level agreements in SAP Service Cloud. Integration: IDoc type vs message type, inbound/outbound flow, qRFC monitors (SMQ1, SMQ2 cards).
- 4 setup steps and 10 quiz questions. New sources: four SAP Learning lessons.

## 9.21.0 (2026-12-17)

- Procurement: evaluated receipt settlement and automatic purchase orders from requisitions.
- Sales: presales documents, copying control and completion rules, condition record maintenance.
- 17 T-code cards for everyday transactions (MRRL, ME57, ME5A, ME28, ME2M, ME2L, MB51, VA21, VA02, VA03, VA05, VK12, VK13, VL02N, VL03N, VF02, VF03) and 5 quiz questions.
- New sources: six SAP Learning lessons.

## 9.20.0 (2026-12-17)

- Maintenance deepened: technical asset structure, install/dismantle, serial numbers, maintenance strategies and plan types, plan scheduling, confirmations (PCNF/CNF) and completion (TECO, NOCO).
- Warehouse (EWM) deepened: warehouse structure, quants, supply chain unit, warehouse process types, goods issue with outbound delivery orders, waves.
- New Run steps with 26 T-code cards (IW21, IW22, IW31, IW32, IW38, IW41, IW42, IW44, IE01-03, IL01-03, IQ01-03, IP01, IP10, IP11, /SCWM/MON, /SCWM/PRDI, /SCWM/PRDO, /SCWM/TO_CONF, /SCWM/WAVE, /SCWM/LS01) and 9 quiz questions.
- New sources: fourteen SAP Learning lessons.

## 9.19.0 (2026-12-17)

- Production planning deepened: production master data (BOM, routing, work center, production version), planned order conversion, availability check and checking control, order release, lot sizing and scheduling.
- Quality management deepened: master inspection characteristics, inspection plans and plan selection, the inspection lot lifecycle and usage decision.
- New Run steps with 25 T-code cards (CO01, CO02, CO05N, COHV, CO24, MD61, CS01-03, CA01-03, CR01-03, C223, QS21, QS23, QS31, QP01, QP02, QA32, QE51N, QA11, QM01), 5 setup steps, 10 quiz questions.
- New sources: seven SAP Learning lessons.

## 9.18.0 (2026-12-17)

- Controlling deepened (first module of the 'beyond Finance' work): planning (plan categories, ACDOCP, plan sequence, classic vs SAC), statistical key figures, activity type categories, indirect allocation, cost component structure, periodic costs and manufacturing period-end order, profitability segments and characteristic derivation.
- 15 new Run steps with T-code cards (KB31N, KP26, KSPI, KSB1, KO8G, KGI2, KKAO, KKS2, CO88, KK87, CK74N, KKPAN, CKR1, KEDR, KE30) and 3 app steps; 2 new setup steps; 14 new quiz questions.
- New sources: four SAP Learning lessons (planning setup, cost component split, derivation strategy, periodic costs).

## 9.17.1 (2026-12-17)

- T-code index: long T-codes (for example FAA_CLOSE_FISC_YEARS, ACEPOSTINGRUN) no longer overlap their description; they wrap inside a wider code column, at underscores where possible.

## 9.17.0 (2026-12-17)

- All 250 'Why' explanations in interview practice were read against the model answer and the guide's sources. 206 are fully supported by facts the guide already sources: they now show those sources and lose the unverified badge.
- One was wrong and is fixed: the SAP Activate phases (the guide's source lists Prepare, Explore, Realize, Deploy and Run).
- 44 add details the guide has no source for (for example extra T-codes, release history or rules of thumb); they keep the unverified badge.

## 9.16.0 (2026-12-17)

- S/4HANA notes on 10 more T-code cards: asset master and Asset Explorer (AS01, AS02, AS03, AS11, AW01N: New Asset Accounting only), supplier and customer line items (FBL1N, FBL5N: item tables are views over the journal entry), product costing (CK11N, CK40N: Material Ledger always active) and cancelled material documents (MBSM: MATDOC).
- Each note repeats a change the guide's sources already state.

## 9.15.0 (2026-12-17)

- Phones: the Ask box has its own full-width row instead of a tiny square next to the mode buttons.
- Phones: Run tables show the Fiori app under each task; before, that column was hidden off the right edge.
- Phones: the practice ledger's tabs scroll sideways instead of being cut off, and the starter scenario buttons are styled.
- Area and galaxy names that would collide or sit at the screen edge move to a free spot instead of disappearing (the MySQL galaxy had no name on phones).

## 9.14.0 (2026-12-17)

- The last 2 setup steps marked unverified now have sources and lose the badge: where the India GST access sequences JGSI/JGSO are kept (inside Check Calculation Procedure under Tax on Sales/Purchases › Basic Settings) and the Project System path to Define Control Key for network activities.
- Both rest on third-party references (tier 4), since SAP's own pages for these paths are not readable from here. Nothing in the guide now comes only from Claude's own knowledge.

## 9.13.0 (2026-12-17)

- Posting simulators (and ledger challenges) for three scenarios that only showed a message: Business Network order collaboration (goods receipt, invoice, payment), extending a material to a new plant (the first goods receipt, or the error when the accounting view is missing), and the credit block (goods issue and billing post only once the order passes or the analyst releases it).
- The other message-only scenarios stay that way on purpose: setup, security, data, integration and project work posts nothing to the ledger.

## 9.12.0 (2026-12-17)

- Interview practice no longer asks 24 questions twice: scenario questions that repeated a topic question are replaced by new questions about the scenario itself (for example why a correct role still fails, where a service quotation is accepted, or what a BTP entitlement is missing).
- Built only from each scenario's sourced steps and problems.

## 9.11.0 (2026-12-17)

- 9 new scenarios for the last topics without one: setting up the structure for a new legal entity, a demand plan in SAP IBP's Excel add-in, first steps in ABAP Cloud, choosing the path from ECC to S/4HANA, RISE with SAP or SAP GROW, running a project with SAP Activate, a slow report on SAP HANA, switching on Joule, and planning an SAP certification.
- Every topic on the map, apart from the accounting concept topics, now has at least one scenario. All built from facts and sources already in the guide.

## 9.10.0 (2026-12-17)

- 9 new scenarios for topics that had none: a user who still lacks authorization after getting a role, finding where a failing Fiori OData call breaks, building a small app the RAP way, an access request with a segregation-of-duties risk, checking custom code for S/4HANA, loading data with the migration cockpit, adding a custom field the clean core way, giving a team a BTP service, and purchase order collaboration on SAP Business Network.
- All built from facts and sources already in the guide.

## 9.9.0 (2026-12-17)

- 10 new scenarios for areas that had few: profit center derivation (with a posting simulator), one business partner as customer and supplier, extending a material to a new plant, recruiting to onboarding, a performance review cycle, a Service Cloud case that becomes an S/4HANA service order, shop events to Engagement Cloud, exposing an API through API Management, a first system conversion on a sandbox, and a Fiori launchpad space for a business role.
- Every area of the map now has at least one scenario except the accounting concepts, which are covered inside other scenarios.
- S/4HANA notes on 7 more T-code cards: profit center (KE51, KE52, KE53: part of the universal journal) and material master (MM02, MM50, MM17, FLETS: 40-character material number, MRP areas, commodity code).
- All built from facts and sources already in the guide.

## 9.8.0 (2026-12-17)

- Interview practice: type your answer before you open the model answer (optional). The model answer is split into key points; the points your words match are ticked, and you can change any tick.
- A rating is suggested from the points you covered: all of them Good, at least half Hard, fewer Again. You still choose the rating.
- Typing in a text box no longer triggers the page's keyboard shortcuts.

## 9.7.0 (2026-12-17)

- New: Ledger challenges (Practice ledger → Challenge, or "Challenge me" under any scenario simulator). Read the situation and post the journal entry for one step yourself: choose the accounts, debit or credit, and the amounts.
- Your entry is checked line by line against the scenario's sourced simulator: right, wrong side, wrong amount, missing or not part of the entry. You then see the correct entry with its sources, can post it to your practice ledger, and move on to the next step.
- "Same step, new numbers" scales the amounts so you practise the logic, not the figures. Score and streak are saved in your browser.
- Green and red result text is easier to read in dark mode.

## 9.6.0 (2026-12-17)

- New: Practice ledger. Every scenario simulator has a "Post to my practice ledger" button. Posted entries become numbered documents in your own sandbox ledger (header: Practice ledger), with a journal, a trial balance per currency, account line items with a running balance, and the process paths your postings took.
- Reverse any posted document (a new document with debit and credit swapped), and export the ledger as CSV or as an OCEL 2.0 event log for process-mining tools.
- The ledger is a study model built only from the guide's sourced scenarios, not SAP's universal journal (ACDOCA); accounts are the scenario's account names. It is saved only in your browser.

## 9.5.0 (2026-12-17)

- Smaller page: the guide data is stored compressed inside the page and unpacked when it opens. The page file went from about 2.7 MB to 1.4 MB.
- Ask the guide: questions such as "what is a company code" or "explain the universal journal" now lead to the topic that explains it. An exact task name such as "create material" finds its T-code (MM01). Run steps without a T-code (for example the depreciation run) and Fiori apps can now be the best match.

## 9.4.0 (2026-12-17)

- Interview practice now uses FSRS spaced repetition. After you check an answer, rate it Again, Hard, Good or Easy; each button shows when the question will come back. Questions come back just before you are likely to forget them, with the weakest ones first.
- Set your interview date to see how much you are likely to remember on that day and how many questions need a refresh before then.
- Your earlier progress carries over, and the page keeps an untouched copy of it in this browser.

## 9.3.0 (2026-12-17)

- Easier with a keyboard or screen reader: windows such as About, Settings and the T-code index take the focus when they open, keep Tab inside, and give focus back when they close. Escape closes Settings and About even from a field. Some button names now match what the button shows.
- Behind the scenes: automatic accessibility checks (WCAG 2.1 AA rules) on 12 views, a test that tries to inject HTML through every text in the guide, and unit tests that check the posting simulator gives the same results on the page as in the build.

## 9.2.0 (2026-12-16)

- Works fully offline: the 3D map library (three.js, upgraded from r128 to r187) and the Manrope font are now built into the page, so nothing is downloaded from the internet. The page file is larger (about 2.7 MB) but needs no connection after it opens.
- The 3D map draws all connection lines in three batches instead of one per line, which is lighter on phones. It should look the same.

## 9.1.0 (2026-12-16)

- Behind the scenes: the guide data now has a formal schema, and the build refuses data with a missing source, an unknown area or a malformed version. GitHub checks every change automatically.
- Behind the scenes: the page code is now kept as separate source files (TypeScript, Vite) and built into the same single offline page, with about 10% less code to load. Nothing on the page should look or work differently.

## 9.0.0 (2026-12-16)

- New name: ERP Knowledge Atlas, a study guide for SAP S/4HANA (was The SAP Knowledge Graph, which is also the name of an SAP product). Your visited topics and saved corrections carry over.
- About panel: clearer trademark and not-affiliated notice.
- Behind the scenes: automated page tests (Ask the guide answers, old-code lookup, T-code cards, scenario balance, interview) run before each release.

## 8.9.0 (2026-12-16)

- PDF: new appendix "What is different in S/4HANA" (new and changed T-codes with source, and older codes with the S/4HANA code to use). T-code card pages in the PDF now show the S/4HANA difference too.

## 8.8.0 (2026-12-16)

- 26 new interview questions for Platform (S/4HANA and ECC maintenance, HANA, cloud editions, Joule, clean core), Build & operate (transports, roles, GRC, ABAP Cloud, CDS, RAP, OData), Data & analytics (Business Data Cloud, Datasphere, BW/4HANA) and Moving to S/4HANA, each built from facts already sourced in the guide.

## 8.7.0 (2026-12-16)

- 24 new interview questions for People (SuccessFactors, Employee Central, Recruiting, HCM for S/4HANA), Customer experience (Sales, Service, Commerce, Engagement Cloud), Spend (Ariba, Fieldglass, Concur) and Integration, each built from facts already sourced in the guide.

## 8.6.0 (2026-12-16)

- Interview practice: 250 explain-it questions now show a short "Why" after the model answer, from a reader-supplied review. They carry the "unverified" badge because they were not checked against SAP sources; the model answers themselves are unchanged.

## 8.5.0 (2026-12-16)

- Corrected from a reader review, each point checked against SAP: tax category ('<' and '>' mark the tax accounts themselves; '-', '+', '*' are for other accounts).
- Extension ledgers: not only manual postings; P line items hold predictions and commitments, S line items simulations.
- Order settlement: FI document only for external receivers, but in S/4HANA internal settlement lines are still in the universal journal (ACDOCA).
- Depreciation run: Schedule Asset Accounting Jobs, and AFAB in SAP GUI. PCIP answer now says it is the S/4HANA Cloud cost condition (VPRS must not be used there).
- New: India Income-tax Act 2025 (from 1 April 2026) renumbers TDS sections; check withholding tax keys. Asset write-up (ABZU) and manual depreciation are now separate rows. iFlow: at most one sender adapter, or none.

## 8.4.0 (2026-12-16)

- Interview practice: new S/4HANA questions. Drill: which T-code you use in S/4HANA instead of an old code (XK01 → BP, MBSL → MIGO, AB01 → AB01L, GCA1 → GLGCA1 and more). Open questions: what is different in S/4HANA for MIGO, VA01, VF01, FS00, BP, MD01N, FI12_HBANK and others, with the source shown with the answer.

## 8.3.0 (2026-12-16)

- "What is different in S/4HANA" on 34 more T-code cards: every posting T-code (invoices, payments, asset retirements, settlements, confirmations, payroll posting and more) now says its lines go to the universal journal (ACDOCA).
- BP is marked new in S/4HANA (customers and suppliers as business partners). FI12_HBANK: bank accounts live in Bank Account Management. FAGLF101: regrouping runs as FAGL_CL_REGROUP in current releases.

## 8.2.0 (2026-12-16)

- The guide stays focused on S/4HANA: T-code cards show only what is different in S/4HANA (changed or new, with source). The "ECC history not sourced yet" and "Same in ECC 6.0" labels are removed.
- Old ECC codes still lead to the S/4HANA code to use (for example XK01 → BP, MBSL → MIGO).

## 8.1.0 (2026-12-16)

- ECC vs S/4HANA on 120 more T-code cards: Controlling, purchasing, inventory, sales, production, quality, maintenance and projects.
- Sales documents (VA01, VL01N, VL10, VF01, VF04): same screens, but status now sits in the document tables (VBUK/VBUP are gone) and pricing results in PRCD_ELEMENTS instead of KONV.
- MIGO: material documents in MATDOC instead of MKPF/MSEG. MD01N is MRP Live; MD04 is the view to use because MRP Live creates no static MRP lists. Allocation cycles KSU1/KSV1 and their run codes: universal allocation now covers them.
- Old codes: MBSL → MIGO, MD01/MD02/MD03 → MD01N (still available), PRAA obsolete (business partner synchronization).
- Not sourced yet: 105 of these cards (mostly setup codes) show "ECC history not sourced yet".

## 8.0.0 (2026-12-16)

- Every Finance T-code card (159) has a new "ECC vs S/4HANA" section: same, changed, new, or not sourced yet, with a source.
- Changed for posting T-codes: same screens, but in S/4HANA the lines go to the universal journal (ACDOCA). FS00 now also maintains cost elements.
- Old ECC codes lead to their S/4HANA replacement: XK01–XK03 and XD01–XD03 → BP, GCA1/GCA6 → GLGCA1/GLGCA6, AB01 and the classic asset codes → their L versions, MK05 obsolete. Type one in the T-code index or Ask the guide.
- T-code index: new filter "ECC vs S/4HANA".
- Not sourced yet: 128 Finance cards (mostly IMG and S/4-only rows) show "ECC history not sourced yet" instead of a guess.

## 7.9.0 (2026-12-16)

- New scenario: bring S/4HANA sales data into SAP Datasphere with a replication flow (HANA versus data lake files storage).
- New scenario: live or import model in SAP Analytics Cloud, and why planning needs an import model.
- New scenario: the nightly BW load failed: find the run, fix, repair or repeat.
- New scenario: send an existing IDoc interface through SAP Cloud Integration (SM59, WE21, WE20, monitoring).

## 7.8.0 (2026-12-16)

- New scenario (People): a new hire in Employee Central reaches S/4HANA payroll, with the ECS4HCM / PA_SE_IN difference.
- New scenario (Spend): a contractor from SAP Fieldglass, from time sheet to supplier invoice and payment, with simulator.
- New scenario (Customer experience): from a Sales Cloud opportunity to an S/4HANA invoice with GST, with simulator.
- New scenario (Technology): moving a configuration change from development to production with transports.

## 7.7.0 (2026-12-16)

- New scenario: reverse a goods receipt posted by mistake (101 → 102, OMBZ after the invoice), with simulator.
- New scenario: India GST on a supplier invoice, same state or other state, with the FF709 and JGSI/JGSO errors.
- New scenario: a bank loan in Treasury (drawdown, interest, repayment by flow type) with simulator.
- New scenario: buying through SAP Ariba with S/4HANA in the back (requisition to payment).

## 7.6.0 (2026-12-16)

- Purchase order document types: correct IMG activity "Define Document Types for Purchase Orders" (SAP Learning).
- Project System: the activity is "Determine Strategy for Settlement Rule" (SAP Help), with what it controls.
- Payroll posting: the activity is "Define Posting Characteristics of Wage Types" (SAP Help).
- GST access sequences JGSI/JGSO: SAP KBA 2877942 warning that they can fall back to standard after an S/4HANA upgrade.
- Network control key: what it controls, from SAP Help.
- PDF: new appendix with SAP's full T-code catalog by module and the Fiori apps with their classic T-codes.
- Still unverified (2): the exact menu path for GST access sequences and for the network control key.

## 7.5.0 (2026-12-16)

- 12 setup steps and 3 cards (VOV7, VOV6, OPL8) lose the "unverified" badge: the IMG activity is now confirmed in SAP Learning or SAP Help (legacy releases) and the T-code in a dictionary mirror. Menu levels between the area and the activity can differ by release.
- Better descriptions for costing variants (OKKN), physical inventory tolerances, freezing book inventory, reasons for movement, and production order type parameters (OPL8).
- Ask the guide: "pay a supplier" now leads with F110 and F-53; customer payments, supplier and customer invoices, goods receipts, sales and purchase orders lead with their main T-code.
- Still unverified (5): GST access sequences JGSI/JGSO, purchasing document types, wage type posting attributes, Project System settlement rule strategy and network control key.

## 7.4.0 (2026-12-16)

- Joule: how to open it (diamond icon, top right of the launchpad), per SAP Learning.
- RFBVOR00: it is a report with no T-code of its own, run from SE38 or SA38.
- New RSMON card (BW administration, Data Warehousing Workbench). Source is a third-party dictionary mirror; no SAP page names it.
- Employee Central: PA_SE_IN versus ECS4HCM corrected (org assignment replication is configurable only in ECS4HCM).
- Treasury: IMG parent path and the seven Link to Other Accounting Components activities now from SAP Help; types sit per product area under Transaction Management; VTBFHAPO confirmed by SAP KBAs.
- GST: Public Cloud activity 102848 Activate Business Place.
- Fieldglass: scope items 22K and 4R2 with communication scenario SAP_COM_0116.
- 9 setup steps and 9 cards (OB28, OBBH, OBA7, OBA1, OK02, OPSA, OPSJ, OPUU, OPUV) lose the "unverified" badge: the codes are confirmed in a dictionary mirror and the paths in tutorials (third-party, tier 4). OBA1, OBA7, OK02 and OPUU wording corrected.
- Checked against the user's second research report; each SAP page and KBA was opened before use. The report's production-entry errors (MD02 'order progress', CO04, C088) are not in this guide: its production rows come from SAP's BJ5 test script.

## 7.3.0 (2026-12-15)

- GST business place: full IMG path (Cross-Application Components › General Application Functions › Business Place), Public Cloud activities 101326 and 101871, error FF709, and the 22 Sep 2025 rate change.
- COGS split: confirmed IMG path and the steps inside the one activity (SAP Learning), Public Cloud activity 102617, category-01 rule.
- Goods receipt reversal: confirmed OMBZ path, set per movement type.
- Employee Central: Business Integration Builder path confirmed, the four SAP integration flows, ECS4HCM add-on.
- SAP Ariba: Configure tab (managed gateway SPRO node, master data export program), document flow both ways, gateway name change.
- SAP Concur: Configure tab (Concur Integration Setup / CTE_SETUP, financial posting with document type KR and employee vendor), new CTE_SETUP card.
- SAP Fieldglass: Configure tab from SAP's scope item 22K set-up guide (communication arrangements; a 2018 guide, so check the current scope item). There is no SPRO node for it.
- SAP Sales Cloud V2: Configure tab (communication system and communication configuration).
- SAP Emarsys renamed SAP Engagement Cloud (SAP News, 19 Feb 2026); Configure tab for its Commerce Cloud, Customer Data Cloud/Platform and Sales Cloud connections.
- Treasury: Configure tab (Transaction Manager IMG area, link to accounting, Public Cloud activity 103014), flow types, borrowed and syndicated loans, flow table VTBFHAPO.
- Sources: the user's research report, with each SAP Learning page, SAP KBA and SAP News item opened and checked before use. Two report details did not match their source and were not used (KBA 3803037 is about error FCO_SFIN080, not FCO_SFIN096).

## 7.2.0 (2026-12-15)

- 22 setup steps now show a full IMG path (General Ledger validations and substitutions, tax procedure and tax codes, costing variants, MM physical inventory and movement reasons, SD item and schedule line categories, PP order types, foreign currency valuation accounts, Project System profiles, coding mask, status profile and network settings). They come from Claude's own SAP knowledge and carry an "unverified" badge.
- Payroll posting setup for SAP HCM for S/4HANA: symbolic accounts, wage type posting attributes, expense and balance sheet accounts (unverified badge).
- 9 new T-code cards: VOV7, VOV6, OPL8, OBA1, OPSA, OPSJ, OK02, OPUU, OPUV.
- Interview mode: T-code drill from SAP's Fiori apps library (leading T-code of a Fiori app, T-code behind a launchpad tile).
- Anything marked "unverified" can be corrected with Suggest a correction.

## 7.1.0 (2026-12-15)

- Ask the guide: the search box now understands tasks in your own words ("pay a supplier", "reverse a goods receipt", "create cost center"), T-codes and Fiori app IDs. It answers with a best match, Fiori apps, run steps, topics, scenarios and setup steps, offline over all 10,638 catalog T-codes.
- Cheat sheet per module (Run tab): one printable page with daily tasks, T-codes with their Fiori app IDs, setup steps, key tables and scenarios.

## 7.0.0 (2026-12-15)

- Every T-code: SAP's own catalog of 10,638 classic transactions released for the Fiori launchpad in S/4HANA 2025 FPS02 is now in the guide, grouped by module. Each module topic has an "All T-codes in this module" button on its Run tab.
- Fiori ↔ T-code map: 773 Fiori apps are linked to the classic T-codes SAP lists for them (leading T-code first). Cards and catalog rows show the Fiori apps for a T-code; app lists show the T-codes for an app.
- Old → New translator: type a classic T-code to see its Fiori apps and launchpad tile, or a Fiori app ID (F-number) to see its classic T-codes.
- Every T-code in the catalog can be tapped: codes without a full card open a short card with the launchpad name, module and Fiori apps.
- Source: SAP Fiori apps reference library (tier 1).

## 6.11.0 (2026-12-15)

- Setup steps: SAP Access Control rule sets (functions, access risks, rule generation); Group reporting versions, consolidation units, hierarchies and the accounting consistency check; Project System project profile, coding mask, status profile, settlement rule strategy, network profile, network type parameters and control key; Transportation Management freight unit building rules and logistics integration profile.
- Project System setup steps are listed without full IMG paths: the source names the settings but not their paths, so they are marked "not confirmed".
- Sources added: 7 SAP Learning lessons.

## 6.10.0 (2026-12-15)

- 112 new T-code cards: every configuration T-code in the guide now opens a card (what it sets, how you reach it, why it matters, where in the guide it is set up). 323 cards in total.
- The cards are built from the guide's already sourced configuration steps and keep their sources and validity tags; customizing cards add the transport step.

## 6.9.0 (2026-12-15)

- Run and Configure steps for the platform and cloud topics: SAP Fiori launchpad spaces and pages, SAP BTP entitlements, SAP HANA cockpit, SuccessFactors Admin Center and permissions, Employee Central hiring, Recruiting requisitions, Performance Management set-up, Integration Suite monitoring, API proxies, Datasphere, SAP Analytics Cloud planning models, BW/4HANA process chains, IBP Excel add-in, Access Control requests and risk analysis, ABAP Cloud projects, RAP, journal entry apps, migration cockpit, SAP Activate, Service Cloud case types, Commerce Backoffice, Emarsys templates, Business Network, key-user extensibility, Joule activation.
- Overview topics with no screens of their own (S/4HANA, ECC, cloud editions, Customer Experience, Business Data Cloud, migration paths, careers) now say so and link to the topics where the work happens.
- Gap report: a config step with a confirmed IMG path no longer counts as a gap just because the activity has no T-code (many IMG activities don't have one); accounting concept topics count as covered by their "How SAP does it" rows.
- New T-code card: RSPC (process chains). Sources added: 24 SAP Learning lessons.

## 6.8.0 (2026-12-15)

- Every T-code on a Run row in the guide now has a card: 40 more for ABAP development (SE11, SE38, SE37, SE24, SE80, SM30, forms), organisational setup (OX15, OX02, OX16, OB13, EC02), business partner (BP, BUCF), system landscape and transports (SCC4, STMS, SE06), roles and users (PFCG, SU01, SU10, PFUD, SU53, SU56), OData and Gateway (SEGW, /IWFND/ services), RFC and IDoc (SM59, WE21, WE20, WE02) and S/4HANA conversion (/SDF/RC_START_CHECK, SNOTE, SPDD, SYCM, ATC, SPAU).
- T-codes containing a slash (V/08, /IWFND/MAINT_SERVICE, /SDF/RC_START_CHECK) are now read as one code.
- Interview practice picks up all new cards and scenarios automatically; the PDF now has every card and scenario of batches 6.0 to 6.8.

## 6.7.0 (2026-12-15)

- New topic: Treasury and cash management (Cash Flow Analyzer, One Exposure, bank account groups and liquidity items, money market deals such as fixed-term deposits).
- New topic: Group reporting (data collection from the universal journal, currency translation, intercompany matching and elimination, investment elimination, Data Monitor and Consolidation Monitor).
- Payroll posting to accounting (posting run, PCP0 card) on SAP HCM for S/4HANA; Spend (SAP Ariba Buying steps, SAP Concur financial posting, SAP Fieldglass contingent workflow) and SAP Sales Cloud lead-to-opportunity now have Run steps.
- 4 new scenarios: fixed-term deposit, intercompany sale eliminated in group reporting, payroll posting, expense report from SAP Concur.
- Sources added: 8 SAP Learning lessons.

## 6.6.0 (2026-12-15)

- New topic: Project System (projects, WBS elements and their operative indicators, networks, budget and availability control, period-end and settlement to assets under construction or cost centers), with cards for CJ30, CJB1 and CJB2.
- Warehouse (EWM): goods receipt steps, warehouse tasks and orders, synchronous goods receipt in embedded EWM, Warehouse Management Monitor.
- Transportation Management: freight units, freight orders, planning in the Transportation Cockpit, tendering, freight settlement documents and accruals.
- 3 new scenarios: investment project settled to an asset under construction and a cost center, goods receipt through EWM, carrier freight cost with accrual and invoice.
- Sources added: 8 SAP Learning lessons (project structures, WBS, budgeting, settlement, period-end, EWM goods receipt, freight settlement, TM features).

## 6.5.0 (2026-12-15)

- Production, Quality and Maintenance T-code cards: every T-code on their Run rows now has a card (MD04, MD01N, MF60, CO27, CO11N, CO03, QP03, CO99).
- New blocks: production order steps, MRP Live planning results, inspection lot creation at goods receipt, technical completion of maintenance orders.
- 3 new scenarios: MRP from forecast to planned orders and requisitions (with a shortage check), goods receipt into quality inspection with accept or reject, corrective maintenance from breakdown to settlement.
- Sources added: 4 SAP Learning lessons (MRP Live, production order processing, maintenance confirmation and completion, quality inspection at goods receipt).

## 6.4.0 (2026-12-15)

- Sales T-code cards: every T-code on a Sales Run row now has a card (VA01, VL01N, VL10, VL06O, VF01, VF04, VF06, VF11, VKOA).
- Sales topic: new blocks on the condition technique (pricing procedure, condition types, access sequences, condition records), delivery control, SAP Credit Management, customer returns and Advanced Returns Management, credit memo requests, and SAP Revenue Accounting and Reporting (IFRS 15 / ASC 606); Run rows for the credit, returns and credit memo apps.
- 4 new scenarios: order to cash with posting simulator, order blocked by the credit check (with a credit check simulator), customer return with credit memo, wrong invoice cancelled and billed again.
- Sources added: 7 SAP Learning lessons (credit management operations, customer returns, condition technique, revenue accounting, delivery control, shipping, credit memo requests).

## 6.3.0 (2026-12-15)

- Materials Management T-code cards: every T-code on the procurement, inventory and material master Run rows now has a card (ME59N, MMBE, ME23N, MB5T, MB52, MB5B, MM02, MM50, MM17, FLETS).
- New Run rows with cards: info records (ME11–ME13), source lists (ME01, ME05), contracts and scheduling agreements (ME31K–ME33K, ME31L), requisition release (ME54N, ME55), Subcontracting Cockpit (ME2ON), consignment stock and settlement (MB54, MRKO), cancelled material documents (MBSM), plus the physical inventory and stock transfer apps.
- Materials Management topic: new blocks on movement types and reversals, transfer postings, special stocks (consignment, subcontracting), physical inventory and outline agreements; 4 configuration steps (physical inventory tolerances, freeze book inventory, reason for movement, GR reversal despite invoices).
- 5 new scenarios with posting simulators: goods issue to a cost center and scrapping, year-end stock count difference, supplier consignment, moving stock between plants, return to supplier.
- Sources added: 9 SAP Learning lessons (physical inventory, differences, subcontracting, contracts, info records, source lists, cancellations and returns, consignment, transfer postings).

## 6.2.0 (2026-12-15)

- New topic: Internal orders (order types, statuses, budget and availability control, settlement, investment orders with assets under construction). The internal order material and its configuration steps moved here from Cost center accounting, which is now named for what it covers.
- Controlling T-code cards: every T-code on a Controlling Run row now has a card: cost centers (KS01–KS03), assessment and distribution cycles (KSU1, KSU2, KSU5, KSV1, KSV2, KSV5), activity allocation (KB21N), profit centers (KE51–KE53, FAGLSKF), costing run and price update (CK40N, CK24), variance calculation (KKS1H), billing release (VFX3), internal orders (KO01, KO02, KO22, KOB1N, KO88).
- Asset Accounting: Asset Explorer (AW01N) and asset under construction distribution and settlement (AIAB, AIBU) added with cards, so Finance stays fully covered.
- 2 new accounting concepts: Capital vs revenue spending, and Standard costing and variances.
- 7 new Controlling scenarios with posting simulators: trade fair on a budgeted internal order, building an office through an asset under construction, IT cost sharing by headcount, maintenance hours at a set rate, new standard cost, production variance, one sale in Margin Analysis.
- Sources added: SAP Help on order settlement and 5 SAP Learning lessons (internal order master data, budgeting, mark and release, costing runs, assets under construction).

## 6.1.1 (2026-12-15)

- Map engine 6.1: areas laid out as a flat galaxy disc spaced by size, so they no longer overlap; area names never sit on top of each other; only area names show at the overview.
- Navigation: a where-you-are trail under the title (Knowledge Nebula › guide › area › topic), tap an area name to fly to it, an area button in every topic, and moving to and from the Knowledge Nebula zooms out and flies in.
- Suggest a correction on any topic, T-code card or scenario. It is saved on your device, shown next to the original as your note, and can be sent to the guide owner as a GitHub issue to be checked against a source.

## 6.1.0 (2026-12-15)

- Finance T-code cards: every T-code on a Finance Run row now has a full card (what it does, how you run it, why the business needs it, what it changes): 94 of 94 Finance T-codes. Codes like FB08, FBRA, F-48, F-92, ABAVN, FBCJ, J1INCHLN and FAGLGVTR included.
- New topic: Inventory valuation in SAP (price control, valuation area and class, material ledger, period-end revaluation and lowest value determination), linked to the IAS 2 concept, MM, product costing and the close.
- 11 new Finance scenarios with posting simulators: reversal and repost, supplier advance, customer short payment, asset life from purchase to scrapping or sale, year-end GR/IR reposting, petty cash, India TDS, India GST (same state vs other state), supplier credit note, month-end accrual, standard price change.
- Where a card can't confirm an effect from a source it says so (for example the G/L side of legacy asset transfer).
- Sources added: 8 SAP Learning lessons (document reversal, parking, G/L clearing, asset acquisitions, retirements and transfers, regrouping, dunning run).

## 6.0.0 (2026-12-14)

- New area: Accounting concepts (22 topics). Each one explains the concept from the IFRS / Ind AS text or SAP's own course material, then shows how SAP carries it out, with the T-codes and settings involved.
- T-code cards (9 to start): what the transaction does, how you run it, why the business needs it, and what it changes (documents, ledgers, sub-ledgers, stock, Controlling, status). Tap a highlighted T-code anywhere in the guide.
- Scenarios tab with 3 Finance pilot scenarios: invoice price differs from the purchase order (standard vs moving average price), supplier paid early with cash discount, and a foreign-currency customer invoice revalued at month end. Each has journal entries, a posting simulator, what changes where, common problems and interview questions, and can play on the map.
- T-code index: every T-code in the guide in one searchable list.
- Plan 6.0 continues with Finance (all Run rows get cards), then Controlling, MM, SD, PP/QM/PM, EWM/TM/PS and the rest.

## 4.2.1 (2026-12-13)

- Full accuracy audit of every topic, edge and journey (content version 3.7.2). 10 corrections:
- Enterprise structure: assigning a shipping point to a plant is OVXC (OVL2 is shipping point determination).
- Sales: defining a shipping point is EC07 (was EC21).
- Universal journal: local and global currency plus up to eight freely defined currencies (was 'up to 8 currencies').
- Financial accounting: field status rule now says Suppress plus Required is an error.
- G/L: number range intervals are defined in FBN1; the document type (OBA7) only points to a range.
- ABAP: custom lock objects start with EY or EZ (was EZ only).
- MM: classic release for requisitions can be item by item; only purchase orders are released as a whole.
- MM: stochastic block / item amount check row now names OMRF/OMRH (activate) and OMRG/OMRI (values).
- EWM: classic WM end date aligned to the final transition period (end of May 2026).
- IDoc: segments form a parent-child hierarchy (the 'three levels' was only SAP's example figure). BW 7.5: mainstream maintenance to 2027, extended to 2030.

## 4.2.0 (2026-12-13)

- Engine made subject-neutral for the coming Knowledge Nebula: labels, colours, layout and hub topics now come from the data (meta.ui, meta.centre, cluster color/pos/hub). The SAP guide looks and works the same. Content is unchanged (content version 3.7.1).

## 4.1.0 (2026-12-13)

- New Learn mode: pick an area and go through its topics in the suggested order, with Back and Next on each topic, then finish with that area's questions.
- New Interview practice mode: 121 explain-it questions with model answers and sources, plus about 220 T-code questions built only from sourced rows (activities with exactly one T-code; wrong options come from the same area). Spaced repetition in five boxes (1, 3, 7 and 14 days), up to 20 due and 10 new questions per session, missed questions come back after about four cards.
- Progress stays in your browser; Copy and paste moves it to another device (import merges and keeps the better result). Link: #mode-interview.
- PDF: new appendix with the interview T-code question bank. Content is unchanged (content version 3.7.1).

## 4.0.0 (2026-12-13)

- New 3D map: the 12 areas sit on the points of an icosahedron around SAP S/4HANA. Drag to turn, pinch or scroll to zoom, tap a topic to fly to it and open it. Shapes show the topic type (sphere module, diamond platform or technology, cube concept) and line styles show the connection type.
- New modes: Explore (the map) and Process (pick one of 16 journeys; the camera travels step by step along a highlighted path, with Play, Pause and speed).
- New Settings: map view (3D or flat), 3D quality (auto lowers detail when slow), motion, and topic names. The flat map stays available and is used automatically when 3D can't run.
- Links to a topic or journey now look like #topic-gl or #journey-o2c (old #gl links still work). Screen readers hear topic and journey step changes.
- Content is unchanged (content version 3.7.1).

## 3.7.1 (2026-12-13)

- Data schema for the coming 3D version: every connection now has a type (process flow, configuration dependency, structure, platform), each source has a 'last checked' date, topics have a status, and a staging list holds unverified items.
- Content and app now have separate version numbers; the build checks sources, validity tags and connection types and writes a gap report.

## 3.7.0 (2026-12-13)

- Configuration steps from a contributed FI/CO configuration document (client withheld; standard IMG activities only): posting keys OB41, fiscal year variant assignment OB37, posting period variants, chart of accounts OB13/OB62, financial statement versions OB58, classifying document types for document splitting.
- Customer account groups OBD2 and number ranges XDN1 on Business partner; a cash journal set-up group (FBCJC1, FBCJC0, FBCJC2) on Bank accounting.
- Asset Accounting: screen layout rules, declining-balance, multi-level (AFAMS) and period control (AFAMP) methods, input tax indicator OBCL.
- Tax: tax processing settings OBCN and a 10-step extended withholding tax (India TDS) set-up group.
- Filled missing transaction codes: OBA7, OB29, OBD4, OB53.

## 3.6.0 (2026-12-13)

- General Ledger: new blocks on cross-company postings, interest calculation and validations/substitutions, 9 configuration steps (interest OB46 to OBV2, OB28, OBBH, and the Cloud rules app), 3 Run rows (F.52, FBU8, RFBVOR00) and 3 quiz questions.
- Period-end close: exchange rates and valuation in practice (rate types M/B/G, translation ratios, KDF/KDB, reversal vs delta logic), 3 more configuration steps (OBBS, OBA7, valuation accounts), OB08 and a quiz question.
- Sources: the contributed course notes, checked against SAP Learning, SAP Help and SAP Knowledge Base Articles.

## 3.5.0 (2026-12-13)

- India GST for everyday invoices: 2 new Tax blocks (building blocks: TAXINN, input and output condition types, GSTIN on business place and partner, HSN/SAC; e-invoicing and e-way bills), 5 configuration steps, an architect's note and 2 quiz questions.
- New journey 'GST on a sales invoice (India)': sales order, billing, output tax posting, e-invoice, returns.
- Sources: 9 SAP Knowledge Base Articles and SAP's India e-invoicing deck. The SAP Help GST topic will be added when it's available.

## 3.4.0 (2026-12-13)

- ABAP platform: 4 new blocks for classic ABAP (RICEFW object types, reports and ALV events, internal tables, more Dictionary objects), 10 transactions on a new Run tab (SE11, SE16, SE38, SE37, SE24, SE80, SM30, SE71, SMARTFORMS, SFP), an architect's note on classic ABAP vs ABAP Cloud, and 2 quiz questions.
- Source: contributed class slides and SAP GUI screenshots (about 220 screens), with SAP and reference checks.
- Corrected from the slides: BKPF, ACDOCA and MATDOC aren't cluster tables (BSEG was in ECC, but it's transparent on HANA), and LSMW is discouraged on S/4HANA. Old ERP market claims (Baan, Ramco, PeopleSoft) weren't used.

## 3.3.9 (2026-12-13)

- New 'Key tables' blocks on Universal Journal, Payables, Receivables, General Ledger, Asset Accounting, Purchasing, Cost centers and Profit centers, each saying what changed in S/4HANA (BSIK/BSAK/BSID/BSAD are now views; material documents are in MATDOC).
- Corrections to the contributed revision notes: ANLZ holds time-dependent asset assignments, not depreciation data, and MKPF/MSEG no longer store material documents in S/4HANA. Their CO totals table descriptions and speed claims weren't used.
- 1 quiz question.

## 3.3.8 (2026-12-13)

- 5 SAP GUI Run rows confirmed from training-system screenshots: cash journal (FBCJ, also an SAP Knowledge Base Article), electronic bank statement import (FF.5), clearing customers and vendors (F-32, F-44), scheduling the payment program (F110S).
- ABAP platform: new block on ABAP Dictionary tables (data element vs domain, keys, client field, data class and size category, table vs structure), checked against SAP Learning, plus a quiz question.
- System landscape: new block on workbench vs customizing transport requests.
- Not used: an ECC 6.0 training manual from 2009 (VAT/CST/CIN and classic G/L are out of date for S/4HANA; it mostly repeats notes already used), a course mind map (nothing new, and its client numbers are one training system's setup), and two files that weren't about SAP.

## 3.3.7 (2026-12-12)

- New 'About' panel (button next to the change log): what the guide is, that it isn't official SAP, how sources and confidence work, and why to check SAP Help for your release.
- Pre-share check: no client, people or email details on the page, and no passages copied from course notes or project documents (only SAP's own menu and activity names match).
- Source labels and wording made neutral for public readers.

## 3.3.6 (2026-12-12)

- Tax: 'What changed in 2025–26' now lists the new rate structure (nil, 5%, 18%, special 40%) with examples confirmed by the GST Council and PIB, and explains how a rate change is handled in SAP. Plus 1 quiz question.
- From the contributed slab table, only rows confirmed by an official source were used. The full item-by-item list isn't on the page, because rates are master data per HSN code and change by notification.

## 3.3.5 (2026-12-12)

- Tax: new block 'India GST: the law behind it' (the five Acts plus rules and notifications, and how they map to CGST, SGST, UTGST, IGST and CESS), from a contributor's note.
- Tax: new block 'What changed in 2025–26' (rate rationalisation from 22 Sept 2025, compensation cess ended, tobacco moved to excise and the new cess from 1 Feb 2026), checked against the GST Council FAQ and All India Radio News.
- 1 architect's note and 1 quiz question.

## 3.3.4 (2026-12-12)

- Tax: new block on how India GST picks IGST vs CGST+SGST vs CGST+UTGST from business place and business partner regions, 7 configuration steps for GST and withholding tax in Treasury (S/4HANA 2025 FPS02), 1 note and a quiz question.
- Bank & cash: 2 treasury Run rows (FTR_CREATE/FTR_EDIT, TBB1).
- Source: the SAP Help 'Treasury and Risk Management - India' document contributed.
- Not used: the two 'How to Work with GST' guides, because they're for SAP Business One, a different product from S/4HANA.

## 3.3.3 (2026-12-12)

- Added 35 SAP GUI Run rows for S/4HANA Private / on-premise: parking and credit notes in AP/AR, logistics invoice park/display/reverse, bank statement and cheque management, asset scrapping, transfer, sub-assets and legacy values, cost and profit center maintenance, stock reports.
- Tax gains the India TDS/TCS cycle (challan, bank challan, reversal, journal voucher, report) with 1 block, 1 note and a quiz question, checked against SAP Knowledge Base Articles.
- Source: the contributed FI business blueprints, standard SAP parts only. No client, project or people names, and none of the client's own design.
- Not used because they didn't match SAP sources or need checking: the GST transaction list (codes shown are older excise transactions), FF7A/FF7B (replaced by SAP Cash Management in S/4HANA), and FI-CA invoice codes.

## 3.3.2 (2026-12-12)

- New journey 'Quality inspection in procurement (SAP Best Practice 1FM)': purchase order, goods receipt into quality stock, results, usage decision. Quality Management gains 8 confirmed apps, roles, 2 notes and a quiz question.
- Asset Accounting gains 10 Cloud Run rows (acquisition, retirement, transfer, depreciation jobs, reports, India tax depreciation), 2 configuration steps (legacy data transfer, direct posting to assets), 3 notes and a quiz question (from the contributed J62 test script).
- Not used: the J59 set-up guide, because it only covers China.

## 3.3.1 (2026-12-12)

- Every connection on the map now explains how it works (129 of 129). The last 16 cover the platform layer (S/4HANA, HANA, ABAP, Fiori, BTP, Joule, cloud offers, clean core), material master to sales, IBP to production and purchasing, and TM to EWM.
- 3 new SAP Learning sources.

## 3.3.0 (2026-12-12)

- New cluster 'Moving to S/4HANA' (it was a 'coming next' placeholder): 9 topics covering the three transition paths, Readiness Check and simplification items, custom code migration, the migration cockpit, SAP Activate, and careers and certification.
- New journey 'System conversion step by step (brownfield)', 13 new connections (all explained), 3 configuration walk-throughs (conversion sequence, remote ATC set-up) and 9 self-check questions.
- Careers: SAP certification facts as of December 2026 (formats, 12-month validity, Learning Hub vs single exam) plus a suggested study route; shows best with the 'Switching into SAP' lens.
- Phone layout fixed: on a phone held upright the map now uses two columns of clusters and fits to the screen width, so cluster titles are no longer cut off. Scroll or drag down to see the rest.
- This completes the original 4-wave plan.

## 3.2.0 (2026-12-12)

- Batch 3.2: People, Spend, CX, Build & operate, Integration and Data at architect depth: 40 architect's notes, 22 configuration steps, 20 Run rows and 23 self-check questions.
- 44 more connections now explain how the link works (100 of 116 in total), for example Ariba to purchasing, Sales Cloud to sales, Employee Central to S/4HANA HR and IDoc to RFC.
- New configuration walk-throughs: transport landscape (STMS), PFCG role build, OData service activation, outbound IDoc set-up, Datasphere replication flow, Employee Central replication into S/4HANA.
- Learning paths added for all six clusters. Sources: 33 new SAP Learning, SAP Help and SAP News pages.

## 3.1.5 (2026-12-12)

- New journey 'Make-to-Stock Production (SAP Best Practice BJ5)': 8 steps from a forecast through MRP, release, staging and confirmation to goods receipt and order costs.
- Production Planning gains 13 confirmed apps and transactions, its Business roles block, 2 Cloud configuration steps, 3 architect's notes and 2 quiz questions (from BJ5).
- Plant Maintenance gains settlement: 4 Run rows, 2 configuration steps, notes on order types YA01–YA05 and settling each ledger separately (from BF7). The last step of the BH1 journey now names the settlement app.
- Not used: the J60 set-up guide, because it only covers China and South Korea.

## 3.1.4 (2026-12-12)

- New journey 'Corrective Maintenance (SAP Best Practice BH1)': 8 steps from a malfunction report to settlement, crossing maintenance, purchasing, payables and cost accounting.
- Plant Maintenance gains its Business roles block, 6 confirmed apps, 3 architect's notes and 2 quiz questions (from the contributed BH1 test script).
- General Ledger and Period-end close get Cloud Public configuration: 18 'Configure Your Solution' steps (Cloud has no SPRO) and 16 Run rows from your J58 test scripts.
- Integration gets its first Configure tab: communication user, system and arrangement, from SAP's J45 set-up guide. Purchasing gets 2 optional output steps.
- BD9_IN and J58_JP matched their sister documents, so they confirm the same facts. The two J45 files were identical.

## 3.1.3 (2026-12-12)

- The contributed BD9 test script (Sell from Stock, S/4HANA Cloud Public Edition 2608) is in: new journey 'Sell from Stock (SAP Best Practice BD9)' with business roles, Fiori apps and postings.
- SD Run tab gains 10 apps and transactions from the test script, each confirmed by SAP's document (yellow footnote).
- Not used: Order_to_Cash_SellfromStock_EN.pdf, because it describes SAP Business ByDesign, a different product.

## 3.1.2 (2026-12-12)

- The contributed full Fiori app export (3,841 SAPUI5 apps) is in: 10 app IDs filled in the Run tables, and 1579 apps listed by module on the Run tabs (with app ID and application component).
- Fixed: group reporting apps (FIN-CS) are no longer listed under Period-end close.
- Apps still without an ID are SAP GUI or Web Dynpro apps, which an SAPUI5-only export does not include.

## 3.1.0 (2026-12-12)

- Logistics at architect depth: MM, SD, PP, QM, PM, EWM and TM now have Architect's notes, Run tables with Fiori apps, self-check questions and a learning order.
- Configure tabs for MM (org units, purchasing, inventory, valuation and OBYC, invoice verification), SD (org units, documents, pricing, SAP Credit Management, taxes and VKOA), PP, QM and EWM. Total SPRO steps in the guide: 181.
- Connection cards now cover 56 of 116 lines, including PP↔MM, QM↔MM/PP, EWM↔MM/SD, PM→cost centers, TM→SD/AP, third-party and stock transfer, and consumption to cost centers.
- S/4HANA changes called out: MB* transactions removed, 40-character material number, PRCD_ELEMENTS replaces KONV, SAP Credit Management, aATP, MRP Live, embedded EWM and PP/DS.

## 3.0.1 (2026-12-12)

- Fiori app IDs added next to 12 app names, matched against the app list in the contributed FIORI_APP_Configuration1.xlsx (which links to the SAP Fiori apps reference library).
- Tap any line on the map to open its explanation card in the Connections tab.
- The cost center standard hierarchy step now shows its full IMG path.

## 3.0.0 (2026-12-12)

- Architect-level depth for Finance, Controlling and Foundations. Topic pages now have tabs: Understand, Connections, Configure, Run and Check yourself.
- Configure tabs list SPRO (IMG) paths in order with T-codes and what each setting decides, 127 steps, each from SAP Learning, SAP Community or the contributed S/4HANA course notes.
- Most connections that touch finance or controlling now have an explanation card (44 of 114 lines on the map). The rest arrive with their own batches.
- Architect's notes, a learning order per cluster and self-check questions on every FICO topic.
- New topic: Period-end & year-end close. New connections: asset depreciation to cost centers, Material Ledger, closing steps.

## 2.2.0 (2026-12-12)

- Wave 3: three new clusters. Build & operate (system landscape & transports, authorizations & roles, access governance, ABAP Cloud, CDS, RAP, OData), Integration (Integration Suite, Cloud Integration, API Management, RFC & BAPI, IDoc), Data & analytics (Business Data Cloud, Datasphere, BW/4HANA, Analytics Cloud).
- New journeys: Build a Fiori app (RAP), Data-to-Insight.
- New verified T-codes: SCC4, PFCG, SU01, SU10, SEGW.

## 2.1.0 (2026-12-12)

- Wave 2: three new clusters. People (SuccessFactors, Employee Central, Recruiting & Onboarding, Talent management, SAP HCM for S/4HANA), Spend management (Ariba, Business Network, Concur, Fieldglass), Customer experience (portfolio, Sales Cloud, Service Cloud, Commerce Cloud, Emarsys).
- Logistics adds SAP IBP and Transportation Management.
- New journeys: Hire-to-Retire, Source-to-Pay (Ariba), Lead-to-Cash.

## 2.0.0 (2026-12-12)

- Redesign: zoomable map with clusters, plain-language topic pages (why, how it works, building blocks, ECC vs S/4HANA, where you do it), numbered footnotes with confidence, journey stepper with postings.
- 12 new topics researched from SAP sources: Business Partner, Material master, Bank & cash, Tax, Cost centers & internal orders, Profit center accounting, Product costing, Margin analysis, Production planning, Quality management, Maintenance, EWM.
- Organisational structure expanded with logistics and controlling units.
- New journey: Plan-to-Produce. Order-to-Cash and Procure-to-Pay now show documents and debit/credit postings per step.
- All v1.1 facts and archive entries kept under each topic's 'Good to know'.

## 1.1.0 (2026-12-12)

- Added 5 nodes from the contributed FICO notes: Enterprise structure, FI-GL, FI-AP, FI-AR, FI-AA (24 facts).
- New facts: MM automatic account determination (OBYC), SD revenue account determination (VKOA), CO cost elements as G/L accounts.
- Archived 3 ECC facts: KA01/KA06 cost elements, XD/XK customer and vendor maintenance, classic Asset Accounting.
- Two conflicts shown, not resolved: house bank transactions (FI12 vs FI12_HBANK) and XD/XK codes vs business partner.
- Order-to-Cash now runs SD → AR → universal journal; Procure-to-Pay runs MM → AP → universal journal.
- The contributed study notes added as user sources (document and page).

## 1.0.0 (2026-12-12)

- First release: 14 nodes, 20 edges, 4 flows (Order-to-Cash, Procure-to-Pay, Record-to-Report, architecture request path).
- Knowledge model stored as one JSON block; detail panel with confidence, validity, sources, lens notes and archive.
- Archived the old name 'GROW with SAP' in favour of 'SAP GROW' (relaunched 2026).
