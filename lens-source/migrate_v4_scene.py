"""VirtualScene payload for the field-companion expansion (v4).

Usage: python3 migrate_v4_scene.py <ids.json> > payload.json
ids.json maps asset names to Lens asset ids: the v2 fixtures (PanelFrame, LeafHalo,
RowEndRing), the v3 target leaves (TargetSpots, TargetYellowing) and the new map
fixtures (MapStrip{Dry,Ok,Wet,LowN,Even}, DripGlow, PlanPin).
Row-local units are cm, y = 0 on the floor; the bed runs from z -75 to -535 at x 30.
"""
import json
import sys

ids = json.load(open(sys.argv[1]))
PLANT_Z = [-120, -205, -290, -375, -460]
create = []


def add(name, parent, pos=None, rot=None, scale=None, prefab=None, text=None, size=None):
    obj = {"id": "$temp:" + name, "name": name,
           "parentId": parent if parent.startswith("@") else "$temp:" + parent}
    transform = {k: v for k, v in (("position", pos), ("rotation", rot), ("scale", scale)) if v is not None}
    if transform:
        obj["transform"] = transform
    if prefab:
        obj["_prefab"] = "@id:" + ids[prefab]
    if text is not None:
        obj["components"] = [{"type": "Text", "properties": {"text": text, "size": size, "depthTest": True}}]
    create.append(obj)


ROW = "@sceneObject:ScoutRow"
# summary: the field map replaces "re-check later" (the row plan now sets re-check tags)
add("OpenMap", "@sceneObject:Summary", [10, -12.5, 1])

# card: simulated suggestion block under the choices, with the suggested issue's example leaf
CARD = "@sceneObject:Card"
add("CardSuggestTitle", CARD, [5, -22.5, 0.5], text="Simulated AI suggestion", size=62)
add("CardSuggest", CARD, [5, -26.5, 0.5], text="", size=78)
add("CardConfirm", CARD, [0, -31, 0.5], text="Confirm with extension officer", size=60)
add("CardIssueSpots", CARD, [-21, -25.5, 0.5], [0, 0, -90], [40, 40, 40], prefab="TargetSpots")
add("CardIssueYellowing", CARD, [-21, -25.5, 0.5], [0, 0, -90], [40, 40, 40], prefab="TargetYellowing")

# map panel (swaps in place of the summary)
add("MapPanel", ROW, [0, 130, -95], scale=[0.8, 0.8, 0.8])
add("MapFrame", "MapPanel", [0, -3.5, -0.5], scale=[100, 118, 100], prefab="PanelFrame")
add("MapTitle", "MapPanel", [0, 16.5, 0.5], text="Water map · sample values", size=88)
add("MapBody", "MapPanel", [0, 9.5, 0.5], text="", size=64)
add("MapHint", "MapPanel", [0, 3, 0.5], text="Look along the bed", size=58)
add("MapWater", "MapPanel", [-10, -4.5, 1])
add("MapNutrient", "MapPanel", [10, -4.5, 1])
add("LeavePlan", "MapPanel", [0, -11.5, 1])
add("MapBack", "MapPanel", [0, -17.5, 1])
add("MapNote", "MapPanel", [0, -23.5, 0.5], text="Sample soil data · not measured", size=56)

# field map laid on the bed: one section per plant
add("FieldMap", ROW)
add("RowPlan", ROW)
for i, z in enumerate(PLANT_Z, start=1):
    sec = f"MapSection{i}"
    add(sec, "FieldMap", [30, 27.5, z])
    for key in ("Dry", "Ok", "Wet", "LowN", "Even"):
        add(f"MapStrip{i}{key}", sec, prefab=f"MapStrip{key}")
    add(f"DripGlow{i}", sec, [13, 1, 0], prefab="DripGlow")
    add(f"MapLabel{i}", sec, [-26, 42, 0], text="", size=150)
    # row plan stake, a little nearer the grower than the plant so it never covers the leaf
    stake = f"PlanStake{i}"
    add(stake, "RowPlan", [6, 27, z + 30])
    add(f"PlanPin{i}", stake, prefab="PlanPin")
    add(f"PlanLabel{i}", stake, [0, 88, 0], text="", size=150)

for k in range(1, 5):
    add(f"FinaleBurst{k}", ROW, scale=[64, 64, 64], prefab="LeafHalo")
add("ArrivalSweep", ROW, [30, 2, -75], prefab="RowEndRing")

modify = {"@sceneObject:CardFrame#0": {"transform.position": [0, -9, -0.5], "transform.scale": [100, 145, 100]}}
print(json.dumps({"command": "apply", "instructions": {
    "delete": ["@sceneObject:RecheckLater"], "create": create, "modify": modify}}))
