import json, os, tempfile
from unittest.mock import patch, MagicMock
from assistant import layout, ask, PROVIDERS
for invalid in ('[]','["html"]','["command"]','["timer","clock","clock","clock","clock"]'):
    try:
        layout(invalid)
        raise AssertionError
    except ValueError:
        pass
assert len(layout('["timer","media"]')['pages'][0]['widgets'])==2
for provider,(url,key) in PROVIDERS.items():
    fake=MagicMock()
    fake.open.return_value.__enter__.return_value.read.return_value=json.dumps({"choices":[{"message":{"content":"[\"timer\"]"}}],"usage":{"total_tokens":15}}).encode()
    with tempfile.NamedTemporaryFile() as f, patch.dict(os.environ,{key:"test"}), patch("assistant.request.build_opener",return_value=fake):
        f.write(b"\x89PNG\r\n\x1a\n")
        f.flush()
        result,usage=ask(provider,'model','test',f.name,True)
        assert usage['total_tokens']==15
        assert result['pages'][0]['widgets'][0]['type']=='timer'
        req=fake.open.call_args.args[0]
        assert req.full_url==url and b"data:image/png" in req.data
print('Mock providers and layout checks passed')
