L=[l.rstrip('\n').split('|') for l in open(__import__('pathlib').Path(__file__).parent/'people.txt') if l.strip()]
N=[l[0] for l in L];print(len(L),"dup",{n for n in N if N.count(n)>1})
for l in L:
    if len(l)!=9:print("fields",len(l),l[0]);continue
    for r in filter(None,l[8].split(',')):
        if r not in N or r==l[0]:print("missing",l[0],r)
from collections import Counter;print(Counter(l[2] for l in L))
