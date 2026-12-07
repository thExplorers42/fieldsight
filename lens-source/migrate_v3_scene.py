"""One-time VirtualScene payload: swap the flat v2 row for the v3 Blender assets.
Usage: python3 migrate_v3_scene.py <v3-ids.json> > payload.json  (ids: asset name -> id)."""
import json
import sys

ids = json.load(open(sys.argv[1]))
PLANTS = [(1, 0, "Healthy"), (2, 8, "Spots"), (3, -6, "Healthy"), (4, 4, "Yellowing"), (5, -9, "Healthy")]
delete, create = [], []
for i, yaw, kind in PLANTS:
    delete += [f"@sceneObject:Plant{i}Body", f"@sceneObject:Plant{i}Leaf{kind}"]
    create.append({"id": f"$temp:Plant{i}Body", "name": f"Plant{i}Body", "parentId": f"@sceneObject:Plant{i}",
                   "transform": {"rotation": [0, yaw, 0]}, "_prefab": "@id:" + ids["ChilliPlants"]})
    create.append({"id": f"$temp:Plant{i}Leaf{kind}", "name": f"Plant{i}Leaf{kind}", "parentId": f"@sceneObject:Plant{i}Leaf",
                   "_prefab": "@id:" + ids["Target" + kind]})
delete += ["@sceneObject:RowBed", "@sceneObject:CardReference"]
create += [
    {"id": "$temp:SoilRow", "name": "SoilRow", "parentId": "@sceneObject:ScoutRow", "transform": {"position": [30, 0, -75]},
     "_prefab": "@id:" + ids["SoilRow"]},
    {"id": "$temp:RowShadow", "name": "RowShadow", "parentId": "@sceneObject:ScoutRow", "transform": {"position": [30, 0, -75]},
     "_prefab": "@id:" + ids["RowShadow"]},
    {"id": "$temp:CardReference", "name": "CardReference", "parentId": "@sceneObject:Card",
     "transform": {"position": [-17, 6.5, 0.5], "rotation": [0, 0, -90], "scale": [56, 56, 56]},
     "_prefab": "@id:" + ids["TargetHealthy"]},
    {"id": "$temp:HeroPlant", "name": "HeroPlant", "parentId": "@sceneObject:ScoutRow", "transform": {"position": [34, 0, -28], "rotation": [0, 35, 0]}},
    {"id": "$temp:HeroPot", "name": "HeroPot", "parentId": "$temp:HeroPlant", "_prefab": "@id:" + ids["HeroChilli"]},
    {"id": "$temp:HeroLabel", "name": "HeroLabel", "parentId": "$temp:HeroPlant", "transform": {"position": [-6, 30, 22], "rotation": [0, -60, 0]},
     "components": [{"type": "Text", "properties": {"text": "Healthy reference plant\nsynthetic sample", "size": 56, "depthTest": True}}]},
]
modify = {f"@sceneObject:Plant{i}Halo": {"transform.position": [0, 10, 0.8], "transform.scale": [64, 64, 64]} for i, _, _ in PLANTS}
modify["@sceneObject:CardRefLabel"] = {"components.Text.text": "Healthy reference (synthetic)"}
modify["@sceneObject:CardPointer"] = {"components.Text.text": "this leaf\nsynthetic sample"}
print(json.dumps({"command": "apply", "instructions": {"delete": delete, "create": create, "modify": modify}}))
