"""Synthetic mall floors: geometry in metres (y down), plus the rent roll each one is checked against.

Nothing here describes a real property, tenant or lease.
"""


def box(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def row(code, tenant, category, area, rate, expires):
    return dict(code=code, tenant=tenant, category=category, billedArea=area, rate=rate, expires=expires)


def vacant(code, area, rate):
    return row(code, None, None, area, rate, None)


KANDA = dict(
    id="kanda-riverside",
    name="Kanda Riverside",
    level="Level G",
    kind="Community mall",
    size=(60, 34),
    condition="Photocopied twice, then scanned at an angle",
    scan=dict(angle=-1.3, noise=11, blur=0.8, fade=18, stains=[], smudges=[(13.5, 26.6, 2.6, 0.9, 8.5), (28, 6.9, 2.4, 0.8, 4.4)]),
    spaces=[
        ("G-01", [(0, 0), (18, 0), (18, 9), (12, 9), (12, 14), (0, 14)], (5, 14)),
        ("G-02", box(12, 9, 18, 14), (15, 14)),
        ("G-03", box(18, 0, 25, 14), (21.5, 14)),
        ("G-04", box(25, 0, 31, 14), (28, 14)),
        ("G-05", box(31, 0, 36, 14), (33.5, 14)),
        ("G-06", box(36, 0, 44, 14), (40, 14)),
        ("WC", box(44, 0, 49, 14), (46.5, 14)),
        ("G-07", [(49, 0), (56, 0), (60, 4), (60, 14), (49, 14)], (54, 14)),
        ("G-08", box(0, 20, 10, 34), (5, 20)),
        ("G-09", box(10, 20, 17, 34), (13.5, 20)),
        ("G-10", box(17, 20, 27, 34), (22, 20)),
        ("SERVICE", box(27, 20, 31, 34), (29, 20)),
        ("G-11", box(31, 20, 37, 34), (34, 20)),
        ("G-12", box(37, 20, 45, 34), (41, 20)),
        ("G-14", box(45, 20, 51, 34), (48, 20)),
        ("G-15", [(51, 20), (60, 20), (60, 30), (56, 34), (51, 34)], (55, 20)),
        ("K-01", box(21, 15.8, 25.5, 18.2), None),
        ("K-02", box(35, 15.8, 39.5, 18.2), None),
    ],
    concourse=box(0, 14, 60, 20),
    escalators=[(5, 16.2, 12, 17.8), (46, 16.2, 53, 17.8)],
    tables=[],
    rent_roll=[
        row("G-01", "Basket & Vine", "Supermarket", 216.2, 480, "2029-03-31"),
        row("G-02", "Pressroom Coffee", "Food & drink", 27.3, 1650, "2027-02-28"),
        row("G-03", "Lumen Optical", "Services", 80.6, 1350, "2027-08-31"),
        row("G-04", "Paper Crane Books", "Lifestyle", 79.0, 980, "2027-01-31"),
        vacant("G-05", 65.3, 1300),
        row("G-06", "Northline Outfitters", "Fashion", 106.5, 1280, "2028-06-30"),
        row("G-07", "Saffron Table", "Food & drink", 141.2, 1120, "2028-11-30"),
        row("G-08", "Motion Lab Studio", "Fitness", 134.1, 760, "2027-05-31"),
        row("G-09", "Kindred Pharmacy", "Services", 92.8, 1420, "2029-01-31"),
        row("G-10", "Homeward Goods", "Lifestyle", 134.1, 840, "2027-03-31"),
        row("G-11", "Tide & Tailor", "Fashion", 79.0, 1240, "2028-02-29"),
        row("G-12", "Little Orchard", "Kids", 59.5, 1180, "2028-09-30"),
        row("G-13", "Little Orchard", "Kids", 47.0, 1180, "2028-09-30"),
        vacant("G-14", 79.0, 1200),
        row("G-15", "Copper Pan", "Food & drink", 113.1, 1260, "2027-10-31"),
        row("K-01", "Juice Theory", "Food & drink", 9.0, 3400, "2027-01-31"),
    ],
)

ORCHID = dict(
    id="orchid-link",
    name="Orchid Link",
    level="Concourse B1",
    kind="Transit retail",
    size=(78, 24),
    condition="Site copy with a coffee ring and a dark fold",
    scan=dict(angle=0.9, noise=15, blur=0.9, fade=30, stains=[(47.5, 5.2, 2.7)],
              smudges=[(47.5, 4.2, 2.4, 0.9, 4.6), (15, 19.2, 2.2, 0.8, 4.2)]),
    spaces=[
        ("B1-01", box(0, 0, 9, 9), (4.5, 9)),
        ("B1-02", box(9, 0, 15, 9), (12, 9)),
        ("B1-03", box(15, 0, 21, 9), (18, 9)),
        ("B1-04", box(21, 0, 26, 9), (23.5, 9)),
        ("B1-05", box(26, 0, 34, 9), (30, 9)),
        ("LIFT", box(34, 0, 39, 9), (36.5, 9)),
        ("B1-06", box(39, 0, 44, 9), (41.5, 9)),
        ("B1-07", box(44, 0, 51, 9), (47.5, 9)),
        ("B1-08", box(51, 0, 57, 9), (54, 9)),
        ("B1-09", box(57, 0, 66, 9), (61.5, 9)),
        ("B1-10", [(66, 0), (74, 0), (78, 4), (78, 9), (66, 9)], (71, 9)),
        ("B1-11", box(0, 15, 12, 24), (6, 15)),
        ("B1-12", box(12, 15, 18, 24), (15, 15)),
        ("B1-14", box(18, 15, 24, 24), (21, 15)),
        ("WC", box(24, 15, 30, 24), (27, 15)),
        ("B1-15", box(30, 15, 38, 24), (34, 15)),
        ("B1-16", box(38, 15, 43, 24), (40.5, 15)),
        ("B1-17", box(43, 15, 49, 24), (46, 15)),
        ("B1-18", box(49, 15, 60, 24), (54.5, 15)),
        ("SERVICE", box(60, 15, 65, 24), (62.5, 15)),
        ("B1-19", box(65, 15, 78, 24), (71, 15)),
    ],
    concourse=box(0, 9, 78, 15),
    escalators=[(12, 11.2, 20, 12.8), (56, 11.2, 64, 12.8)],
    tables=[],
    rent_roll=[
        row("B1-01", "Quickstep Market", "Convenience", 76.3, 1900, "2028-04-30"),
        row("B1-02", "Rail & Rye", "Food & drink", 50.2, 2450, "2027-02-28"),
        row("B1-03", "Signal Mobile", "Services", 50.2, 2300, "2027-07-31"),
        row("B1-04", "Bloom Counter", "Lifestyle", 41.5, 2100, "2027-12-31"),
        row("B1-05", "Noodle Transit", "Food & drink", 61.0, 2350, "2028-08-31"),
        row("B1-06", "Keyhole Cobbler", "Services", 41.5, 1850, "2027-01-31"),
        row("B1-07", "Dash Pharmacy", "Services", 58.9, 2200, "2029-02-28"),
        vacant("B1-08", 50.2, 2250),
        row("B1-09", "Platform Bakery", "Food & drink", 76.3, 2380, "2027-04-30"),
        row("B1-10", "Metro Threads", "Fashion", 101.6, 1780, "2028-01-31"),
        row("B1-11", "Parcel Point", "Services", 102.4, 1250, "2028-10-31"),
        row("B1-12", "Sock Exchange", "Fashion", 50.2, 2150, "2027-03-31"),
        vacant("B1-14", 50.2, 2200),
        row("B1-15", "Steam & Fold", "Services", 67.6, 1600, "2027-09-30"),
        row("B1-16", "Pocket Books", "Lifestyle", 41.5, 1700, "2027-06-30"),
        row("B1-17", "Glow Bar", "Beauty", 50.2, 2280, "2028-05-31"),
        row("B1-18", "Union Eats", "Food & drink", 93.7, 1980, "2028-12-31"),
        row("B1-19", "Fold Fitness", "Fitness", 98.0, 1100, "2027-05-31"),
    ],
)

MANGO = dict(
    id="mango-yard",
    name="Mango Yard",
    level="Level 2",
    kind="Food hall",
    size=(48, 32),
    condition="Low-contrast fax copy",
    scan=dict(angle=-0.6, noise=17, blur=1.1, fade=58, stains=[], smudges=[(22.5, 27.6, 2.2, 0.9, 6.2), (44.5, 19.2, 2.2, 0.9, 5.6)]),
    spaces=[
        ("F-01", box(0, 0, 9, 7), (4.5, 7)),
        ("F-02", box(9, 0, 15, 7), (12, 7)),
        ("F-03", box(15, 0, 21, 7), (18, 7)),
        ("F-04", box(21, 0, 27, 7), (24, 7)),
        ("F-05", box(27, 0, 35, 7), (31, 7)),
        ("F-06", box(35, 0, 41, 7), (38, 7)),
        ("WC", box(41, 0, 48, 7), (44.5, 7)),
        ("F-07", box(0, 7, 7, 16), (7, 11.5)),
        ("F-08", box(0, 16, 7, 24), (7, 20)),
        ("F-09", [(0, 24), (12, 24), (12, 32), (4, 32), (0, 28)], (9.5, 24)),
        ("F-10", box(12, 24, 19, 32), (15.5, 24)),
        ("F-11", box(19, 24, 26, 32), (22.5, 24)),
        ("SERVICE", box(26, 24, 31, 32), (28.5, 24)),
        ("F-12", box(31, 24, 39, 32), (35, 24)),
        ("F-14", box(39, 24, 48, 32), (43, 24)),
        ("F-15", box(41, 7, 48, 15), (41, 11)),
        ("F-16", box(41, 15, 48, 24), (41, 19.5)),
        ("BAR", box(17, 12.5, 31, 18.5), None),
    ],
    concourse=[(7, 7), (41, 7), (41, 24), (7, 24)],
    escalators=[],
    tables=[(x, y) for y in (10.2, 14, 17.6) for x in (10.5, 13.8, 34.2, 37.5)]
    + [(x, 10.2) for x in (17.5, 21, 24.5, 28, 31)],
    rent_roll=[
        row("F-01", "Ember Grill", "Food & drink", 58.0, 1500, "2027-11-30"),
        row("F-02", "Dumpling Post", "Food & drink", 38.0, 1850, "2027-02-28"),
        row("F-03", "Bowl Theory", "Food & drink", 38.0, 1850, "2028-03-31"),
        vacant("F-04", 38.0, 1800),
        row("F-05", "Crisp Chicken Co", "Food & drink", 51.3, 1650, "2027-08-31"),
        row("F-06", "Sweet Ledger", "Dessert", 38.0, 1900, "2028-07-31"),
        row("F-07", "Clay Oven", "Food & drink", 47.0, 1550, "2027-04-30"),
        row("F-08", "Green Counter", "Food & drink", 51.3, 1600, "2028-10-31"),
        row("F-09", "Harvest Hall", "Food & drink", 81.7, 1280, "2029-01-31"),
        row("F-10", "Sando Works", "Food & drink", 51.3, 1700, "2027-01-31"),
        row("F-11", "Curry Atlas", "Food & drink", 51.3, 1700, "2027-06-30"),
        row("F-12", "Tide Oyster Bar", "Food & drink", 59.0, 1620, "2028-02-29"),
        vacant("F-14", 66.7, 1450),
        row("F-15", "Kettle Room", "Food & drink", 51.3, 1580, "2027-09-30"),
        row("F-16", "Slow Scoop", "Dessert", 58.0, 1520, "2028-12-31"),
    ],
)

SHEETS = [KANDA, ORCHID, MANGO]
