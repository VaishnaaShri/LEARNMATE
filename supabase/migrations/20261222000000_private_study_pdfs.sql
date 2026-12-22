begin;

create table public.study_documents (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    title text not null check (char_length(btrim(title)) between 1 and 200),
    file_name text not null check (char_length(btrim(file_name)) between 1 and 255),
    topic_id text not null check (topic_id in ('ohms-law', 'series-circuits', 'parallel-circuits')),
    size_bytes integer not null check (size_bytes between 1 and 15728640),
    storage_path text generated always as (owner_id::text || '/' || id::text || '.pdf') stored,
    uploaded_at timestamptz not null default now()
);

create index study_documents_owner_uploaded_idx
    on public.study_documents (owner_id, uploaded_at desc);

alter table public.study_documents enable row level security;
revoke all on public.study_documents from anon, authenticated;
grant select, insert, delete on public.study_documents to authenticated;

create policy "Learners can read their own document records"
    on public.study_documents for select to authenticated
    using ((select auth.uid()) = owner_id);

create policy "Learners can create their own document records"
    on public.study_documents for insert to authenticated
    with check ((select auth.uid()) = owner_id);

create policy "Learners can delete their own document records"
    on public.study_documents for delete to authenticated
    using ((select auth.uid()) = owner_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('course-pdfs', 'course-pdfs', false, 15728640, array['application/pdf']);

create policy "Learners can upload to their own PDF folder"
    on storage.objects for insert to authenticated
    with check (
        bucket_id = 'course-pdfs'
        and (storage.foldername(name))[1] = (select auth.uid())::text
    );

create policy "Learners can read their own PDFs"
    on storage.objects for select to authenticated
    using (
        bucket_id = 'course-pdfs'
        and (storage.foldername(name))[1] = (select auth.uid())::text
    );

create policy "Learners can delete their own PDFs"
    on storage.objects for delete to authenticated
    using (
        bucket_id = 'course-pdfs'
        and (storage.foldername(name))[1] = (select auth.uid())::text
    );

commit;
