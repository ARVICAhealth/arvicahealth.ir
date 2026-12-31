import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import release

class ReleaseTest(unittest.TestCase):
    def test_only_static_paths(self):
        for path in ('.htaccess','../index.html','assets/../index.js','assets/shell.php','assets/bad name.js','mail/index.html','php.ini','assets/.secret','og-image-cta.jpg'):
            self.assertFalse(release.allowed(path),path)
        for path in ('assets/index-aBcD1234.js','assets/solutions/hero.webp','assets/social/og-image-cta.jpg','index.html','products/index.html','release-manifest.json'):
            self.assertTrue(release.allowed(path),path)

    def test_manifest_integrity(self):
        files={'assets/solutions/unhashed.webp':b'a','assets/index-AbCd1234.js':b'js'}
        m=release.current_manifest(files,'sha')
        self.assertEqual(m['assets']['assets/index-AbCd1234.js'],release.digest(b'js'))
        self.assertNotIn('assets/solutions/unhashed.webp',m['assets'])

    def test_build_rejects_nonstatic_files(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for path in release.PUBLIC-{'release-manifest.json'} | {'assets/index-12345678.js'}:
                f=root/path;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b'ok')
            self.assertEqual(len(release.load_release(root)),len(release.PUBLIC))
            (root/'.htaccess').write_bytes(b'danger')
            with self.assertRaises(ValueError):release.load_release(root)

    def test_cdn_response_must_identify_hidata_origin(self):
        from unittest.mock import MagicMock
        response=MagicMock()
        response.__enter__.return_value=response
        response.status=200
        response.geturl.return_value=release.CDN+'/index.html'
        response.read.return_value=b'origin bytes'
        response.headers={'X-ARVICA-Origin':'hidata'}
        with patch.object(release.urllib.request,'urlopen',return_value=response):
            self.assertEqual(release.https_read(release.CDN+'/index.html'),b'origin bytes')
            response.headers={}
            with self.assertRaisesRegex(RuntimeError,'not serving'):
                release.https_read(release.CDN+'/index.html')

    def test_cdn_verification_bypasses_mutable_cache(self):
        files={p+'index.html':b'html' for p in release.ROUTES}
        files.update({'404.html':b'error','release-manifest.json':b'manifest','assets/app-AbCd1234.js':b'js'})
        def read(url,status=200,*,require_security=False):
            from urllib.parse import urlsplit
            parsed=urlsplit(url)
            path=parsed.path.lstrip('/')
            if not path.startswith('assets/'):
                self.assertTrue(parsed.query.startswith('release='))
            if path=='arvica-release-nonexistent': return files['404.html']
            if path in release.ROUTES: path+='index.html'
            self.assertEqual(require_security,path=='index.html')
            return files[path]
        with patch.object(release,'https_read',side_effect=read):
            release.verify_host(release.CDN,files)

    def test_ftps_upload_verifies_before_rename_and_skips_equal(self):
        class Fake:
            def __init__(self):self.data={'index.html':b'old'};self.calls=[]
            def retrbinary(self,cmd,cb):
                key=cmd[5:]
                if key not in self.data:raise release.ftplib.error_perm('550 missing')
                cb(self.data[key])
            def storbinary(self,cmd,fp):self.data[cmd[5:]]=fp.read();self.calls.append('store')
            def rename(self,old,new):self.data[new]=self.data.pop(old);self.calls.append('rename')
        fake=Fake(); release.ftp_atomic(fake,'index.html',b'new');self.assertEqual(fake.calls,['store','rename']);self.assertEqual(fake.data['index.html'],b'new')
        release.ftp_atomic(fake,'index.html',b'new');self.assertEqual(fake.calls,['store','rename'])
        with self.assertRaises(ValueError):release.ftp_atomic(fake,'.htaccess',b'no')

    def test_cloudflare_analytics_only_at_cdn_html_tail(self):
        base=b'<html><body><p>expected</p>  </body>\n</html>\n'
        beacon=(b'<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js/v123" '
                b'integrity="sha512-abc==" data-cf-beacon=\'{"version":"2024.11.0","token":"'+b'a'*32+
                b'","r":1,"spa":2}\' crossorigin="anonymous"></script>\n')
        wrapped=base.replace(b'</body>',beacon+b'</body>')
        self.assertTrue(release.response_matches(release.CDN,'index.html',wrapped,base))
        self.assertFalse(release.response_matches(release.PRIMARY,'index.html',wrapped,base))
        self.assertFalse(release.response_matches(release.CDN,'assets/main.js',wrapped,base))
        self.assertFalse(release.response_matches(release.CDN,'index.html',wrapped.replace(b'expected',b'tampered'),base))
        self.assertFalse(release.response_matches(release.CDN,'index.html',wrapped.replace(b'cloudflareinsights.com',b'evil.example'),base))
        self.assertFalse(release.response_matches(release.CDN,'index.html',base.replace(b'</body>',beacon+beacon+b'</body>'),base))

    def test_mutable_browser_cache_policy(self):
        from unittest.mock import MagicMock
        response=MagicMock()
        response.__enter__.return_value=response
        response.status=200
        response.geturl.return_value=release.PRIMARY+'/'
        response.read.return_value=b'html'
        response.headers={'Cache-Control':'no-cache'}
        with patch.object(release.urllib.request,'urlopen',return_value=response):
            with self.assertRaisesRegex(RuntimeError,'no-store'):
                release.https_read(release.PRIMARY+'/',require_no_store=True)
            response.headers={'Cache-Control':'no-store, max-age=0, must-revalidate'}
            self.assertEqual(release.https_read(release.PRIMARY+'/',require_no_store=True),b'html')
        with patch.object(release,'https_read') as read:
            release.verify_mutable_cache_headers(release.CDN)
            self.assertEqual(read.call_count,4)
            self.assertTrue(all(call.kwargs.get('require_no_store') for call in read.call_args_list))
            self.assertTrue(all('?' not in call.args[0] for call in read.call_args_list))

    def test_master_verification_without_rest_rate_limit(self):
        from subprocess import CompletedProcess
        expected='a'*40
        with patch.object(release.subprocess,'run',return_value=CompletedProcess([],0,expected+'\trefs/heads/master\n','')) as cmd:
            self.assertEqual(release.remote_master_sha(),expected)
            self.assertEqual(cmd.call_args.args[0][-1],'refs/heads/master')
            self.assertEqual(cmd.call_args.kwargs['env']['GIT_TERMINAL_PROMPT'],'0')
        with patch.object(release.subprocess,'run',return_value=CompletedProcess([],0,'unexpected','')):
            with self.assertRaises(RuntimeError):release.remote_master_sha()

    def test_page_rollback(self):
        files={'index.html':b'new','products/index.html':b'new','release-manifest.json':b'new'};state={'index.html':b'old','products/index.html':b'old','release-manifest.json':b'old-manifest'}
        def publish(_ftp,p,b):
            if p=='index.html' and b==b'new': raise RuntimeError('simulated upload failure')
            state[p]=b
        with patch.object(release,'ftp_get',side_effect=lambda _ftp,p:state.get(p)),patch.object(release,'ftp_atomic',side_effect=publish):
            with self.assertRaises(RuntimeError):release.ftp_publish(None,files)
        self.assertEqual(state['products/index.html'],b'old')
        self.assertEqual(state['index.html'],b'old')
        self.assertEqual(state['release-manifest.json'],b'old-manifest')

if __name__=='__main__':unittest.main()
