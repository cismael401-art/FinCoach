# Ativar login e sincronização em nuvem

O FinCoach V2 funciona imediatamente em **Modo Local**. Para ativar e-mail/senha, Google e sincronização entre aparelhos, use um projeto Supabase gratuito.

## 1. Criar o projeto

No Supabase, crie um projeto e copie `Project URL` e `anon public key` em `.env.local`:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
```

Nunca coloque a `service_role key` no frontend.

## 2. Criar a tabela

No SQL Editor do Supabase, execute:

```sql
create table if not exists public.fincoach_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.fincoach_data enable row level security;

create policy "usuário lê os próprios dados"
  on public.fincoach_data for select using (auth.uid() = user_id);
create policy "usuário cria os próprios dados"
  on public.fincoach_data for insert with check (auth.uid() = user_id);
create policy "usuário atualiza os próprios dados"
  on public.fincoach_data for update using (auth.uid() = user_id);
create policy "usuário remove os próprios dados"
  on public.fincoach_data for delete using (auth.uid() = user_id);
```

Em Database → Replication, habilite a tabela `fincoach_data` para que alterações feitas em outro dispositivo sejam refletidas em tempo real.

## 3. Login Google

Em Authentication → Providers → Google, ative o provedor e adicione a URL do app nas URLs autorizadas. O botão do FinCoach usa o fluxo OAuth do Supabase.

## 4. Rodar

```bash
npm install
npm run dev
```

Sem `.env.local`, o login mostra a opção de Modo Local e todos os recursos offline continuam funcionando.
