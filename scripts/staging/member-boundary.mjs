import assert from 'node:assert/strict';
import { adminFetch, appFetch, authToken, createAuthUser, restSelect, requireEnv, rpc } from './lib.mjs';

requireEnv(['STAGING_TEST_PASSWORD','NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY','STAGING_BASE_URL','VERCEL_AUTOMATION_BYPASS_SECRET']);
const base=process.env.STAGING_BASE_URL.replace(/\/$/,'');
const supabase=process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/,'');
const anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const password=process.env.STAGING_TEST_PASSWORD;
const domain=process.env.STAGING_TEST_EMAIL_DOMAIN||'example.test';
const prefix=process.env.STAGING_TEST_EMAIL_PREFIX||'lhg-stage';
const email=`${prefix}+public-member@${domain}`;
const fullName='Synthetic Public Member';

let members=await restSelect('profiles',`role=eq.member&full_name=eq.${encodeURIComponent(fullName)}&select=id,auth_user_id,role,is_active,client_id`);
assert.ok(members.length<=1,'Synthetic public member profile is not unique');
if(!members.length){
  const user=await createAuthUser({email,password,fullName});
  await rpc('ensure_public_account',{p_user:user.id,p_name:fullName});
  members=await restSelect('profiles',`auth_user_id=eq.${user.id}&select=id,auth_user_id,role,is_active,client_id`);
}else{
  await adminFetch(`/auth/v1/admin/users/${members[0].auth_user_id}`,{
    method:'PUT',
    body:JSON.stringify({password,email_confirm:true,user_metadata:{full_name:fullName,staging:true}})
  });
}
const member=members[0];
assert.ok(member?.id&&member.auth_user_id,'Verified staging member profile was not provisioned');
assert.equal(member.role,'member','Public signup must provision only the member role');
assert.equal(member.is_active,true,'Synthetic member profile must be active');
assert.equal(member.client_id,null,'Public member must not be linked to a clinical client');

const login=await appFetch('/api/auth/login',{
  method:'POST',
  form:{email,password},
  headers:{Origin:base},
  redirect:'manual'
});
assert.equal(login.res.status,303,`Member login/provisioning route failed: ${login.res.status} ${login.text.slice(0,500)}`);
assert.equal(new URL(login.res.headers.get('location'),base).pathname,'/api/auth/route-user','Login must route through role-aware landing');

const token=await authToken(email,password);
const landing=await appFetch('/api/auth/route-user',{token,redirect:'manual'});
assert.equal(landing.res.status,303,'Role-aware landing route should redirect a member');
assert.equal(new URL(landing.res.headers.get('location'),base).pathname,'/account','Member must land on /account');

const account=await appFetch('/account',{token});
assert.equal(account.res.status,200,'Member account must be available to its signed-in owner');
assert.ok(account.text.includes('Your account')&&account.text.includes('This account is not yet connected to a care record'),'Member account must explain its limited scope');
assert.ok(account.text.includes('No clinical notes, treatment plans, appointments or confidential recovery records are available here.'),'Member account must not expose clinical records');

for(const path of ['/portal','/portal/recovery-passport','/staff','/admin']){
  const result=await appFetch(path,{token,redirect:'manual'});
  assert.ok([307,308].includes(result.res.status),`${path} should reject a public member (got ${result.res.status})`);
  assert.equal(new URL(result.res.headers.get('location'),base).pathname,'/login',`${path} must redirect an unprivileged member to login`);
}

async function assertNoRows(table){
  const response=await fetch(`${supabase}/rest/v1/${table}?select=id&limit=1`,{
    headers:{apikey:anon,Authorization:`Bearer ${token}`}
  });
  const text=await response.text();
  if([401,403].includes(response.status))return;
  assert.equal(response.status,200,`Unexpected ${table} read response: ${response.status} ${text.slice(0,300)}`);
  const rows=text?JSON.parse(text):[];
  assert.equal(rows.length,0,`Public member unexpectedly read rows from ${table}`);
}
for(const table of ['clients','care_plans','care_sessions','passport_projection_events','recovery_passport_reflections']){
  await assertNoRows(table);
}

const forged=await fetch(`${supabase}/rest/v1/profiles?id=eq.${member.id}`,{
  method:'PATCH',
  headers:{apikey:anon,Authorization:`Bearer ${token}`,'Content-Type':'application/json',Prefer:'return=representation'},
  body:JSON.stringify({role:'super_admin'})
});
const forgedText=await forged.text();
if(forged.ok&&forgedText){
  const rows=JSON.parse(forgedText);
  assert.equal(rows.length,0,'Member role escalation unexpectedly changed a profile');
}
const finalProfile=(await restSelect('profiles',`id=eq.${member.id}&select=role,client_id`))[0];
assert.equal(finalProfile.role,'member','Member role was changed by a public request');
assert.equal(finalProfile.client_id,null,'Public member acquired a clinical client link');

console.log('Member boundary PASS: actual login provisioning routes to /account; clinical, client, staff and admin paths/data stay inaccessible.');
