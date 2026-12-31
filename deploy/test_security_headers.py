import unittest
from unittest.mock import patch
import release
from security_headers import managed_htaccess, assert_security_headers, BLOCK, BEGIN, END

class SecurityTests(unittest.TestCase):
    def test_preserves_original_configuration_and_is_idempotent(self):
        old=b'# cPanel managed\r\nRewriteEngine On\n# keep exact'
        new=managed_htaccess(old)
        self.assertTrue(new.startswith(old+b'\n'))
        self.assertEqual(managed_htaccess(new),new)
        self.assertIn(b'Header always set Cache-Control "no-store, max-age=0, must-revalidate"', new)
        self.assertIn(b'release-manifest', new)
        self.assertEqual(managed_htaccess(b'before\n'+BEGIN+b'\nobsolete\n'+END+b'\nafter\n'),b'before\n'+BLOCK+b'after\n')
    def test_refuses_missing_or_bad_markers(self):
        for val in [None,b'\x00',BEGIN,END,END+b'\n'+BEGIN,BEGIN+b'\n'+END+b'\n'+BEGIN+b'\n'+END,b'x'*65537]:
            with self.assertRaises(ValueError):managed_htaccess(val)
    def test_required_headers(self):
        headers={'Strict-Transport-Security':'max-age=31536000','Content-Security-Policy':"frame-ancestors 'none'",'Cross-Origin-Opener-Policy':'same-origin','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()'}
        assert_security_headers(headers)
        for directive in ['camera=()', 'microphone=()', 'geolocation=()']:
            with self.assertRaises(RuntimeError):assert_security_headers({**headers,'Permissions-Policy':headers['Permissions-Policy'].replace(directive,'')})
        for name in headers:
            with self.assertRaises(RuntimeError):assert_security_headers({k:v for k,v in headers.items() if k!=name})
    def test_origin_header_failure_rolls_back_exact_configuration(self):
        old=b'# cPanel\n'
        writes=[]
        with patch.object(release,'ftp_get',return_value=old),patch.object(release,'_ftp_write_verified',side_effect=lambda ftp,path,data:writes.append((path,data))),patch.object(release,'verify_security_headers',side_effect=RuntimeError('header unsupported')):
            with self.assertRaises(RuntimeError):release.ftp_security_headers(None)
        self.assertEqual(writes,[('.htaccess',managed_htaccess(old)),('.htaccess',old)])
    def test_header_validation_on_identified_release_request(self):
        from unittest.mock import MagicMock
        response=MagicMock()
        response.__enter__.return_value=response
        response.status=200
        response.geturl.return_value=release.CDN+'/?release=local'
        response.read.return_value=b'html'
        response.headers={'X-ARVICA-Origin':'hidata'}
        with patch.object(release.urllib.request,'urlopen',return_value=response) as request,patch.object(release,'assert_security_headers') as verified:
            release.verify_security_headers(release.CDN)
            self.assertEqual(request.call_args.args[0].get_header('User-agent'),'ARVICA-release-verifier/1.0')
            self.assertIn('/?release=',request.call_args.args[0].full_url)
            verified.assert_called_once_with(response.headers)
        with patch.object(release.urllib.request,'urlopen',return_value=response):
            with self.assertRaisesRegex(RuntimeError,'Required security header'):
                release.verify_security_headers(release.CDN)

    def test_same_size_mismatch_repaired_by_byte_verification(self):
        writes=[]
        with patch.object(release,'ftp_atomic',side_effect=lambda ftp,path,data:writes.append((path,data))):
            release.ftp_stage(None,{'assets/a-AbCd1234.js':b'new','index.html':b'new-page'})
        self.assertEqual(writes,[('assets/a-AbCd1234.js',b'new')])
if __name__=='__main__':unittest.main()

