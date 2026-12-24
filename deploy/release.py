"""Deploy a verified static release, never cPanel configuration or mail.

Only stdlib; all credentials arrive as GitHub Actions secrets. No implicit
login, destructive sync, dependency installation, or DNS/routing change.
"""
import argparse
import base64
import concurrent.futures
import ftplib
import hashlib
import io
import json
import mimetypes
import os
from pathlib import Path, PurePosixPath
import re
import ssl
import subprocess
import time
import urllib.error
import urllib.request
import uuid

HERE = Path(__file__).resolve().parent
PRIMARY = 'https://arvicahealth.ir'
BACKUP = 'https://www.arvicahealth.ir'
FTP_HOST = 'ir2cp.routedns.net'
FTP_USER = 'github-deploy@arvicahealth.ir'
WORKER = 'arvica-health-ir-website'
PREVIEW = 'https://arvica-health-ir-website.arshiafarahani916.workers.dev'
ROUTES = ('', 'products/', 'solutions/', 'about/', 'contact/', 'privacy/', 'terms/', 'cookies/')
PUBLIC = {'robots.txt', 'sitemap.xml', 'og-image.jpg', '404.html', 'release-manifest.json', *(p+'index.html' for p in ROUTES)}
ASSET = re.compile(r'assets/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.(?:js|css|woff2?|webp|png|svg|jpe?g)$')
HASHED = re.compile(r'assets/[^/]+[-_][A-Za-z0-9_-]{8}\.(?:js|css|woff2?|webp|png|svg|jpe?g)$')
SHA = re.compile(r'[a-f0-9]{64}')
TLS = ssl.create_default_context()
TLS.minimum_version = ssl.TLSVersion.TLSv1_2


def digest(data):
    return hashlib.sha256(data).hexdigest()


def allowed(path):
    return path in PUBLIC or ASSET.fullmatch(path) is not None


def load_release(directory):
    files = {}
    for path in directory.rglob('*'):
        if not path.is_file():
            continue
        rel = path.relative_to(directory).as_posix()
        if rel.startswith('.vite/'):
            continue
        if path.is_symlink() or not allowed(rel) or rel == 'release-manifest.json':
            raise ValueError('Unexpected release path: ' + rel)
        files[rel] = path.read_bytes()
    if not PUBLIC - {'release-manifest.json'} <= files.keys():
        raise ValueError('Route shells or public files missing')
    if not any(p.endswith('.js') for p in files):
        raise ValueError('Build has no JavaScript')
    return files


def current_manifest(files, commit):
    return {'commit':commit, 'assets':{p:digest(b) for p,b in files.items() if HASHED.fullmatch(p)}}


def https_read(url, status=200):
    req = urllib.request.Request(url, headers={'Cache-Control':'no-cache','Accept-Encoding':'identity','User-Agent':'ARVICA-release-verifier/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=40, context=TLS) as res:
            if res.status != status or not res.geturl().startswith(url.split('/',3)[0]+'//'+url.split('/',3)[2]+'/'):
                raise RuntimeError('Unexpected HTTP response')
            data=res.read(33*1024*1024+1)
            if len(data)>33*1024*1024:
                raise RuntimeError('Response exceeds release limit')
            return data
    except urllib.error.HTTPError as exc:
        if exc.code == status == 404:
            return exc.read()
        raise


def retained_assets(files):
    try:
        previous = json.loads(https_read(BACKUP+'/release-manifest.json'))['assets']
    except urllib.error.HTTPError as exc:
        if exc.code != 404:
            raise
        previous = json.loads((HERE/'bootstrap-assets.json').read_text())
    if not isinstance(previous,dict) or len(previous)>300:
        raise ValueError('Invalid previous asset manifest')
    retained = {}
    total = 0
    for p, sha in previous.items():
        if not HASHED.fullmatch(p) or not isinstance(sha,str) or not SHA.fullmatch(sha):
            raise ValueError('Invalid retained asset entry')
        if p in files:
            if digest(files[p]) != sha:
                raise ValueError('Identical immutable path changed content')
            continue
        data = https_read(BACKUP+'/'+p)
        if digest(data) != sha:
            raise ValueError('Previous immutable asset failed verification')
        total += len(data)
        if total > 32*1024*1024:
            raise ValueError('Previous asset retention limit exceeded')
        retained[p] = data
    return retained


def cloud_headers(files):
    # Header-rule limit is 100. Never give long-lived cache to unhashed public images.
    rules = ['/*','  X-Content-Type-Options: nosniff','  X-Frame-Options: DENY',
             '  Referrer-Policy: strict-origin-when-cross-origin',
             '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
             PREVIEW+'/*','  X-Robots-Tag: noindex, nofollow']
    images = sorted((p for p in files if HASHED.fullmatch(p) and p.endswith(('.webp','.png','.svg','.jpg','.jpeg'))),key=lambda p:len(files[p]),reverse=True)[:94]
    for p in ['assets/*.js','assets/*.css','assets/*.woff','assets/*.woff2',*images]:
        rules.extend(('/'+p,'  Cache-Control: public, max-age=31536000, immutable'))
    return '\n'.join(rules)+'\n'


def cloud_manifest(files):
    return {'/'+p:{'hash':digest(b)[:32],'size':len(b)} for p,b in files.items()}


def multipart(fields):
    boundary = 'arvica-'+uuid.uuid4().hex
    parts = []
    for name, filename, mime, content in fields:
        disposition = 'Content-Disposition: form-data; name="'+name+'"'
        if filename:
            disposition += '; filename="'+filename+'"'
        parts.extend((f'--{boundary}\r\n{disposition}\r\nContent-Type: {mime}\r\n\r\n'.encode(),content,b'\r\n'))
    parts.append(f'--{boundary}--\r\n'.encode())
    return b''.join(parts), 'multipart/form-data; boundary='+boundary


def cf_request(account, token, method, path, payload, content_type='application/json'):
    req = urllib.request.Request('https://api.cloudflare.com/client/v4/accounts/'+account+path,
      method=method, data=payload, headers={'Authorization':'Bearer '+token,'Content-Type':content_type})
    try:
        with urllib.request.urlopen(req,timeout=120,context=TLS) as res:
            data=json.load(res)
    except urllib.error.HTTPError as exc:
        # No response bodies or credential-bearing values in Actions logs.
        raise RuntimeError(f'Cloudflare API returned HTTP {exc.code} for {method} {path}') from None
    if not data.get('success'):
        raise RuntimeError('Cloudflare API rejected '+path)
    return data.get('result') or {}


def cloud_stage(files, account, token):
    manifest=cloud_manifest(files)
    by_hash={v['hash']:(p,files[p[1:]]) for p,v in manifest.items()}
    session=cf_request(account,token,'POST',f'/workers/scripts/{WORKER}/assets-upload-session',json.dumps({'manifest':manifest}).encode())
    upload_token=session['jwt']; completed=upload_token if not session.get('buckets') else None
    for bucket in session.get('buckets',[]):
        fields=[]
        for h in bucket:
            p,b=by_hash[h]
            fields.append((h,h,mimetypes.guess_type(p)[0] or 'application/octet-stream',base64.b64encode(b)))
        body,typ=multipart(fields)
        result=cf_request(account,upload_token,'POST','/workers/assets/upload?base64=true',body,typ)
        if result.get('jwt'):
            completed=result['jwt']
    if not completed:
        raise RuntimeError('Cloudflare assets incomplete')
    return completed


def cloud_publish(files, account, token, jwt):
    metadata={'main_module':'index.js','compatibility_date':'2026-12-24',
              'bindings':[{'name':'ASSETS','type':'assets'}],
              'assets':{'jwt':jwt,'config':{'html_handling':'force-trailing-slash','not_found_handling':'404-page',
                  'run_worker_first':['/404','/404/','/404.html'],'_headers':cloud_headers(files)}}}
    body,typ=multipart([('metadata',None,'application/json',json.dumps(metadata).encode()),
                         ('index.js','index.js','application/javascript+module',(HERE/'worker.js').read_bytes())])
    cf_request(account,token,'PUT',f'/workers/scripts/{WORKER}',body,typ)


class ReuseFTP(ftplib.FTP_TLS):
    def ntransfercmd(self, cmd, rest=None):
        conn,size=ftplib.FTP.ntransfercmd(self,cmd,rest)
        if self._prot_p:
            conn=self.context.wrap_socket(conn,server_hostname=self.host,session=self.sock.session)
        return conn,size


def ftp_connect(password):
    ftp=ReuseFTP(context=TLS, timeout=40)
    ftp.connect(FTP_HOST,21)
    ftp.auth()
    ftp.login(FTP_USER,password)
    ftp.prot_p()
    ftp.cwd('/')
    # A restricted root must be the existing public document root, not account home.
    listing=set(ftp.nlst())
    if not {'assets','index.html','404.html'} <= {p.rsplit('/',1)[-1] for p in listing}:
        raise RuntimeError('FTP root is not the existing website document root')
    return ftp


def ftp_get(ftp, path):
    data=io.BytesIO()
    try:
        ftp.retrbinary('RETR '+path,data.write)
    except ftplib.error_perm as exc:
        if str(exc).startswith('550'):
            return None
        raise
    return data.getvalue()


def ftp_atomic(ftp, path, content):
    if not allowed(path):
        raise ValueError('Unsafe FTP path')
    if ftp_get(ftp,path)==content:
        return
    parent=PurePosixPath(path).parent
    for i in range(1,len(parent.parts)+1):
        try:
            ftp.mkd('/'.join(parent.parts[:i]))
        except ftplib.error_perm:
            # An existing directory is expected; subsequent transfer must succeed.
            pass
    temp=path+'.arvica-'+uuid.uuid4().hex+'.tmp'
    ftp.storbinary('STOR '+temp,io.BytesIO(content))
    if ftp_get(ftp,temp)!=content:
        raise RuntimeError('Uploaded file hash mismatch: '+path)
    ftp.rename(temp,path)
    if ftp_get(ftp,path)!=content:
        raise RuntimeError('Published file hash mismatch: '+path)


def ftp_stage(ftp, files):
    # A verified prior manifest makes repeat deploys incremental. Still
    # verify changed files after upload and all route/code bytes on HTTPS.
    try:
        previous=json.loads(ftp_get(ftp,'release-manifest.json') or b'{}').get('assets',{})
    except (ValueError, TypeError):
        previous={}
    if not isinstance(previous,dict):
        previous={}
    assets=[p for p in sorted(files) if not p.endswith('.html') and p!='release-manifest.json']
    for i,p in enumerate(assets,1):
        if HASHED.fullmatch(p) and previous.get(p)==digest(files[p]):
            try:
                ftp.voidcmd('TYPE I')
                if ftp.size(p)==len(files[p]):
                    if i%25==0 or i==len(assets):
                        print(f'HiData assets: {i}/{len(assets)} checked',flush=True)
                    continue
            except ftplib.error_perm:
                pass
        ftp_atomic(ftp,p,files[p])
        if i%25==0 or i==len(assets):
            print(f'HiData assets: {i}/{len(assets)} checked',flush=True)


def ftp_publish(ftp, files):
    pages=[p for p in files if p.endswith('.html')]
    # Roll back route shells if any publish operation fails. Existing assets remain.
    old={p:ftp_get(ftp,p) for p in pages}
    if any(v is None for v in old.values()):
        raise RuntimeError('Existing route shell missing; refusing partial overwrite')
    try:
        for p in sorted(pages,key=lambda p:(p=='index.html',p)):
            ftp_atomic(ftp,p,files[p])
        ftp_atomic(ftp,'release-manifest.json',files['release-manifest.json'])
    except Exception:
        for p,b in old.items():
            ftp_atomic(ftp,p,b)
        raise


# The existing Cloudflare Web Analytics setting can inject its own beacon
# into HTML at the edge. Only permit that exact, final empty provider script;
# all other bytes, every code asset, and the Worker preview remain exact.
CF_BEACON = re.compile(
    rb'<script type="module" src="https://static\.cloudflareinsights\.com/beacon\.min\.js/[A-Za-z0-9]+" '
    rb'integrity="sha512-[A-Za-z0-9+/=]+" data-cf-beacon=\'\{"version":"[0-9.]+","token":"[a-f0-9]{32}","r":[0-9]+,"spa":[0-9]+\}\' '
    rb'crossorigin="anonymous"></script>\n(?=</body>\s*</html>\s*\Z)'
)


def response_matches(origin, path, actual, expected):
    if actual == expected:
        return True
    if origin != BACKUP or not path.endswith('.html') or CF_BEACON.search(expected):
        return False
    normalized, count = CF_BEACON.subn(b'', actual)
    return count == 1 and normalized == expected


def verify_host(origin, files):
    targets=[('/'+route,route+'index.html',200) for route in ROUTES]
    targets += [('/arvica-release-nonexistent','404.html',404),('/release-manifest.json','release-manifest.json',200)]
    targets += [('/'+p,p,200) for p in files if p.startswith('assets/') and p.endswith(('.js','.css'))]
    def check(t):
        url,p,code=t
        if not response_matches(origin,p,https_read(origin+url,code),files[p]):
            raise RuntimeError('Live release byte mismatch: '+origin+url)
    for attempt in range(3):
        try:
            with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
                list(pool.map(check,targets))
            print(f'{origin}: {len(targets)} checks passed',flush=True)
            return
        except (OSError,RuntimeError):
            if attempt==2:
                raise
            time.sleep(5)


def remote_master_sha():
    # The Git transport is not subject to the unauthenticated REST API's
    # shared-runner hourly rate limit. No credentials are necessary.
    result=subprocess.run(
        ['git','ls-remote','https://github.com/ARVICAhealth/arvicahealth.ir.git','refs/heads/master'],
        check=True,capture_output=True,text=True,timeout=30,
        env={**{k:v for k,v in os.environ.items() if k not in {'HIDATA_FTPS_PASSWORD','CLOUDFLARE_DEPLOY_TOKEN','CLOUDFLARE_ACCOUNT_ID'}},'GIT_TERMINAL_PROMPT':'0'},
    )
    match=re.fullmatch(r'([0-9a-f]{40})\s+refs/heads/master\s*',result.stdout)
    if not match:
        raise RuntimeError('Unable to verify current master commit')
    return match.group(1)


def main():
    args=argparse.ArgumentParser();args.add_argument('--dry-run',action='store_true');args.add_argument('--dist',type=Path,default=Path('dist'));opts=args.parse_args()
    files=load_release(opts.dist)
    commit=os.environ.get('GITHUB_SHA','local')
    files['release-manifest.json']=(json.dumps(current_manifest(files,commit),sort_keys=True)+'\n').encode()
    if opts.dry_run:
        assert len(cloud_manifest(files))==len(files)
        print(f'Validated {len(files)} static files; no external writes')
        return
    needed=['HIDATA_FTPS_PASSWORD','CLOUDFLARE_DEPLOY_TOKEN','CLOUDFLARE_ACCOUNT_ID']
    if not all(os.environ.get(k) for k in needed):
        raise SystemExit('Missing one or more required deployment secrets; no uploads performed')
    # Never let a queued obsolete run replace a newer master.
    if os.environ.get('GITHUB_REF') != 'refs/heads/master':
        raise SystemExit('Production deployment is restricted to master')
    master=remote_master_sha()
    if commit != master:
        print('A newer master exists; obsolete run skipped')
        return
    account=os.environ['CLOUDFLARE_ACCOUNT_ID']
    if not re.fullmatch(r'[a-f0-9]{32}',account):
        raise SystemExit('Invalid Cloudflare account ID')
    token=os.environ['CLOUDFLARE_DEPLOY_TOKEN']
    print('Preparing release and retained assets',flush=True)
    retained=retained_assets(files)
    cloud={**retained,**files}
    print('Connecting to HiData using explicit TLS',flush=True)
    with ftp_connect(os.environ['HIDATA_FTPS_PASSWORD']) as ftp:
        ftp_stage(ftp,files)
        print('Uploading and publishing Cloudflare backup',flush=True)
        jwt=cloud_stage(cloud,account,token)
        cloud_publish(cloud,account,token,jwt)
        print('Verifying Worker preview and backup public hostname',flush=True)
        verify_host(PREVIEW,files)
        verify_host(BACKUP,files)
        print('Publishing HiData route shells',flush=True)
        ftp_publish(ftp,files)
    verify_host(PRIMARY,files)
    print('Both hosts verified at '+commit,flush=True)


if __name__=='__main__':
    main()
