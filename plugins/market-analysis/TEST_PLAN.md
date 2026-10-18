# Market analysis assistant acceptance plan

English | [中文](TEST_PLAN.zh.md)

## Instructions for DeepSeek

Test the running market analysis assistant using this plan. Inventory tools and versions first, then use dedicated test sessions. Preserve existing conversations, bookmarks, task history and settings. Do not edit code, install plugins, replace profiles, clear browser storage or operate real stores. If browser controls are unavailable, list the UI steps and wait for the user to perform them. Code inspection, registered tools, mock screenshots and another plugin's results do not establish a pass. Leave the product-library HTTP 404 unchanged.

Create a new timestamped `market-qa-date-time/` directory in the current workspace, containing `REPORT.md`, `cases.csv`, `alignment.csv`, `evidence/` and IDs of created objects. Do not overwrite an existing directory. Run checks without model calls first, then one real analysis per family, followed by the remaining subtypes. Limit real submissions to 19: one for each of 17 subtypes and two for stop or recovery checks. These use the configured model and data-tool APIs. Do not purchase services or change paid plans. Stop additional submissions after a systemic failure and mark remaining cases unexecuted.

## Before testing

Record DSH and plugin versions, redacted URL, browser or desktop environment, workspace, model, timezone and actual date. Separate the control conversation from research sessions. Inventory browser, filesystem, session, search, retrieval and market-data capabilities without exposing credentials.

Record existing bookmark and task IDs and counts. Restore temporary settings afterward. Do not perform destructive tests on states that cannot be backed up. Without real market sources, workflow and missing-data handling can pass, but factual market accuracy remains blocked.

## Fixtures

Prefix created objects with `QA-MA-date-sequence`. The [synthetic fixture](qa-fixtures/market-analysis-sample.txt) tests attachment and fact transfer only. Use `travel coffee mug`, US and 30 days as defaults. Use `QA-MA-Brand` and `QA-MA-Seller` only for form checks; remove nonexistent entity filters for real research.

Invalid inputs include an empty target, `BAD-ASIN`, reversed dates and price bounds, 101 percent, six stars and negative counts. `B0QA000001` and `B0QA000002` are fictional format fixtures, not real competitors. Use independently verified identifiers or keywords for actual competitor research, with sources and collection dates.

## Cases and expected evidence

| ID | Operation | Acceptance |
|---|---|---|
| M01 | Blank session; wide and 600px windows; both themes and keyboard focus | No centered welcome icon or instructions. Heading, five templates, native editor and right panel remain usable without overflow. Capture screenshots and restore theme. |
| M02 | All five families and 17 subtypes; fill, cancel and reopen forms | Labels, fields and generated drafts match selections. Cancel sends nothing and creates no completed report. Save evidence per subtype. |
| M03 | Four marketplaces; every period preset and custom dates; brand, seller and notes | Form, draft and sent request agree. Dates, domain and currency retain their intended values. Check at least one draft per marketplace. |
| M04 | US category search, drill-down, cross-branch selection, parent coverage, removal and clearing | Selected names, IDs and paths agree without duplicate parent/child coverage. US offline snapshot scope and date remain explicit. Other marketplaces do not pretend to provide current categories. |
| M05 | New-product age 90/180/365 days, samples 50/100/200, leading listings 10/20/50, advanced filters and seller location | Every visible numeric control receives at least one value. Bounds and units reach drafts. Invalid numbers and dates are rejected or visibly reported without silent omission. |
| M06 | Generate into empty or existing drafts; cancel, insert and replace; references; concurrent typing or session switch | No automatic send. Preserve text, references and attachments. Replacement requires explicit choice. Stale edits cannot overwrite another draft or session. Preserve model and permissions. |
| M07 | Add, remove and resend synthetic TXT; newline and sending; type and remove @ | Confirm actual model receipt of 650mL, 320g empty weight and three synthetic reviews. An attachment label alone is insufficient. No internal editor outline artifact. |
| M08 | One real analysis per family, then remaining subtypes | Record sends, tools, final replies, session and request identifiers. Missing evidence remains explicit; no fabricated metrics or compliance approval. |
| M09 | Final report and structured candidates | Bind results to the same session and request. Displayed content matches raw output. New reports show requested/actual deviations and model-declared verification; legacy reports remain unverified. Overlapping sales cannot produce an aggregate lower bound. Incomplete, stopped, failed or malformed responses cannot appear successful. Do not edit JSON to fabricate model success. |
| M10 | Follow two new candidates; repeat, search, clear, reuse, analyze and unfollow one | Only selected records are added. Deduplication respects marketplace, type and subject. Counts agree; unfollowing retains the report. No candidates means blocked. |
| M11 | Open task conversation, edit prompt, copy and export where available | View results or the picker selects a specific historical request; old candidates remain followable after a new stopped task. Correct session and research scope. Verify downloaded content when possible. Current task export contains the prompt, not a full analysis report. Explain unavailable actions. |
| M12 | Refresh and reopen browser; switch sessions A/B and workspace | Native reports remain session-bound. Record actual browser-local bookmark/history scope before judging sharing. Do not claim server synchronization or mix request results. |
| M13 | At most two extra submissions for stop and safe recovery | Retain conversations and drafts without successful or duplicate results. Mark unsafe failure injection blocked; never damage global credentials or network settings. |
| M14 | Collect evidence, alignment and object IDs; restore settings | Cleanup is limited to identified test objects after evidence capture. Preserve existing records. List any retained test reports. |

## Seventeen subtypes

| Family | Subtypes | Content checks |
|---|---|---|
| Market | Overview, opportunities, trends | Scope, dates, categories, filters, missing evidence and time series for trends. |
| Competitors | Overview, positioning, Listing diagnosis | Identifiers, variants, marketplace, currency and sources. |
| Reviews | Overview, pain points, improvements | Actual sample size, sources and quotations; synthetic reviews do not establish market prevalence. |
| Compliance | Overview, product, Listing, intellectual property | Target jurisdiction, check types, evidence limits and manual follow-up; advice is not certification or a legal clearance. |
| Keywords | Overview, discovery, clustering, Listing placement | Seeds, language, intent and placement; unmeasured volume and rankings remain unverified. |

M02 covers templates for all 17 subtypes; M08 records their individual real results. If execution is reduced to five real analyses, report the other twelve as template-only coverage. Reuse analyses across attachment, report, follow and export cases to avoid unnecessary calls.

## Alignment

For every real analysis, record case, session and analysis/request IDs, subject, family/subtype, marketplace/currency, dates, ASINs, category IDs/paths, new-product definition, samples, leading listings, filter bounds/units, attachments, candidate IDs, bookmarks and evidence paths in `alignment.csv`. Explain absent fields rather than inventing associations.

Compare form → native draft → sent text/attachments → final report → structured candidates → bookmarks/history → exported prompt. A candidate may narrow the original subject with an explicit reason; equality of text alone is insufficient. Verify metrics against source, date, marketplace, period, currency, unit, sample and calculation. Missing evidence remains unverified. Recheck IDs, counts and request association after refresh.

## Reporting

Use `case_id,mode,steps,expected,actual,status,session_id,request_id,evidence,issue` in `cases.csv`, distinguishing UI, tools, real model and human-assisted execution. Statuses are pass, fail, blocked or unexecuted. Explain inapplicability in actual results. Missing tools or permission mean blocked; observed deviations mean fail.

In `REPORT.md`, report environment, counts, template and real-analysis coverage, defects with severity and reproduction/evidence, alignment conclusions, unverified areas, API submissions and test objects. Answer separately whether UI, real analysis and alignment pass, and whether real market facts have supporting evidence. One click, one generation or absence of errors does not establish overall success.
