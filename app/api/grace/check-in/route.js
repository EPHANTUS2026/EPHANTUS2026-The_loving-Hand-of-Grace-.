import { NextResponse } from 'next/server';
import { getSession, dbInsert, dbSelect, dbAdminSelect } from '@/lib/supabase-rest';

export async function GET(){
  const session=await getSession();
  if(!session?.profile?.client_id) return NextResponse.json({error:'Authentication required.'},{status:401});
  try{
    const entries=await dbSelect('grace_checkins',`client_id=eq.${encodeURIComponent(session.profile.client_id)}&select=id,mood_score,craving_level,coping_tool,note,created_at&order=created_at.desc&limit=14`,session.token);
    return NextResponse.json({entries:entries||[]});
  }catch(error){
    return NextResponse.json({error:'Your check-ins could not be loaded. Please refresh and try again.'},{status:503});
  }
}

export async function POST(req){
  const session=await getSession();
  if(!session?.profile?.client_id) return NextResponse.json({error:'Authentication required.'},{status:401});
  let body;
  try{body=await req.json();}catch{return NextResponse.json({error:'Please submit a valid check-in.'},{status:400});}
  const mood=Number(body?.mood);const craving=Number(body?.craving);
  const coping=typeof body?.coping==='string'?body.coping.trim():'';
  const note=typeof body?.note==='string'?body.note.trim():'';
  if(!Number.isInteger(mood)||mood<1||mood>5||!Number.isInteger(craving)||craving<0||craving>10||coping.length>160||note.length>2000){
    return NextResponse.json({error:'Please check your answers and try again.'},{status:400});
  }
  try{
    await dbInsert('grace_checkins',{client_id:session.profile.client_id,mood_score:mood,craving_level:craving,coping_tool:coping||null,note:note||null},{admin:false,token:session.token});
  }catch(error){
    return NextResponse.json({error:'We could not save your check-in. Please try again. If this continues, contact the centre.'},{status:503});
  }
  // Best-effort operational event; it must never turn a successfully saved check-in into a failed response.
  try{
    const flows=await dbAdminSelect('workflow_instances',`entity_type=eq.client&entity_id=eq.${encodeURIComponent(session.profile.client_id)}&status=eq.active&select=id&order=updated_at.desc&limit=1`);
    if(flows?.[0]?.id) await dbInsert('workflow_events',{workflow_instance_id:flows[0].id,event_type:'grace_checkin_submitted',source_channel:'client_portal',actor_type:'client',actor_id:session.profile.client_id,summary:'Client completed a Grace check-in',metadata:{mood_score:mood,craving_level:craving,coping_tool:coping||null}});
  }catch{}
  return NextResponse.json({ok:true});
}
