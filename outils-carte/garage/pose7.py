D='/home/claude/drift/jeu-essai/'
def rep(f,L):
    t=open(D+f,encoding='utf-8').read()
    for a,b in L:
        n=t.count(a);assert n==1,(f,n,a[:110]);t=t.replace(a,b)
    open(D+f,'w',encoding='utf-8').write(t)
rep('chauffeur.js',[(" return{appeler,choisir,aller,"," return{/* la caméra pis l’auto au même endroit, à chaque image : sinon l’auto saute */coller(){if(o&&(e==='roule'||e==='sort')){const p=k.pos();p.x=RX+o.x;p.z=o.z}},appeler,choisir,aller,")])
rep('qualite.js',[("if(img>=prochain||NIVEAUX[niv].om===1){","/* un char qui roule : son ombre suit à chaque image, sinon sa tôle clignote */if(img>=prochain||NIVEAUX[niv].om===1||this.vif?.()){")])
t=open(D+'index.html',encoding='utf-8').read()
a="circ_.maj(dt,la_);";assert t.count(a)==1;t=t.replace(a,a+"chauf_.coller();")
a="window.__j={grand:grand_,";assert t.count(a)==1;t=t.replace(a,"qual.vif=()=>mode==='dehors'&&(chauf_.abord()||char_.actif()&&Math.abs(char_.vitesse())>1.5);\n"+a)
open(D+'index.html','w',encoding='utf-8').write(t)
