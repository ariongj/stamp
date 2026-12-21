"""python shade.py OUT.webp → greyscale fold map of the jersey back; the shop multiplies the live name & number with it"""
import sys, numpy as np
from PIL import Image
from comp import comp, load
im=np.asarray(comp('jersey','back',{1:'#d9d9d9'},d='hd').convert('L')).astype(np.float32); m=load('jersey','back','hd')['cov']>.98
v=np.where(m,np.clip(im/np.percentile(im[m],92),0,1),1); Image.fromarray((v*255+.5).astype('uint8')).save(sys.argv[1],quality=82,method=6)
