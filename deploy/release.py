"""Deploy a verified static release to HiData, with Cloudflare as CDN only.

Only stdlib; credentials arrive as GitHub Actions secrets. The sole controlled
server edit is the fixed security-header block preserving existing .htaccess.
No destructive sync or DNS/routing change.
"""
import argparse
import concurrent.futures
import ftplib
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import ssl
import subprocess
import time
import urllib.error
import urllib.request
import uuid
from security_headers import managed_htaccess, assert_security_headers

HERE = Path(__file__).resolve().parent
PRIMARY = 'https://arvicahealth.ir'
CDN = 'https://www.arvicahealth.ir'
FTP_HOST = 'ir2cp.routedns.net'
FTP_USER = 'github-deploy@arvicahealth.ir'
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


def https_read(url, status=200, *, require_security=False, require_no_store=False):
    req = urllib.request.Request(url, headers={'Cache-Control':'no-cache','Accept-Encoding':'identity','User-Agent':'ARVICA-release-verifier/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=40, context=TLS) as res:
            if res.status != status or not res.geturl().startswith(url.split('/',3)[0]+'//'+url.split('/',3)[2]+'/'):
                raise RuntimeError('Unexpected HTTP response')
            if url.startswith(CDN+'/') and res.headers.get('X-ARVICA-Origin') != 'hidata':
                raise RuntimeError('CDN is not serving the configured HiData origin')
            if require_security:
                assert_security_headers(res.headers)
            if require_no_store and 'no-store' not in res.headers.get('Cache-Control', '').lower():
                raise RuntimeError('Mutable response missing no-store cache policy')
            data=res.read(33*1024*1024+1)
            if len(data)>33*1024*1024:
                raise RuntimeError('Response exceeds release limit')
            return data
    except urllib.error.HTTPError as exc:
        if exc.code == status == 404:
            if url.startswith(CDN+'/') and exc.headers.get('X-ARVICA-Origin') != 'hidata':
                raise RuntimeError('CDN did not return the HiData origin error')
            return exc.read()
        raise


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
    _ftp_write_verified(ftp,path,content)


def _ftp_write_verified(ftp,path,content):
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
    # Compare actual bytes, not the previous manifest's size. A same-size
    # tampered JS, SVG, font or image must be repaired, not silently skipped.
    assets=[p for p in sorted(files) if not p.endswith('.html') and p!='release-manifest.json']
    for i,p in enumerate(assets,1):
        ftp_atomic(ftp,p,files[p])
        if i%25==0 or i==len(assets):
            print(f'HiData assets: {i}/{len(assets)} byte-verified',flush=True)


def verify_security_headers(origin):
    # Use the same identified release verifier as all byte-integrity checks.
    # Do not make a second anonymous request or relax the CDN's WAF.
    https_read(origin+'/?release='+os.environ.get('GITHUB_SHA','local'),require_security=True)


def ftp_security_headers(ftp):
    # No build artifact is allowed to write arbitrary server config. The exact
    # existing config is read and only our fixed marker block is replaced.
    old=ftp_get(ftp,'.htaccess')
    new=managed_htaccess(old)
    if old==new:
        verify_security_headers(PRIMARY)
        return old
    try:
        _ftp_write_verified(ftp,'.htaccess',new)
        verify_security_headers(PRIMARY)
    except Exception:
        _ftp_write_verified(ftp,'.htaccess',old)
        raise
    return old


def restore_release(ftp, old):
    for p in sorted(old,key=lambda p:(p=='release-manifest.json',p=='index.html',p)):
        ftp_atomic(ftp,p,old[p])


def ftp_publish(ftp, files):
    pages=[p for p in files if p.endswith('.html')]
    old={p:ftp_get(ftp,p) for p in [*pages,'release-manifest.json']}
    if any(v is None for v in old.values()):
        raise RuntimeError('Existing route shell or manifest missing; refusing partial overwrite')
    try:
        for p in sorted(pages,key=lambda p:(p=='index.html',p)):
            ftp_atomic(ftp,p,files[p])
        ftp_atomic(ftp,'release-manifest.json',files['release-manifest.json'])
    except Exception:
        restore_release(ftp,old)
        raise
    return old


# The existing Cloudflare Web Analytics setting can inject its own beacon
# into HTML at the edge. Only permit that exact, final empty provider script;
# all other bytes, every code asset, and the direct origin remain exact.
CF_BEACON = re.compile(
    rb'<script type="module" src="https://static\.cloudflareinsights\.com/beacon\.min\.js/[A-Za-z0-9]+" '
    rb'integrity="sha512-[A-Za-z0-9+/=]+" data-cf-beacon=\'\{"version":"[0-9.]+","token":"[a-f0-9]{32}","r":[0-9]+,"spa":[0-9]+\}\' '
    rb'crossorigin="anonymous"></script>\n(?=</body>\s*</html>\s*\Z)'
)


def response_matches(origin, path, actual, expected):
    if actual == expected:
        return True
    if origin != CDN or not path.endswith('.html') or CF_BEACON.search(expected):
        return False
    normalized, count = CF_BEACON.subn(b'', actual)
    return count == 1 and normalized == expected


def verify_host(origin, files):
    targets=[('/'+route,route+'index.html',200) for route in ROUTES]
    targets += [('/arvica-release-nonexistent','404.html',404),('/release-manifest.json','release-manifest.json',200)]
    targets += [('/'+p,p,200) for p in files if p.startswith('assets/') or p in {'robots.txt','sitemap.xml','og-image.jpg'}]
    def check(t):
        url,p,code=t
        # Release verification bypasses the CDN's brief public HTML cache.
        request_url=origin+url
        if origin==CDN and (p.endswith('.html') or p=='release-manifest.json'):
            request_url+='?release='+os.environ.get('GITHUB_SHA','local')
        if not response_matches(origin,p,https_read(request_url,code,require_security=(p=='index.html')),files[p]):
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


def verify_mutable_cache_headers(origin):
    # Check ordinary URLs, not release-bypass URLs, so deploy cannot pass
    # while normal browser HTML or the release manifest can still be stored.
    for route in ['/', '/products/', '/about/', '/release-manifest.json']:
        https_read(origin+route, require_no_store=True)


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
        print(f'Validated {len(files)} static files; no external writes')
        return
    needed=['HIDATA_FTPS_PASSWORD']
    if not all(os.environ.get(k) for k in needed):
        raise SystemExit('Missing one or more required deployment secrets; no uploads performed')
    # Never let a queued obsolete run replace a newer master.
    if os.environ.get('GITHUB_REF') != 'refs/heads/master':
        raise SystemExit('Production deployment is restricted to master')
    master=remote_master_sha()
    if commit != master:
        print('A newer master exists; obsolete run skipped')
        return
    print('Connecting to HiData using explicit TLS',flush=True)
    with ftp_connect(os.environ['HIDATA_FTPS_PASSWORD']) as ftp:
        ftp_stage(ftp,files)
        old_headers=ftp_security_headers(ftp)
        try:
            print('Publishing HiData route shells',flush=True)
            previous=ftp_publish(ftp,files)
        except Exception:
            _ftp_write_verified(ftp,'.htaccess',old_headers)
            raise
    try:
        verify_host(PRIMARY,files)
        verify_host(CDN,files)
        verify_mutable_cache_headers(PRIMARY)
        verify_mutable_cache_headers(CDN)
    except Exception:
        print('Live verification failed: restoring prior route shells, manifest and managed header configuration',flush=True)
        with ftp_connect(os.environ['HIDATA_FTPS_PASSWORD']) as ftp:
            restore_release(ftp,previous)
            _ftp_write_verified(ftp,'.htaccess',old_headers)
        raise
    print('HiData origin and Cloudflare CDN verified at '+commit,flush=True)


if __name__=='__main__':
    main()
