"""Local bilingual sentence classifier and constrained numeric span extraction.

Training phrases are generic, hand-written examples. The five source reports are
only read to supply optional practice excerpts. No model or API downloads.
"""
from collections import Counter
import datetime as dt
import json
from math import log
from pathlib import Path
import re
import unicodedata

TRAIN = {
 "candidates": [
    "Parliamentary candidates standing for election to the national assembly",
    "The female candidates running for parliament were nominated on electoral lists",
    "Candidates contested seats in the legislature fielded by political parties",
    "Of all candidates for the lower house, some were women",
    "Femmes candidates aux élections législatives et candidatures féminines",
    "Parmi les candidats aux élections, les candidates se présentent au scrutin",
 ],
 "voters": [
    "Women made up the registered voters on the electoral roll",
    "Of the registered electors, many were women eligible to vote",
    "Registered voters enrolled on the voter register",
    "Électrices et électeurs inscrits sur les listes électorales",
    "Parmi les personnes inscrites sur le registre électoral",
 ],
 "seats": [
    "Women currently hold seats in the parliament and the national assembly",
    "Women held parliamentary seats before the election in the outgoing assembly",
    "Female members of parliament occupied seats in the lower house",
    "Les femmes occupaient les sièges de la chambre basse",
    "Les femmes détiennent des sièges au parlement sortant",
 ],
 "elected": [
    "Women were elected to the national assembly in the election",
    "Women won seats in the incoming parliament",
    "Newly elected female deputies secured seats following the latest elections",
    "Femmes élues à l'assemblée nationale au terme du scrutin",
    "Les femmes ont remporté des sièges aux élections législatives",
 ],
 "quota": [
    "A law requires a quota for women on candidate lists",
    "The party quota mandates a minimum percentage of women",
    "No mandatory gender quotas were adopted in the legislation",
    "La loi impose la parité et un quota sur les listes électorales",
    "Le code électoral établit des quotas de femmes candidates",
 ],
 "other": [
    "Other challenges to women's political participation remain",
    "The party won a majority and formed a coalition",
    "Ministers were appointed to cabinet",
    "The report was published with the financial support of partners",
    "Les dirigeants ont annoncé un nouveau programme pour la jeunesse",
    "La présidence et les ministres ont formé le gouvernement",
 ]
}


def norm(text):
    return ''.join(ch for ch in unicodedata.normalize('NFD',text.lower())
                   if not unicodedata.combining(ch))


def tokens(text):
    return re.findall(r'[a-z]{4,}',norm(text))


# Train once. Laplace smoothing stops one rare word from excluding a class.
_COUNTS = {k:Counter(tokens(' '.join(v))) for k,v in TRAIN.items()}
_VOCAB = set().union(*_COUNTS.values())
_WEIGHTS = {k:{w:log((v[w]+1)/(sum(v.values())+len(_VOCAB)))
               for w in _VOCAB} for k,v in _COUNTS.items()}


def classify(text):
    terms = [w for w in tokens(text) if w in _VOCAB]
    return sorted(_WEIGHTS,key=lambda k:sum(_WEIGHTS[k][w] for w in terms),reverse=True)


MONTHS = {}
for names in ['january february march april may june july august september october november december',
              'janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre']:
    MONTHS.update({m:i for i,m in enumerate(names.split(),1)})
MONTH = '|'.join(MONTHS)
DATE = re.compile(r'\b(?:(\d{4})-(\d\d)-(\d\d)|(\d{1,2})(?:st|nd|rd|th|er)? ('+MONTH+r') (\d{4})|('+MONTH+r') (\d{1,2}),? (\d{4}))\b')
EVENT = re.compile(r'\b(?:elect(?:ed|ions?)?|polls?|polling|legislatives|scrutin|vote|voted)\b')
# Groups retain the exact original sentence. A bare percent is never a count.
NUM = re.compile(r"(?<![\d.,])(?:\d{1,3}(?:[,\u00a0\u202f ]\d{3})+|\d+)(?!\d|[.,]\d|\s*(?:%|percent|per cent|pour cent))")
METRICS = {
 'voters':r'\b(?:registered (?:voters|electors)|electoral (?:roll|register)|electeurs inscrits|electrices inscrites|inscrits|inscrites)\b',
 'seats':r'\b(?:seats?|members of parliament|mps|sieges?|deputes?)\b',
 'elected':r'\b(?:newly elected|were elected|women elected|won|winning|secured|elues?|remporte)\b',
 'candidates':r'\b(?:candidat\w*|nominees)\b',
 'quota':r'\b(?:quotas?|parite|reserved seats|sieges reserves)\b',
}
FEMALE = re.compile(r'\b(?:women|woman|female|femmes?|feminin\w*|electrices|elues|candidates? feminines)\b')
SPLIT = re.compile(r'(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ0-9])|\n\s*\n|(?<=\.)\s*(?=[A-ZÀ-ÖØ-Þ])')


def iso_date(text):
    m=DATE.search(text)
    if not m:return ''
    a,b,c,d,e,f,g,h,i=m.groups()
    try:
        if a:return dt.date(int(a),int(b),int(c)).isoformat()
        return dt.date(int(f or i),MONTHS[e or g],int(d or h)).isoformat()
    except (KeyError, ValueError):
        return ''


def count_pair(s):
    matches=[]
    for hit in NUM.finditer(s):
        num=int(re.sub(r'\D','',hit[0])) if len(hit[0])<=15 else -1
        if num<0 or num>99999999:continue
        # Filter dates and election years, while preserving counts like "2,032".
        if re.fullmatch(r'(?:19|20)\d\d',hit[0]) and re.search(r'(?:\b(?:in|of|en|de|for|the|since|from|avant|apres) |^)$',s[:hit.start()]):continue
        if re.match(r'\s+(?:men|male|hommes)\b',s[hit.end():]):continue
        matches.append((num,hit.start(),hit.end()))
    if len(matches)<2:return None
    if re.search(r'\b(?:act|decree|law|proclamation|loi|decret)\b.{0,40}\b\d+\s*/\s*\d{4}\b',s):return None
    # Explicit "x of y", "x sur y", "x out of y" in the same clause.
    for (w,a,b),(n,c,d) in zip(matches,matches[1:]):
        if 0<=w<=n and n and re.fullmatch(r'.{0,38}?\b(?:of|sur|parmi)(?: the| les| un total de)?\s+|\s*/\s*',s[b:c]):
            if re.search(r'\b(?:male|hommes|party|parti)\b',s[b:c]):continue
            return w,n
    if len(matches)!=2:return None
    (a,sa,ea),(b,sb,eb)=matches
    after=s[eb:eb+48]
    if a>=b and a and (re.search(r'\b(?:women|female|femmes?|electrices|elues?)\b',after)
                        or re.search(r'\b(?:dont|of whom|including)\s*$',s[ea:sb])):
        return b,a
    if a<=b and b and FEMALE.search(s[ea:sb]) and re.search(r'\b(?:total|parmi|sur|out of|among)\b',s[ea:sb]):
        return a,b
    return None


def election_day(s):
    """Limit dates to a nearby voting event. Do not use a later event in the story."""
    date=DATE.search(s)
    if not date or not EVENT.search(s):
        return False
    if re.search(r'\b(?:as of|published|report|publie|rapport|previously scheduled|results|resultats)\b',s):
        return False
    verbs=r'\b(?:held|took place|went to the polls|cast their ballots|gathered to elect|voters elected|citizens elected|voted|sont tenues|a eu lieu|se sont rendus|a organise|ont vote|organisees)\b'
    for vote in re.finditer(verbs,s):
        if max(date.start()-vote.end(),vote.start()-date.end())>72:
            continue
        if re.match(r'(?:held|a organise) (?:its |the |a |des |les |son )?(?:presidential (?:elections?|polls?)|elections? presidentielles?)\b(?! (?:and|et|et les) )',s[vote.start():]):
            continue
        return True
    return False


def extract(text):
    """Find suggestions only. Empty dates require explicit review in the desk."""
    if not isinstance(text,str) or len(text)>500000:raise ValueError('invalid')
    out=[]
    seen=set()
    for number,page in enumerate(text.split('\f'),1):
        for original in SPLIT.split(page):
            original=original.strip()
            if not original or len(original)>900:continue
            s=' '.join(norm(original).split())
            stamp=iso_date(s)
            def emit(metric,pair=(None,None)):
                w,n=pair
                key=(metric,w,n,stamp if metric!='quota' else original)
                if key in seen:return
                seen.add(key)
                out.append(dict(metric=metric,women=w,total=n,date=stamp,
                                passage=original,page=number))
            if stamp and election_day(s):
                emit('election_date')
            possible={k for k,pattern in METRICS.items() if re.search(pattern,s)}
            if not possible:continue
            if 'quota' in possible:
                # A call for reform or an advocacy goal is not by itself a quota rule.
                if re.search(r'\b(?:law|laws|act|requires?|reserv\w+|mandat\w+|minimum|adopted|legislated|electoral code|must|increased|stipulates|introduced|lists|loi|impose|institue|code electoral|legislati\w+|listes|prevue?s?)\b',s):
                    emit('quota')
                continue
            if not FEMALE.search(s):continue
            if re.search(r'\b(?:presidential candidates?|candidats? a la presidence|minister\w*|ministre\w*|cabinet)\b',s):continue
            if re.search(r'\b(?:upper house|upper chamber|senate|senat|chambre haute|regional level|municipal|local council|niveau regional)\b',s):continue
            if 'elected' in possible and 'candidates' not in possible and 'voters' not in possible:
                possible.discard('seats')
            elif 'elected' in possible and not re.search(r'\b(?:women won|women were elected|femmes elues)\b',s):
                possible.discard('elected')
            if re.search(r'\b(?:candidat\w* (?:vying|standing|running)|candidates? for)\b',s):
                possible.discard('seats')
            label=next((k for k in classify(s) if k in possible),None)
            if not label:continue
            pair=count_pair(DATE.sub(' ',s))
            if pair and (label not in ('seats','elected') or pair[1]<=2000):
                emit(label,pair)
    return out


def examples():
    reports=json.loads((Path(__file__).resolve().parent.parent/'src/data/reports.json').read_text(encoding='utf-8'))
    return {k:r['passage'] for k,r in reports.items() if r.get('passage')}
