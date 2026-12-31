"""Small, fixed security block; never replace unrelated cPanel configuration."""
BEGIN = b'# BEGIN ARVICA MANAGED SECURITY'
END = b'# END ARVICA MANAGED SECURITY'
BLOCK = br'''# BEGIN ARVICA MANAGED SECURITY
<IfModule mod_headers.c>
  Header always set Strict-Transport-Security "max-age=31536000"
  Header always set Content-Security-Policy "frame-ancestors 'none'; object-src 'none'; base-uri 'none'"
  Header always set Cross-Origin-Opener-Policy "same-origin"
  Header unset X-Content-Type-Options
  Header always set X-Content-Type-Options "nosniff"
  Header unset X-Frame-Options
  Header always set X-Frame-Options "DENY"
  Header unset Permissions-Policy
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  Header unset Referrer-Policy
  Header always set Referrer-Policy "no-referrer"
  # Mutable release shells and manifest must not survive in browser caches.
  <FilesMatch "(?i)^(index\.html|404\.html|release-manifest\.json)$">
    Header unset Cache-Control
    Header always set Cache-Control "no-store, max-age=0, must-revalidate"
  </FilesMatch>
</IfModule>
# END ARVICA MANAGED SECURITY
'''


def managed_htaccess(existing):
    """Preserve every unmanaged byte and fail closed for ambiguous markers."""
    if not isinstance(existing, bytes) or len(existing) > 65536 or b'\x00' in existing:
        raise ValueError('Existing .htaccess is missing or unsafe to update')
    if existing.count(BEGIN) != existing.count(END) or existing.count(BEGIN) > 1:
        raise ValueError('Ambiguous security markers in .htaccess')
    if BEGIN in existing:
        first, last = existing.index(BEGIN), existing.index(END) + len(END)
        if first > last or (first and existing[first-1:first] != b'\n') or existing[last:last+1] not in (b'\r',b'\n',b''):
            raise ValueError('Malformed security marker boundary')
        if existing[last:last+2] == b'\r\n': last += 2
        elif existing[last:last+1] == b'\n': last += 1
        return existing[:first] + BLOCK + existing[last:]
    return existing + (b'\n' if existing and not existing.endswith(b'\n') else b'') + BLOCK


def assert_security_headers(headers):
    checks = {'Strict-Transport-Security':'max-age=31536000',
              'Content-Security-Policy':"frame-ancestors 'none'",
              'Cross-Origin-Opener-Policy':'same-origin',
              'X-Content-Type-Options':'nosniff',
              'X-Frame-Options':'DENY',
              'Referrer-Policy':'no-referrer',
              'Permissions-Policy':'camera=()'}
    for directive in ('microphone=()', 'geolocation=()'):
        if directive not in headers.get('Permissions-Policy', '').lower():
            raise RuntimeError('Required security header not verified: Permissions-Policy '+directive)
    for name, value in checks.items():
        if value.lower() not in headers.get(name,'').lower():
            raise RuntimeError('Required security header not verified: '+name)

