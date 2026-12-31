// Une vraie base PostgreSQL en mémoire, avec le vrai schema.sql : les droits essayés ici sont ceux qui seront en ligne.
const { PGlite } = require('@electric-sql/pglite'), fs = require('fs'), path = require('path');
module.exports = async () => {
  const db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls; create schema auth; grant usage on schema auth to anon, authenticated;
    grant usage on schema public to anon, authenticated, service_role;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    alter default privileges in schema public grant all on tables to anon, authenticated;`);
  await db.exec(fs.readFileSync(path.join(__dirname, '../supabase/schema.sql'), 'utf8'));
  // appelle comme le ferait l'API : moi = identifiant du compte, ou null sans connexion
  const comme = (moi, sql, args = []) => db.transaction(async t => {
    await t.query(`select set_config('request.jwt.claim.sub', $1, true)`, [moi || '']); await t.exec(`set local role ${moi ? 'authenticated' : 'anon'}`);
    return (await t.query(sql, args)).rows;
  });
  const rpc = async (moi, f, args = {}) => {
    if (!/^sp_\w+$/.test(f)) throw new Error('fonction inconnue'); const k = Object.keys(args);
    const r = await comme(moi, `select public.${f}(${k.map((x, i) => `${x} => $${i + 1}`).join(', ')}) as r`, k.map(x => args[x]));
    return r[0].r;
  };
  // ce que fait la fonction du serveur, avec sa propre clé
  const serveur = async (f, args) => { const k = Object.keys(args); return db.transaction(async t => { await t.exec('set local role service_role'); return (await t.query(`select public.${f}(${k.map((x, i) => `${x} => $${i + 1}`).join(', ')}) as r`, k.map(x => args[x] && typeof args[x] === 'object' ? JSON.stringify(args[x]) : args[x]))).rows[0].r; }); };
  const compte = async (id, email) => { await db.query('insert into auth.users values ($1, $2) on conflict do nothing', [id, email]); return id; };
  return { db, comme, rpc, serveur, compte };
};
