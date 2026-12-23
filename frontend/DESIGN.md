---
name: Space Twin
description: One flat floor plan linked to one leasing board, on a white page
colors:
  paper: "#ffffff"
  soft: "#f5f5f7"
  ink: "#0b0b0f"
  plan-ink: "#17172b"
  muted: "#6e6e73"
  hairline: "rgba(20, 20, 24, 0.10)"
  selected: "#2b4dff"
  look-here: "#ff3366"
  pin-doing: "#ffc21a"
  pin-done: "#0b7a53"
typography:
  display:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(42px, 5.6vw, 80px)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.045em"
  story:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(36px, 4.6vw, 64px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.042em"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "17px to 20px"
    lineHeight: 1.5
rounded:
  control: "999px"
  field: "12px"
  plan: "14px"
  panel: "24px"
---

# Design System: Space Twin

## One plan, one board, one story

Space Twin is one flat floor plan linked to one leasing board. The whole site tells the same story with the same invented mall: scan the plan, check it against the rent roll, assign the work, settle it.

It is a portfolio demo with saved, made-up data. It is not a product for sale.

## Principles

1. **The plan is the product.** Draw it with `ShopPlan.vue` everywhere: hero, story and board. Do not make a second drawing of it.
2. **The plan and the board are two views of one list.** Selecting a card selects its shop. Moving a card changes its pin.
3. **Colour is data.** Shop colours always follow a key on screen or a shop type already explained. Nothing is said by colour alone, so pins carry a mark as well.
4. **No invented proof.** No customer logos, results, live signals or brands. Say “possibly unbilled”, because only the lease can settle it.
5. **Figures are worked out, not typed.** They come from the sample through `plan.js`, `hunt.js` and `board.js`.

## Hero

The words sit in the centre and the product sits below them. The plan stays flat and sharp, on a real sample scan. Controls float over it as glass.

- **Strong colour belongs to the shops.** It always means something: shop type, rent or lease left, with a key in the bar. Dashed white means no tenant. Codes and names stay readable without colour.
- **Blue means selected or next. Red-pink (`#ff3366`) means “look here”.** Use red-pink only for the Space Twin cursor, the cut it makes and the unbilled gap.
- **The gradient is a glimpse.** Soft orange on the left runs to purple-blue on the right, with fine grain, behind the plan only. Keep it near 10 to 20% of the first screen.
- **Two pieces of glass at most:** the panel and the bar. Keep the tint solid enough for small text.
- **The hunt has an end.** One problem is already open, the rest wait under pins, and finding them all leads to `/demo`.
- **The plan plays one short edit, twice.** The cursor opens G-03, whose card flies to the panel. Then it cuts G-01 in two: the line runs down the room, the halves knock apart, and the cursor drags the new wall while both areas and the rent update. `attract.js` works out every frame from the time alone. It pauses off screen, stops for good at the first touch or key press, and does not run with reduced motion.
- **Corners move walls, not loose points.** Dragging a corner moves the walls that meet there. They stay square, and the shop next door gives or takes the same strip. The building's outer walls stay put, and a corner that cannot move is a small dot, not a square. `reshape.js` holds the rules. The panel lists every size that changed and the rent at each tenant's current rate. “Put the walls back” or picking another shop returns to the scan.
- **A split is its own tool.** Shops with room for it have a “Split this shop” button, and the new wall has a handle for mouse, touch and arrow keys. “Join it again” undoes it.
- **A split shows its assumption.** The tenant keeps the left part at the same rent per sqm. The right part is priced at the middle rate of the other shops, and the panel says so. The amount can be negative.
- **On a phone the whole plan comes first.** It fits above the browser bar of a 390 by 664 screen. Codes and pins grow as the plan shrinks, shop names hide, and codes drop the letter they share, so G-05 reads 05. The selected shop shows only its outline and the handle of a new wall.
- **On a phone the corners come up close.** Tapping a shop or “Move the walls” zooms in and shows full codes, areas and corner handles with a 44px touch area. “Whole plan” goes back and keeps the walls that were moved.
- **On a phone the key sits under the plan as plain text.** The colour switch is left out of the hero, because the colour tile in the small tools has it.
- **Figures come from `src/demo/hunt.js`.** Never type them in. Say “possibly unbilled”, because only the lease can settle it. Label the cursor “Space Twin”, never an invented person.

## Story below the hero

`PlanStory.vue` pins one plan and changes it as the text scrolls past: **scan**, **check**, **assign**, **settle**. Four board columns sit under the plan. On a phone the columns become four slim rows of a fixed height, so the page never jumps. Cards fly from their shops into the columns at “assign” and move between them at “settle”. All four texts are in the page from the start, so it reads without motion or scripts.

Keep each step near two thirds of a screen tall, so no step leaves an empty screen. Finish with one link to the board over the same soft gradient as the hero.

## Below the story

- **Small tools (`ToolGrid.vue`).** Four tiles that work: leases by month, a rent to try, the history of one job, and the plan's colours. A tile must do something real on the sample. Do not add a picture of a feature.
- **One plan for every team (`TeamView.vue`).** Leasing, finance and the site team see the same plan with only their own pins and jobs. The three lists cover every card once.
- **Fair questions (`Questions.vue`).** Short, honest answers. They say the mall is invented, that nothing is uploaded and that this is a prototype.
- No logos, prices or quotes. There are no customers and nothing is for sale.

## Leasing board

The board is the last step of `/demo`, and `/demo#board` opens it directly.

- **Columns:** To check, Doing, Waiting on tenant, Done. Findings always start in To check until a person accepts them.
- **Cards:** billing problems, leases that end within six months of the rent roll date, and empty shops. A card shows its shop code, what to do and one fact. Opening it shows the evidence, the money and the next step.
- **Pins:** one per card. To check is dark with a question mark, Doing is yellow with a play mark, Waiting is white with a pause mark, Done is green with a tick.
- **Moving a card:** drag it, use “Move to”, or press Shift with the left or right arrow. Undo and Reset are always in view. More than three cards in Doing shows a warning but blocks nothing.
- **Made-up progress is labelled.** Renewals and empty shops start in different columns so the board is not one long list, and the page says so.
- **Plan on top, board below, 40 to 60.** Below the steps, the plan takes about 40% of the screen height and the board takes 60%. The title sits beside the plan. The history has its own panel down the right side, as tall as both.
- **Picking a shop filters the board.** All of its cards stay, outlined in blue, and the rest of each column folds into “+n”. Pick it again or press Escape to clear. With nothing picked, a column of five or more shows three cards and “+n”.
- **The numbers sit beside the plan.** With nothing picked, the card shows the rent, the share let, and one button per kind of work. A button keeps that kind on the board and on the plan. The card also changes what the plan is coloured by. With a shop picked, it shows the rent, the rate and the lease, and a slider tries another rent. The slider changes nothing on the board. `facts.js` works out every number from the rent roll.
- **The side panel tells the story, top to bottom.** With a shop picked it shows how Space Twin found the job, each move since, and the next step. With nothing picked it shows the whole floor. Older steps fold into “+n earlier”. The history is worked out from the list of moves in `history.js`, never stored twice.
- **Looking back is safe.** Picking an older step shows the plan and the board at that moment, with dark outlines instead of blue. Nothing can be changed until “Back to now” or Escape.
- **An honest log.** Only “Space Twin” and “You” act in it. Made-up starting columns say so, and only real moves carry a time.
- **On a phone** the history sits inside the open card and below the board. The plan stays on top and the columns become four tabs.

## Phone layout

Up to 700px wide, each screen carries one idea with space around it. The values are set once in `Landing.vue`.

- **One side margin:** 20px (`--phone-gutter`) for text, plans, cards and buttons.
- **One gap above each section:** 104px (`--phone-above`).
- **Calm headings:** 36px in the hero and 28px in sections (`--phone-head`), with looser lines than on a desktop.
- **Main buttons take the full width** and stack.
- **The small tools read as one column.** The leases sit on one compact wall calendar: rings, a dated header and twelve months in a four by three grid, with each shop as a small circle in its month, two to a line. The rent figures are rows.
- **`/demo` is a workspace** and keeps its own denser phone layout.

## Colour

- `paper #ffffff` is the page, and `soft #f5f5f7` is the demo workspace.
- `ink #0b0b0f` is for headlines and the main button. `plan-ink #17172b` is for walls, labels and pins.
- `selected #2b4dff` marks what is selected or comes next.
- `look-here #ff3366` is only for the Space Twin cursor, its cut and the unbilled gap.
- **The icon is the brand mark in shop colours.** Three rooms, mint, yellow and pink, on ink. The share picture is the hero itself: headline, plan and the G-03 finding.

## Type

Use one stack: Inter first, then system fonts. Use 13px as the smallest text, except small labels on plans and on the calendar and cards, which go down to about 11px. Use sentence case for headings and labels.

## Motion

- Motion shows cause: a room is cut, a shop becomes a card, a card changes its pin, a stack opens.
- Cards slide from where they were to where they are. They do not fade out and in.
- Nothing loops for ever. Everything stops with reduced motion, and the finished state stays readable.

## Do / Don’t

### Do
- Keep the plan and the board on screen together, so the link between them can be seen.
- Say that the mall, its tenants and the starting progress are invented.
- Give every drag a button and a key that do the same.

### Don’t
- Add an “Ask AI” input or a fake chatbot.
- Use a grid of icon cards.
- Add another gradient. The soft orange to violet glow behind the hero and the last section is the only one.
- Add pricing, customer proof or integrations that do not exist.
