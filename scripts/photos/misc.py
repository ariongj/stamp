import sys; sys.argv=['x','0','1']
exec(open('cuts.py').read().split("if __name__")[0])
os.makedirs('out2/misc',exist_ok=True)
S=np.clip(base('jback')['S'].astype(np.float32),.35,1.08); S=cv2.copyMakeBorder(S,0,0,85,22,cv2.BORDER_REPLICATE)[20:1820]; S=np.clip(np.power(S,1.05)*.97,0,1); S=cv2.resize(S,(800,1000),interpolation=cv2.INTER_AREA)
cv2.imwrite('sh.png',(S*255).astype(np.uint8)); I.open('sh.png').convert('RGB').save('out2/misc/jersey-shade.webp',quality=80,method=6)
