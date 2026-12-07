"""Emit the VirtualScene 'apply' payload that builds the Leaf Scout row.

Usage: python3 build_row_scene.py <import-result.json> > payload.json
The import result is the ExecuteEditorCode output that imported the row glTFs
and scripts (asset name -> id). Row-local units are cm with y = 0 on the floor.
"""
import json
import sys

result = json.loads(json.loads(open(sys.argv[1]).read())["content"][0]["text"])["returnValue"]
assets = {r["primary"]["name"]: r["primary"]["id"] for r in result if r.get("primary")}

items = []


def add(name, parent=None, pos=None, rot=None, scale=None, prefab=None, text=None, size=None,
        script=None, enabled=None):
    obj = {"id": "$temp:" + name, "name": name}
    if parent:
        obj["parentId"] = "$temp:" + parent
    transform = {k: v for k, v in (("position", pos), ("rotation", rot), ("scale", scale)) if v is not None}
    if transform:
        obj["transform"] = transform
    if prefab:
        obj["_prefab"] = "@id:" + assets[prefab]
    if text is not None:
        obj["components"] = [{"type": "Text", "properties": {"text": text, "size": size, "depthTest": True}}]
    if script:
        obj["components"] = [{"type": "ScriptComponent", "properties": {"scriptAsset": "@id:" + assets[script]}}]
    if enabled is not None:
        obj["enabled"] = enabled
    items.append(obj)


ROW = "ScoutRow"
add(ROW, pos=[0, -150, 0], script="LeafRow")
add("RowBed", ROW, [30, 0, -75], prefab="RowBed")
add("AisleDots", ROW, [-8, 0, -40], prefab="AisleDots")
add("SimBadge", ROW, [30, 47, -73], text="SIMULATED ROW · synthetic plants\nPractice record for one session", size=62)
add("FloorNote", ROW, [30, 37, -73], text="Finding the ground…", size=54)

PLANTS = [  # z, body, yaw, target leaf
    (-120, "CropPlantA", 0, "Healthy"),
    (-205, "CropPlantB", 8, "Spots"),
    (-290, "CropPlantA", -6, "Healthy"),
    (-375, "CropPlantB", 4, "Yellowing"),
    (-460, "CropPlantA", -9, "Healthy"),
]
add("Plants", ROW)
for i, (z, body, yaw, kind) in enumerate(PLANTS, start=1):
    p = f"Plant{i}"
    add(p, "Plants", [30, 27, z])
    add(f"{p}Body", p, rot=[0, yaw, 0], prefab=body)
    add(f"{p}Leaf", p, [-5, 80, 6])
    add(f"{p}Leaf{kind}", f"{p}Leaf", scale=[160, 160, 160], prefab=f"Leaf{kind}")  # importer root scale is 100 (m -> cm)
    add(f"{p}Halo", f"{p}Leaf", [0, 12.5, 0.8], scale=[60, 60, 60], prefab="LeafHalo")
    add(f"{p}Tag", p, [-27, -9, 4], rot=[0, -55, 0], text=f"Plant {i}", size=110)
    for mark in ("Spots", "Yellowing", "Healthy"):
        g = f"{p}Mark{mark}"
        add(g, p)
        add(f"{p}Tape{mark}", g, [0.6, 40, 0], prefab=f"Tape{mark}")
        add(f"{p}Stake{mark}", g, [-15, 0, -4], rot=[0, 25, 0], prefab=f"Stake{mark}")
    add(f"{p}MarkText", p, [-12, 65, -2], rot=[0, -25, 0], text="", size=110)
    for beacon in ("Spots", "Yellowing"):
        add(f"{p}Beacon{beacon}", p, [0.5, 102, 0], prefab=f"Beacon{beacon}")

# walking prompt (moved to the focused plant at runtime)
add("MarkPrompt", ROW, [0, 130, -100])
add("MarkWhatISee", "MarkPrompt")
add("MarkCaption", "MarkPrompt", [0, 7.5, 0.5], text="Plant 1\nStand-in for leaf recognition", size=60)

# comparison card (moved beside the plant's own leaf at runtime). The real leaf is
# the "this leaf" side of the comparison; the card carries only the reference.
add("Card", ROW, [0, 120, -100], scale=[0.62, 0.62, 0.62])
add("CardFrame", "Card", [0, -2, -0.5], prefab="CardFrame")
add("CardTitle", "Card", [0, 13, 0.5], text="Plant 1 · compare to reference", size=70)
add("CardReference", "Card", [-9, 6, 0.5], rot=[0, 0, -90], scale=[110, 110, 110], prefab="LeafHealthy")
add("CardRefLabel", "Card", [-1, 0.5, 0.5], text="Healthy reference (sample)", size=58)
add("CardPointer", "Card", [15.5, 7.5, 0.5], text="this leaf", size=68)
add("CardChoices", "Card")
add("ChooseSpots", "CardChoices", [-13.5, -6, 1])
add("ChooseYellowing", "CardChoices", [-0.5, -6, 1])
add("ChooseHealthy", "CardChoices", [13.5, -6, 1])
add("CardBack", "Card", [-7, -12.5, 1])
add("CardClear", "Card", [7, -12.5, 1])
add("CardNote", "Card", [0, -18, 0.5], text="Simulated plant · no diagnosis", size=56)
add("CardLeader", ROW, prefab="Leader")

# row end
add("RowEnd", ROW, [0, 0, -565])
add("RowEndRing", "RowEnd", prefab="RowEndRing")
add("RowEndLabel", "RowEnd", [0, 124, 0], text="End of Row 3", size=140)
add("ReviewRow", "RowEnd", [0, 113, 0])

# camera-placed panels (moved in front of the grower at runtime)
PANEL = [0, 130, -95]
add("Intro", ROW, PANEL, scale=[0.8, 0.8, 0.8])
add("IntroFrame", "Intro", [0, 0, -0.5], prefab="PanelFrame")
add("IntroTitle", "Intro", [0, 13, 0.5], text="Leaf Scout", size=150)
add("IntroBody", "Intro", [0, 4.5, 0.5], text="Walk the row. At each plant,\npinch Mark what I see.", size=82)
add("IntroNote", "Intro", [0, -3.5, 0.5],
    text="Simulated row · you make the call\nNothing is diagnosed or sent", size=62)
add("StartScouting", "Intro", [0, -12, 1])

add("Summary", ROW, PANEL, scale=[0.8, 0.8, 0.8])
add("SummaryFrame", "Summary", [0, -3.5, -0.5], scale=[100, 118, 100], prefab="PanelFrame")
add("SummaryTitle", "Summary", [0, 16.5, 0.5], text="Row 3 · scouting record", size=95)
add("SummaryCount", "Summary", [0, 11.5, 0.5], text="", size=70)
for i in range(1, 6):
    add(f"Pip{i}", "Summary", [-14 + 7 * (i - 1), 5, 0.5], text=f"○\n{i}", size=70)
add("SummaryLines", "Summary", [0, -1.5, 0.5], text="", size=76)
add("SummaryHint", "Summary", [0, -7, 0.5], text="", size=62)
add("AskExpert", "Summary", [-10, -12.5, 1])
add("RecheckLater", "Summary", [10, -12.5, 1])
add("SummaryBack", "Summary", [0, -18, 1])
add("SummaryNote", "Summary", [0, -23.5, 0.5], text="Hand-off simulated · nothing sent", size=56)

add("Handoff", ROW, PANEL, scale=[0.8, 0.8, 0.8])
add("HandoffFrame", "Handoff", [0, -1.5, -0.5], scale=[100, 110, 100], prefab="PanelFrame")
add("HandoffTitle", "Handoff", [0, 16.5, 0.5], text="Expert hand-off · simulated", size=88)
add("HandoffBody", "Handoff", [0, 4, 0.5], text="", size=64)
add("HandoffNote", "Handoff", [0, -7, 0.5], text="Demo only · nothing is sent", size=58)
add("SendHandoff", "Handoff", [0, -12.5, 1])
add("HandoffBack", "Handoff", [0, -18, 1])

add("Finish", ROW, PANEL, scale=[0.8, 0.8, 0.8])
add("FinishFrame", "Finish", [0, 0, -0.5], prefab="PanelFrame")
add("FinishTitle", "Finish", [0, 11, 0.5], text="Row 3 scouted", size=130)
add("FinishBody", "Finish", [0, 2, 0.5], text="", size=64)
add("ScoutAgain", "Finish", [0, -9, 1])
add("FinishBack", "Finish", [0, -15.5, 1])

add("ConfirmClear", ROW, PANEL, scale=[0.8, 0.8, 0.8])
add("ClearFrame", "ConfirmClear", [0, 0, -0.5], scale=[100, 60, 100], prefab="PanelFrame")
add("ClearText", "ConfirmClear", [0, 4, 0.5], text="", size=70)
add("ClearYes", "ConfirmClear", [-9, -5, 1])
add("ClearNo", "ConfirmClear", [9, -5, 1])

if len(sys.argv) > 2 and sys.argv[2] == "--modify":
    # Re-apply authored transforms and text sizes to an existing build.
    modify = {}
    for obj in items:
        entry = {f"transform.{k}": v for k, v in obj.get("transform", {}).items()}
        for comp in obj.get("components", []):
            if comp["type"] == "Text":
                entry["components.Text.size"] = comp["properties"]["size"]
        if entry:
            modify["@sceneObject:" + obj["name"]] = entry
    print(json.dumps({"command": "apply", "instructions": {"modify": modify}}))
    sys.exit(0)

payload = {"command": "apply", "instructions": {
    "create": items,
    "modify": {"@sceneObject:LeafScoutStation": {"enabled": False}},
    "delete": ["@sceneObject:FloorProbe"],  # one-time cleanup of the floor probe
}}
print(json.dumps(payload))
