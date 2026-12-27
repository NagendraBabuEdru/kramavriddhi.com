"""Builds the Upload Kit page (YouTube + Instagram text for every Short, with copy buttons) from
_social/videos/UPLOAD.md and section 6 of _social/SOCIAL_KIT.md.
Run: python _social/video/upload-kit/build.py  ->  _social/videos/upload-kit.html (publish that file)
Update DEADLINE / CHECK / SKIP / TOPIC and the plan in template.html when Shorts are added or go out of date."""
import json, re, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'videos', 'upload-kit.html')
up = open(os.path.join(ROOT, 'videos', 'UPLOAD.md'), encoding='utf-8').read()
kit = open(os.path.join(ROOT, 'SOCIAL_KIT.md'), encoding='utf-8').read()
kit = kit[kit.index('## 6. Instagram Reels'):]
F = '`' * 3

DEADLINE = {'23': '31 Mar', '28': '31 Dec', '29': '31 Dec', '30': '31 Dec'}
CHECK = {'5'}  # date-sensitive: check the guide before posting
APPROVAL = {'24', '25', '31', '32', '33'}  # waiting for the owner's yes
SKIP = {'27': 'closed 24 Dec', '26': 'camps ended 18 Dec', '10': 'closed 15 Dec', '1': 'old date', '2': 'outdated', '4': 'old date', '6': 'outdated',
        '7': 'old date', '8': 'old date', '14': 'paid 30 Oct',
        '15': 'period ended', '19': 'not confirmed', '22': 'launched, rules changed'}  # don't post
TOPIC = {
    '1': 'Pragati Scholarship', '2': 'PM-KISAN 24th instalment', '3': 'Eligibility checker',
    '4': 'Central Sector Scholarship', '5': 'Thalliki Vandanam phase 2', '6': 'Farmer checklist',
    '7': 'Pragati Scholarship', '8': 'Central Sector Scholarship', '9': 'Sukanya Samriddhi',
    '10': 'PM Fasal Bima (AP Rabi)', '11': 'PM Surya Ghar solar', '12': 'Kisan Credit Card', '13': 'Ujjwala gas subsidy',
    '14': 'PM-KISAN 24th: 30 Oct reported', '15': 'Deepam-2 free cylinder', '16': 'Ayushman Bharat card', '17': 'Atal Pension Yojana',
    '18': 'PM Vidyalaxmi education loan', '19': 'Rajiv Yuva Vikasam (Telangana)', '20': 'Dr NTR Vaidya Seva (AP)',
    '21': 'PM-KISAN + Annadata paid: not received?', '22': 'Indiramma Bima (Telangana, reported)',
    '23': 'Deepam-2 Dec–Mar free cylinder',
    '24': 'Kramavriddhi Learn: free tech skills', '25': 'Kramavriddhi Learn: try a card',
    '26': 'Indiramma Bima: register by 18 Dec (reported)',
    '27': 'AP Auto Driver Sevalo: apply by 24 Dec (reported)', '28': 'Pragati: last date 31 Dec',
    '29': 'Central Sector Scholarship: last date 31 Dec', '30': 'AP paddy insurance: by 31 Dec',
    '31': 'Aadhaar: free child update', '32': 'Aadhaar App: mobile number', '33': 'Aadhaar safety'}

shorts = []
for m in re.finditer(r'^## Short (\d+): (.*?) \(`(.*?)`\)\n(.*?)(?=^## |^# |\Z)', up, re.S | re.M):
    n, name, file, body = m.groups()
    def block(label):
        mm = re.search(r'\*\*' + re.escape(label) + r'\*\*\n' + F + r'\n(.*?)\n' + F, body, re.S)
        return mm.group(1).strip() if mm else ''
    tt = re.search(r'\*\*Telugu title \(translation\):\*\* `(.*?)`', body)
    pl = re.search(r'\*\*Playlists:\*\* (.*)', body)
    rm = re.search(r'\*\*Reel ' + n + r' – .*?\n' + F + r'\n(.*?)\n' + F + r'\nPinned comment: `(.*?)`', kit, re.S)
    assert rm, n
    shorts.append(dict(
        n=int(n), file=file, topic=TOPIC[n], lang='te' if int(n) <= 6 else 'en',
        deadline=DEADLINE.get(n, ''), check=n in CHECK, skip=SKIP.get(n, ''), approval=n in APPROVAL,
        yt=dict(title=block('Title'), te_title=tt.group(1) if tt else '', desc=block('Description'),
                playlists=pl.group(1).strip() if pl else '', pin=block('Pinned comment')),
        ig=dict(caption=rm.group(1).strip(), pin=rm.group(2).strip())))
shorts.sort(key=lambda s: s['n'])
assert len(shorts) == len(TOPIC), (len(shorts), len(TOPIC))

bio = re.search(r'Suggested bio.*?\n' + F + r'\n(.*?)\n' + F, kit, re.S).group(1).strip()
data = json.dumps(dict(shorts=shorts, bio=bio), ensure_ascii=False).replace('</', '<\\/')

page = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
assert page.count('/*DATA*/null') == 1
# Publishing needs a complete document: title, links and styles go in <head>, the rest in <body>.
assert page.count('<div class="wrap">') == 1
head, body = page.split('<div class="wrap">')
page = ('<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
        'body{margin:0}[hidden]{display:none!important}</style>\n'
        + head + '</head>\n<body>\n<div class="wrap">' + body + '</body>\n</html>\n')
page = page.replace('</title>', '</title>\n<meta name="claude:search" content="Upload kit for Kramavriddhi short videos: '
                    'YouTube titles, descriptions and pinned comments plus Instagram captions, with copy buttons, '
                    'a posting plan and posted ticks.">', 1)
open(OUT, 'w', encoding='utf-8', newline='\n').write(page.replace('/*DATA*/null', data))
print('wrote', os.path.relpath(OUT), len(shorts), 'shorts')
