"""Aggregate quality checks and local usage policies for the private desk."""
from datetime import datetime, timezone, date
from urllib.parse import urlsplit
from collections import Counter
import re


def valid_link(raw):
    try:
        url=urlsplit(raw or '')
        return url.scheme=='https' and bool(url.hostname) and not url.username
    except ValueError:
        return False


def good_date(iso):
    try:
        return date.fromisoformat(iso)
    except (TypeError,ValueError):
        return None


def quality(data,countries):
    history=data['history']
    latest=history[max(history)]
    reports=data['reports']
    items=data['archive']['reports']
    reviewed=data.get('evidence',[])
    flags=[]
    def flag(reason,code,label,ref=''):
        flags.append(dict(reason=reason,code=code if code in countries else '',label=label,ref=ref if valid_link(ref) else ''))
    missing=[]
    observed=0
    for key,s in history.items():
        when=s['date']
        if not good_date(when) or not when.startswith(key) or not valid_link(s['source']):
            flag('source','',key,s['source'])
        for country,pair in s['counts'].items():
            if country not in countries or not isinstance(pair,list) or len(pair)!=2 or not all(type(i)==int for i in pair) or not 0<=pair[1]<=pair[0] or not 0<pair[0]<=2000:
                flag('range',country,when,s['source'])
            elif s is latest:
                observed+=1
    for code in countries:
        if code in latest['counts']:continue
        previous=next((history[k]['date'] for k in sorted(history,reverse=True) if code in history[k]['counts']),None)
        missing.append(dict(code=code,last=previous))
    most_recent=good_date(latest.get('date'))
    if most_recent and (datetime.now(timezone.utc).date()-most_recent).days>90:
        flag('age','',latest['date'],latest['source'])
    refs=Counter(i['url'] for i in items)
    for i in items:
        if not valid_link(i['url']) or not good_date(i.get('date')):
            flag('source',i.get('k'),i.get('title',''),i.get('url'))
        if refs[i['url']]>1:
            flag('duplicate',i.get('k'),i.get('title',''),i['url'])
    for key,r in reports.items():
        code=key.split('-')[0]
        def add(kind):
            flag(kind,code,key,r.get('url'))
        if not valid_link(r.get('url')) or not any(i.get('url')==r['url'] and i.get('k')==code for i in items):add('source')
        if any(not r.get(k,{}).get(l) for k in ('title','summary') for l in ('en','fr')):add('copy')
        if not good_date(r['date']) or not good_date(r['published']) or r['published']<r['date']:add('date')
        w,n=r.get('women'),r.get('total')
        if w is None and n is None: add('absent')
        elif type(w)!=int or type(n)!=int or n<1 or not 0<=w<=n:add('range')
        elif not r.get('passage'):add('passage')
    index={}
    for row in reviewed:
        url=row.get('url')
        code=row.get('country')
        key=(code,row.get('metric'),row.get('date'))
        value=(row.get('women'),row.get('total'))
        if not (valid_link(url) and row.get('passage') and (good_date(row.get('date')) or key[1]=='quota' and not row.get('date'))):
            flag('source',code,key[2],url)
        if key in index and value!=index[key]:
            flag('conflict',code,key[2],url)
        index[key]=value
        if row.get('metric')=='candidates':
            for r in reports.values():
                if url==r['url'] and (value!=(r['women'],r['total']) or key[2]!=r['date']):
                    flag('conflict',code,key[2],url)
    return dict(observed=observed,missing=missing,total=len(countries),flags=flags,
                date=latest['date'],archive=len(items),briefs=len(reports),evidence=len(reviewed))


class Monitor:
    """In-memory session controls. Local processing only, no network fallback."""
    def __init__(self):
        self.enabled=True
        self.limit=25
        self.month=''
        self.used=0
        self.events=[]

    def refresh(self):
        month=datetime.now(timezone.utc).strftime('%Y-%m')
        if month!=self.month:
            self.month=month
            self.used=0

    def configure(self,body):
        enabled,limit=body.get('enabled'),body.get('limit')
        if type(enabled)!=bool or type(limit)!=int or not 0<=limit<=1000:
            raise ValueError('invalid')
        self.enabled,self.limit=enabled,limit
        self.log('controls',0)

    def check(self):
        self.refresh()
        if not self.enabled:raise ValueError('disabled')
        if self.used>=self.limit:raise ValueError('limit')

    def log(self,action,count,**kwargs):
        self.refresh()
        if action=='extract':self.used+=1
        detail={k:v for k,v in kwargs.items() if k in ('approved','corrected','rejected') and type(v)==int}
        if re.fullmatch('[A-Z]{2}',kwargs.get('country') or ''):detail['country']=kwargs['country']
        self.events.insert(0,dict(at=datetime.now(timezone.utc).isoformat(timespec='seconds'),
                                action=action,count=count,**detail))
        self.events=self.events[:200]

    def dashboard(self,data,countries):
        self.refresh()
        return dict(**quality(data,countries),enabled=self.enabled,limit=self.limit,
                    used=self.used,month=self.month,events=self.events)
