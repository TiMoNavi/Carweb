from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from http.client import HTTPConnection
class Handler(BaseHTTPRequestHandler):
 protocol_version='HTTP/1.1'
 def send_upstream(self,body):
  conn=HTTPConnection('127.0.0.1',8809,timeout=25)
  headers={'Host':'39.106.114.152','Connection':'close'}
  for name,value in self.headers.items():
   if name.lower() not in ('host','connection','content-length'):
    headers[name]=value
  data=None
  if body:
   length=int(self.headers.get('content-length','0'))
   data=self.rfile.read(length) if length else None
  try:
   conn.request(self.command,self.path,body=data,headers=headers)
   resp=conn.getresponse()
   payload=b'' if self.command=='HEAD' else resp.read()
   self.send_response(resp.status,resp.reason)
   excluded={'connection','keep-alive','transfer-encoding','server','date'}
   for key,value in resp.getheaders():
    if key.lower() not in excluded:self.send_header(key,value)
   self.send_header('Connection','close')
   self.end_headers()
   if payload:self.wfile.write(payload)
  finally:conn.close()
 def do_GET(self):self.send_upstream(False)
 def do_HEAD(self):self.send_upstream(False)
 def log_message(self,format,*args):
  if self.path=='/carweb/':print(format%args,flush=True)
ThreadingHTTPServer(('127.0.0.1',8810),Handler).serve_forever()

