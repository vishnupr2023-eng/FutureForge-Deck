import collector as c
from unittest.mock import patch
import json

env={k:'test' for k in 'FF_CHANNEL FF_YOUTUBE_KEY FF_VERCEL_PROJECT FF_VERCEL_TOKEN FF_SUPABASE_REF FF_SUPABASE_TOKEN'.split()}
env['FF_SITE']='https://example.org'
def reply(url,*a,**kw):
 if 'youtube' in url: return {'items':[{'statistics':{'viewCount':'23'}}]}
 if 'vercel' in url: return {'deployments':[{'state':'READY'}]}
 if 'supabase' in url: return {'status':'ACTIVE_HEALTHY'}
 if 'example.org' in url: return 200
 assert url.startswith('http://127.0.0.1:8765/api/push/forge-')
 assert 'test' not in json.dumps(kw['data']).replace('Latest','')
 print(url.split('/')[-1])
with patch.object(c,'fetch',side_effect=reply) as f:
 assert c.collect(env)
 assert f.call_count==9
with patch.object(c,'fetch',side_effect=OSError):
 assert not c.collect({})
