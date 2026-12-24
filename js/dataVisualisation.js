const params = new URLSearchParams(window.location.search);
// save la position du curseur de la page précédente sinon ça fait bizzard
var positionX = params.get("positionX");
var positionY = params.get("positionY");
const curseur = document.querySelector("#curseur");
const transition = document.querySelector(".transition");
const sprite = document.querySelector(".sprite");
const audioGate = document.querySelector("#audio-gate");
const gate = document.querySelector("#gate");
var gateStatue = false;

// Initialise la variable en global pour pouvoir clear l'intervale
var fond;
const couleurIrons = ["#FFE07C", "#7CEBFF", "#77EF96", null];

const casting = document.querySelector("#casting");
const profil = document.querySelector("#profil");
const circuit = document.querySelector("#circuit");
const inventaire = document.querySelector("#inventaire");

// les sections, dans le même ordre que les bouttons du menu
const sections = [casting, profil, circuit];
const bouttons = document.querySelectorAll("#menu>.boutton");
// index du boutton (donc de la section) sélectionné
var vueActive = 0;
var courseListe = [];

const trackA = "M3180 705.5C3180 1095.14 2468.13 1411 1590 1411C711.867 1411 0 1095.14 0 705.5C0 315.863 711.867 0 1590 0C2468.13 0 3180 315.863 3180 705.5Z";
const trackB = "M3180 997.501C3180 1387.14 2672.45 1411 1325.4 1411C-21.6578 1411 0.0210806 912.138 0.0210806 522.501C0.0210806 132.864 -21.6578 0 1325.4 0C2672.45 0 3180 607.864 3180 997.501Z";
const trackC = "M2902.26 306.774C2902.26 755.364 2439.71 1438.5 1092.66 1438.5C-254.399 1438.5 23.763 1019.01 23.763 570.422C456.764 306.773 -254.399 33.9118 1092.66 33.9118C2439.71 33.9118 2902.26 -141.816 2902.26 306.774Z";
const trackD = "M2902.26 428C2902.26 817.637 2439.71 1411 1092.66 1411C-254.399 1411 23.763 1046.64 23.763 657C23.763 267.363 -254.399 0 1092.66 0C2439.71 0 2902.26 38.3631 2902.26 428Z";
const tracks = [trackA, trackB, trackC, trackD];
// le <path> de la piste et celui du masque doivent toujours avoir le même "d"
const piste = document.querySelector("#piste");
const pisteMasque = document.querySelector("#piste-masque");
// formes actuelles (liste de nombres du path) + animation en cours
var nombresPiste = nombresDepuisPath(trackA);
var morphAnim = null;
const MORPH_DUREE = 800;


(function init() {
    spriteSelection();
    spriteAnimation(false);
    // repositionne le curseur à la position de la page précédente
    curseur.style.left = `${positionX}px`;
    curseur.style.top = `${positionY}px`;

    // fait apparaitre le curseur avec style
    curseur.classList.add("fade");

    // active le curseur custom + effet de click
    document.addEventListener("mousemove", cursor)
    // créer des FX de cercle lors des clicks
    document.addEventListener("click", cliquer);


    document.addEventListener("DOMContentLoaded", () => {
        setTimeout(() => {
            spriteAnimation(true);
        }, 2000);
        setTimeout(() => {
            transition.classList.add("remove");
        }, 2500);
        main();
    });
})();

function main() {
    // charge les données de la data
    loadingData();
    creerChoixCircuits();
    bouttonSelection(0);
    gateChange();
    gate.addEventListener("click", gateChange);

    bouttons.forEach((b, i) => {
        b.addEventListener("click", () => bouttonSelection(i));
    });

    document.querySelectorAll("#casting>.grid>.character").forEach(e => {
        e.addEventListener("click", addInventaire)
    });

    document.querySelectorAll("#inventaire>.character").forEach(e => {
        e.addEventListener("click", removeInventaire)
    });
}

///////////////////////////////////////////////////////////////////////

function cursor(event) {
    // MAJ la position du curseur
    positionX = event.pageX || event.changedTouches[0].pageX;
    positionY = event.pageY || event.changedTouches[0].pageY;

    curseur.style.left = positionX + "px";
    curseur.style.top = positionY + "px";
}

function cliquer(event) {
    const cercle = document.createElement("div");

    cercle.classList.add("cercle-clic");

    cercle.style.left = `${positionX}px`;
    cercle.style.top = `${positionY}px`;

    document.body.appendChild(cercle);

    cercle.addEventListener("animationend", () => {
        cercle.remove();
    });
}

function spriteSelection(event) {
    const randomElement = sprites[Math.floor(Math.random() * sprites.length)];
    document.querySelector(".sprite>img").src = "img/UmaSprite/" + randomElement;
}

function spriteAnimation(x) {
    if (x == false) {
        sprite.classList.add("on");
    }
    else {
        sprite.classList.add("start");
        setTimeout(() => { sprite.classList.add("off"); }, 500)
    }
}

function gateChange(event) {
    if (gateStatue == false) {
        fond = setInterval(background, 1000);
        document.querySelector("#gate>img").src = "img/assets/gateClosed.png";
        audio("audioGate", "play", false);
        audio("lobbyMusic", "play", true);
        // repart toujours sur la 1ère section (Casting) avec son boutton sélectionné
        vueActive = 0;
        marquerBoutton(vueActive);
        afficherSection(vueActive);
        inventaire.classList.add("active");
        bouttonDisplay(true);
        gateStatue = true;
    }
    else {
        // Annule l'intervalle
        clearInterval(fond);
        document.querySelector("#gate>img").src = "img/assets/gateOpen.png";
        audio("audioGate", "play", false);
        audio("lobbyMusic", "pause", true);
        // cache toutes les sections + l'inventaire + les bouttons
        // et retire la classe "selectionner" de tous les bouttons
        marquerBoutton(null);
        afficherSection(null);
        inventaire.classList.remove("active");
        bouttonDisplay(false);
        gateStatue = false;
    }
}

function background() {
    // option css aléatioire entre taille et couleur des fers à cheval
    let size = Math.random() * 40 + 50;
    let couleur = couleurIrons[Math.floor(Math.random() * couleurIrons.length)];
    let random = Math.random();

    // création du svg avec les options
    const svg = `<svg class="iron" width="${size}px" height="${size}px" viewBox="0 0 300 302" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
            d="M116.534 44.6477L43.989 0.573064C42.3109 -0.446447 40.139 -0.0736964 38.8784 1.43714C15.2025 29.8127 7.34669 37.152 7.41846 39.3363C7.42805 39.628 7.67485 39.8345 7.90075 40.0174L27.7461 56.0866C29.2768 57.3261 29.6757 59.5008 28.7208 61.229C13.5754 88.6379 1.06875 127.543 0.110676 149.242C-1.15126 177.823 8.05761 233.629 44.3154 264.242C91.785 304.321 119.071 301.766 149.698 301.742C180.342 301.764 207.632 304.34 255.123 264.242C291.381 233.629 300.59 177.824 299.328 149.242C298.37 127.543 285.863 88.6379 270.718 61.2291C269.763 59.5008 270.162 57.3261 271.692 56.0866L291.538 40.0175C291.764 39.8346 292.01 39.628 292.02 39.3363C292.092 37.1521 284.236 29.8127 260.56 1.43718C259.3 -0.0736659 257.128 -0.446417 255.45 0.573094L182.905 44.6477C180.719 45.9757 180.302 49.0087 182.008 50.9209C188.581 58.2893 202.899 75.3829 207.938 89.7423C213.337 105.124 218.616 131.247 214.395 156.742C211.912 171.742 206.42 187.187 189.561 198.742C166.747 214.379 157.96 213.301 150.618 213.244C143.642 213.302 132.687 214.376 109.877 198.742C93.0181 187.187 87.5268 171.742 85.0434 156.742C80.8224 131.247 86.1017 105.124 91.5002 89.7422C96.54 75.3829 110.857 58.2892 117.43 50.9209C119.136 49.0087 118.72 45.9757 116.534 44.6477Z"
            fill="${couleur}" />
    </svg>`;

    // ajout du svg sur la page
    document.body.insertAdjacentHTML("beforeend", svg);

    // récupère le svg qui viens d'être créer
    const iron = document.body.lastElementChild;

    iron.style.position = "absolute";
    iron.style.left = Math.random() * window.innerWidth + "px";
    iron.style.bottom = -128 + "px";

    if (random <= 0.33) {
        iron.style.animation = "iron 10s infinite linear";
    }
    else {
        if (random <= 0.66) {
            iron.style.animation = "iron2 10s infinite linear";
        }
        else {
            iron.style.animation = "iron3 10s infinite linear";
        }
    }

    // le fait disparaitre hors de l'écran pour éviter d'avoir 6700000000 éléments sur la page
    setTimeout(() => {
        iron.remove();
    }, 10000);
}

// fait apparaitre les bouttons avec du délais
function bouttonDisplay(afficher) {
    bouttons.forEach((b, i) => {
        setTimeout(() => {
            // on impose l'état (et pas de toggle) pour éviter les décalages
            b.classList.toggle("active", afficher);
        }, i * 100);
    });
}


// affiche uniquement la section d'index x (null = toutes cachées)
function afficherSection(x) {
    sections.forEach((section, i) => {
        section.classList.toggle("active", i === x);
    });
}

function bouttonSelection(x) {

    vueActive = x;
    marquerBoutton(x);

    // si la porte est ouverte, on change de section tout de suite
    if (gateStatue) {
        afficherSection(x);
    }

    dataVisualisation();
}

// donne la classe "selectionner" au boutton x et la retire aux autres (null = aucun)
function marquerBoutton(x) {
    bouttons.forEach((b, i) => {
        b.classList.toggle("selectionner", i === x);
    });
}

function loadingData() {
    const grid = document.querySelector(".grid");
    var liste = "";

    characterInfo.forEach((e, i) => {
        liste += '<div id="' + e["preferred_url"] + '" class="character" style="background-image: url(' + e["sns_icon"] + ');"></div>'
    });

    grid.innerHTML = liste;
}

function dataVisualisation(event) {
    if (bouttons[0] == true) {

    }

    else {
        if (bouttons[1] == true) {

        } else {
            if (bouttons[2] == true) {

            }

        }
    }
}

function addInventaire(event) {
    // max 8 cheveaux et pas déjà dans la liste
    if ((courseListe.length) <= 13 && !(courseListe.includes(this.id))) {
        courseListe.push(this.id);
        gestionInventaire();
    }
}

function removeInventaire(event) {
    const index = courseListe.indexOf(this.dataset.id);
    if (index !== -1) {
        courseListe.splice(index, 1);
        document.querySelector(`#inventaire>.character:nth-child(${index + 1})`).remove();
    }
}

function gestionInventaire() {
    inventaire.innerHTML = ""; // on vide puis on reconstruit depuis le tableau

    courseListe.forEach(e => {
        const div = document.createElement("div");
        div.classList.add("character");
        div.dataset.id = e;
        div.style.backgroundImage = `url('${characterInfo[idCharacter(e)]["sns_icon"]}')`;
        div.addEventListener("click", removeInventaire);
        inventaire.appendChild(div);
    });
}

// retourne l'index du personnage à partir de l'ID
function idCharacter(x) {
    let index = 0;
    characterInfo.forEach((e, i) => {
        if (e["preferred_url"] == x) {
            index = i;
        }
    })

    return index
}

// fonction pour le son, paramètres => ID html, action (play/pause),loop(true/false), delay
function audio(id, methode, loop) {
    // utilise l'ID comme paramètre
    var a = document.querySelector("#" + id);
    a.loop = loop;
    a.volume = 1
    a.currentTime = 0;
    if (methode == "play") {
        a.play();
    }
    if (methode == "pause") {
        a.pause();
    }
}

// ------------------------------ CIRCUIT / MORPH ------------------------------

// récupère tous les nombres d'un path ("M3180 705.5C..." => [3180, 705.5, ...])
// les 4 tracks ont la même structure (M + 4 C + Z), donc le même nombre de valeurs
function nombresDepuisPath(d) {
    return d.match(/-?\d+\.?\d*/g).map(Number);
}

// reconstruit un path à partir de la liste de nombres
function pathDepuisNombres(n) {
    let d = "M" + n[0] + " " + n[1];
    for (let i = 2; i < n.length; i += 6) {
        d += "C" + n[i] + " " + n[i + 1] + " " + n[i + 2] + " " + n[i + 3] + " " + n[i + 4] + " " + n[i + 5];
    }
    return d + "Z";
}

// crée une miniature cliquable par circuit dans la section #circuit
function creerChoixCircuits() {
    const liste = document.querySelector("#circuit>.liste-circuits");

    tracks.forEach((d, i) => {
        const choix = document.createElement("div");
        choix.classList.add("choix");
        choix.dataset.index = i;
        choix.innerHTML = '<svg viewBox="-300 -200 3500 1800"><path d="' + d + '" fill="none" stroke="#83FE00" stroke-width="170" /></svg>'
            + '<span>Circuit ' + "ABCD"[i] + '</span>';
        liste.appendChild(choix);
    });

    // un seul listener sur la liste (délégation)
    liste.addEventListener("click", event => {
        const choix = event.target.closest(".choix");
        if (choix) {
            morphVersPiste(Number(choix.dataset.index));
        }
    });

    marquerCircuit(0);
}

// met la classe "choisi" sur la miniature x
function marquerCircuit(x) {
    document.querySelectorAll("#circuit .choix").forEach((c, i) => {
        c.classList.toggle("choisi", i === x);
    });
}

// anime la piste de sa forme actuelle vers tracks[index]
function morphVersPiste(index) {
    marquerCircuit(index);

    // repart de la forme actuelle (même si un morph est déjà en cours)
    cancelAnimationFrame(morphAnim);
    const depart = nombresPiste.slice();
    const arrivee = nombresDepuisPath(tracks[index]);
    const debut = performance.now();

    function etape(maintenant) {
        const t = Math.min((maintenant - debut) / MORPH_DUREE, 1);
        // easeInOutCubic
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        nombresPiste = depart.map((v, i) => v + (arrivee[i] - v) * e);

        const d = pathDepuisNombres(nombresPiste);
        piste.setAttribute("d", d);
        pisteMasque.setAttribute("d", d);

        if (t < 1) {
            morphAnim = requestAnimationFrame(etape);
        }
    }

    morphAnim = requestAnimationFrame(etape);
}