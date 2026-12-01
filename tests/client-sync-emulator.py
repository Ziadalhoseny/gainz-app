# Runs the REAL built app (npm run build without .env) against local Auth + Firestore emulators. No cloud calls.
# Needs: java, the Firestore emulator jar (FIRESTORE_EMULATOR_JAR), firebase-tools (FIREBASE_TOOLS_DIR with node_modules/.bin/firebase), playwright + chrome.
import os,subprocess,time,json,urllib.request,urllib.error,uuid,re,sys
from playwright.sync_api import sync_playwright
APP=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JAR=os.environ.get('FIRESTORE_EMULATOR_JAR','/tmp/gainz-emulator/firestore.jar');FBT=os.environ.get('FIREBASE_TOOLS_DIR','/tmp/fbt')
PORT=3011;B=f'http://localhost:{PORT}';FS='http://127.0.0.1:8189/v1/projects/demo-gainz/databases/(default)/documents'
procs=[]
def sh(cmd,cwd,env=None,log='/tmp/x.log'):
 p=subprocess.Popen(cmd,cwd=cwd,env={**os.environ,**(env or {})},stdout=open(log,'w'),stderr=subprocess.STDOUT);procs.append(p);return p
def http(url,body=None,tok=None,method=None):
 h={'Content-Type':'application/json'}
 if tok:h['Authorization']='Bearer '+tok
 r=urllib.request.Request(url,data=json.dumps(body).encode() if body is not None else None,headers=h,method=method)
 try:
  with urllib.request.urlopen(r,timeout=60) as f:return f.status,json.loads(f.read() or b'{}')
 except urllib.error.HTTPError as e:return e.code,{}
def val(x):
 if x is None:return {'nullValue':None}
 if isinstance(x,bool):return {'booleanValue':x}
 if isinstance(x,str):return {'stringValue':x}
 if isinstance(x,(float,int)):return {'doubleValue':x}
 if isinstance(x,list):return {'arrayValue':{'values':[val(y) for y in x]}}
 return {'mapValue':{'fields':{k:val(v) for k,v in x.items()}}}
def hid(date,ex):return re.sub(r'[^A-Za-z0-9._-]','-',f'{date}_{ex}')
def entry(i,rev=1,dele=False,ex=None):
 d=f'2026-10-{1+i%28:02d}T{i//28%24:02d}:{i%60:02d}:00.000Z';ex=ex or f'ex{i%7}'
 return {'date':d,'exerciseId':ex,'name':'Test '+ex,'muscle':'Chest','sessionId':'','day':'Push','duration':30,'note':'','sets':([] if dele else [{'kg':50+i%10,'reps':8,'done':True}]),'rev':rev,'del':dele}
def seed(a,entries):
 t=a['tok'];ok=0
 for i in range(0,len(entries),400):
  ws=[{'update':{'name':f'projects/demo-gainz/databases/(default)/documents/users/{a["uid"]}/history/{hid(e["date"],e["exerciseId"])}','fields':{k:val(v) for k,v in e.items()}},'updateTransforms':[{'fieldPath':'sv','setToServerValue':'REQUEST_TIME'}]} for e in entries[i:i+400]]
  s,_=http(FS+':commit',{'writes':ws},t);assert s==200,('seed failed',s);ok+=len(ws)
 return ok
def account():
 e=f'emu-{uuid.uuid4().hex[:8]}@example.invalid';pw='Tmp-'+uuid.uuid4().hex[:10]
 s,j=http('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x',{'email':e,'password':pw,'returnSecureToken':True})
 return {'email':e,'pw':pw,'uid':j['localId'],'tok':j['idToken']}
def account2():
 a=account();state_put(a,[]);return a
def cloud_docs(a):
 names=[];pt=''
 while True:
  s,j=http(FS+f'/users/{a["uid"]}/history?pageSize=300'+(f'&pageToken={pt}' if pt else ''),None,'owner');assert s in(200,404),s
  names+=[(d['name'].split('/')[-1],d) for d in j.get('documents',[])];pt=j.get('nextPageToken','')
  if not pt:break
 return names
def state_put(a,hist):
 s,_=http(FS+f'/users/{a["uid"]}/data/state?',None,None) # no-op probe
 body={'fields':{'plan':val({}),'history':val(hist),'favs':val([]),'updatedAt':val(int(time.time()*1000))}}
 r=urllib.request.Request(FS+f'/users/{a["uid"]}/data/state',data=json.dumps(body).encode(),headers={'Content-Type':'application/json','Authorization':'Bearer '+a['tok']},method='PATCH')
 with urllib.request.urlopen(r) as f:return f.status
def state_get(a):
 s,j=http(FS+f'/users/{a["uid"]}/data/state',None,'owner');return s,j
class Dev:
 def __init__(s,b,a,vp={'width':1440,'height':900}):
  s.c=b.new_context(viewport=vp);s.c.add_init_script("sessionStorage.setItem('gainz_splash','1')");s.a=a;s.pg=s.c.new_page();s.bytes=0
  s.cdp=s.c.new_cdp_session(s.pg);s.cdp.send('Network.enable')
  s.urls={}
  s.cdp.on('Network.requestWillBeSent',lambda e:s.urls.__setitem__(e['requestId'],e['request']['url']))
  s.cdp.on('Network.dataReceived',lambda e:setattr(s,'bytes',s.bytes+e.get('dataLength',0)) if ':8189' in s.urls.get(e['requestId'],'') else None)
 def ls(s,k):
  v=s.pg.evaluate(f"localStorage.getItem('gainz:{s.a['uid']}:{k}')");return json.loads(v) if v else None
 def signin(s):
  s.pg.goto(B+'/sign-in');s.pg.wait_for_timeout(1200)
  s.pg.locator('input[type=email]').fill(s.a['email']);s.pg.locator('input[type=password]').fill(s.a['pw'])
  s.pg.locator('button:visible',has_text='Sign in').last.click();s.wait_marker()
 def wait_marker(s,t0=None):
  for i in range(60):
   s.pg.wait_for_timeout(500)
   try:
    if s.ls('gainz_hpull_v1') and (t0 is None or s.ls('gainz_hpull_v1').get('lastSv')!=t0):break
   except Exception:pass
  s.pg.wait_for_timeout(1500)
 def reload(s,path='/'):
  s.bytes=0;s.pg.goto(B+path);s.pg.wait_for_timeout(4500)
 def hist(s):return s.ls('gainz_log_v1') or []
 def wait_sync(s,secs=6):s.pg.wait_for_timeout(secs*1000)
R=[]
def check(name,cond,detail=''):
 R.append((name,'PASS' if cond else 'FAIL',detail));print(R[-1],flush=True)
try:
 sh(['./node_modules/.bin/firebase','emulators:start','--only','auth','--project','demo-gainz'],FBT,log='/tmp/auth-emu.log')
 sh(['java','-jar',JAR,'--host','127.0.0.1','--port','8189','--project_id','demo-gainz','--rules',os.path.join(APP,'firebase/firestore.rules')],APP,log='/tmp/fs-emu.log')
 sh(['node','.output/server/index.mjs'],APP,{'PORT':str(PORT),'NUXT_PUBLIC_USE_EMULATORS':'8189'},log='/tmp/app-emu.log')
 for i in range(120):
  try:urllib.request.urlopen('http://127.0.0.1:9099/');urllib.request.urlopen('http://127.0.0.1:8189/');urllib.request.urlopen(B);break
  except urllib.error.HTTPError:break
  except Exception:time.sleep(.5)
 time.sleep(3)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
  G=os.environ.get('GROUP','AB')
  # E1 fresh device full pull, then incremental pull
  if 'A' in G:
    a=account2();base=[entry(i) for i in range(60)]+[entry(i,rev=3,dele=True) for i in range(60,64)]
    seed(a,base);d=Dev(b,a);d.signin();h=d.hist();m=d.ls('gainz_hpull_v1')
    check('E1 fresh device full pull: 60 live entries, 4 tombstones',len(h)==60 and len(d.ls('gainz_tombs_v1') or {})==4,f'local live={len(h)} tombs={len(d.ls("gainz_tombs_v1") or {})}')
    check('E1 marker stored with server lastSv',bool(m and m.get('lastSv',0)>1e12 and m.get('fullAt')),str(m))
    # other device changes: 2 new, 1 edit (rev 2), 1 deletion of existing (rev 5)
    time.sleep(65);ch=[entry(100),entry(101),{**entry(3,rev=2),'note':'edited elsewhere'},entry(5,rev=5,dele=True)];seed(a,ch)
    d.reload();d.pg.wait_for_timeout(2500);h2=d.hist();hk={(x['date'],x['exerciseId']):x for x in h2}
    check('E2 incremental pull applies new, edited and deleted entries',len(h2)==61 and hk.get((entry(3)['date'],entry(3)['exerciseId']),{}).get('note')=='edited elsewhere' and (entry(5)['date'],entry(5)['exerciseId']) not in hk,f'live={len(h2)} (60+2-1)')
    m2=d.ls('gainz_hpull_v1');check('E2 lastSv advanced, fullAt unchanged',m2['lastSv']>m['lastSv'] and m2['fullAt']==m['fullAt'],f'{m["lastSv"]}->{m2["lastSv"]}')
    # E3 read volume proxy: bytes for pull. fresh device vs cached device with no changes
    d.pg.wait_for_timeout(1000);d.reload();inc=d.bytes;d2=Dev(b,a);d2.bytes=0;d2.signin();full=d2.bytes
    check('E3 cached device sign-in transfers far less than a fresh one',inc<full*0.6,f'cached reload bytes={inc} fresh sign-in bytes={full}')
  if 'B' in G:
    # E4 stale legacy array cannot resurrect a tombstoned entry
    a4=account();seed(a4,[entry(7,rev=4,dele=True),entry(8)]);state_put(a4,[{**entry(7,rev=1),'sets':[{'kg':50,'reps':8,'done':True}]},entry(9)])
    d4=Dev(b,a4);d4.signin();h4=d4.hist();ids={(x['date'],x['exerciseId']) for x in h4}
    check('E4 legacy array entry stays deleted (tombstone rev 4 > legacy rev 1); other entries merged',(entry(7)['date'],entry(7)['exerciseId']) not in ids and (entry(8)['date'],entry(8)['exerciseId']) in ids and (entry(9)['date'],entry(9)['exerciseId']) in ids,f'live={len(h4)}')
    # E5 migration: legacy-only account
    a5=account();state_put(a5,[entry(i) for i in range(5)]);d5=Dev(b,a5);d5.signin();d5.wait_sync(4)
    docs=cloud_docs(a5);s5,j5=state_get(a5);lh=len(j5.get('fields',{}).get('history',{}).get('arrayValue',{}).get('values',[]))
    check('E5 migration: 5 legacy entries local, written as 5 history docs with sv, state history emptied',len(d5.hist())==5 and len(docs)==5 and all('sv' in x[1]['fields'] for x in docs) and lh==0,f'local={len(d5.hist())} docs={len(docs)} legacyLeft={lh}')
    # E6 entry created offline (local) is pushed with sv
    a6=account2();d6=Dev(b,a6);d6.pg.goto(B+'/');d6.pg.evaluate("(k)=>localStorage.setItem(k,JSON.stringify([{date:'2026-11-20T10:00:00.000Z',exerciseId:'exLocal',name:'Local',sets:[{kg:40,reps:10,done:true}]}]))",f"gainz:{a6['uid']}:gainz_log_v1");d6.signin();d6.wait_sync(4)
    docs6=cloud_docs(a6);check('E6 local entry pushed once, stamped with server sv',len(docs6)==1 and 'sv' in docs6[0][1]['fields'],f'docs={len(docs6)}')
    # E7 stale device beyond 450 newer deletions (old expiry model would have lost them)
    a7=account2();seed(a7,[entry(i,ex=f'e{i}') for i in range(600)]);d7=Dev(b,a7);d7.signin();n0=len(d7.hist())
    seed(a7,[entry(i,rev=2,dele=True,ex=f'e{i}') for i in range(520)]);d7.reload();n1=len(d7.hist())
    check('E7 stale cached device applies 520 newer deletions via incremental pull (no resurrection)',n0==600 and n1==80,f'before={n0} after={n1}')
    # E8 fresh device recovers 4000 live entries at capacity
    a8=account2();seed(a8,[entry(i,ex=f'c{i}') for i in range(4000)]);d8=Dev(b,a8);d8.signin();d8.wait_sync(3)
    check('E8 fresh device recovers all 4000 entries',len(d8.hist())==4000,f'local={len(d8.hist())}')
    # E9 account delete removes history docs and the Auth user
    d8.reload('/settings');pgx=d8.pg
    pgx.locator('button:visible',has_text='Delete account').first.click();pgx.wait_for_timeout(600)
    pgx.locator('.fixed input:visible').first.fill('DELETE');pgx.locator('.fixed button:visible',has_text='Delete').last.click();pgx.wait_for_timeout(15000);print('after delete url',pgx.url,pgx.locator('body').inner_text()[:200].replace(chr(10),' | '))
    left=len(cloud_docs(a8));s9,_=state_get(a8)
    s,j=http('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=x',{'email':a8['email'],'password':a8['pw'],'returnSecureToken':True})
    check('E9 account delete: all 4000 history docs, state doc and Auth user removed',left==0 and s9==404 and s!=200,f'history left={left} state status={s9} signin status={s}')
except Exception:
 import traceback;traceback.print_exc();R.append(('harness','FAIL','exception'))
finally:
 for p in procs:p.terminate()
print(json.dumps(R,indent=1))
sys.exit(0 if R and all(r[1]=='PASS' for r in R) else 1)
