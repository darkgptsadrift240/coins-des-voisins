import json
S=[]
for l in open('/home/claude/nature/survie.txt'):
    l=l.rstrip('\n')
    if not l or l[0]=='#':continue
    if l[0]=='>':S.append([l[2:],[]])
    else:S[-1][1].append(l)
json.dump(S,open('/home/claude/nature/survie.json','w'),ensure_ascii=False);print(len(S),sum(len(s[1]) for s in S))
