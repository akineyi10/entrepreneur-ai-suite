
-- ============ Worksheets WS-007 .. WS-020 ============
INSERT INTO public.assets (id,title,subtitle,type,category,version,status,tags,summary,purpose,why_it_matters,when_to_use,steps,ai_prompt,example,mistakes,related)
SELECT
  v.id,
  v.title,
  format('Worksheet · %s', v.category),
  'Worksheet',
  v.category,
  '1.0',
  CASE WHEN v.id IN ('WS-019','WS-020') THEN 'In Review' ELSE 'Published' END,
  string_to_array(v.tags, ','),
  format('A guided worksheet that walks you through %s step by step.', v.topic),
  format('Use this worksheet to %s and capture the decisions in one place.', v.topic),
  'Ideas stay vague until they are written down. This worksheet forces the specific decisions that unblock execution.',
  format('When you are ready to %s and want a documented outcome rather than a conversation.', v.topic),
  ARRAY[
    'Block 30 focused minutes and open the worksheet.',
    'Fill each section with real numbers and names, not placeholders.',
    'Run the companion AI prompt to pressure-test your answers.',
    'Turn the final section into three dated actions in your workspace.'
  ],
  format('You are a pragmatic business coach. My business context: [describe your business, audience and stage]. Help me %s. Ask me the three sharpest questions first, then give me a completed draft of the worksheet with your recommendations.', v.topic),
  format('A founder used this worksheet to %s before their next planning cycle.', v.topic),
  ARRAY['Filling it in with generic answers.','Leaving the actions undated.','Never revisiting it after the first pass.'],
  string_to_array(v.related, ',')
FROM (VALUES
  ('WS-007','Ideal Customer Profile Worksheet','Research','map the customer you actually want to serve','research,positioning','FW-001,WS-003'),
  ('WS-008','Revenue Model Worksheet','Growth','choose the revenue model that fits your capacity','revenue,model','FW-003,WS-002'),
  ('WS-009','Pricing Decision Worksheet','Offers','set prices you can defend with confidence','pricing,offers','FW-006,WS-003'),
  ('WS-010','Content Pillar Worksheet','Marketing','define the four content pillars you will own','content,marketing','FW-009,PR-003'),
  ('WS-011','Lead Generation Worksheet','Marketing','pick the two lead channels you will commit to','leads,marketing','FW-003,WS-010'),
  ('WS-012','Sales Conversation Worksheet','Sales','structure a sales call that closes without pressure','sales,conversion','FW-006,TP-001'),
  ('WS-013','Client Delivery Worksheet','Delivery','design a delivery experience clients recommend','delivery,clients','TP-001,FW-007'),
  ('WS-014','Automation Opportunity Worksheet','Automation','find the five tasks AI should take off your plate','automation,ai','WS-001,DG-003'),
  ('WS-015','Time and Capacity Worksheet','Operations','protect the hours that actually grow the business','time,capacity','FW-007,WS-006'),
  ('WS-016','Cash Flow Clarity Worksheet','Finance','see your runway and margins without a spreadsheet fight','finance,cashflow','WS-008,DB-001'),
  ('WS-017','Brand Positioning Worksheet','Brand','say what you do in one sentence people repeat','brand,positioning','FW-008,WS-007'),
  ('WS-018','Partnership and Referral Worksheet','Growth','build a referral engine from people you already know','partnerships,growth','FW-003,WS-011'),
  ('WS-019','Hiring Readiness Worksheet','Operations','decide what to delegate before you hire','hiring,delegation','WS-015,FW-007'),
  ('WS-020','Quarterly Review Worksheet','Strategy','close the quarter with evidence, not vibes','review,strategy','FW-001,WS-002')
) AS v(id,title,category,topic,tags,related)
ON CONFLICT (id) DO NOTHING;

-- ============ Diagrams DG-005 .. DG-010 ============
INSERT INTO public.assets (id,title,subtitle,type,category,version,status,tags,summary,purpose,why_it_matters,when_to_use,steps,ai_prompt,example,mistakes,related)
SELECT
  v.id, v.title, format('Diagram · %s', v.category), 'Diagram', v.category, '1.0',
  CASE WHEN v.id = 'DG-010' THEN 'Draft' ELSE 'Published' END,
  string_to_array(v.tags, ','),
  format('A one-page visual that shows %s at a glance.', v.topic),
  format('Use this diagram to explain %s to yourself, your team or your clients.', v.topic),
  'A diagram removes ambiguity faster than a document. It gives everyone the same mental model in seconds.',
  format('When you need to communicate %s in a meeting, proposal or planning session.', v.topic),
  ARRAY[
    'Open the diagram and read it left to right.',
    'Mark the stage your business is in today.',
    'Identify the single weakest link in the flow.',
    'Attach one worksheet or framework to fix that link.'
  ],
  format('You are a systems strategist. Redraw this diagram for my business: [describe your business]. Show %s as clear labelled stages, and call out where my current setup breaks.', v.topic),
  format('A consultant used this diagram to explain %s during a client kickoff.', v.topic),
  ARRAY['Treating the diagram as decoration.','Skipping the weakest-link step.','Never updating it as the business changes.'],
  string_to_array(v.related, ',')
FROM (VALUES
  ('DG-005','Customer Journey Map','Marketing','how a stranger becomes a repeat client','journey,marketing','FW-009,WS-007'),
  ('DG-006','Revenue Engine Diagram','Growth','how leads, offers and delivery drive revenue','revenue,growth','FW-003,WS-008'),
  ('DG-007','AI Workflow Stack','Automation','where AI fits across your daily operations','ai,automation','WS-014,FW-004'),
  ('DG-008','Offer Ladder Diagram','Offers','how your offers step customers upward','offers,pricing','FW-006,WS-009'),
  ('DG-009','Content Distribution Map','Marketing','how one idea becomes twelve pieces of content','content,distribution','FW-009,WS-010'),
  ('DG-010','Operating Cadence Diagram','Operations','the weekly, monthly and quarterly rhythm of the business','cadence,operations','FW-007,WS-020')
) AS v(id,title,category,topic,tags,related)
ON CONFLICT (id) DO NOTHING;

-- ============ Prompts PR-007 .. PR-100 ============
INSERT INTO public.assets (id,title,subtitle,type,category,version,status,tags,summary,purpose,why_it_matters,when_to_use,steps,ai_prompt,example,mistakes,related)
SELECT
  v.id, v.title, format('Prompt · %s', v.category), 'Prompt', v.category, '1.0',
  CASE
    WHEN right(v.id, 1) = '7' AND v.id <> 'PR-007' THEN 'In Review'
    WHEN right(v.id, 2) IN ('43','86') THEN 'Draft'
    ELSE 'Published'
  END,
  string_to_array(v.tags, ','),
  format('A production-ready prompt that helps you %s using your own business context.', v.topic),
  format('Use this prompt to %s with a repeatable AI workflow instead of a blank page.', v.topic),
  'Generic AI output wastes time. This prompt supplies role, context, constraints and output format so the first response is already usable.',
  format('When you need to %s and want a strong first draft in minutes.', v.topic),
  ARRAY[
    'Paste the prompt into your AI assistant.',
    'Replace every bracketed section with real business detail.',
    'Run it, then challenge the weakest part with one follow-up question.',
    'Save the final version into your workspace notes.'
  ],
  format('You are a senior %s advisor with 15 years of experience. Context: [describe your business, audience, offer and current stage]. Objective: %s. Constraints: be specific, use my context, no generic filler, flag any assumption you make. Output format: a structured list with a one-line rationale for each recommendation.', lower(v.category), v.topic),
  format('A small business owner used this prompt to %s in a single working session.', v.topic),
  ARRAY['Skipping the context block.','Accepting the first output without iterating.','Not turning the output into a dated action.'],
  string_to_array(v.related, ',')
FROM (VALUES
  ('PR-007','Business Idea Validation Prompt','Strategy','stress-test a business idea before you invest in it','strategy,validation','FW-001,WS-002'),
  ('PR-008','Competitor Teardown Prompt','Strategy','break down what a competitor does well and badly','strategy,research','FW-001,WS-007'),
  ('PR-009','Positioning Statement Prompt','Strategy','write a positioning statement people repeat','strategy,positioning','FW-005,WS-017'),
  ('PR-010','Quarterly Plan Prompt','Strategy','turn a fuzzy goal into a 90-day plan','strategy,planning','FW-001,WS-002'),
  ('PR-011','Business Model Options Prompt','Strategy','compare three viable business models for your skills','strategy,model','FW-001,WS-008'),
  ('PR-012','Risk Review Prompt','Strategy','surface the risks that could stall the next quarter','strategy,risk','FW-010,WS-020'),
  ('PR-013','Opportunity Sizing Prompt','Strategy','estimate whether an opportunity is worth your time','strategy,analysis','FW-010,WS-008'),
  ('PR-014','Focus Decision Prompt','Strategy','choose one priority when everything feels urgent','strategy,focus','FW-010,WS-015'),
  ('PR-015','Vision Narrative Prompt','Strategy','describe where the business is going in plain language','strategy,vision','FW-005,WS-017'),
  ('PR-016','Market Entry Prompt','Strategy','plan entry into a new market or niche','strategy,market','FW-001,WS-007'),
  ('PR-017','Annual Goals Prompt','Strategy','set annual goals that ladder into weekly work','strategy,goals','FW-001,WS-020'),
  ('PR-018','Pivot Assessment Prompt','Strategy','decide whether to pivot, persevere or pause','strategy,decisions','FW-010,WS-020'),
  ('PR-019','Content Calendar Prompt','Marketing','plan a month of content in one sitting','marketing,content','FW-009,WS-010'),
  ('PR-020','Hook Writing Prompt','Marketing','write ten scroll-stopping hooks for one idea','marketing,copy','FW-009,PR-003'),
  ('PR-021','Newsletter Draft Prompt','Marketing','draft a newsletter your list actually opens','marketing,email','FW-009,WS-010'),
  ('PR-022','Social Post Series Prompt','Marketing','turn one lesson into a week of social posts','marketing,social','FW-009,DG-009'),
  ('PR-023','SEO Article Outline Prompt','Marketing','outline an article that ranks and reads well','marketing,seo','FW-009,WS-010'),
  ('PR-024','Landing Page Copy Prompt','Marketing','write landing page copy that explains the offer','marketing,copy','FW-006,TP-003'),
  ('PR-025','Ad Concept Prompt','Marketing','generate ad concepts tied to a real objection','marketing,ads','FW-006,WS-011'),
  ('PR-026','Case Study Writing Prompt','Marketing','turn a client result into a persuasive case study','marketing,proof','CS-001,FW-008'),
  ('PR-027','Webinar Outline Prompt','Marketing','structure a webinar that sells without pressure','marketing,events','FW-006,WS-012'),
  ('PR-028','Launch Campaign Prompt','Marketing','sequence a launch across email and social','marketing,launch','FW-002,WS-011'),
  ('PR-029','Video Script Prompt','Marketing','script a short video that holds attention','marketing,video','FW-009,PR-020'),
  ('PR-030','Podcast Pitch Prompt','Marketing','pitch yourself onto relevant podcasts','marketing,pr','FW-008,WS-018'),
  ('PR-031','Repurposing Plan Prompt','Marketing','turn one asset into twelve distribution pieces','marketing,distribution','DG-009,FW-009'),
  ('PR-032','Community Engagement Prompt','Marketing','build engagement without posting more','marketing,community','FW-008,WS-018'),
  ('PR-033','Discovery Call Script Prompt','Sales','run a discovery call that qualifies properly','sales,calls','WS-012,FW-006'),
  ('PR-034','Objection Handling Prompt','Sales','answer the five objections you hear most','sales,objections','WS-012,FW-006'),
  ('PR-035','Proposal Writing Prompt','Sales','write a proposal that gets signed','sales,proposals','TP-001,WS-012'),
  ('PR-036','Follow Up Sequence Prompt','Sales','follow up without feeling pushy','sales,followup','WS-012,PR-021'),
  ('PR-037','Cold Outreach Prompt','Sales','write outreach that earns a reply','sales,outreach','WS-011,FW-006'),
  ('PR-038','Sales Page Rewrite Prompt','Sales','rewrite a sales page around the buyer','sales,copy','TP-003,FW-006'),
  ('PR-039','Upsell Offer Prompt','Sales','design an upsell existing clients want','sales,offers','DG-008,FW-006'),
  ('PR-040','Win Loss Review Prompt','Sales','learn why deals were won or lost','sales,analysis','WS-012,WS-020'),
  ('PR-041','Referral Request Prompt','Sales','ask for referrals in a way people say yes to','sales,referrals','WS-018,FW-003'),
  ('PR-042','Pipeline Review Prompt','Sales','review a pipeline and pick the next action','sales,pipeline','WS-012,DB-001'),
  ('PR-043','Contract Summary Prompt','Sales','summarise a contract into plain language','sales,admin','TP-001,WS-013'),
  ('PR-044','Renewal Conversation Prompt','Sales','run a renewal conversation that keeps the client','sales,retention','WS-013,FW-007'),
  ('PR-045','Offer Design Prompt','Offers','design an offer built on a real outcome','offers,design','FW-006,WS-003'),
  ('PR-046','Pricing Strategy Prompt','Offers','choose a pricing strategy you can defend','offers,pricing','WS-009,FW-006'),
  ('PR-047','Offer Ladder Prompt','Offers','build a ladder from free to premium','offers,ladder','DG-008,FW-006'),
  ('PR-048','Package Naming Prompt','Offers','name packages so the choice is obvious','offers,naming','FW-006,WS-017'),
  ('PR-049','Guarantee Design Prompt','Offers','design a guarantee that removes risk safely','offers,trust','FW-006,WS-009'),
  ('PR-050','Bonus Stack Prompt','Offers','add bonuses that raise value not confusion','offers,value','FW-006,DG-008'),
  ('PR-051','Productised Service Prompt','Offers','turn custom work into a productised service','offers,systems','FW-007,WS-013'),
  ('PR-052','Discount Policy Prompt','Offers','set a discount policy that protects margin','offers,margin','WS-016,WS-009'),
  ('PR-053','Free Offer Prompt','Offers','design a free offer that leads somewhere','offers,leadmagnet','WS-011,DG-008'),
  ('PR-054','Offer Test Prompt','Offers','test an offer before you build it','offers,validation','PR-007,WS-003'),
  ('PR-055','Customer Interview Prompt','Research','run interviews that surface real problems','research,customers','WS-007,PR-008'),
  ('PR-056','Survey Design Prompt','Research','write survey questions that avoid bias','research,survey','WS-007,PR-055'),
  ('PR-057','Review Mining Prompt','Research','mine reviews for the language buyers use','research,voice','WS-007,FW-009'),
  ('PR-058','Persona Builder Prompt','Research','build a persona from evidence not guesses','research,persona','WS-007,DG-005'),
  ('PR-059','Jobs To Be Done Prompt','Research','uncover the job your customer is hiring you for','research,jtbd','WS-007,FW-006'),
  ('PR-060','Churn Analysis Prompt','Research','understand why customers leave','research,retention','WS-013,PR-044'),
  ('PR-061','Feedback Synthesis Prompt','Research','turn scattered feedback into three decisions','research,synthesis','WS-020,FW-010'),
  ('PR-062','Market Trend Prompt','Research','scan trends that affect your niche','research,trends','FW-001,PR-016'),
  ('PR-063','Pricing Sensitivity Prompt','Research','test how price changes land with buyers','research,pricing','WS-009,PR-046'),
  ('PR-064','Segment Prioritisation Prompt','Research','pick which customer segment to serve first','research,segments','WS-007,FW-010'),
  ('PR-065','Process Documentation Prompt','Operations','document a process so someone else can run it','operations,sop','WS-004,FW-007'),
  ('PR-066','Weekly Review Prompt','Operations','run a weekly review in fifteen minutes','operations,cadence','TP-002,DG-010'),
  ('PR-067','Delegation Plan Prompt','Operations','decide what to delegate and to whom','operations,delegation','WS-019,WS-015'),
  ('PR-068','Meeting Agenda Prompt','Operations','run meetings that end in decisions','operations,meetings','TP-002,DG-010'),
  ('PR-069','Standard Operating Procedure Prompt','Operations','write an SOP people will actually follow','operations,sop','WS-004,PR-065'),
  ('PR-070','Capacity Planning Prompt','Operations','plan capacity before you overcommit','operations,capacity','WS-015,WS-019'),
  ('PR-071','Onboarding Checklist Prompt','Operations','build a client onboarding checklist','operations,delivery','TP-001,WS-013'),
  ('PR-072','Quality Review Prompt','Operations','review delivery quality against a standard','operations,quality','WS-013,FW-007'),
  ('PR-073','Tool Stack Audit Prompt','Operations','audit your tools and cut the overlap','operations,tools','WS-014,DG-007'),
  ('PR-074','Incident Response Prompt','Operations','handle a client issue without losing trust','operations,recovery','WS-013,PR-044'),
  ('PR-075','Automation Mapping Prompt','Automation','map which tasks AI should handle first','automation,ai','WS-014,DG-007'),
  ('PR-076','Workflow Builder Prompt','Automation','design an end-to-end automated workflow','automation,workflow','DG-007,WS-014'),
  ('PR-077','AI Assistant Brief Prompt','Automation','brief an AI assistant on your business','automation,ai','FW-004,WS-005'),
  ('PR-078','Email Triage Prompt','Automation','triage an inbox down to real decisions','automation,productivity','WS-015,PR-066'),
  ('PR-079','Data Cleanup Prompt','Automation','clean and structure messy business data','automation,data','DB-001,WS-016'),
  ('PR-080','Report Generation Prompt','Automation','turn raw numbers into a readable report','automation,reporting','DB-001,PR-066'),
  ('PR-081','Template Generation Prompt','Automation','generate a reusable template from one example','automation,templates','TP-002,FW-004'),
  ('PR-082','Chatbot Script Prompt','Automation','script an assistant that answers customer questions','automation,support','WS-013,DG-007'),
  ('PR-083','Integration Planning Prompt','Automation','plan how your tools should talk to each other','automation,tools','DG-007,PR-073'),
  ('PR-084','Prompt Refinement Prompt','Automation','improve a prompt that gives weak answers','automation,ai','FW-004,WS-005'),
  ('PR-085','Personal Brand Prompt','Brand','define the brand you want to be known for','brand,identity','FW-008,WS-017'),
  ('PR-086','Thought Leadership Prompt','Brand','turn expertise into a point of view','brand,authority','FW-008,PR-026'),
  ('PR-087','About Page Prompt','Brand','write an about page that builds trust','brand,copy','WS-017,TP-003'),
  ('PR-088','Brand Voice Prompt','Brand','define a brand voice you can apply consistently','brand,voice','WS-017,FW-009'),
  ('PR-089','Speaking Pitch Prompt','Brand','pitch yourself for a stage or panel','brand,visibility','PR-030,FW-008'),
  ('PR-090','Testimonial Request Prompt','Brand','collect testimonials that mention outcomes','brand,proof','PR-041,CS-001'),
  ('PR-091','Bio Writing Prompt','Brand','write short and long bios that convert','brand,copy','WS-017,PR-087'),
  ('PR-092','Reputation Response Prompt','Brand','respond to public criticism with composure','brand,reputation','PR-074,WS-013'),
  ('PR-093','Financial Health Prompt','Finance','review financial health without an accountant','finance,health','WS-016,DB-001'),
  ('PR-094','Budget Planning Prompt','Finance','build a budget tied to your growth plan','finance,budget','WS-016,WS-008'),
  ('PR-095','Cash Flow Forecast Prompt','Finance','forecast cash flow for the next two quarters','finance,cashflow','WS-016,PR-094'),
  ('PR-096','Profit Margin Prompt','Finance','find where margin is leaking','finance,margin','WS-016,PR-052'),
  ('PR-097','Expense Review Prompt','Finance','cut expenses without hurting delivery','finance,costs','WS-016,PR-073'),
  ('PR-098','Revenue Forecast Prompt','Finance','forecast revenue from your real pipeline','finance,forecast','PR-042,WS-008'),
  ('PR-099','Investment Decision Prompt','Finance','decide whether to invest in a tool, hire or ad spend','finance,decisions','FW-010,PR-013'),
  ('PR-100','Financial Dashboard Prompt','Finance','decide which numbers belong on your dashboard','finance,reporting','DB-001,PR-093')
) AS v(id,title,category,topic,tags,related)
ON CONFLICT (id) DO NOTHING;

-- ============ Version history for every asset missing one ============
INSERT INTO public.asset_versions (asset_id, version, released_on, change_summary, author_label)
SELECT a.id, a.version, current_date - 21, 'Initial production release published to the Master Asset Vault.', 'AI Business Hub Content Team'
FROM public.assets a
WHERE NOT EXISTS (SELECT 1 FROM public.asset_versions v WHERE v.asset_id = a.id);

-- ============ Product asset linking ============
DELETE FROM public.product_assets
WHERE product_slug IN ('framework-library','worksheet-library','prompt-library','template-library','quickstart-kit');

INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'framework-library', id, row_number() OVER (ORDER BY id)
FROM public.assets WHERE type = 'Framework' AND status = 'Published';

INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'worksheet-library', id, row_number() OVER (ORDER BY id)
FROM public.assets WHERE type = 'Worksheet' AND status = 'Published';

INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'prompt-library', id, row_number() OVER (ORDER BY id)
FROM public.assets WHERE type = 'Prompt' AND status = 'Published';

INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'template-library', id, row_number() OVER (ORDER BY id)
FROM public.assets WHERE type IN ('Template','Diagram') AND status = 'Published';

INSERT INTO public.product_assets (product_slug, asset_id, position)
SELECT 'quickstart-kit', id, row_number() OVER (ORDER BY id)
FROM public.assets
WHERE status = 'Published'
  AND id IN ('FW-001','FW-004','WS-001','WS-005','WS-007','PR-001','PR-007','PR-019','PR-045','DG-001','DG-005','TP-002');
