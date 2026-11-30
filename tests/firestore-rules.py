import os,subprocess,time,urllib.request,urllib.error,json,base64
proc=subprocess.Popen(['java','-jar',os.environ.get('FIRESTORE_EMULATOR_JAR','/tmp/gainz-emulator/firestore.jar'),'--host','127.0.0.1','--port','8188','--project_id','demo-gainz','--rules','firebase/firestore.rules'],stdout=open('/tmp/emulator.log','w'),stderr=subprocess.STDOUT)
def enc(x):return base64.urlsafe_b64encode(json.dumps(x).encode()).decode().rstrip('=')
def token(uid):return enc({'alg':'none','typ':'JWT'})+'.'+enc({'sub':uid,'user_id':uid,'aud':'demo-gainz','iss':'https://securetoken.google.com/demo-gainz','iat':int(time.time()),'exp':int(time.time())+3600,'firebase':{'sign_in_provider':'password'}})+'.'
def val(x):
 if x is None:return {'nullValue':None}
 if isinstance(x,bool):return {'booleanValue':x}
 if isinstance(x,str):return {'stringValue':x}
 if isinstance(x,(float,int)):return {'doubleValue':x}
 if isinstance(x,list):return {'arrayValue':{'values':[val(y) for y in x]}}
 return {'mapValue':{'fields':{k:val(v) for k,v in x.items()}}}
def call(uid,body=None,asuid='A'):
 url='http://127.0.0.1:8188/v1/projects/demo-gainz/databases/(default)/documents/users/'+uid+'/data/state'
 h={'Content-Type':'application/json'}
 if asuid:h['Authorization']='Bearer '+token(asuid)
 data=json.dumps({'fields':{k:val(v) for k,v in body.items()}}).encode() if body else None
 try:
  with urllib.request.urlopen(urllib.request.Request(url,data=data,headers=h,method='PATCH' if body else 'GET')) as f:return f.status
 except urllib.error.HTTPError as e:return e.code
try:
 for i in range(80):
  try:urllib.request.urlopen('http://127.0.0.1:8188');break
  except urllib.error.HTTPError:break
  except Exception:time.sleep(.2)
 d={'plan':{'active':True,'days':[]},'history':[],'favs':[],'profile':{'name':'Test','goal':'Build muscle','height':178,'weight':75,'age':24,'photo':''},'prefs':{'rest':120,'reminders':True,'gifs':False,'language':'ar'},'weights':[],'updatedAt':1}
 tests=[('owner valid',call('A',d),200),('owner read',call('A'),200),('cross read',call('A',asuid='B'),403),('anonymous read',call('A',asuid=None),403),('cross write',call('A',d,'B'),403),('extra field',call('A',{**d,'evil':1}),403),('bad height',call('A',{**d,'profile':{**d['profile'],'height':999}}),403),('bad rest',call('A',{**d,'prefs':{**d['prefs'],'rest':0}}),403),('unknown profile',call('A',{**d,'profile':{**d['profile'],'admin':True}}),403),('oversized history',call('A',{**d,'history':[0]*2001}),403)]
 print(json.dumps(tests,indent=2));assert all(a==b for _,a,b in tests)
finally:proc.terminate();proc.wait()
