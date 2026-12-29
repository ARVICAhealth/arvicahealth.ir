// Named local lazy chunk keeps deployment paths inside the existing strict
// asset allowlist without broadening the CDN or release path policy.
import posthog from 'posthog-js/no-external';
import 'posthog-js/dist/web-vitals';
import 'posthog-js/dist/exception-autocapture';
export default posthog;
