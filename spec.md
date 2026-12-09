# Hàbits — Especificacions del prototip

Versió del 8 de desembre de 2026.

## 1. Abast i plataforma

- PWA (web instal·lable al mòbil), pensada primer per al mòbil. Funciona sense connexió.
- Sense usuaris ni servidor. Les dades es desen a `localStorage` del navegador, automàticament a cada canvi.
- HTML, CSS i JavaScript sense frameworks. Es publica a GitHub Pages.
- Interfície en català.

## 2. Tipus d'hàbit

| Tipus | Control a la pantalla del dia | Valor desat | Compta com a fet quan… |
|---|---|---|---|
| **Sí/No** | Botó rodó que es marca i es desmarca | `true` | està marcat |
| **Comptador** | Botó **+1** i botó **−1** més petit | enter ≥ 0 | el valor és > 0 |
| **Llista d'opcions** | Botó rodó que obre la llista d'opcions | text de l'opció | hi ha una opció triada |
| **Fet amb nota** | Botó rodó que obre un camp de text | text de la nota | hi ha text |

- **Comptador**: no té objectiu. El botó −1 només apareix si el valor és més gran que 0, i el valor no baixa de 0.
- **Llista d'opcions**: les opcions es defineixen en crear l'hàbit (mínim 2, sense el caràcter `|`). En triar, també es pot desmarcar.
- **Fet amb nota**: el text és obligatori; sense text no es pot marcar. Es pot tornar a obrir per editar la nota o desmarcar-la.
- Llista d'opcions i Fet amb nota es veuen igual que Sí/No: cercle buit si no està fet, cercle ple amb ✓ si està fet. El valor es mostra sota el nom.

## 3. Freqüència

- Tots els hàbits són diaris.
- El model guarda `frequencia: "diari"` per poder afegir-ne d'altres més endavant sense migrar dades.

## 4. Pantalles

La barra inferior té tres pestanyes: **Dia** (inici), **Setmana** i **Hàbits**. El detall d'un hàbit s'obre tocant-ne el nom.

La capçalera és fixa a dalt i sempre mostra el botó **clar/fosc** i el botó **d'ajustos**.

### A. Hàbits (alta i gestió)

- Camps d'un hàbit:
  - **Nom** (obligatori).
  - **Tag**: inicials o nemotècnic de fins a 3 caràcters. Si no s'escriu, es generen les inicials del nom.
  - **Data d'inici**: per defecte avui; no pot ser futura. Des d'aquest dia l'hàbit apareix i es pot marcar.
  - **Icona** opcional: pastilla/medicina, crema, dominades, estiraments, peses, natació, bici, ping-pong o got d'aigua.
  - **Tipus** i, si és una llista, les **opcions**.
- Editar: es poden canviar el nom, el tag, la data d'inici, la icona i les opcions.
  - **El tipus no es pot canviar** un cop creat, perquè els registres antics deixarien de tenir sentit.
  - La data d'inici no pot ser posterior al primer dia amb registres.
  - No es poden treure opcions que ja tenen registres.
- Reordenar amb fletxes amunt/avall. L'ordre és el de la pantalla del dia.
- **Arxivar**: l'hàbit desapareix de les pantalles Dia i Setmana però conserva l'historial. Es pot recuperar.
- **Esborrar**: amb confirmació; s'esborren també tots els seus registres.

### B. Dia

- Capçalera amb el mes i l'any, i botó **Avui** quan no s'està al dia d'avui.
- Tira amb els 7 dies de la setmana (de dilluns a diumenge), amb el dia triat ressaltat i una barra petita de progrés sota cada dia. Tocar un dia hi salta.
- Navegació amb **‹** i **›**, o lliscant el dit cap a l'esquerra o la dreta. Es poden marcar dies passats; no es pot anar més enllà d'avui.
- Sota la tira, la data llarga i el resum: "dimarts 8 de desembre · 3 de 5 fets".
- Cada hàbit és una targeta arrodonida:
  - a l'esquerra, un cercle amb la icona (o el tag, si no en té);
  - al mig, el nom i una línia d'estat ("No fet", "Fet", el número, l'opció triada o la nota);
  - a la dreta, el control del tipus.
- Cada targeta té un de tres colors segons el seu estat:
    - **no fet**: gris (superfície);
    - **a mig fer**: comptador amb valor més gran que 0, en un to intermedi d'accent i amb el cercle de la icona contornejat;
    - **fet**: color d'accent, amb el cercle de la icona ple.
- Només apareixen els hàbits actius amb data d'inici igual o anterior al dia mostrat.

### C. Detall d'un hàbit

- Mètriques: **ratxa actual**, **ratxa màxima** i **% de dies fets** en els últims 30 dies (comptant des de la data d'inici).
- Commutador **Setmana / Mes**:
  - **Setmana** (per defecte): els 7 dies amb el valor de cada dia, navegable per setmanes.
  - **Mes**: calendari mensual navegable per mesos. Cada dia s'acoloreix amb un to de l'accent: ple o buit per a Sí/No, Llista d'opcions i Fet amb nota; per al Comptador, la intensitat segons el valor respecte al màxim del període.
- Tocar un dia mostra el seu valor (o la nota) i un botó per anar a aquell dia a la pantalla Dia.
- Llista dels últims 14 dies amb el valor en text.
- Per a la Llista d'opcions, recompte de cada opció en els últims 30 dies.

### D. Setmana (tots els hàbits)

- Graella amb una fila per hàbit i una columna per dia, de dilluns a diumenge, navegable per setmanes. Botó **Aquesta** per tornar a la setmana actual.
- Abans del nom, una **anella** mostra la proporció de dies fets de la setmana, comptant només els dies ja passats des de la data d'inici de l'hàbit.
- Cada cel·la mostra ✓ (Sí/No, Llista d'opcions i Fet amb nota), el número (Comptador) o un punt si no està fet. Els dies futurs i els anteriors a la data d'inici queden buits.
- Tocar una cel·la obre aquell dia a la pantalla Dia.

### Ajustos

- Nombre d'hàbits i registres desats.
- Exportar, Importar i Esborrar totes les dades (amb confirmació).

## 5. Exportar i importar (CSV)

- **Exportar** baixa dos fitxers, perquè s'obrin bé a Excel o Sheets:
  - `habits-AAAA-MM-DD.csv`: `id, nom, tag, icona, tipus, opcions, ordre, arxivat, creat`. Les opcions van separades per `|`; `arxivat` és `1` o `0`.
  - `registres-AAAA-MM-DD.csv`: `data, habit_id, habit_nom, valor`. La data en format `AAAA-MM-DD`; `habit_nom` és només per llegir-lo. Per a Sí/No el valor és `1`.
- Codificació UTF-8 amb BOM, perquè Excel mostri bé els accents. Separador: coma, amb cometes quan cal.
- **Importar**: es trien els dos fitxers alhora.
  - S'accepta tant la coma com el punt i coma com a separador (Excel en català desa amb `;`).
  - S'accepten també fitxers d'hàbits sense la columna `icona` (versió anterior).
  - Es validen els dos fitxers abans de tocar res. Si hi ha errors, no s'importa res i es mostra quina fila falla.
  - Si tot és correcte, es demana confirmació i **se substitueixen totes les dades** actuals.

## 6. Aspecte

- Senzill, amb **un únic color d'accent (terracota) sobre marfil**, en tons càlids semblants als de la interfície de Claude.
- Font *Nunito* si està disponible; si no, la font arrodonida del sistema.
- Zones tàctils de 44 px com a mínim i text base de 16 px.
- **Mode fosc**: la primera vegada segueix el sistema. El botó clar/fosc el canvia i l'app recorda l'elecció.

| Ús | Clar | Fosc |
|---|---|---|
| Fons | `#FAF9F5` | `#262624` |
| Superfície (targetes) | `#F0EEE6` | `#30302E` |
| Vores i dies buits | `#E3DFD3` | `#45443F` |
| Accent: terracota (fet, botons) | `#D97757` | `#D97757` |
| Text | `#3D3929` | `#F2F0E8` |

## 7. Model de dades

Clau de `localStorage`: `habits.v1`. El tema triat es desa a `habits.tema`.

```
habit = {
  id, nom,
  tag,             // inicials o nemotècnic curt (fins a 3 caràcters)
  icona,           // pastilla | crema | dominades | estiraments | peses | nedar | bici | pingpong | aigua | ""
  tipus: "boolea" | "comptador" | "opcions" | "nota",
  opcions: [],     // només per a "opcions"
  frequencia: "diari",
  ordre, arxivat,
  creat            // data d'inici, "AAAA-MM-DD"
}

registres = {
  "AAAA-MM-DD": { [habitId]: valor }
}
// valor: true | enter > 0 | text de l'opció | text de la nota
// absència de clau = no fet
```

## 8. Fora del prototip

- Recordatoris i notificacions.
- Freqüències no diàries (X cops per setmana, dies concrets).
- Usuaris, sincronització entre dispositius i còpia al núvol.
- Gràfiques avançades i estadístiques globals.
- Fusió de dades en importar.
- Múltiples idiomes.
