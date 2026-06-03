// ============================================================
//  ÉLÉMENTS HTML
// ============================================================
const bouton = document.getElementById("btn-micro");
const statut = document.getElementById("statut");
const chat = document.getElementById("chat");

// ============================================================
//  GESTION DES BULLES
// ============================================================
function ajouterMessage(texte, type) {
    const bulle = document.createElement("div");
    bulle.classList.add("bulle", type);
    bulle.textContent = texte;
    chat.appendChild(bulle);
    chat.scrollTop = chat.scrollHeight;
    return bulle;
}

// ============================================================
//  RECONNAISSANCE VOCALE
// ============================================================
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
    ajouterMessage("Navigateur non compatible. Utilisez Chrome.", "bot");
} else {

    const reconnaissance = new SpeechRecognition();
    reconnaissance.lang = "fr-FR";
    reconnaissance.interimResults = false;
    reconnaissance.maxAlternatives = 1;

    bouton.addEventListener("click", function () {
        reconnaissance.start();
        bouton.textContent = "🔴 Écoute...";
        bouton.classList.add("actif");
        statut.textContent = "Écoute...";
    });

    reconnaissance.onend = function () {
        bouton.textContent = "🎤 Parler";
        bouton.classList.remove("actif");
        statut.textContent = "Prêt";
    };

    reconnaissance.onerror = function (event) {
        statut.textContent = "Erreur : " + event.error;
        bouton.textContent = "🎤 Parler";
        bouton.classList.remove("actif");
    };

    reconnaissance.onresult = function (event) {
        const texte = event.results[0][0].transcript;
        ajouterMessage(texte, "user");
        repondre(texte);
    };

    // ============================================================
    //  APPEL AU BACKEND (Claude API)
    // ============================================================
    const API_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
        ? "http://localhost:3000/chat"
        : "/api/chat";

    async function repondre(texte) {
        statut.textContent = "FinGuinée répond...";
        const bulleAttente = ajouterMessage("• • •", "chargement");

        try {
            const reponse = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: texte })
            });

            const data = await reponse.json();

            bulleAttente.remove();
            ajouterMessage(data.message, "bot");
            statut.textContent = "Prêt";
            lireAVoixHaute(data.message);

        } catch (erreur) {
            const msg = "Je n'arrive pas à joindre le serveur. Vérifiez que le backend est démarré.";
            bulleAttente.remove();
            ajouterMessage(msg, "bot");
            statut.textContent = "Erreur de connexion";
            lireAVoixHaute(msg);
        }
    }

    // ============================================================
    //  VOIX (FIX STABLE CHROME)
    // ============================================================
    let voixFR = null;

    function chargerVoix() {
        const voices = speechSynthesis.getVoices();
        voixFR = voices.find(v => v.lang.includes("fr")) || null;
    }

    speechSynthesis.onvoiceschanged = chargerVoix;
    chargerVoix();

    function lireAVoixHaute(texte) {
        const msg = new SpeechSynthesisUtterance(texte);
        msg.lang = "fr-FR";
        msg.rate = 1;
        msg.pitch = 1;
        msg.volume = 1;
        speechSynthesis.cancel();
        const play = () => {
            if (voixFR) msg.voice = voixFR;
            speechSynthesis.speak(msg);
        };
        setTimeout(play, 100);
    }
}
