exec(open('/tmp/jh.py').read())
import time
a=account();print('acct',a['uid'])
S="(()=>{const app=document.querySelector('#__nuxt').__vue_app__;return app.config.globalProperties.$pinia._s.get('session')})()"
def run(pg,js):return pg.evaluate("()=>{const s="+S+";"+js+"}")
def hist(pg):return run(pg,"return s.history.map(h=>h.exerciseId+':'+h.sets.map(x=>x.kg).join('/'))")
def chist(): 
  f=cloud(a)[1]['fields']['history'].get('arrayValue',{}).get('values',[]);return [(v['mapValue']['fields']['exerciseId']['stringValue'],bool(v['mapValue']['fields'].get('del',{}).get('booleanValue'))) for v in f]
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
  c1=ctx(b,M);d1=c1.new_page();c2=ctx(b,M);d2=c2.new_page()
  signin(d1,a);signin(d2,a);d1.wait_for_timeout(5000);print('signed in',d1.url,len(chist()))
  run(d1,"const now=Date.now();for(const [i,id] of ['E1','E2'].entries()){s.history.push({date:new Date(now-1000*(5-i)).toISOString(),exerciseId:id,name:id,muscle:'Chest',sets:[{kg:50,reps:10,done:true}],rev:now});}s.persist()")
  d1.wait_for_timeout(2000)
  for _ in range(8):
    d1.wait_for_timeout(1500)
    if len(chist())==2:break
  print('cloud after seed',chist())
  d2.reload();d2.wait_for_timeout(3500);print('d2 pulled',hist(d2))
  c2.set_offline(True)
  run(d1,"s.deleteSet(0,0)");d1.wait_for_timeout(4500);print('d1 after delete',hist(d1),'cloud',chist())
  run(d2,"s.editSet(1,0,77,10)");print('d2 offline edit',hist(d2))
  c2.set_offline(False);d2.reload();d2.wait_for_timeout(4500)
  print('d2 after reconnect',hist(d2),'cloud',chist())
  d1.reload();d1.wait_for_timeout(3500);print('d1 after reload',hist(d1))
  d2.reload();d2.wait_for_timeout(3500);print('d2 reload2',hist(d2))
finally:
  print('cleanup',cleanup(a))
