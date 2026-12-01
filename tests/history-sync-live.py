exec(open('/tmp/jh.py').read())
import os,time
a=account();print('acct',a['uid'])
S="(()=>{const app=document.querySelector('#__nuxt').__vue_app__;return app.config.globalProperties.$pinia._s.get('session')})()"
def run(pg,js):return pg.evaluate("()=>{const s="+S+";"+js+"}")
def docs():
  t=token(a);out=[];pt=''
  while True:
    s,j=req(f'https://firestore.googleapis.com/v1/projects/{PRJ}/databases/(default)/documents/users/{a["uid"]}/history?pageSize=300'+(('&pageToken='+pt) if pt else ''),None,t)
    if s!=200:return None
    out+=j.get('documents',[]);pt=j.get('nextPageToken','')
    if not pt:return out
def isdel(d):return d['fields'].get('del',{}).get('booleanValue',False)
def wait(pg,cond,n=20):
  for _ in range(n):
    pg.wait_for_timeout(1500)
    if cond():return True
  return False
def summary():
  d=docs();return None if d is None else (len(d),sum(1 for x in d if isdel(x)))
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
  c1=ctx(b,M);d1=c1.new_page();c2=ctx(b,M);d2=c2.new_page()
  signin(d1,a);signin(d2,a);d1.wait_for_timeout(5000)
  # A: stale device vs deletion beyond 400 newer deletions
  run(d1,"const n=Date.now();s.history.push({date:new Date(n-9e6).toISOString(),exerciseId:'OLD',name:'OLD',sets:[{kg:5,reps:5,done:true}],rev:n});s.persist()")
  wait(d1,lambda:summary()==(1,0))
  d2.reload();d2.wait_for_timeout(3500);print('A d2 has OLD',run(d2,"return s.history.length"))
  c2.set_offline(True)
  run(d1,"s.deleteSet(0,0);const n=Date.now();for(let i=0;i<450;i++){s.history.push({date:new Date(n+i).toISOString(),exerciseId:'X'+i,name:'X',sets:[{kg:1,reps:1,done:true}],rev:n+i});}s.persist()")
  wait(d1,lambda:summary()==(451,0))
  run(d1,"for(let i=s.history.length-1;i>=0;i--){if(s.history[i].exerciseId.startsWith('X'))s.deleteSet(i,0)}")
  print('A d1 local',run(d1,"return s.history.length+'/'+Object.keys(s.tombs).length"))
  wait(d1,lambda:summary()==(451,451))
  print('A cloud (docs,tombs)',summary())
  c2.set_offline(False);d2.reload();d2.wait_for_timeout(5000);print('A stale d2 after reconnect (expect 0)',run(d2,"return s.history.length"))
  # B: fresh device recovery at capacity
  run(d1,"const n=Date.now();for(let i=0;i<2100;i++){s.history.push({date:new Date(n+1000+i).toISOString(),exerciseId:'C'+i,name:'C',sets:[{kg:1,reps:1,done:true}],rev:n+1000+i});}s.persist();s.history=[...s.history]")
  wait(d1,lambda:(summary() or (0,0))[0]>=2551,40)
  print('B cloud',summary())
  c3=ctx(b,M);d3=c3.new_page();signin(d3,a);d3.wait_for_timeout(8000)
  print('B fresh device history (expect 2100)',run(d3,"return s.history.length"))
  # C: migration of legacy array incl. stale legacy live entry for a tombstoned id
  t=token(a);base=f'https://firestore.googleapis.com/v1/projects/{PRJ}/databases/(default)/documents/users/{a["uid"]}/data/state'
  st=req(base,None,t)[1]['fields']
  def v(x):
    if isinstance(x,bool):return {'booleanValue':x}
    if isinstance(x,(int,float)):return {'doubleValue':x}
    if isinstance(x,str):return {'stringValue':x}
    if isinstance(x,list):return {'arrayValue':{'values':[v(y) for y in x]}}
    return {'mapValue':{'fields':{k:v(y) for k,y in x.items()}}}
  import datetime
  gone=[x for x in docs() if isdel(x)][0]['fields']
  legacy=[{'date':gone['date']['stringValue'],'exerciseId':gone['exerciseId']['stringValue'],'name':'ghost','muscle':'','sessionId':'','day':'','duration':0,'note':'','sets':[{'kg':1,'reps':1,'done':True}]},
          {'date':'2020-05-05T10:00:00.000Z','exerciseId':'LEG1','name':'Legacy','muscle':'','sessionId':'','day':'','duration':0,'note':'','sets':[{'kg':9,'reps':9,'done':True}]}]
  st['history']=v(legacy)
  print('C write legacy',req(base+'?updateMask.fieldPaths=history',{'fields':{'history':v(legacy)}},t,'PATCH')[0])
  c4=ctx(b,M);d4=c4.new_page();signin(d4,a);d4.wait_for_timeout(8000)
  print('C migrated: has LEG1',run(d4,"return s.history.some(h=>h.exerciseId==='LEG1')"),'ghost resurrected',run(d4,"return s.history.some(h=>h.name==='ghost')"))
  wait(d4,lambda:any(x['fields']['exerciseId']['stringValue']=='LEG1' for x in (docs() or [])),10)
  print('C LEG1 now doc',any(x['fields']['exerciseId']['stringValue']=='LEG1' for x in docs()))
  print('C state history after',req(base,None,token(a))[1]['fields']['history'])
finally:
  d=docs() or [];t=token(a)
  for i in range(0,len(d),400):
    req(f'https://firestore.googleapis.com/v1/projects/{PRJ}/databases/(default)/documents:commit',{'writes':[{'delete':x['name']} for x in d[i:i+400]]},t)
  print('history docs left',len(docs() or []));print('cleanup',cleanup(a))
