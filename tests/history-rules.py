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

def hcall(uid,eid,body=None,asuid='A',method=None,sv='server'):
 base='http://127.0.0.1:8188/v1/projects/demo-gainz/databases/(default)/documents'
 path='users/'+uid+'/history/'+eid
 h={'Content-Type':'application/json'}
 if asuid:h['Authorization']='Bearer '+token(asuid)
 try:
  if body is not None:
   fields={k:val(v) for k,v in body.items()}
   w={'update':{'name':'projects/demo-gainz/databases/(default)/documents/'+path,'fields':fields}}
   if sv=='server':w['updateTransforms']=[{'fieldPath':'sv','setToServerValue':'REQUEST_TIME'}]
   elif sv=='client':fields['sv']={'timestampValue':'2020-01-01T00:00:00Z'}
   elif sv=='string':fields['sv']={'stringValue':'now'}
   req=urllib.request.Request(base+':commit',data=json.dumps({'writes':[w]}).encode(),headers=h,method='POST')
  else:
   req=urllib.request.Request(base+'/'+path,headers=h,method=method or 'GET')
  with urllib.request.urlopen(req) as f:return f.status
 except urllib.error.HTTPError as e:return e.code
try:
 for i in range(80):
  try:urllib.request.urlopen('http://127.0.0.1:8188');break
  except urllib.error.HTTPError:break
  except Exception:time.sleep(.2)
 e={'date':'2026-12-01T01:00:00.000Z','exerciseId':'abc','name':'Bench','muscle':'Chest','sessionId':'','day':'Push','duration':30,'note':'','sets':[{'kg':50,'reps':10,'done':True}],'rev':5,'del':False}
 t={'date':'2026-12-01T01:00:00.000Z','exerciseId':'abc','sets':[],'rev':9,'del':True}
 tests=[('owner create',hcall('A','e1',e),200),('owner tombstone update',hcall('A','e1',t),200),('owner read',hcall('A','e1'),200),
  ('cross read',hcall('A','e1',asuid='B'),403),('anonymous read',hcall('A','e1',asuid=None),403),('cross write',hcall('A','e2',e,'B'),403),
  ('extra field',hcall('A','e3',{**e,'evil':'x'}),403),('rev missing',hcall('A','e4',{k:v for k,v in e.items() if k!='rev'}),403),
  ('rev string',hcall('A','e5',{**e,'rev':'x'}),403),('sets too many',hcall('A','e6',{**e,'sets':[{'kg':1}]*51}),403),
  ('long exerciseId',hcall('A','e7',{**e,'exerciseId':'x'*41}),403),('long note',hcall('A','e8',{**e,'note':'x'*501}),403),
  ('del not bool',hcall('A','e9',{**e,'del':'yes'}),403),('long doc id',hcall('A','x'*101,e),403),
  ('cross delete',hcall('A','e1',method='DELETE',asuid='B'),403),('owner delete',hcall('A','e1',method='DELETE'),200),
  ('long muscle',hcall('A','m1',{**e,'muscle':'x'*41}),403),('muscle not string',hcall('A','m2',{**e,'muscle':5}),403),('long day',hcall('A','m3',{**e,'day':'x'*41}),403),('duration negative',hcall('A','m4',{**e,'duration':-1}),403),('duration string',hcall('A','m5',{**e,'duration':'1'}),403),('long sessionId',hcall('A','m6',{**e,'sessionId':'x'*41}),403),('tombstone minimal',hcall('A','m7',t),200),('other path denied',hcall('A','e1/sub/x',e),403),('sv missing',hcall('A','s1',e,sv='none'),403),('sv client time',hcall('A','s2',e,sv='client'),403),('sv string',hcall('A','s3',e,sv='string'),403),('tombstone with server sv',hcall('A','s4',t),200)]
 print(json.dumps(tests,indent=1));assert all(a==b for _,a,b in tests),[x for x in tests if x[1]!=x[2]]

 def rq(asuid,since):
  body={'structuredQuery':{'from':[{'collectionId':'history'}],'where':{'fieldFilter':{'field':{'fieldPath':'sv'},'op':'GREATER_THAN','value':{'timestampValue':since}}}}}
  req=urllib.request.Request('http://127.0.0.1:8188/v1/projects/demo-gainz/databases/(default)/documents/users/A:runQuery',data=json.dumps(body).encode(),headers={'Content-Type':'application/json','Authorization':'Bearer '+token(asuid)},method='POST')
  try:
   with urllib.request.urlopen(req) as f:return [r['document']['name'].split('/')[-1] for r in json.load(f) if 'document' in r]
  except urllib.error.HTTPError as ex:return ex.code
 old=rq('A','2020-01-01T00:00:00Z');future=rq('A','2999-01-01T00:00:00Z');other=rq('B','2020-01-01T00:00:00Z')
 print('incremental query: since 2020 ->',len(old),'docs; since 2999 ->',future,'; other user ->',other)
 assert sorted(old)==['m7','s4'] and future==[] and other==403
finally:proc.terminate();proc.wait()
