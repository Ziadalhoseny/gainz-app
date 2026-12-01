exec(open('/tmp/jh.py').read())
import os
NL=int(os.environ['NL']);NT=int(os.environ['NT'])
a=account()
S="(()=>{const app=document.querySelector('#__nuxt').__vue_app__;return app.config.globalProperties.$pinia._s.get('session')})()"
def run(pg,js):return pg.evaluate("()=>{const s="+S+";"+js+"}")
def raw():
  return cloud(a)[1]['fields']['history'].get('arrayValue',{}).get('values',[])
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
  c1=ctx(b,M);d1=c1.new_page();c2=ctx(b,M);d2=c2.new_page()
  signin(d1,a);signin(d2,a);d1.wait_for_timeout(5000)
  old=int(__import__('time').time()*1000)-200*864000*1000//10*10
  run(d1,"const n=Date.now();s.history.push({date:new Date(n-9e6).toISOString(),exerciseId:'OLD',name:'OLD',sets:[{kg:5,reps:5,done:true}],rev:n});s.persist()")
  for _ in range(8):
    d1.wait_for_timeout(1500)
    if len(raw())==1:break
  d2.reload();d2.wait_for_timeout(3500);print('d2 has',run(d2,"return s.history.length"))
  # d1 deletes it, then pretend deletion happened 200 days ago
  run(d1,"s.deleteSet(0,0)");d1.wait_for_timeout(4000)
  print('cloud tomb',[(v['mapValue']['fields']['exerciseId']['stringValue'],v['mapValue']['fields'].get('del')) for v in raw()])
  d2.reload();d2.wait_for_timeout(3500);print('d2 after (expect 0)',run(d2,"return s.history.length"))
  # bound: 1800 live + 600 tombs
  run(d1,"const n=Date.now();const NL=%d,NT=%d;for(let i=0;i<NL;i++)s.history.push({date:new Date(n-1e7+i*1000).toISOString(),exerciseId:'L'+i,name:'L',sets:[{kg:1,reps:1,done:true}],rev:n});for(let i=0;i<NT;i++)s.tombs['2020-01-01T00:00:'+i+'|T'+i]=n-i;s.persist();s.history=[...s.history]"%(NL,NT))
  d1.wait_for_timeout(12000)
  v=raw();dl=sum(1 for x in v if x['mapValue']['fields'].get('del',{}).get('booleanValue'))
  print('cloud total',len(v),'tombs',dl,'live',len(v)-dl)
  d1.reload();d1.wait_for_timeout(4000);d1.wait_for_timeout(5000);v=raw();dl=sum(1 for x in v if x['mapValue']['fields'].get('del',{}).get('booleanValue'));print('cloud after reload total',len(v),'tombs',dl)
  print('d1 live after reload',run(d1,"return s.history.length+'/'+Object.keys(s.tombs).length"))
finally:print('cleanup',cleanup(a))
