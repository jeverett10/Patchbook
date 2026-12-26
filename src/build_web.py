# Run from this folder. Builds ../index.html (hosted, synced; holds NO patch data) and, when the data files
# are present, patchbook-seed.json (the data, imported once after signing in; never commit it)
import json,os,re
URL='https://yuffsvjmpbcvvceeppby.supabase.co'
KEY='sb_publishable_YcJtv_NuNYiony39QkjgNw_kdbwVDKT'   # public by design; row level security protects the data
def read(f): return open(f,encoding='utf-8').read()
page=read('page.html')
for k,f in (('__DERIVEJS__','derive.js'),('__LABELJS__','labels.js'),('__MUSICJS__','music.js'),('__CELLSJS__','cells.js'),('__HOMEJS__','home.js'),('__WORKBOOKJS__','workbook.js'),('__BACKUPJS__','backup.js')): page=page.replace(k,read(f))
for k in ('__ISSUES__','__SHEETS__','__DATA__','__LABELS__','__MUSIC__'): page=page.replace(k,'null')
page=re.sub(r'<meta name="claude:search"[^>]*>\n','',page)
page=re.sub(r'<script src="https://cdnjs[^"]*jspdf[^"]*"></script>','',page)
# the app scripts are held back until the signed-in user's data has arrived
code=re.findall(r'<script>(.*?)</script>',page,re.S)
page=re.sub(r'<script>.*?</script>','',page,flags=re.S)
gate='''<style>[hidden]{display:none!important}#gate{max-width:340px;margin:12vh auto;padding:0 16px}#gate form{display:flex;flex-direction:column;gap:8px}.logo{display:flex;align-items:center;justify-content:center;gap:10px}.logo .mark{width:52px;height:52px}.logo .wm{width:181px;height:32px;margin-top:5px}
#account{display:flex;gap:8px;align-items:center;font-size:13px}#account summary{cursor:pointer}#account button,#account input{font-size:13px;padding:5px 8px}</style>
<div id="gate"><h1 class="logo">__LOGO__</h1><p id="gatemsg" class="note" role="status"></p>
<form id="signin" hidden><input id="email" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Email or username" aria-label="Email or username" required><input id="password" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password" required><button>Sign in</button></form>
<form id="viewform" hidden style="margin-top:24px"><input id="viewcode" type="password" autocomplete="off" placeholder="View-only code" aria-label="View-only code" required><button>View only</button></form>
<div id="importer" hidden><input id="seed" type="file" accept=".json" aria-label="Seed file"></div><button id="signout" hidden>Sign out</button></div>
<div id="account" hidden><span id="state" class="note" role="status"></span><details><summary>Account</summary><form id="newname"><input id="uname" autocapitalize="none" spellcheck="false" pattern="[A-Za-z0-9._\\-]{3,30}" title="3 to 30 letters, numbers, dots, dashes or underscores" placeholder="Username" aria-label="Username"><button>Save username</button></form><form id="newpass"><input id="pw2" type="password" minlength="8" autocomplete="new-password" placeholder="New password" aria-label="New password" required><button>Change password</button></form><button id="out">Sign out</button></details></div>
'''
gate=gate.replace('__LOGO__',re.search(r'<button id="brand"[^>]*>(.*?)</button>',page,re.S).group(1))
tail=('<script type="text/template" id="app">'+'\n;\n'.join(code)+'</script>\n'
 '<script src="vendor/jspdf.umd.min.js"></script>\n<script src="vendor/supabase.js"></script>\n'
 f'<script>const CONFIG={json.dumps(dict(url=URL,key=KEY))};</script>\n<script src="sync.js"></script>\n')
page=page.replace('</body>',gate+tail+'</body>')
open('../index.html','w',encoding='utf-8').write(page)
if os.path.exists('data.json'):
    seed={k:json.loads(read(f)) for k,f in (('data','data.json'),('sheets','sheets.json'),('labels','labels.json'),('issues','issues.json'),('acts','music.json'))}
    box=lambda n,s,o:dict(name=n,src='jacks',start=s,size=32,osrc='mon',ostart=o,osize=8,edit={},oedit={})
    seed['boxes']=[box('SB-1',1,1),box('SB-2',33,9)]
    json.dump(seed,open('patchbook-seed.json','w'))