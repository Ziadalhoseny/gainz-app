import json,urllib.request,urllib.error,uuid,time
from playwright.sync_api import sync_playwright
env=dict(l.strip().split('=',1) for l in open('/home/sandbox/gainz/app/.env') if '=' in l)
K=env['NUXT_PUBLIC_FIREBASE_API_KEY'];PRJ=env['NUXT_PUBLIC_FIREBASE_PROJECT_ID'];B='http://localhost:3010'
def req(url,body=None,tok=None,method=None):
 h={'Content-Type':'application/json'}
 if tok:h['Authorization']='Bearer '+tok
 r=urllib.request.Request(url,data=json.dumps(body).encode() if body is not None else None,headers=h,method=method)
 try:
  with urllib.request.urlopen(r,timeout=30) as f:return f.status,json.loads(f.read() or b'{}')
 except urllib.error.HTTPError as e:return e.code,{}
IT='https://identitytoolkit.googleapis.com/v1/accounts:'
def account():
 e=f'journey-{uuid.uuid4().hex[:10]}@example.invalid';pw='Tmp-'+uuid.uuid4().hex[:12]
 s,j=req(IT+f'signUp?key={K}',{'email':e,'password':pw,'returnSecureToken':True});return {'email':e,'pw':pw,'uid':j['localId']}
def token(a):
 s,j=req(IT+f'signInWithPassword?key={K}',{'email':a['email'],'password':a['pw'],'returnSecureToken':True});return j.get('idToken')
def cloud(a):
 t=token(a)
 if not t:return None
 s,j=req(f'https://firestore.googleapis.com/v1/projects/{PRJ}/databases/(default)/documents/users/{a["uid"]}/data/state',None,t)
 return s,j
def cleanup(a):
 t=token(a)
 if not t:return 'gone'
 req(f'https://firestore.googleapis.com/v1/projects/{PRJ}/databases/(default)/documents/users/{a["uid"]}/data/state',None,t,'DELETE')
 return req(IT+f'delete?key={K}',{'idToken':t})[0]
def ctx(b,vp,**k):
 c=b.new_context(viewport=vp,**k);c.add_init_script("sessionStorage.setItem('gainz_splash','1')");return c
def signin(pg,a):
 pg.goto(B+'/sign-in');pg.wait_for_timeout(1500)
 pg.locator('input[type=email]').fill(a['email']);pg.locator('input[type=password]').fill(a['pw'])
 pg.locator('button:visible',has_text='Sign in').last.click();pg.wait_for_timeout(3500)
def txt(pg,n=400):return pg.locator('body').inner_text()[:n].replace('\n',' | ')
M={'width':390,'height':844};W={'width':1440,'height':900}
