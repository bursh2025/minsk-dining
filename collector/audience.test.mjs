import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {followers,collectAudience,mergeAudience} from './audience.mjs';

const day='2026-12-21';
const html=(name,count)=>'<title>Кафе (@'+name+') • Профиль</title><meta name="description" content="'+count+' Followers, 52 Following">';
const wait=async()=>{};
const reading=audience=>({date:day,audience});

test('accept only the expected public profile and its follower label',()=>{
  for(const count of ['9,974','28K','1.6K','17K','14K','2.5K','2.6K','911']){
    assert.equal(followers(html('paul.belarus',count),'paul.belarus'),count);
  }
  assert.equal(followers(html('paul.belarus.ua','10K'),'paul.belarus'),null);
  assert.equal(followers(html('paul.belarus','10K').replace('Followers','Following'),'paul.belarus'),null);
  assert.equal(followers(html('paul.belarus','1.6'),'paul.belarus'),null);
  assert.equal(followers('<title>Threads • Log in</title>','paul.belarus'),null);
});

test('do not retry denied providers or re-read existing profile measurements',async()=>{
  const requested=[];
  const data=await collectAudience({michel:{instagram:'9,974'}},async(url,settings)=>{
    assert.equal(settings.redirect,'manual');
    assert.equal(settings.credentials,'omit');
    requested.push(url);
    if(url.includes('instagram.com'))return new Response('',{status:429});
    if(url.endsWith('michelcafe.minsk'))return new Response(html('michelcafe.minsk','1.6K'));
    return new Response('<title>Threads • Log in</title>');
  },wait);
  assert.deepEqual(requested,[
    'https://www.instagram.com/milanocafe_minsk/',
    'https://www.threads.com/@michelcafe.minsk',
    'https://www.threads.com/@milanocafe_minsk'
  ]);
  assert.deepEqual(data,{michel:{threads:'1.6K'}});
});

test('merge adds only new confirmed numbers; no activity means no new date',()=>{
  const source={[day]:{summary:'test',cards:{paris:{news:3}},audience:{paul:{threads:'2.5K'}}}};
  const next=mergeAudience(source,reading({paul:{threads:'2.4K',instagram:'14K'}}),day);
  assert.deepEqual(next[day].audience.paul,{threads:'2.5K',instagram:'14K'});
  assert.deepEqual(next[day].cards,source[day].cards);
  assert.equal(next[day].summary,'test');
  assert.deepEqual(source[day].audience.paul,{threads:'2.5K'});
  assert.deepEqual(mergeAudience({},reading({}),day),{});
  assert.deepEqual(mergeAudience({},reading({paul:{}}),day),{});
  const data=reading({michel:{threads:'1.6K'}});
  assert.deepEqual(mergeAudience({},data,day),{[day]:{audience:data.audience}});
});

test('reject arbitrary brands, fields, dates, numeric values and text',()=>{
  for(const invalid of [
    {...reading({}),cards:{}}, {...reading({}),date:'2026-12-20'},
    reading({unknown:{threads:'200'}}),reading({paul:{facebook:'15'}}),
    reading({paul:{instagram:15}}),reading({paul:{instagram:'<b>15</b>'}}),
    reading({constructor:{threads:'1K'}}),reading({paul:{threads:null}})
  ])assert.throws(()=>mergeAudience({},invalid,day));
});

test('all audience fields in market.json match the accepted format',()=>{
  const market=JSON.parse(readFileSync('market.json','utf8'));
  for(const [date,{audience}] of Object.entries(market)){
    if(audience)assert.deepEqual(mergeAudience({},{date,audience},date),{[date]:{audience}});
  }
});
