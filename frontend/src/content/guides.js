// Body strings are trusted static HTML.
const AUDIT = "https://comptroller.nyc.gov/reports/audit-report-of-the-howard-hughes-corporations-compliance-with-its-city-leases-for-the-south-street-seaport-marketplace-and-theatre";
const ESRI = "https://doc.esri.com/en/arcgis-pro/latest/help/data/indoors/extract-floor-plan-features-from-pdfs.html";

export const guides = [
  {
    path: "/guides/check-rent-roll-against-floor-plan",
    lang: "en",
    alternate: "/th/check-rental-area",
    title: "How to check a rent roll against a floor plan | Space Twin",
    description: "A step-by-step way to compare billed area with the floor plan, find split or missing units, and decide which differences are worth a lease check.",
    heading: "How to check a rent roll against a floor plan",
    intro: "A rent roll says what you bill. A floor plan says what is there. They drift apart when walls move, units merge and spreadsheets get copied. Here is how to compare them.",
    sections: [
      {
        heading: "Why the difference matters",
        body: [
          `Rent is often area multiplied by a rate, so a wrong area is a wrong invoice every month. A <a href="${AUDIT}">New York City audit of the South Street Seaport leases</a> found that rent had been worked out from understated square footage. The auditors estimated that as much as $1,222,751 in rent could be owed for 2007 to 2012.`,
          "It cuts both ways. A tenant billed for more area than they occupy has a fair reason to ask for money back.",
        ],
      },
      {
        heading: "The check, step by step",
        steps: [
          "<strong>Date both documents.</strong> A plan from before a refit will show units that no longer exist.",
          "<strong>Set the scale.</strong> Find a printed dimension on the drawing and measure it. Do not trust “1:100” on a copy, because copying changes the size.",
          "<strong>Measure each unit the same way.</strong> Pick inside wall faces or wall centrelines, and keep to it.",
          "<strong>Match by unit code first.</strong> Then match what is left by area. Two leftovers of nearly the same size are probably the same unit.",
          "<strong>Sort the differences.</strong> Area gaps, rows with no space, and spaces with no row each need a different fix.",
          "<strong>Read the lease before you act.</strong> It decides which area counts.",
        ],
      },
      {
        heading: "What each difference usually means",
        table: {
          head: ["What you see", "Likely cause", "Who settles it"],
          rows: [
            ["Plan is larger than billed", "Unit was extended, or the first measurement was wrong", "Lease administrator"],
            ["Plan is smaller than billed", "Shared area is included in the billed figure, or the unit was cut back", "Lease administrator"],
            ["Two rows, one space", "Neighbouring units were joined for one tenant", "Leasing team"],
            ["Space with no row", "Kiosk or storage never added to the system", "Property manager"],
            ["Row with no space", "Unit was removed, or its code changed", "Property manager"],
          ],
        },
      },
      {
        heading: "How big a gap is worth chasing?",
        body: [
          "Start with 5%. Small gaps usually come from wall thickness and rounding. Then rank what is left by money, not by percentage: gap in square metres, times the rate per square metre.",
          "The demo uses that same 5% rule on three invented malls. You can settle each difference yourself and watch the totals change.",
        ],
      },
    ],
  },
  {
    path: "/guides/scanned-floor-plan-to-unit-areas",
    lang: "en",
    title: "Turn a scanned floor plan into unit areas | Space Twin",
    description: "How OCR and computer vision turn a scanned floor plan into unit labels and square metres, what goes wrong, and the accuracy measured on sample plans.",
    heading: "How to turn a scanned floor plan into unit areas",
    intro: "A scan has no rooms in it, only dark and light pixels. Getting areas out takes two separate jobs, reading the text and tracing the walls, and then joining the two.",
    sections: [
      {
        heading: "First, check whether you need OCR at all",
        body: [
          `A PDF exported from design software can hold real lines and text. A scan holds a picture. <a href="${ESRI}">Esri’s documentation</a> describes the same split between vector and raster PDFs. If you can select a room name with your cursor, read the text directly and skip OCR.`,
        ],
      },
      {
        heading: "The steps for a scan",
        steps: [
          "<strong>Straighten the page.</strong> Find the long wall lines and rotate until they are level.",
          "<strong>Read the text.</strong> OCR returns each piece of text with its position and a certainty score.",
          "<strong>Keep only the walls.</strong> Walls are thicker than text, door swings and furniture, so thin marks can be filtered out.",
          "<strong>Close the door gaps.</strong> Without this, every shop leaks into the corridor and becomes one large room.",
          "<strong>Trace each enclosed space.</strong> Then move every edge to the exact face of the wall.",
          "<strong>Set the scale</strong> from a printed dimension, and work out the areas.",
          "<strong>Put each label in its space.</strong> The unit code belongs to the smallest room around it.",
        ],
      },
      {
        heading: "What we measured",
        body: [
          "We built three invented mall floors, damaged the drawings with tilt, noise, stains and smudges, then ran this process on them. Because we drew the originals, we could score the result.",
        ],
        table: {
          head: ["Sample", "Units", "Labels read exactly", "Average overlap (IoU)", "Worst area error"],
          rows: "quality",
        },
        after: [
          "IoU, intersection over union, is how much the traced room and the true room cover each other. 100% is a perfect trace.",
          "These plans have clean, solid walls and mostly right angles. Expect lower scores on real drawings with hatching, curved walls or crowded notes.",
        ],
      },
      {
        heading: "What to do when a label can’t be read",
        body: [
          "Do not guess silently. Compare the traced area with the rent-roll rows that have no unit yet, suggest the closest one, and let a person confirm it. Every plan in the demo has at least one unreadable label that works this way.",
        ],
      },
    ],
  },
  {
    path: "/guides/leasing-plan-stacking-plan-rent-roll",
    lang: "en",
    title: "Leasing plan vs stacking plan vs rent roll | Space Twin",
    description: "What a leasing plan, a stacking plan and a rent roll each show, when to use which, and why shopping malls usually need the plan and the roll together.",
    heading: "Leasing plan, stacking plan or rent roll?",
    intro: "All three describe who rents what. They answer different questions, and a mall usually needs two of them side by side.",
    sections: [
      {
        heading: "The short answer",
        table: {
          head: ["Document", "Shows", "Best for", "Weak at"],
          rows: [
            ["Rent roll", "One row per unit: tenant, area, rent, lease dates", "Totals, billing and reporting", "Seeing where anything is"],
            ["Leasing plan", "The floor drawn to scale, with units and tenants", "Neighbours, frontage and footfall", "Comparing many floors at once"],
            ["Stacking plan", "One bar per floor, split by tenant", "Office towers and lease-end patterns by floor", "Unit shape and position"],
          ],
        },
      },
      {
        heading: "Why malls lean on the leasing plan",
        body: [
          "In an office tower, one floor is much like the next, so a stack of bars works well. In a mall, value depends on position: beside the anchor store, facing the escalator, or on the corner. A bar chart hides that.",
          "The plan still needs the rent roll behind it. A drawing alone can’t tell you that three neighbouring leases end in the same quarter.",
        ],
      },
      {
        heading: "Keeping them in step",
        body: [
          "Use one unit code everywhere. Give the space and the tenant separate records, so a tenant can leave without the unit disappearing. When units are joined, retire the old code instead of leaving a second row behind.",
          `Then compare the two on a schedule. Our guide on <a href="/guides/check-rent-roll-against-floor-plan">checking a rent roll against a floor plan</a> covers the steps.`,
        ],
      },
    ],
  },
  {
    path: "/th/check-rental-area",
    lang: "th",
    alternate: "/guides/check-rent-roll-against-floor-plan",
    title: "วิธีตรวจพื้นที่เช่าในห้างเทียบกับแปลน | Space Twin",
    description: "ขั้นตอนเทียบพื้นที่ที่เก็บค่าเช่ากับแปลนจริง หายูนิตที่ถูกรวมหรือตกหล่น และจัดลำดับว่ารายการไหนควรตรวจสัญญาก่อน พร้อมตัวอย่างให้ลองทำ",
    heading: "วิธีตรวจพื้นที่เช่าเทียบกับแปลน",
    intro: "ตารางผู้เช่า (rent roll) บอกว่าเราเก็บเงินจากพื้นที่เท่าไร ส่วนแปลนบอกว่าพื้นที่จริงมีเท่าไร เมื่อมีการทุบผนัง รวมห้อง หรือคัดลอกไฟล์ต่อกันหลายรอบ ตัวเลขสองชุดนี้มักไม่ตรงกัน",
    sections: [
      {
        heading: "ทำไมต้องตรวจ",
        body: [
          `ค่าเช่ามักคิดจากพื้นที่คูณอัตราต่อตารางเมตร ถ้าพื้นที่ผิด ใบแจ้งหนี้ก็ผิดทุกเดือน <a href="${AUDIT}" hreflang="en">รายงานตรวจสอบของนครนิวยอร์ก</a> เรื่องสัญญาเช่า South Street Seaport พบว่ามีการคิดค่าเช่าจากพื้นที่ที่ระบุไว้น้อยกว่าจริง และประเมินว่าอาจมีค่าเช่าค้างชำระสูงสุด 1,222,751 ดอลลาร์สหรัฐ ในช่วงปี 2007 ถึง 2012`,
          "ในทางกลับกัน ถ้าผู้เช่าจ่ายเกินพื้นที่จริง เขาก็มีเหตุผลที่จะขอเงินคืน",
        ],
      },
      {
        heading: "ขั้นตอนการตรวจ",
        steps: [
          "<strong>ดูวันที่ของเอกสารทั้งสองชุด</strong> แปลนก่อนปรับปรุงอาจมียูนิตที่ไม่มีอยู่แล้ว",
          "<strong>ตั้งสเกลใหม่</strong> วัดจากระยะที่พิมพ์ไว้บนแบบ อย่าเชื่อตัวเลข 1:100 บนสำเนา เพราะการถ่ายเอกสารทำให้ขนาดเปลี่ยน",
          "<strong>วัดทุกยูนิตด้วยวิธีเดียวกัน</strong> จะวัดจากผิวผนังด้านในหรือกึ่งกลางผนังก็ได้ แต่ต้องใช้แบบเดียวตลอด",
          "<strong>จับคู่ด้วยรหัสยูนิตก่อน</strong> รายการที่เหลือค่อยจับคู่ด้วยขนาดพื้นที่",
          "<strong>แยกประเภทความต่าง</strong> พื้นที่ไม่ตรง มีแถวแต่ไม่มีห้อง และมีห้องแต่ไม่มีแถว แต่ละแบบแก้ไม่เหมือนกัน",
          "<strong>อ่านสัญญาก่อนดำเนินการ</strong> สัญญาเป็นตัวกำหนดว่าใช้พื้นที่แบบไหนคิดเงิน",
        ],
      },
      {
        heading: "ความต่างแต่ละแบบมักเกิดจากอะไร",
        table: {
          head: ["สิ่งที่พบ", "สาเหตุที่เป็นไปได้", "ผู้ตรวจสอบ"],
          rows: [
            ["แปลนใหญ่กว่าที่เก็บเงิน", "มีการขยายห้อง หรือวัดผิดตั้งแต่แรก", "ฝ่ายสัญญา"],
            ["แปลนเล็กกว่าที่เก็บเงิน", "รวมพื้นที่ส่วนกลางไว้ด้วย หรือห้องถูกลดขนาด", "ฝ่ายสัญญา"],
            ["มีสองแถว แต่เป็นห้องเดียว", "รวมห้องติดกันให้ผู้เช่ารายเดียว", "ฝ่ายขายพื้นที่"],
            ["มีห้อง แต่ไม่มีในตาราง", "คีออสก์หรือห้องเก็บของที่ไม่เคยบันทึก", "ผู้จัดการอาคาร"],
            ["มีในตาราง แต่ไม่มีห้อง", "ยูนิตถูกยกเลิก หรือเปลี่ยนรหัส", "ผู้จัดการอาคาร"],
          ],
        },
      },
      {
        heading: "ต่างกันเท่าไรจึงควรตรวจ",
        body: [
          "เริ่มที่ 5% เพราะความต่างที่น้อยกว่านั้นมักมาจากความหนาผนังและการปัดเศษ จากนั้นเรียงตามจำนวนเงิน ไม่ใช่เปอร์เซ็นต์ โดยเอาส่วนต่างเป็นตารางเมตรคูณอัตราค่าเช่า",
          "ตัวอย่างในหน้าเดโมใช้เกณฑ์ 5% นี้กับห้างสมมติสามแห่ง คุณลองตัดสินทีละรายการและดูยอดรวมเปลี่ยนได้ทันที (หน้าเดโมเป็นภาษาอังกฤษ)",
        ],
      },
    ],
  },
];
