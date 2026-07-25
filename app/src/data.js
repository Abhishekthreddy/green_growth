/* ------------------------------------------------------------------
   data.js — mock return, documents, AI output and seeded audit trail.
   Everything the "AI" produced here is fabricated on purpose; the UI
   treats it exactly as it would treat a real extraction payload.
------------------------------------------------------------------- */
window.CPA = window.CPA || {};
(function (NS) {
  'use strict';

  var REVIEWER = { name: 'Maya Patel, CPA', initials: 'MP', role: 'Reviewer' };
  var AI = { name: 'GreenGrowth AI', initials: 'AI', role: 'Extraction engine' };
  var SYSTEM = { name: 'System', initials: 'SY', role: 'Automation' };

  // Seeded timestamps land on "today" so the demo always reads as fresh.
  function at(h, m) {
    var d = new Date();
    d.setHours(h, m, 0, 0);
    return d.getTime();
  }

  /* ---------------------------------------------------------------
     Source documents. Each page is a small declarative layout that
     the viewer renders; `id`s on boxes/rows are what a tax field
     points at, which is how the highlight always lands in the right
     place when the reviewer switches fields.
  ---------------------------------------------------------------- */
  var DOCUMENTS = [
    {
      id: 'w2',
      name: 'Jordan_Lee_W2_2025.pdf',
      type: 'Form W-2 — Wage and Tax Statement',
      uploaded: 'Uploaded Mar 3, 2026 · 9:38 AM',
      source: 'Client upload — secure portal',
      quality: 'Text layer detected · 300 dpi scan',
      pages: [
        {
          kind: 'form',
          title: 'Form W-2  ·  Wage and Tax Statement',
          year: '2025',
          meta: [
            { label: 'Employee', value: 'Jordan A. Lee' },
            { label: 'Employee SSN', value: '•••-••-4821' },
            { label: 'Employer', value: 'Brightline Systems, Inc.' },
            { label: 'Employer EIN', value: '47-2019338' },
            { label: 'Tax year', value: '2025' },
            { label: 'Copy', value: 'B — To be filed with employee\'s federal return' }
          ],
          boxes: [
            { id: 'b1', label: '1  Wages, tips, other compensation', value: '82,450.00' },
            { id: 'b2', label: '2  Federal income tax withheld', value: '9,872.00' },
            { id: 'b3', label: '3  Social security wages', value: '82,450.00' },
            { id: 'b4', label: '4  Social security tax withheld', value: '5,111.90' },
            { id: 'b5', label: '5  Medicare wages and tips', value: '82,450.00' },
            { id: 'b6', label: '6  Medicare tax withheld', value: '1,195.53' },
            { id: 'b12', label: '12a  Code D — 401(k) elective deferrals', value: '6,100.00' },
            { id: 'b16', label: '16  State wages, tips, etc. (CA)', value: '82,450.00' }
          ]
        }
      ]
    },
    {
      id: 'int1099',
      name: 'Jordan_Lee_1099INT_FirstNational.pdf',
      type: 'Form 1099-INT — Interest Income',
      uploaded: 'Uploaded Mar 3, 2026 · 9:38 AM',
      source: 'Client upload — phone photo of mailed statement',
      quality: 'No text layer · image only · edge blur detected',
      pages: [
        {
          kind: 'form',
          title: 'Form 1099-INT  ·  Interest Income',
          year: '20??',
          yearBlurred: true,
          notice: 'The tax-year field in the top-right corner could not be read.',
          meta: [
            { label: 'Payer', value: 'First National Bank of Irvine' },
            { label: 'Payer TIN', value: '95-••••210' },
            { label: 'Recipient', value: 'Jordan A. Lee' },
            { label: 'Recipient TIN', value: '•••-••-4821' },
            { label: 'Tax year (top-right)', value: '20', blurred: true },
            { label: 'Account', value: '••••-4471 (Premier Savings)' }
          ],
          boxes: [
            { id: 'b1', label: '1  Interest income', value: '1,284.00' },
            { id: 'b2', label: '2  Early withdrawal penalty', value: '0.00' },
            { id: 'b4', label: '4  Federal income tax withheld', value: '0.00' },
            { id: 'b8', label: '8  Tax-exempt interest', value: '0.00' }
          ]
        }
      ]
    },
    {
      id: 'div1099',
      name: 'Jordan_Lee_1099DIV_Vanguard.pdf',
      type: 'Form 1099-DIV — Dividends and Distributions',
      uploaded: 'Uploaded Mar 3, 2026 · 9:39 AM',
      source: 'Broker e-delivery — downloaded by client',
      quality: 'Text layer detected · native PDF',
      pages: [
        {
          kind: 'form',
          title: 'Form 1099-DIV  ·  Dividends and Distributions',
          year: '2025',
          meta: [
            { label: 'Payer', value: 'Vanguard Brokerage Services' },
            { label: 'Recipient', value: 'Jordan A. Lee' },
            { label: 'Recipient TIN', value: '•••-••-4821' },
            { label: 'Tax year', value: '2025' },
            { label: 'Account', value: '••••-9930' },
            { label: 'Statement date', value: 'Feb 12, 2026' }
          ],
          boxes: [
            { id: 'b1a', label: '1a  Total ordinary dividends', value: '2,317.00' },
            { id: 'b1b', label: '1b  Qualified dividends', value: '1,980.00' },
            { id: 'b2a', label: '2a  Total capital gain distributions', value: '341.00' },
            { id: 'b7', label: '7  Foreign tax paid', value: '18.40' }
          ]
        }
      ]
    },
    {
      id: 'googleads',
      name: 'GoogleAds_Annual_Statement_2025.pdf',
      type: 'Vendor statement — advertising',
      uploaded: 'Uploaded Mar 3, 2026 · 9:40 AM',
      source: 'Client upload — vendor portal export',
      quality: 'Text layer detected · native PDF',
      pages: [
        {
          kind: 'table',
          title: 'Google Ads — Annual account statement',
          year: '2025',
          meta: [
            { label: 'Account', value: 'Lee Consulting — 482-771-9013' },
            { label: 'Billing period', value: 'Jan 1 – Dec 31, 2025' },
            { label: 'Currency', value: 'USD' }
          ],
          columns: ['Period', 'Campaign group', 'Amount charged'],
          rows: [
            { id: 'q1', cells: ['Q1 2025', 'Search — brand', '480.00'] },
            { id: 'q2', cells: ['Q2 2025', 'Search — services', '540.00'] },
            { id: 'q3', cells: ['Q3 2025', 'Search + Display', '495.00'] },
            { id: 'q4', cells: ['Q4 2025', 'Search — services', '585.00'] },
            { id: 'total', total: true, cells: ['Total charged', '', '2,100.00'] }
          ]
        }
      ]
    },
    {
      id: 'metaads',
      name: 'Meta_Ads_Invoices_2025.pdf',
      type: 'Vendor invoices — advertising',
      uploaded: 'Uploaded Mar 3, 2026 · 9:40 AM',
      source: 'Client upload — 5 invoices merged into one PDF',
      quality: 'Text layer detected · duplicate page detected',
      pages: [
        {
          kind: 'table',
          title: 'Meta Ads — invoice summary (page 1 of 2)',
          year: '2025',
          meta: [
            { label: 'Advertiser', value: 'Lee Consulting' },
            { label: 'Invoices included', value: '4' },
            { label: 'Period', value: 'Jan – Dec 2025' }
          ],
          columns: ['Invoice', 'Date', 'Amount'],
          rows: [
            { id: 'inv8801', cells: ['INV-8801', 'Feb 2, 2025', '320.00'] },
            { id: 'inv8836', cells: ['INV-8836', 'May 18, 2025', '500.00'] },
            { id: 'inv8859', cells: ['INV-8859', 'Aug 9, 2025', '410.00'] },
            { id: 'inv8877', cells: ['INV-8877', 'Nov 21, 2025', '220.00'] },
            { id: 'total', total: true, cells: ['Total — included in return', '', '1,450.00'] }
          ]
        },
        {
          kind: 'table',
          title: 'Meta Ads — invoice summary (page 2 of 2)',
          year: '2025',
          notice: 'This page duplicates INV-8836 from page 1 and was excluded from the advertising total.',
          meta: [
            { label: 'Advertiser', value: 'Lee Consulting' },
            { label: 'Note', value: 'Re-sent by vendor on Jun 2, 2025' }
          ],
          columns: ['Invoice', 'Date', 'Amount'],
          rows: [
            {
              id: 'inv8841',
              flag: 'Duplicate of INV-8836',
              cells: ['INV-8841', 'May 18, 2025', '500.00']
            }
          ]
        }
      ]
    },
    {
      id: 'printreceipt',
      name: 'Sunrise_Press_Receipt_Mar2025.jpg',
      type: 'Receipt image — print marketing',
      uploaded: 'Uploaded Mar 3, 2026 · 9:40 AM',
      source: 'Client upload — photo taken in-store',
      quality: 'No text layer · OCR applied',
      pages: [
        {
          kind: 'receipt',
          title: 'SUNRISE PRESS & SIGNS',
          meta: [
            { label: 'Date', value: 'Mar 14, 2025' },
            { label: 'Order', value: '#SP-40217' },
            { label: 'Paid with', value: 'Visa ••••3318 (business)' }
          ],
          lines: [
            { id: 'l1', label: 'Flyers — 2,000 ct, 4/4 gloss', value: '470.00' },
            { id: 'l2', label: 'Banner — 24" x 36", grommeted', value: '220.00' },
            { id: 'l3', label: 'Design setup fee', value: '80.00' },
            { id: 'total', total: true, label: 'TOTAL PAID', value: '770.00' }
          ]
        }
      ]
    },
    {
      id: 'mileage',
      name: 'Mileage_Log_2025.xlsx',
      type: 'Spreadsheet — vehicle mileage log',
      uploaded: 'Uploaded Mar 3, 2026 · 9:41 AM',
      source: 'Client upload — exported from mileage app',
      quality: 'Structured data · 412 trip rows summarized',
      pages: [
        {
          kind: 'table',
          title: 'Mileage_Log_2025.xlsx — Summary sheet',
          year: '2025',
          meta: [
            { label: 'Vehicle', value: '2021 Toyota RAV4 (placed in service 3/2021)' },
            { label: 'Trip rows', value: '412' },
            { label: 'Method', value: 'Standard mileage rate' }
          ],
          columns: ['Trip category', 'Trips', 'Miles'],
          rows: [
            { id: 'client', cells: ['Client site visits', '186', '6,420'] },
            { id: 'supply', cells: ['Supply and equipment runs', '74', '2,145'] },
            { id: 'conf', cells: ['Conferences and training', '19', '1,880'] },
            { id: 'bank', cells: ['Bank, post office, errands', '101', '2,716'] },
            {
              id: 'commute',
              flag: 'Commuting — not deductible',
              cells: ['Home ↔ office commute', '32', '959']
            },
            { id: 'eligible', total: true, cells: ['Business-eligible miles', '380', '13,161'] },
            { id: 'total', cells: ['Total miles logged', '412', '14,120'] }
          ]
        }
      ]
    },
    {
      id: 'transcript',
      name: 'IRS_Account_Transcript_2025.pdf',
      type: 'IRS account transcript',
      uploaded: 'Uploaded Mar 4, 2026 · 8:12 AM',
      source: 'Pulled from IRS e-Services by the firm',
      quality: 'Text layer detected · authoritative source',
      pages: [
        {
          kind: 'table',
          title: 'IRS Account Transcript — Form 1040, TY 2025',
          year: '2025',
          meta: [
            { label: 'Taxpayer', value: 'LEE, JORDAN A' },
            { label: 'TIN', value: '•••-••-4821' },
            { label: 'Transcript run', value: 'Mar 4, 2026' }
          ],
          columns: ['Posted', 'Transaction', 'Amount'],
          rows: [
            { id: 'p1', cells: ['04/15/2025', '660 — Estimated tax payment', '3,000.00'] },
            { id: 'p2', cells: ['06/16/2025', '660 — Estimated tax payment', '3,000.00'] },
            { id: 'p3', cells: ['09/15/2025', '660 — Estimated tax payment', '3,000.00'] },
            { id: 'p4', cells: ['01/15/2026', '660 — Estimated tax payment', '3,000.00'] },
            { id: 'total', total: true, cells: ['Total estimated payments posted', '', '12,000.00'] }
          ]
        }
      ]
    },
    {
      id: 'clientsheet',
      name: 'Client_Estimated_Payments_2025.xlsx',
      type: 'Spreadsheet — client-prepared payment log',
      uploaded: 'Uploaded Mar 3, 2026 · 9:41 AM',
      source: 'Client upload — maintained by hand',
      quality: 'Structured data · last edited Dec 28, 2025',
      pages: [
        {
          kind: 'table',
          title: 'Client_Estimated_Payments_2025.xlsx — Sheet 1',
          year: '2025',
          notice: 'Last edited Dec 28, 2025 — before the Q4 payment was due on Jan 15, 2026.',
          meta: [
            { label: 'Maintained by', value: 'Jordan Lee' },
            { label: 'Last edited', value: 'Dec 28, 2025' }
          ],
          columns: ['Quarter', 'Status', 'Amount'],
          rows: [
            { id: 'q1', cells: ['Q1 — due 4/15/2025', 'Paid', '3,000.00'] },
            { id: 'q2', cells: ['Q2 — due 6/16/2025', 'Paid', '3,000.00'] },
            { id: 'q3', cells: ['Q3 — due 9/15/2025', 'Paid', '3,000.00'] },
            { id: 'q4', flag: 'Marked "not paid"', cells: ['Q4 — due 1/15/2026', 'Not paid', '0.00'] },
            { id: 'total', total: true, cells: ['Total per client log', '', '9,000.00'] }
          ]
        }
      ]
    },
    {
      id: 'e1098',
      name: 'Form_1098E_StudentLoan_Nelnet.pdf',
      type: 'Form 1098-E — Student Loan Interest Statement',
      uploaded: 'Uploaded Mar 3, 2026 · 9:39 AM',
      source: 'Servicer e-delivery — downloaded by client',
      quality: 'Text layer detected · native PDF',
      pages: [
        {
          kind: 'form',
          title: 'Form 1098-E  ·  Student Loan Interest Statement',
          year: '2025',
          meta: [
            { label: 'Lender', value: 'Nelnet Servicing, LLC' },
            { label: 'Borrower', value: 'Jordan A. Lee' },
            { label: 'Borrower TIN', value: '•••-••-4821' },
            { label: 'Tax year', value: '2025' }
          ],
          boxes: [
            { id: 'b1', label: '1  Student loan interest received by lender', value: '1,750.00' },
            { id: 'b2', label: '2  Box 1 excludes loan origination fees', value: 'Yes' }
          ]
        }
      ]
    },
    {
      id: 'organizer',
      name: 'Jordan_Lee_Client_Organizer_2025.pdf',
      type: 'Client organizer — signed questionnaire',
      uploaded: 'Uploaded Mar 2, 2026 · 4:20 PM',
      source: 'Client e-signature — GreenGrowth portal',
      quality: 'Form fields detected · signed Mar 2, 2026',
      pages: [
        {
          kind: 'form',
          title: 'Individual Tax Organizer — Tax Year 2025',
          year: '2025',
          meta: [
            { label: 'Taxpayer', value: 'Jordan A. Lee' },
            { label: 'Signed', value: 'Mar 2, 2026' },
            { label: 'State of residence', value: 'California' },
            { label: 'Occupation', value: 'Software consultant (Schedule C)' }
          ],
          boxes: [
            { id: 'status', label: 'A  Filing status', value: 'Single' },
            { id: 'dependents', label: 'B  Dependents claimed', value: '0' },
            { id: 'blind65', label: 'C  Age 65 or older / blind', value: 'No' },
            { id: 'other', label: 'D  Other earned income not on a W-2 (tutoring, cash)', value: '1,200.00' },
            { id: 'itemize', label: 'E  Expect to itemize?', value: 'No — no mortgage, rents primary residence' }
          ]
        }
      ]
    }
  ];

  /* ---------------------------------------------------------------
     Tax return + fields.
  ---------------------------------------------------------------- */
  var RETURN = {
    id: 'ret-2025-jlee',
    taxpayer: 'Jordan Lee',
    taxpayerFull: 'Jordan A. Lee',
    title: 'Jordan Lee — 2025 Individual Tax Return',
    year: '2025',
    formType: 'Form 1040 · Schedule B · Schedule C · Schedule 1',
    filingStatus: 'Single',
    preparer: 'Devin Ross',
    reviewer: REVIEWER.name,
    dueDate: 'Apr 15, 2026',
    documentsReceived: DOCUMENTS.length,
    extractedOn: 'Today · 9:41 AM'
  };

  var SECTIONS = [
    { id: 'income', label: 'Income' },
    { id: 'interest', label: 'Interest and dividends' },
    { id: 'business', label: 'Business expenses' },
    { id: 'deductions', label: 'Deductions' },
    { id: 'payments', label: 'Payments' }
  ];

  var FIELDS = [
    /* ---------------------------- Income ---------------------------- */
    {
      id: 'wages',
      section: 'income',
      form: 'Form 1040',
      line: 'Line 1a',
      name: 'Wages, salaries, and tips',
      value: 82450,
      aiValue: 82450,
      status: 'needs_review',
      confidence: 'high',
      summary:
        'The amount was copied directly from Box 1 of the W-2 issued by Brightline Systems, Inc. The taxpayer name, SSN and tax year on the form all match this return.',
      confidenceReasons: [
        'Box 1 is fully legible and the document has a machine-readable text layer.',
        'Employee name and last four of the SSN match the return exactly.',
        'The tax year printed on the form is 2025.',
        'Only one W-2 was found in the document set, so nothing needs to be combined.'
      ],
      explanation: {
        what: 'Read the single value in Box 1 ("Wages, tips, other compensation") of the W-2 and placed it on Form 1040, Line 1a without adjustment.',
        evidence: [
          'Jordan_Lee_W2_2025.pdf, page 1, Box 1 — $82,450.00',
          'Employer: Brightline Systems, Inc. (EIN 47-2019338)',
          'Employee identity and tax year matched against the return header'
        ],
        uncertainty:
          'No material uncertainty. The only assumption is that this is the taxpayer\'s only W-2 for the year.',
        next:
          'Confirm the client had a single employer in 2025, then verify the field.'
      },
      evidence: [{ docId: 'w2', page: 1, target: 'b1', caption: 'Box 1 — Wages, tips, other compensation' }],
      audit: [
        { ts: at(9, 41), actor: AI, kind: 'extraction', text: 'AI extraction completed with high confidence', detail: 'Copied $82,450.00 from Box 1 of Jordan_Lee_W2_2025.pdf (page 1).' },
        { ts: at(9, 41), actor: AI, kind: 'note', text: 'Identity check passed', detail: 'Employee name and SSN last four matched the return header.' }
      ]
    },
    {
      id: 'otherincome',
      section: 'income',
      form: 'Form 1040',
      line: 'Line 1h',
      name: 'Other earned income',
      value: 1200,
      aiValue: 1200,
      status: 'verified',
      verifiedBy: REVIEWER.name,
      verifiedAt: at(13, 52),
      confidence: 'medium',
      summary:
        'Self-reported tutoring income taken from the signed client organizer. No third-party form supports this amount, which is expected for cash income.',
      confidenceReasons: [
        'The value comes from a signed client organizer, not a third-party form.',
        'The organizer was signed Mar 2, 2026 and covers tax year 2025.',
        'Cash income of this type is not independently reportable, so no cross-check is possible.'
      ],
      explanation: {
        what: 'Read the self-reported amount from line D of the client organizer and placed it on Form 1040, Line 1h.',
        evidence: [
          'Jordan_Lee_Client_Organizer_2025.pdf, page 1, line D — $1,200.00',
          'Organizer signed by the taxpayer on Mar 2, 2026'
        ],
        uncertainty:
          'Self-reported figures cannot be corroborated against a third-party document. Confidence rests on the signed organizer alone.',
        next: 'Already verified by the reviewer on the strength of the signed organizer.'
      },
      evidence: [{ docId: 'organizer', page: 1, target: 'other', caption: 'Line D — Other earned income not on a W-2' }],
      audit: [
        { ts: at(9, 41), actor: AI, kind: 'extraction', text: 'AI extraction completed with medium confidence', detail: 'Read $1,200.00 from line D of Jordan_Lee_Client_Organizer_2025.pdf.' },
        { ts: at(13, 52), actor: REVIEWER, kind: 'verification', text: 'Field verified by Maya Patel, CPA', detail: 'Signed organizer accepted as support for self-reported cash income.' }
      ]
    },

    /* --------------------- Interest and dividends -------------------- */
    {
      id: 'interest',
      section: 'interest',
      form: 'Schedule B',
      line: 'Line 1',
      name: 'Interest income — First National Bank',
      value: 1284,
      aiValue: 1284,
      status: 'low_confidence',
      confidence: 'low',
      summary:
        'The interest amount itself was read cleanly from Box 1, but the tax year printed in the top-right corner of the document is blurred and could not be confirmed.',
      confidenceReasons: [
        'Box 1 is legible and the amount is unambiguous.',
        'The payer name and the recipient\'s TIN match the return.',
        'The tax-year field in the top-right corner is blurred beyond recognition.',
        'The upload is a phone photo with no text layer, so OCR was used on the whole page.'
      ],
      explanation: {
        what: 'Read $1,284.00 from Box 1 of the 1099-INT and carried it to Schedule B, Line 1 under the payer name "First National Bank of Irvine".',
        evidence: [
          'Jordan_Lee_1099INT_FirstNational.pdf, page 1, Box 1 — $1,284.00',
          'Payer TIN and recipient TIN both match the return',
          'Tax-year region (top-right): unreadable'
        ],
        uncertainty:
          'Because the tax year could not be read, this statement may belong to 2024 rather than 2025. Everything else on the form checks out.',
        next:
          'Confirm with the client or the bank that this statement covers tax year 2025, then verify or correct the field.'
      },
      evidence: [{ docId: 'int1099', page: 1, target: 'b1', caption: 'Box 1 — Interest income' }],
      audit: [
        { ts: at(9, 42), actor: AI, kind: 'extraction', text: 'AI extraction completed with low confidence', detail: 'Read $1,284.00 from Box 1 of Jordan_Lee_1099INT_FirstNational.pdf.' },
        { ts: at(9, 42), actor: AI, kind: 'issue', text: 'Tax year could not be confirmed', detail: 'The top-right corner of page 1 is blurred; the year field is unreadable.' }
      ]
    },
    {
      id: 'dividends',
      section: 'interest',
      form: 'Schedule B',
      line: 'Line 5',
      name: 'Ordinary dividends — Vanguard',
      value: 2317,
      aiValue: 2317,
      status: 'needs_review',
      confidence: 'high',
      summary:
        'Taken from Box 1a of the 1099-DIV. The qualified portion in Box 1b ($1,980) flows separately to Form 1040, Line 3a and was not added here.',
      confidenceReasons: [
        'Native PDF from the broker with a clean text layer — no OCR needed.',
        'Recipient TIN and tax year 2025 both match the return.',
        'Box 1a and Box 1b were read separately, so the qualified portion is not double-counted.'
      ],
      explanation: {
        what: 'Read Box 1a (total ordinary dividends) and placed it on Schedule B, Line 5. Box 1b was routed to Form 1040, Line 3a instead of being summed here.',
        evidence: [
          'Jordan_Lee_1099DIV_Vanguard.pdf, page 1, Box 1a — $2,317.00',
          'Box 1b (qualified dividends) — $1,980.00, routed to Form 1040 Line 3a',
          'Box 2a (capital gain distributions) — $341.00, routed to Schedule D'
        ],
        uncertainty:
          'No material uncertainty on the amount. Worth confirming the client holds no other brokerage accounts that would issue a second 1099-DIV.',
        next: 'Confirm this is the only brokerage account for 2025, then verify.'
      },
      evidence: [{ docId: 'div1099', page: 1, target: 'b1a', caption: 'Box 1a — Total ordinary dividends' }],
      audit: [
        { ts: at(9, 42), actor: AI, kind: 'extraction', text: 'AI extraction completed with high confidence', detail: 'Read $2,317.00 from Box 1a of Jordan_Lee_1099DIV_Vanguard.pdf.' }
      ]
    },

    /* ----------------------- Business expenses ----------------------- */
    {
      id: 'advertising',
      section: 'business',
      form: 'Schedule C',
      line: 'Line 8',
      name: 'Advertising',
      value: 4320,
      aiValue: 4320,
      status: 'calculated',
      confidence: 'medium',
      summary:
        'This value was not copied from a single document. Three vendor documents were totalled, one duplicate invoice was removed, and one sponsorship payment was re-categorized.',
      confidenceReasons: [
        'All three source amounts were read from documents with clean totals.',
        'A duplicate Meta invoice was detected and excluded, which changed the total by $500.',
        'One $250 payment was re-categorized out of advertising — a judgement call worth a reviewer\'s eyes.',
        'The classification of each vendor as "advertising" is inferred from the vendor name and line-item text.'
      ],
      explanation: {
        what: 'Summed every 2025 vendor payment classified as advertising and promotion, after removing a duplicated invoice and one payment that belongs in a different category.',
        evidence: [
          'GoogleAds_Annual_Statement_2025.pdf — $2,100.00 total charged',
          'Meta_Ads_Invoices_2025.pdf — $1,450.00 across four invoices',
          'Sunrise_Press_Receipt_Mar2025.jpg — $770.00 print marketing'
        ],
        uncertainty:
          'The two adjustments are the uncertain part, not the arithmetic. The duplicate detection relies on matching invoice number, date and amount, and the sponsorship re-categorization is a judgement call.',
        next:
          'Open the calculation details, confirm the excluded items were handled correctly, then verify.'
      },
      calculation: {
        rule: 'Sum all 2025 vendor payments classified as advertising and promotion (Schedule C, Line 8). Exclude duplicated documents and any payment whose line-item text indicates a different expense category.',
        inputs: [
          { label: 'Google Ads — annual account statement', amount: 2100, docId: 'googleads', page: 1, target: 'total', note: '4 quarterly charges' },
          { label: 'Meta Ads — invoices INV-8801, 8836, 8859, 8877', amount: 1450, docId: 'metaads', page: 1, target: 'total', note: '4 invoices, duplicate removed' },
          { label: 'Sunrise Press — print marketing receipt', amount: 770, docId: 'printreceipt', page: 1, target: 'total', note: 'Flyers, banner, design setup' }
        ],
        total: 4320,
        excluded: [
          { label: 'Meta invoice INV-8841 — $500.00', reason: 'Duplicate of INV-8836: same amount, same service date, re-sent by the vendor on Jun 2, 2025.', docId: 'metaads', page: 2, target: 'inv8841' },
          { label: 'Youth sports banner sponsorship — $250.00', reason: 'Line-item text indicates a community sponsorship. Re-categorized to charitable contributions rather than advertising.', docId: 'printreceipt', page: 1, target: 'total' }
        ],
        rounding: 'Inputs were summed at full precision ($4,320.00) and rounded to the nearest dollar for the return. No rounding difference arose.',
        priorTotal: 4820,
        priorNote: 'Before the duplicate invoice was removed, the running total was $4,820.'
      },
      evidence: [
        { docId: 'googleads', page: 1, target: 'total', caption: 'Total charged — Google Ads' },
        { docId: 'metaads', page: 1, target: 'total', caption: 'Invoice total — Meta Ads' },
        { docId: 'printreceipt', page: 1, target: 'total', caption: 'Total paid — Sunrise Press' }
      ],
      audit: [
        { ts: at(9, 43), actor: AI, kind: 'extraction', text: 'AI extraction completed with medium confidence', detail: 'Three advertising documents matched to Schedule C, Line 8. Running total $4,820.00.' },
        { ts: at(9, 44), actor: AI, kind: 'issue', text: 'Duplicate source document identified', detail: 'Meta invoice INV-8841 matches INV-8836 on amount, service date and advertiser. Excluded from the total.' },
        { ts: at(9, 44), actor: AI, kind: 'calculation', text: 'Advertising total revised from $4,820 to $4,320', detail: 'Duplicate invoice of $500.00 removed from the sum.' },
        { ts: at(9, 45), actor: AI, kind: 'calculation', text: 'Sponsorship of $250.00 re-categorized', detail: 'Youth sports banner moved from advertising to charitable contributions based on line-item text.' }
      ]
    },
    {
      id: 'office',
      section: 'business',
      form: 'Schedule C',
      line: 'Line 18',
      name: 'Office expense',
      value: 1865,
      aiValue: 1865,
      status: 'missing_evidence',
      confidence: 'none',
      summary:
        'No 2025 receipt, statement or invoice for office expense was found in the uploaded document set. The amount shown was carried forward from the 2024 return as a placeholder.',
      confidenceReasons: [
        'No supporting document in this return maps to Schedule C, Line 18.',
        'The amount is a prior-year figure, not something read from a 2025 document.',
        'A placeholder should never be filed as-is without support.'
      ],
      explanation: {
        what: 'Nothing was extracted. The document set contains no office-expense receipts, so the prior-year amount was carried forward and flagged so it cannot be missed.',
        evidence: [
          'No matching document found across the 11 uploaded files',
          'Prior-year source: 2024 Form 1040, Schedule C, Line 18 — $1,865.00'
        ],
        uncertainty:
          'This value has no support for tax year 2025. It is a starting point for the conversation with the client, not an extraction.',
        next:
          'Request 2025 office-expense receipts from the client, or link an existing document if one was uploaded under a different name.'
      },
      evidence: [],
      audit: [
        { ts: at(9, 45), actor: AI, kind: 'issue', text: 'No supporting document found for Schedule C, Line 18', detail: 'Searched all 11 uploaded documents for office supply, software and rent line items. No match.' },
        { ts: at(9, 45), actor: SYSTEM, kind: 'note', text: 'Prior-year amount carried forward as a placeholder', detail: '$1,865.00 from the 2024 return. Flagged as missing evidence.' }
      ]
    },
    {
      id: 'mileageexp',
      section: 'business',
      form: 'Schedule C',
      line: 'Line 9',
      name: 'Car and truck expenses (business mileage)',
      value: 9213,
      aiValue: 9884,
      status: 'corrected',
      correctedBy: REVIEWER.name,
      correctedAt: at(14, 14),
      correctionReason: 'Incorrect items included in the calculation',
      correctionNote:
        'The AI totalled all 14,120 logged miles. The 959 commuting miles between home and the office are not deductible under IRS Pub. 463, so the deduction is based on 13,161 business miles.',
      confidence: 'medium',
      summary:
        'Calculated as business miles multiplied by the 2025 IRS standard mileage rate. The reviewer corrected the mileage base after commuting trips were found in the log.',
      confidenceReasons: [
        'The mileage log is structured data, so the totals themselves are reliable.',
        'Trip categories come from the client\'s own labels, which the AI accepted at face value.',
        'The AI did not recognise the "Home ↔ office commute" category as non-deductible.'
      ],
      explanation: {
        what: 'Multiplied the miles in the mileage log by the IRS standard mileage rate for 2025 ($0.70 per mile) and placed the result on Schedule C, Line 9.',
        evidence: [
          'Mileage_Log_2025.xlsx — 412 trips, 14,120 miles logged',
          'Business-eligible miles after the reviewer\'s correction — 13,161',
          'IRS standard mileage rate for 2025 — $0.70 per mile'
        ],
        uncertainty:
          'The original figure was wrong because trip categories were taken at face value. Commuting mileage was included in the total.',
        next:
          'The correction is recorded. Confirm the remaining categories are genuinely business use, then verify.'
      },
      calculation: {
        rule: 'Business miles from the client mileage log × the IRS standard mileage rate for the tax year. Commuting mileage is excluded under IRS Pub. 463.',
        inputs: [
          { label: 'Business-eligible miles (client site visits, supply runs, conferences, errands)', display: '13,161 mi', amount: null, docId: 'mileage', page: 1, target: 'eligible', note: '380 trips' },
          { label: 'IRS standard mileage rate — 2025', display: '$0.70 / mi', amount: null, note: 'Rate table, no document required' }
        ],
        total: 9213,
        totalNote: '13,161 mi × $0.70 = $9,212.70',
        excluded: [
          { label: 'Home ↔ office commute — 959 miles ($671.30)', reason: 'Commuting between home and a regular place of business is not deductible (IRS Pub. 463). Excluded by the reviewer.', docId: 'mileage', page: 1, target: 'commute' }
        ],
        rounding: '$9,212.70 rounded to $9,213 for the return.',
        priorTotal: 9884,
        priorNote: 'The AI\'s original figure used all 14,120 logged miles: 14,120 × $0.70 = $9,884.'
      },
      evidence: [{ docId: 'mileage', page: 1, target: 'eligible', caption: 'Summary sheet — business-eligible miles' }],
      audit: [
        { ts: at(9, 46), actor: AI, kind: 'extraction', text: 'AI extraction completed with medium confidence', detail: 'Calculated 14,120 miles × $0.70 = $9,884 from Mileage_Log_2025.xlsx.' },
        { ts: at(14, 10), actor: REVIEWER, kind: 'note', text: 'Mileage log opened for review', detail: 'Reviewer inspected the trip category breakdown on the summary sheet.' },
        { ts: at(14, 12), actor: REVIEWER, kind: 'issue', text: 'Commuting mileage identified in the log', detail: '959 miles categorized as "Home ↔ office commute" are not deductible.' },
        { ts: at(14, 14), actor: REVIEWER, kind: 'correction', text: 'Value corrected from $9,884 to $9,213 by Maya Patel', detail: 'Reason: incorrect items included in the calculation. Recalculated on 13,161 business miles.' }
      ]
    },

    /* -------------------------- Deductions -------------------------- */
    {
      id: 'stdded',
      section: 'deductions',
      form: 'Form 1040',
      line: 'Line 12',
      name: 'Standard deduction',
      value: 15750,
      aiValue: 15750,
      status: 'needs_review',
      confidence: 'high',
      summary:
        'Derived from the filing status on the signed client organizer rather than read from a tax document. Single filers take $15,750 for tax year 2025.',
      confidenceReasons: [
        'Filing status "Single" is stated on the signed client organizer.',
        'The organizer also confirms no dependents and no age-65-or-blind adjustment.',
        'The organizer states the client does not expect to itemize, and holds no mortgage.',
        'The amount comes from a fixed rate table, so there is no extraction risk.'
      ],
      explanation: {
        what: 'Matched the filing status from the client organizer to the IRS standard deduction table for 2025, and confirmed the client is not itemizing.',
        evidence: [
          'Jordan_Lee_Client_Organizer_2025.pdf, page 1, line A — Filing status: Single',
          'Line C — not age 65 or older, not blind (no additional standard deduction)',
          'Line E — client does not expect to itemize',
          'IRS standard deduction, single filer, TY 2025 — $15,750'
        ],
        uncertainty:
          'The only judgement here is standard vs. itemized. If the client had significant charitable or medical costs, itemizing might beat $15,750.',
        next:
          'Confirm the itemized total would not exceed $15,750, then verify.'
      },
      calculation: {
        rule: 'Filing status from the client organizer, matched to the IRS standard deduction table for the tax year, plus any age-65-or-blind additions.',
        inputs: [
          { label: 'Filing status — Single', display: 'Single', amount: null, docId: 'organizer', page: 1, target: 'status', note: 'Signed organizer, line A' },
          { label: 'Base standard deduction — single filer, TY 2025', display: '$15,750', amount: 15750, note: 'IRS rate table' },
          { label: 'Additional deduction — age 65 or blind', display: '$0', amount: 0, docId: 'organizer', page: 1, target: 'blind65', note: 'Organizer line C — No' }
        ],
        total: 15750,
        excluded: [
          { label: 'Itemized deductions on Schedule A', reason: 'The client reports no mortgage interest and rents their primary residence. Itemized total is well below the standard deduction.', docId: 'organizer', page: 1, target: 'itemize' }
        ],
        rounding: 'Rate-table amount, no rounding applied.'
      },
      evidence: [{ docId: 'organizer', page: 1, target: 'status', caption: 'Line A — Filing status' }],
      audit: [
        { ts: at(9, 46), actor: AI, kind: 'calculation', text: 'Standard deduction derived from filing status', detail: 'Single filer, TY 2025 → $15,750. No age-65 or blind addition.' }
      ]
    },
    {
      id: 'studentloan',
      section: 'deductions',
      form: 'Schedule 1',
      line: 'Line 21',
      name: 'Student loan interest deduction',
      value: 1750,
      aiValue: 1750,
      status: 'needs_review',
      confidence: 'high',
      summary:
        'Taken from Box 1 of the 1098-E issued by Nelnet. The amount is below the $2,500 annual cap and the client\'s income is below the phase-out range, so it carries in full.',
      confidenceReasons: [
        'Native PDF from the loan servicer with a clean text layer.',
        'Borrower TIN and tax year 2025 both match the return.',
        'Box 2 confirms Box 1 excludes loan origination fees, so no adjustment is needed.',
        'The amount is under the $2,500 statutory cap, so no limitation applies.'
      ],
      explanation: {
        what: 'Read Box 1 of the 1098-E and carried the full amount to Schedule 1, Line 21 after checking it against the annual cap.',
        evidence: [
          'Form_1098E_StudentLoan_Nelnet.pdf, page 1, Box 1 — $1,750.00',
          'Statutory cap for TY 2025 — $2,500 (not reached)',
          'Modified AGI below the phase-out threshold for a single filer'
        ],
        uncertainty:
          'Low. If the client holds loans with a second servicer, another 1098-E would need to be added before the cap check is meaningful.',
        next: 'Confirm there is only one loan servicer, then verify.'
      },
      evidence: [{ docId: 'e1098', page: 1, target: 'b1', caption: 'Box 1 — Student loan interest received by lender' }],
      audit: [
        { ts: at(9, 47), actor: AI, kind: 'extraction', text: 'AI extraction completed with high confidence', detail: 'Read $1,750.00 from Box 1 of Form_1098E_StudentLoan_Nelnet.pdf.' },
        { ts: at(9, 47), actor: AI, kind: 'note', text: 'Cap check passed', detail: '$1,750.00 is below the $2,500 annual limit; no limitation applied.' }
      ]
    },

    /* --------------------------- Payments --------------------------- */
    {
      id: 'estpayments',
      section: 'payments',
      form: 'Form 1040',
      line: 'Line 26',
      name: '2025 estimated tax payments',
      value: null,
      aiValue: null,
      status: 'conflict',
      confidence: 'none',
      summary:
        'Two sources disagree. The IRS account transcript shows four payments totalling $12,000. The client\'s own spreadsheet shows $9,000 and marks the Q4 payment as unpaid.',
      confidenceReasons: [
        'Both documents are legible and both totals were read correctly.',
        'The disagreement is in the underlying facts, not in the extraction.',
        'The client spreadsheet was last edited on Dec 28, 2025 — before the Q4 payment was due on Jan 15, 2026.',
        'No value was placed on the return, because picking one source is a reviewer\'s decision.'
      ],
      explanation: {
        what: 'Both payment records were read in full and compared quarter by quarter. Q1 through Q3 agree at $3,000 each. Q4 is the entire difference.',
        evidence: [
          'IRS_Account_Transcript_2025.pdf — four TC 660 payments, $12,000.00 total',
          'Client_Estimated_Payments_2025.xlsx — three payments, $9,000.00 total, Q4 marked "not paid"',
          'The Q4 payment posted with the IRS on 01/15/2026'
        ],
        uncertainty:
          'The spreadsheet was last saved before the Q4 due date, so it may simply be out of date rather than wrong. The IRS transcript is the authoritative record.',
        next:
          'Compare the two sources side by side and select the value to carry to Line 26. The IRS transcript is usually controlling.'
      },
      conflict: {
        question: 'Two sources report different estimated tax payment totals for 2025.',
        options: [
          {
            id: 'irs',
            label: 'IRS account transcript',
            value: 12000,
            docId: 'transcript',
            page: 1,
            target: 'total',
            note: 'Four TC 660 payments of $3,000, including one posted 01/15/2026.',
            strength: 'Authoritative third-party record'
          },
          {
            id: 'client',
            label: 'Client-prepared spreadsheet',
            value: 9000,
            docId: 'clientsheet',
            page: 1,
            target: 'total',
            note: 'Three payments recorded; Q4 row marked "not paid".',
            strength: 'Self-prepared, last edited Dec 28, 2025'
          }
        ]
      },
      evidence: [
        { docId: 'transcript', page: 1, target: 'total', caption: 'Total estimated payments posted' },
        { docId: 'clientsheet', page: 1, target: 'total', caption: 'Total per client log' }
      ],
      audit: [
        { ts: at(9, 48), actor: AI, kind: 'extraction', text: 'Two payment records located for Line 26', detail: 'IRS_Account_Transcript_2025.pdf and Client_Estimated_Payments_2025.xlsx both contain 2025 estimated payment totals.' },
        { ts: at(9, 48), actor: AI, kind: 'issue', text: 'Conflicting values — $12,000 vs $9,000', detail: 'Q1–Q3 agree at $3,000 each. The Q4 payment of $3,000 appears on the IRS transcript but not in the client spreadsheet.' },
        { ts: at(9, 48), actor: AI, kind: 'note', text: 'No value written to the return', detail: 'Conflict routed to the reviewer rather than resolved automatically.' }
      ]
    },
    {
      id: 'withheld',
      section: 'payments',
      form: 'Form 1040',
      line: 'Line 25a',
      name: 'Federal income tax withheld — W-2',
      value: 9872,
      aiValue: 9872,
      status: 'needs_review',
      confidence: 'high',
      summary:
        'Copied from Box 2 of the same W-2 that supports the wages figure. The withholding is a plausible 12.0% of Box 1 wages.',
      confidenceReasons: [
        'Box 2 is fully legible on a 300 dpi scan with a text layer.',
        'It comes from the same verified W-2 used for Form 1040, Line 1a.',
        'Withholding of $9,872 on $82,450 of wages (12.0%) is a reasonable rate for this income level.'
      ],
      explanation: {
        what: 'Read Box 2 ("Federal income tax withheld") of the W-2 and placed it on Form 1040, Line 25a.',
        evidence: [
          'Jordan_Lee_W2_2025.pdf, page 1, Box 2 — $9,872.00',
          'Same document and employer as the wages on Line 1a',
          'Ratio check: 12.0% of Box 1 wages'
        ],
        uncertainty:
          'No material uncertainty. Any 1099 withholding would need to be added on a separate line.',
        next: 'Verify alongside the wages field, since both come from the same W-2.'
      },
      evidence: [{ docId: 'w2', page: 1, target: 'b2', caption: 'Box 2 — Federal income tax withheld' }],
      audit: [
        { ts: at(9, 41), actor: AI, kind: 'extraction', text: 'AI extraction completed with high confidence', detail: 'Copied $9,872.00 from Box 2 of Jordan_Lee_W2_2025.pdf (page 1).' }
      ]
    }
  ];

  var CORRECTION_REASONS = [
    'Incorrect items included in the calculation',
    'Value misread from the source document',
    'Wrong document or wrong tax year used',
    'Duplicate source document included',
    'Expense categorized to the wrong line',
    'Updated figure provided by the client',
    'Rounding or presentation adjustment'
  ];

  var FLAG_REASONS = [
    'Source document is missing',
    'Source document is unreadable',
    'Sources conflict with each other',
    'Needs client follow-up',
    'Needs a second reviewer',
    'Possible categorization error'
  ];

  NS.data = {
    REVIEWER: REVIEWER,
    AI: AI,
    SYSTEM: SYSTEM,
    RETURN: RETURN,
    SECTIONS: SECTIONS,
    FIELDS: FIELDS,
    DOCUMENTS: DOCUMENTS,
    CORRECTION_REASONS: CORRECTION_REASONS,
    FLAG_REASONS: FLAG_REASONS
  };
})(window.CPA);
