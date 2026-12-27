import re,sys
s=open(sys.argv[1]).read()
while"("in s:s=re.sub(r"(\d+)\(([^()]*)\)",lambda m:int(m[1])*m[2],s)
print(end=s)