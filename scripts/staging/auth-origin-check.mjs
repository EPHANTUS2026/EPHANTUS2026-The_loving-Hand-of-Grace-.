import { appFetch, expectStatus, requireEnv } from './lib.mjs';

requireEnv(['STAGING_BASE_URL']);
const baseOrigin = new URL(process.env.STAGING_BASE_URL).origin;
const form = new URLSearchParams({full_name:'A',email:'origin-check@example.test',password:'short'});
for (const path of ['/api/auth/register','/api/auth/login','/api/auth/staff-login']) {
  const response = await appFetch(path,{method:'POST',form,headers:{Origin:'https://cross-site.invalid'}});
  expectStatus(response,403,`Cross-site POST to ${path}`);
}
const sameOrigin = await appFetch('/api/auth/register',{method:'POST',form,headers:{Origin:baseOrigin}});
expectStatus(sameOrigin,303,'Same-origin registration reaches validation');
if (!sameOrigin.res.headers.get('location')?.endsWith('/login?register_error=invalid')) {
  throw new Error('Same-origin registration did not reach the expected validation response.');
}
console.log('Auth origin checks PASS: cross-site registration and login POSTs are blocked; same-origin invalid registration is safely rejected before email delivery.');
