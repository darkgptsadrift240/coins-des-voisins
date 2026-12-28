import sys
from PIL import Image
n=sys.argv[1:];c=2;w,h=800,450;r=(len(n)+1)//2
o=Image.new('RGB',(w*c,h*r))
for i,a in enumerate(n):o.paste(Image.open(f'/tmp/im/{a}.jpg').convert('RGB').resize((w,h)),((i%c)*w,(i//c)*h))
o.save('/tmp/im/pl.jpg',quality=86)
