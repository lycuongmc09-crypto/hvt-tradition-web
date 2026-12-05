import { createClient } from '@supabase/supabase-js';

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.log('THIẾU KEY: điền VITE_SUPABASE_ANON_KEY vào .env.local');
  process.exit(1);
}

const supabase = createClient(url, key);

const tables = ['threads', 'replies', 'reactions', 'site_content', 'admins'];
for (const table of tables) {
  const { error, count } = await supabase.from(table).select('*', { count: 'exact', head: true });
  if (error) {
    console.log('BẢNG ' + table + ': LỖI — ' + error.message);
  } else {
    console.log('BẢNG ' + table + ': OK (' + (count ?? 0) + ' dòng)');
  }
}

const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
if (bucketError) console.log('STORAGE: LỖI — ' + bucketError.message);
else console.log('STORAGE: ' + (buckets.some((b) => b.name === 'site-images') ? 'có bucket site-images' : 'THIẾU bucket site-images'));
