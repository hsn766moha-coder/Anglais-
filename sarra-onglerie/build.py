"""Assemble index.html (logo vectoriel + galerie + contrôles)."""
import re,sys
logo=open(sys.argv[1]).read()
inner=re.search(r'<svg[^>]*>(.*)</svg>',logo,re.S).group(1); vb=re.search(r'viewBox="([^"]+)"',logo).group(1)
use=lambda c:f'<svg class="{c}" viewBox="{vb}" aria-hidden="true"><use href="#logo"/></svg>'
sr=re.search(r'<g class="sr">.*?</g>',inner,re.S).group(0)
open('favicon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 -50 640 640"><rect x="-70" y="-50" width="640" height="640" rx="320" fill="#c3c3c3"/><g transform="translate(20 50)">{sr}</g></svg>')
P=[("Blanc laiteux et french","amande moyenne blanc french deux"),("French bordeaux","carree courte bordeaux french tous"),("Chocolat et liseré doré","amande moyenne chocolat lisere deux"),
("Bordeaux et nœuds","amande courte bordeaux noeud deux"),("Chocolat uni","carree courte chocolat uni tous"),("Pois et bordeaux","carree courte bordeaux pois deux"),
("French blanche sur rose","carree moyenne blanc french tous"),("Rouge et paillettes dorées","carree moyenne rouge diagonale deux"),("French naturelle","carree courte blanc french tous")]
poses=''.join(f'<li><button type="button" data-pose="{p}"><img src="img/pose-{i}.webp" width="770" height="{872 if i<7 else 714}" alt="Pose réalisée par Sarra : {n.lower()}" loading="lazy"><span class="cap"><b>{n}</b><span>Je veux la même</span></span></button></li>' for i,(n,p) in enumerate(P,1))
C=[('blanc','Blanc laiteux','#f7f1ee'),('rose','Rose','#e2a3a3'),('rouge','Rouge','#c4121b'),('bordeaux','Bordeaux','#5a0c1b'),('chocolat','Chocolat','#4b2a20')]
inks=''.join(f'<button type="button" data-c="{k}" aria-label="{n}" title="{n}" style="--c:{h}"></button>' for k,n,h in C)
def radios(name,opts,ck): return ''.join(f'<label><input type="radio" name="{name}" value="{v}"{" checked" if v==ck else ""}><span>{t}</span></label>' for v,t in opts)
cols=''.join(f'<label><input type="radio" name="couleur" value="{k}"{" checked" if k=="bordeaux" else ""}><span><i style="--c:{h}"></i>{n}</span></label>' for k,n,h in C)
IG='https://ig.me/m/sarra_onglerie'; SN='https://www.snapchat.com/add/sarraonglerie'
html=f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sarra Onglerie, pose d’ongles et nail art à Dijon</title>
<meta name="description" content="French, couleurs unies, nœuds, pois et liserés dorés : composez votre pose d’ongles et envoyez-la à Sarra, prothésiste ongulaire à Dijon.">
<meta property="og:title" content="Sarra Onglerie, Dijon">
<meta property="og:description" content="Composez votre pose d’ongles et envoyez-la à Sarra.">
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR">
<meta property="og:url" content="https://sarra-onglerie.netlify.app/">
<meta property="og:image" content="https://sarra-onglerie.netlify.app/img/partage.jpg">
<link rel="canonical" href="https://sarra-onglerie.netlify.app/">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<link rel="preload" href="fonts/rufina.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"NailSalon","name":"Sarra Onglerie","url":"https://sarra-onglerie.netlify.app/","image":"https://sarra-onglerie.netlify.app/img/partage.jpg","address":{{"@type":"PostalAddress","addressLocality":"Dijon","addressCountry":"FR"}},"sameAs":["https://www.instagram.com/sarra_onglerie/"]}}</script>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="logo">{inner}</g></defs></svg>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="bar"><a href="#haut" class="logo" aria-label="Sarra Onglerie">{use("mark")}</a>
  <nav aria-label="Navigation principale"><a href="#realisations">Réalisations</a><a href="#reserver">Réserver</a><a class="btn" href="#pose">Composer ma pose</a></nav></header>
<main id="contenu">
<section class="hero" id="haut">
  <div class="photo"><img src="img/satin.webp" srcset="img/satin-960.webp 960w, img/satin.webp 1600w" sizes="(max-width:820px) 100vw, 60vw" width="1600" height="1954" alt="Main manucurée sur un satin doré" fetchpriority="high"><canvas id="vernis" width="1600" height="1954" aria-hidden="true"></canvas>
  <svg id="brush" viewBox="0 0 120 330" aria-hidden="true"><path class="tip" d="M42 262h36l5 38c1 16-10 28-23 28s-24-12-23-28z"/><path d="M53 206h14l9 58H44z" fill="#e9e9e9"/><path d="M50 262h20" stroke="#fff" stroke-width="3"/><path d="M40 10q20-14 40 0l6 190q-26 14-52 0z" fill="#0b0b0b"/><path d="M48 18l-3 176" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/></svg></div>
  <div class="intro"><h1>Vos ongles, peints à la main à Dijon.</h1>
  <p class="lead">Sarra pose, colore et dessine : french, nœuds, pois, liserés dorés.</p>
  <div class="tools"><div id="inks" role="group" aria-label="Couleur du vernis">{inks}</div><p id="ton" aria-live="polite">Touchez une couleur</p></div></div>
</section>
<section class="work" id="realisations">
  <div class="head"><h2>Sorties de sa table.</h2><p>Neuf poses faites par Sarra. Touchez celle qui vous plaît pour partir de ce modèle.</p></div>
  <ul class="poses">{poses}</ul>
  <a class="link" href="https://www.instagram.com/sarra_onglerie/" target="_blank" rel="noopener">Voir toutes les poses sur Instagram</a>
</section>
<section class="pose" id="pose">
  <div class="in">
  <h2>Composez votre pose.</h2>
  <div class="stage"><canvas id="hand" role="img"></canvas></div>
  <form id="form">
    <fieldset><legend>Forme</legend>{radios("forme",[("amande","Amande"),("ovale","Ovale"),("carree","Carrée")],"amande")}</fieldset>
    <fieldset><legend>Longueur</legend>{radios("longueur",[("courte","Courte"),("moyenne","Moyenne"),("longue","Longue")],"moyenne")}</fieldset>
    <fieldset class="wide"><legend>Couleur</legend>{cols}</fieldset>
    <fieldset class="wide"><legend>Motif</legend>{radios("motif",[("uni","Uni"),("french","French"),("lisere","Liseré doré"),("pois","Pois"),("noeud","Nœud"),("diagonale","Diagonale pailletée")],"noeud")}</fieldset>
    <fieldset class="wide" id="place"><legend>Motif posé sur</legend>{radios("place",[("tous","Tous les ongles"),("deux","Deux ongles"),("un","Un seul")],"deux")}</fieldset>
    <label class="f">Jour souhaité<input type="date" id="jour"></label>
    <fieldset><legend>Moment</legend>{radios("moment",[("le matin","Matin"),("l’après-midi","Après-midi"),("en soirée","Soir")],"")}</fieldset>
    <label class="f wide">Une précision ? (facultatif)<input type="text" id="note" maxlength="200" placeholder="Une autre teinte, une photo d’inspiration…"></label>
  </form>
  <aside aria-label="Votre message"><h3>Votre message pour Sarra</h3><p id="msg"></p>
    <a class="btn" data-send href="{IG}" target="_blank" rel="noopener">Copier et ouvrir Instagram</a>
    <a class="link" data-send href="{SN}" target="_blank" rel="noopener">Copier et ouvrir Snapchat</a>
    <p id="status" role="status"></p></aside>
  </div>
  <svg id="drip" aria-hidden="true"><path/></svg>
</section>
<section class="how" id="reserver">
  <h2>Réserver se fait par message.</h2>
  <ol><li><h3>Vous envoyez votre idée</h3><p>Le message composé ici, une photo, ou simplement une envie de couleur.</p></li>
  <li><h3>Sarra vous répond</h3><p>Elle vous confirme le tarif, le créneau et l’adresse à Dijon.</p></li>
  <li><h3>Vous choisissez les finitions</h3><p>Forme, teinte et motif se décident ensemble, au moment de la pose.</p></li></ol>
  <div class="go"><a class="btn" href="{IG}" target="_blank" rel="noopener">Écrire sur Instagram</a><a class="link" href="{SN}" target="_blank" rel="noopener">Ajouter sur Snapchat</a></div>
</section>
</main>
<footer>{use("big")}
  <div class="row"><p>Sarra Onglerie<br>Pose d’ongles et nail art à Dijon</p>
  <ul><li><a href="https://www.instagram.com/sarra_onglerie/" target="_blank" rel="noopener">Instagram : sarra_onglerie</a></li><li><a href="{SN}" target="_blank" rel="noopener">Snapchat : sarraonglerie</a></li></ul>
  <a href="#haut">Retour en haut</a></div></footer>
<script src="js/nails.js" defer></script><script src="js/site.js" defer></script>
</body></html>'''
html=html.replace(", prothésiste ongulaire à Dijon"," à Dijon")
open('index.html','w').write(html)
