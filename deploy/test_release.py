import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import release

class ReleaseTest(unittest.TestCase):
    def test_only_static_paths(self):
        for path in ('.htaccess','../index.html','assets/../index.js','assets/shell.php','assets/bad name.js','mail/index.html','php.ini','assets/.secret'):
            self.assertFalse(release.allowed(path),path)
        for path in ('assets/index-aBcD1234.js','assets/solutions/hero.webp','index.html','products/index.html','release-manifest.json'):
            self.assertTrue(release.allowed(path),path)

    def test_manifest_integrity_and_header_cap(self):
        files={f'assets/img-{i:08d}.webp':b'x'*i for i in range(1,170)}
        files['assets/solutions/unhashed.webp']=b'a'
        files['assets/index-AbCd1234.js']=b'js'
        h=release.cloud_headers(files)
        self.assertLessEqual(sum(not line.startswith(' ') for line in h.splitlines()),100)
        self.assertNotIn('/assets/solutions/unhashed.webp',h)
        self.assertIn('/assets/*.js',h)
        m=release.cloud_manifest(files)
        self.assertEqual(m['/assets/index-AbCd1234.js']['hash'],release.digest(b'js')[:32])
        self.assertNotIn('assets/solutions/unhashed.webp',release.current_manifest(files,'sha')['assets'])

    def test_build_rejects_nonstatic_files(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for path in release.PUBLIC-{'release-manifest.json'} | {'assets/index-12345678.js'}:
                f=root/path;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b'ok')
            self.assertEqual(len(release.load_release(root)),len(release.PUBLIC))
            (root/'.htaccess').write_bytes(b'danger')
            with self.assertRaises(ValueError):release.load_release(root)

    def test_retains_only_previous_verified_assets(self):
        old='assets/index-Old12345.js';new='assets/index-New12345.js'
        prev={'assets':{old:release.digest(b'old'),new:release.digest(b'new')}}
        with patch.object(release,'https_read',side_effect=[json.dumps(prev).encode(),b'old']):
            self.assertEqual(release.retained_assets({new:b'new'}),{old:b'old'})
        with patch.object(release,'https_read',side_effect=[json.dumps(prev).encode(),b'tampered']):
            with self.assertRaises(ValueError):release.retained_assets({new:b'new'})
        with patch.object(release,'https_read',return_value=json.dumps({'assets':{'../secret':release.digest(b'x')}}).encode()):
            with self.assertRaises(ValueError):release.retained_assets({})

    def test_cloud_stage_and_publish_protocol(self):
        files={'index.html':b'hello'};h=release.digest(b'hello')[:32]
        with patch.object(release,'cf_request',side_effect=[{'jwt':'upload-scoped','buckets':[[h]]},{'jwt':'completion'},{'id':'worker'}]) as api:
            jwt=release.cloud_stage(files,'acct','editor')
            release.cloud_publish(files,'acct','editor',jwt)
            self.assertEqual(jwt,'completion')
            self.assertEqual(api.call_args_list[1].args[1],'upload-scoped')
            self.assertIn(b'completion',api.call_args_list[2].args[4])
            self.assertIn(b'force-trailing-slash',api.call_args_list[2].args[4])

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

    def test_cloudflare_analytics_only_at_backup_html_tail(self):
        base=b'<html><body><p>expected</p>  </body>\n</html>\n'
        beacon=(b'<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js/v123" '
                b'integrity="sha512-abc==" data-cf-beacon=\'{"version":"2024.11.0","token":"'+b'a'*32+
                b'","r":1,"spa":2}\' crossorigin="anonymous"></script>\n')
        wrapped=base.replace(b'</body>',beacon+b'</body>')
        self.assertTrue(release.response_matches(release.BACKUP,'index.html',wrapped,base))
        self.assertFalse(release.response_matches(release.PRIMARY,'index.html',wrapped,base))
        self.assertFalse(release.response_matches(release.PREVIEW,'index.html',wrapped,base))
        self.assertFalse(release.response_matches(release.BACKUP,'assets/main.js',wrapped,base))
        self.assertFalse(release.response_matches(release.BACKUP,'index.html',wrapped.replace(b'expected',b'tampered'),base))
        self.assertFalse(release.response_matches(release.BACKUP,'index.html',wrapped.replace(b'cloudflareinsights.com',b'evil.example'),base))
        self.assertFalse(release.response_matches(release.BACKUP,'index.html',base.replace(b'</body>',beacon+beacon+b'</body>'),base))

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
        files={'index.html':b'new','products/index.html':b'new','release-manifest.json':b'new'};state={'index.html':b'old','products/index.html':b'old'}
        def publish(_ftp,p,b):
            if p=='index.html' and b==b'new': raise RuntimeError('simulated upload failure')
            state[p]=b
        with patch.object(release,'ftp_get',side_effect=lambda _ftp,p:state.get(p)),patch.object(release,'ftp_atomic',side_effect=publish):
            with self.assertRaises(RuntimeError):release.ftp_publish(None,files)
        self.assertEqual(state['products/index.html'],b'old')
        self.assertEqual(state['index.html'],b'old')

if __name__=='__main__':unittest.main()
