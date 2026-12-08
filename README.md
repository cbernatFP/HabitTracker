# Hàbits

Prototip d'app per al mòbil per fer el seguiment d'hàbits diaris. És una PWA: una web que s'instal·la a la pantalla d'inici i funciona sense connexió. No té usuaris ni servidor; les dades es desen al navegador.

L'especificació completa és a [`spec.md`](spec.md).

## Què fa

- **Quatre tipus d'hàbit**: Sí/No, Comptador (+1/−1), Llista d'opcions i Fet amb nota.
- **Dia**: targetes amb la icona de cada hàbit i el control per marcar-lo. Es poden marcar dies passats.
- **Setmana**: graella de tots els hàbits amb una anella de progrés setmanal per a cadascun.
- **Detall**: ratxa actual i màxima, % dels últims 30 dies, vista setmanal i calendari mensual.
- **Hàbits**: crear, editar, reordenar, arxivar i esborrar. Cada hàbit té nom, tag, data d'inici, icona i tipus.
- **Dades**: exportar i importar en dos fitxers CSV (hàbits i registres).
- **Aspecte**: terracota sobre marfil, amb botó de mode clar/fosc.

## Fitxers

| Fitxer | Què fa |
|---|---|
| `index.html` | Estructura: vista, barra inferior i full de diàlegs |
| `style.css` | Estils i paleta (clar i fosc) |
| `app.js` | Tota la lògica: pantalles, registres, ratxes, icones i CSV |
| `manifest.json` | Nom, icones i colors per instal·lar-la |
| `sw.js` | Service worker: funcionament sense connexió |
| `icons/` | Icones de l'app |
| `spec.md` | Especificació del prototip |

## Publicar i instal·lar

1. Puja la carpeta a un repo de GitHub amb Pages actiu.
2. Obre l'URL des del mòbil i instal·la-la:
   - **iPhone (Safari):** Comparteix → *Afegeix a la pantalla d'inici*.
   - **Android (Chrome):** menú ⋮ → *Instal·la l'aplicació*.
3. Fes-la servir sempre des de la icona instal·lada. A iPhone, Safari pot esborrar les dades de webs no instal·lades si no s'obren durant uns dies.

**Quan publiquis canvis**, puja `VERSIO` a `sw.js` (p. ex. de `habits-v7` a `habits-v8`). Si no, els mòbils on ja està instal·lada continuaran mostrant la versió antiga.

## Notes

- **Dades**: es desen només en aquell navegador i dispositiu. Exporta de tant en tant com a còpia de seguretat.
- **Exportar**: Chrome pot demanar permís per baixar dos fitxers alhora.
- **Font**: l'app fa servir *Nunito* si està instal·lada; si no, la font arrodonida del sistema. Per incloure-la, posa `Nunito.woff2` (Google Fonts, llicència OFL) a `fonts/`, segueix el comentari de `@font-face` a `style.css` i afegeix el fitxer a la llista `FITXERS` de `sw.js`.
