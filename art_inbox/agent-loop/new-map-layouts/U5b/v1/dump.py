import json,sys
sys.stdout.reconfigure(encoding="utf8")
A="docs/maps/atlas/"
def get(mid):
    for m in json.load(open(A+"maps_new.json",encoding="utf8"))["maps"]:
        if m["id"]==mid: return m["terrain"]
    return json.load(open(A+"maps_draft.json",encoding="utf8"))[mid]["terrain"]
for mid in sys.argv[1:]:
    t=get(mid); print(mid,len(t[0]),len(t))
    print("    "+"".join(str(i//10) if i%10==0 else " " for i in range(len(t[0]))))
    print("    "+"".join(str(i%10) for i in range(len(t[0]))))
    for y,r in enumerate(t): print(f"{y:3} {r}")
