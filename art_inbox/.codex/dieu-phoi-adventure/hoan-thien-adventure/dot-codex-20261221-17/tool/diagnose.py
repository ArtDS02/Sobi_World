import csv, json, statistics, datetime
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def read(p):return json.loads((root/p).read_text('utf8'))
def analyze(host,stage):
    x=read(f'profile-{host}-high-{stage}.json')
    assert 'RTX 3050' in x['adapter'] and x['power']=='Online' and len(x['rows'])==41
    if stage!='before':assert x['driver']['scheduler']
    with (root/f'gpu-{host}-{stage}.csv').open() as f:
        stream=list(csv.reader(f))[1:]
    timeline=[]
    for stamp,gpu,mem,clock,power,temp in stream:
        timeline.append((datetime.datetime.strptime(stamp,"%Y/%m/%d %H:%M:%S.%f").timestamp()*1000,int(gpu),int(mem),int(clock)))
    times={v['id']:v['wall'] for v in x['rows']}
    total=0
    played=set()
    stats=[]
    in_game=[]
    for block in x['blocks']:
        assert not block['status']['dataLossOccurred']
        marks=sorted(block['marks'],key=lambda m:m['ts'])
        threads={t['tid']:t['name'] for t in block['threads']}
        assert {'CrRendererMain','CrGpuMain'}<=set(threads.values())
        total+=block['count']
        for start,end in zip(marks,marks[1:]):
            if not start['id'].startswith('play:'):continue
            mid=start['id'][5:]
            assert end['id']=='leave:'+mid
            played.add(mid)
            wall=times[mid]
            in_game.extend(t for t in timeline if wall-(end['ts']-start['ts'])/1000<=t[0]<=wall)
            for g in block['gaps']:
                a=g['at'];b=a+g['us']
                if a<start['ts'] or b>end['ts']:continue
                nearest=min(timeline,key=lambda t:abs(t[0]-(wall-(end['ts']-a)/1000)))
                def peak(name):
                    return max([(min(t[0]+t[1],b)-max(t[0],a),t[3]) for t in g['tasks'] if threads[t[2]]==name],default=(0,''))
                stats.append(dict(id=mid,ms=g['us']/1000,main=peak('CrRendererMain'),gpu=peak('CrGpuMain'),gpuPercent=nearest[1],clock=nearest[3]))
    assert len(played)==41 and total==1347*26
    util=[u[1] for u in in_game]
    return dict(frames=total,gpuSamples=len(util),median=statistics.median(util),p95=statistics.quantiles(util,n=100)[94],peak=max(util),memory=max(t[2] for t in in_game),over25=[q for q in stats if q['ms']>25],over19=len(stats))
if __name__=='__main__':
    data={f'{h}-{s}':analyze(h,s) for s in ('before','after','final') for h in ('browser','electron')}
    (root/'diagnostics.json').write_bytes((json.dumps(data,indent=2)+'\n').encode())
    for k,v in data.items(): print(k,len(v['over25']),v['median'],v['p95'],v['peak'],v['over25'][:2])
