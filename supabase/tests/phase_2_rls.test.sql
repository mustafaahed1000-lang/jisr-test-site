begin;
select plan(8);

insert into auth.users(id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('10000000-0000-4000-8000-000000000001','authenticated','authenticated','phase2-a@example.test','not-a-real-password',now(),'{}','{}',now(),now()),
 ('20000000-0000-4000-8000-000000000002','authenticated','authenticated','phase2-b@example.test','not-a-real-password',now(),'{}','{}',now(),now())
on conflict (id) do nothing;

insert into public.graduate_profiles(user_id,full_name_ar,major)
values ('10000000-0000-4000-8000-000000000001','خريج اختبار أول','هندسة البرمجيات'),
       ('20000000-0000-4000-8000-000000000002','خريج اختبار ثان','المحاسبة')
on conflict (user_id) do update set full_name_ar=excluded.full_name_ar;

insert into public.resumes(id,user_id,title,content)
values ('30000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001','سيرة اختبار','{"summary":"اختبار"}')
on conflict (id) do nothing;
insert into public.resume_versions(id,resume_id,user_id,version_number,content)
values ('40000000-0000-4000-8000-000000000004','30000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001',1,'{"summary":"اختبار"}')
on conflict (id) do nothing;
update public.resumes set current_version_id='40000000-0000-4000-8000-000000000004' where id='30000000-0000-4000-8000-000000000003';

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}',true);

select is((select count(*)::integer from public.graduate_profiles),1,'student sees only their own graduate profile');
select is((select full_name_ar from public.graduate_profiles limit 1),'خريج اختبار أول','student cannot read another profile');
select lives_ok($$ select public.save_graduate_profile(jsonb_build_object('full_name_ar','خريج اختبار أول','major','تخصص محدّث')) $$,'student can edit their own profile through the owner-scoped RPC');
select is((select major from public.graduate_profiles where user_id=auth.uid()),'تخصص محدّث','profile edit was persisted');
select is((select count(*)::integer from public.resumes),1,'student sees only their own resumes');
select throws_ok($$ insert into public.graduate_profiles(user_id,full_name_ar) values ('20000000-0000-4000-8000-000000000002','محاولة') $$,'42501',null,'student cannot insert data for another account');
select throws_ok($$ update public.resume_versions set change_summary='tamper' where id='40000000-0000-4000-8000-000000000004' $$,'42501',null,'resume versions are immutable to clients');
reset role;
select is((select public::text from storage.buckets where id='graduate-resumes'),'false','resume storage bucket is not public');

select * from finish();
rollback;
