import sys,glob; from PIL import Image
d,o,s=sys.argv[1],sys.argv[2],int(sys.argv[3]); pat=sys.argv[4:]; fs=sorted(f for p in pat for f in glob.glob(f'{d}/{p}'))
n=int(2000//s); im=Image.new('RGB',(n*s,-(-len(fs)//n)*s),'white')
for i,f in enumerate(fs): im.paste(Image.open(f).convert('RGB').resize((s,s)),(i%n*s,i//n*s))
im.save(o); print(len(fs),[f.split('/')[-1].replace('-sm.webp','') for f in fs])
