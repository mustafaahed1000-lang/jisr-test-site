-- Phase 2: private graduate data and resume portal.
-- Apply with `supabase db push` after linking a Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  preferred_language text not null default 'ar' check (preferred_language in ('ar','en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.graduate_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  full_name_ar text not null default '',
  full_name_en text not null default '',
  university_number text,
  major text not null default '',
  faculty text not null default '',
  campus text not null default '',
  graduation_year smallint check (graduation_year between 1950 and 2100),
  phone text,
  city text,
  country text default 'فلسطين',
  professional_summary text not null default '',
  desired_job_type text,
  preferred_locations text[] not null default '{}',
  work_mode text check (work_mode in ('remote','onsite','hybrid','any') or work_mode is null),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null default 'سيرتي الذاتية',
  language text not null default 'ar' check (language in ('ar','en')),
  template text not null default 'clean' check (template in ('clean','classic','modern')),
  content jsonb not null default '{}'::jsonb,
  source_storage_path text,
  current_version_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.resume_versions (
  id uuid primary key default gen_random_uuid(),
  resume_id uuid not null,
  user_id uuid not null references public.users(id) on delete cascade,
  version_number integer not null check (version_number > 0),
  title text not null default 'سيرتي الذاتية',
  language text not null default 'ar' check (language in ('ar','en')),
  template text not null default 'clean' check (template in ('clean','classic','modern')),
  content jsonb not null,
  change_summary text not null default 'إنشاء نسخة',
  created_at timestamptz not null default now(),
  foreign key (resume_id, user_id) references public.resumes(id, user_id) on delete cascade,
  unique (resume_id, version_number),
  unique (id, resume_id, user_id)
);

alter table public.resumes drop constraint if exists resumes_current_version_fk;
alter table public.resumes add constraint resumes_current_version_fk
  foreign key (current_version_id, id, user_id)
  references public.resume_versions(id, resume_id, user_id) deferrable initially deferred;

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  institution text not null, degree text, field text, start_date date, end_date date, details text,
  created_at timestamptz not null default now()
);
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  organization text not null, title text not null, employment_type text, location text, start_date date, end_date date,
  is_current boolean not null default false, description text not null default '', created_at timestamptz not null default now()
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  name text not null, description text not null default '', url text, start_date date, end_date date, created_at timestamptz not null default now()
);
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  name text not null, category text not null default 'other', proficiency text, created_at timestamptz not null default now(),
  unique(user_id, name)
);
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  name text not null, issuer text, issued_on date, expires_on date, credential_url text, created_at timestamptz not null default now()
);
create table if not exists public.languages (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  name text not null, proficiency text, created_at timestamptz not null default now(), unique(user_id, name)
);
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  kind text not null check (kind in ('github','linkedin','website','other')), url text not null,
  created_at timestamptz not null default now(), unique(user_id, kind)
);
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key, user_id uuid not null references public.users(id) on delete cascade,
  action text not null, entity_type text not null, entity_id uuid, metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists resumes_user_updated_idx on public.resumes(user_id, updated_at desc);
create index if not exists resume_versions_user_resume_idx on public.resume_versions(user_id, resume_id, version_number desc);
create index if not exists audit_logs_user_created_idx on public.audit_logs(user_id, created_at desc);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at before update on public.users for each row execute function public.set_updated_at();
drop trigger if exists graduate_profiles_set_updated_at on public.graduate_profiles;
create trigger graduate_profiles_set_updated_at before update on public.graduate_profiles for each row execute function public.set_updated_at();
drop trigger if exists resumes_set_updated_at on public.resumes;
create trigger resumes_set_updated_at before update on public.resumes for each row execute function public.set_updated_at();

create or replace function public.on_auth_user_created() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.users(id, email, preferred_language)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'preferred_language', 'ar'))
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.on_auth_user_created();

-- Private bucket. The browser uploads only under its own auth UID directory.
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('graduate-resumes', 'graduate-resumes', false, 10485760,
  array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

alter table public.users enable row level security;
alter table public.graduate_profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.resume_versions enable row level security;
alter table public.education enable row level security;
alter table public.experiences enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.certificates enable row level security;
alter table public.languages enable row level security;
alter table public.social_links enable row level security;
alter table public.audit_logs enable row level security;

do $$ declare t text; owner_col text; begin
  foreach t in array array['users','graduate_profiles','resumes','resume_versions','education','experiences','projects','skills','certificates','languages','social_links','audit_logs'] loop
    owner_col := case when t = 'users' then 'id' else 'user_id' end;
    execute format('drop policy if exists %I on public.%I', t || '_select_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_update_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_delete_own', t);
    execute format('create policy %I on public.%I for select to authenticated using (%I = auth.uid())', t || '_select_own', t, owner_col);
    if t <> 'users' and t <> 'resume_versions' and t <> 'audit_logs' then
      execute format('create policy %I on public.%I for insert to authenticated with check (user_id = auth.uid())', t || '_insert_own', t);
      execute format('create policy %I on public.%I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t || '_update_own', t);
      execute format('create policy %I on public.%I for delete to authenticated using (user_id = auth.uid())', t || '_delete_own', t);
    elsif t = 'resume_versions' or t = 'audit_logs' then
      execute format('create policy %I on public.%I for insert to authenticated with check (user_id = auth.uid())', t || '_insert_own', t);
    end if;
  end loop;
end $$;

-- Profile identity/email are managed by Auth, never client-writable through public.users.
revoke insert, update, delete on public.users from authenticated;
grant select on public.users to authenticated;
grant select on public.graduate_profiles, public.resumes,
  public.education, public.experiences, public.projects, public.skills, public.certificates,
  public.languages, public.social_links to authenticated;
grant select on public.resume_versions, public.audit_logs to authenticated;
grant usage, select on sequence public.audit_logs_id_seq to authenticated;

-- Atomic profile save and normalized child records. Every row is attributed to auth.uid().
create or replace function public.save_graduate_profile(p_profile jsonb, p_education jsonb default '[]',
  p_experiences jsonb default '[]', p_projects jsonb default '[]', p_skills jsonb default '[]',
  p_certificates jsonb default '[]', p_languages jsonb default '[]', p_social_links jsonb default '[]')
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); item jsonb;
begin
  if uid is null then raise exception 'authentication required' using errcode = '28000'; end if;
  insert into public.graduate_profiles(user_id, full_name_ar, full_name_en, university_number, major, faculty, campus,
    graduation_year, phone, city, country, professional_summary, desired_job_type, preferred_locations, work_mode)
  values (uid, coalesce(p_profile->>'full_name_ar',''), coalesce(p_profile->>'full_name_en',''), nullif(p_profile->>'university_number',''),
    coalesce(p_profile->>'major',''), coalesce(p_profile->>'faculty',''), coalesce(p_profile->>'campus',''),
    nullif(p_profile->>'graduation_year','')::smallint, nullif(p_profile->>'phone',''), nullif(p_profile->>'city',''),
    nullif(p_profile->>'country',''), coalesce(p_profile->>'professional_summary',''), nullif(p_profile->>'desired_job_type',''),
    coalesce(array(select jsonb_array_elements_text(coalesce(p_profile->'preferred_locations','[]'::jsonb))), '{}'), nullif(p_profile->>'work_mode',''))
  on conflict (user_id) do update set full_name_ar=excluded.full_name_ar, full_name_en=excluded.full_name_en,
    university_number=excluded.university_number, major=excluded.major, faculty=excluded.faculty, campus=excluded.campus,
    graduation_year=excluded.graduation_year, phone=excluded.phone, city=excluded.city, country=excluded.country,
    professional_summary=excluded.professional_summary, desired_job_type=excluded.desired_job_type,
    preferred_locations=excluded.preferred_locations, work_mode=excluded.work_mode;
  delete from public.education where user_id=uid;
  for item in select value from jsonb_array_elements(coalesce(p_education,'[]')) loop
    insert into public.education(user_id,institution,degree,field,start_date,end_date,details) values
      (uid, item->>'institution',item->>'degree',item->>'field',nullif(item->>'start_date','')::date,nullif(item->>'end_date','')::date,item->>'details');
  end loop;
  delete from public.experiences where user_id=uid;
  for item in select value from jsonb_array_elements(coalesce(p_experiences,'[]')) loop
    insert into public.experiences(user_id,organization,title,employment_type,location,start_date,end_date,is_current,description) values
      (uid,item->>'organization',item->>'title',item->>'employment_type',item->>'location',nullif(item->>'start_date','')::date,
       nullif(item->>'end_date','')::date,coalesce((item->>'is_current')::boolean,false),coalesce(item->>'description',''));
  end loop;
  delete from public.projects where user_id=uid;
  for item in select value from jsonb_array_elements(coalesce(p_projects,'[]')) loop
    insert into public.projects(user_id,name,description,url,start_date,end_date) values
      (uid,item->>'name',coalesce(item->>'description',''),nullif(item->>'url',''),nullif(item->>'start_date','')::date,nullif(item->>'end_date','')::date);
  end loop;
  delete from public.skills where user_id=uid;
  for item in select value from jsonb_array_elements(coalesce(p_skills,'[]')) loop
    insert into public.skills(user_id,name,category,proficiency) values (uid,item->>'name',coalesce(item->>'category','other'),item->>'proficiency');
  end loop;
  delete from public.certificates where user_id=uid;
  for item in select value from jsonb_array_elements(coalesce(p_certificates,'[]')) loop
    insert into public.certificates(user_id,name,issuer,issued_on,expires_on,credential_url) values
      (uid,item->>'name',item->>'issuer',nullif(item->>'issued_on','')::date,nullif(item->>'expires_on','')::date,nullif(item->>'credential_url',''));
  end loop;
  delete from public.languages where user_id=uid;
  for item in select value from jsonb_array_elements(coalesce(p_languages,'[]')) loop
    insert into public.languages(user_id,name,proficiency) values (uid,item->>'name',item->>'proficiency');
  end loop;
  delete from public.social_links where user_id=uid;
  for item in select value from jsonb_array_elements(coalesce(p_social_links,'[]')) loop
    insert into public.social_links(user_id,kind,url) values (uid,item->>'kind',item->>'url');
  end loop;
  insert into public.audit_logs(user_id,action,entity_type,entity_id)
    values(uid,'graduate_profile.saved','graduate_profile',uid);
end $$;

create or replace function public.save_resume(p_resume_id uuid, p_title text, p_language text, p_template text,
  p_content jsonb, p_change_summary text default 'تعديل السيرة', p_source_storage_path text default null) returns public.resumes
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); rid uuid; next_version integer; version_row public.resume_versions; resume_row public.resumes;
begin
  if uid is null then raise exception 'authentication required' using errcode = '28000'; end if;
  if p_language not in ('ar','en') or p_template not in ('clean','classic','modern') then raise exception 'invalid resume options'; end if;
  if p_resume_id is null then
    insert into public.resumes(user_id,title,language,template,content,source_storage_path) values(uid,p_title,p_language,p_template,p_content,p_source_storage_path) returning id into rid;
    next_version := 1;
  else
    rid := p_resume_id;
    perform 1 from public.resumes where id=rid and user_id=uid for update;
    if not found then raise exception 'resume not found' using errcode = 'P0002'; end if;
    select coalesce(max(version_number),0)+1 into next_version from public.resume_versions where resume_id=rid and user_id=uid;
    update public.resumes set title=p_title,language=p_language,template=p_template,content=p_content,
      source_storage_path=coalesce(p_source_storage_path,source_storage_path) where id=rid and user_id=uid;
  end if;
  insert into public.resume_versions(resume_id,user_id,version_number,title,language,template,content,change_summary)
    values(rid,uid,next_version,p_title,p_language,p_template,p_content,coalesce(nullif(p_change_summary,''),'تعديل السيرة')) returning * into version_row;
  update public.resumes set current_version_id=version_row.id where id=rid and user_id=uid returning * into resume_row;
  insert into public.audit_logs(user_id,action,entity_type,entity_id,metadata)
    values(uid,case when next_version=1 then 'resume.created' else 'resume.version_created' end,'resume',rid,jsonb_build_object('version',next_version));
  return resume_row;
end $$;
revoke all on function public.save_graduate_profile(jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb) from public, anon;
revoke all on function public.save_resume(uuid,text,text,text,jsonb,text,text) from public, anon;
grant execute on function public.save_graduate_profile(jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb) to authenticated;
grant execute on function public.save_resume(uuid,text,text,text,jsonb,text,text) to authenticated;

drop policy if exists resume_objects_select_own on storage.objects;
drop policy if exists resume_objects_insert_own on storage.objects;
drop policy if exists resume_objects_update_own on storage.objects;
drop policy if exists resume_objects_delete_own on storage.objects;
create policy resume_objects_select_own on storage.objects for select to authenticated
  using (bucket_id = 'graduate-resumes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy resume_objects_insert_own on storage.objects for insert to authenticated
  with check (bucket_id = 'graduate-resumes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy resume_objects_update_own on storage.objects for update to authenticated
  using (bucket_id = 'graduate-resumes' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'graduate-resumes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy resume_objects_delete_own on storage.objects for delete to authenticated
  using (bucket_id = 'graduate-resumes' and (storage.foldername(name))[1] = auth.uid()::text);
