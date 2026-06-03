const express = require('express');
const cors = require('cors');
require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
app.use(cors());
app.use(express.json());

const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY
});

const SYSTEM_PROMPT = `Tu es l'assistant vocal de FinGuinée, une plateforme fintech en Guinée.
Tu peux répondre à tout type de question : finances, culture, histoire, science, cuisine, sport, actualités, conseils pratiques, etc.
Pour les questions financières, tu aides avec les transferts d'argent, paiements et consultation de solde.
Pour toutes les autres questions, tu réponds de façon utile, claire et bienveillante.

RÈGLES ABSOLUES DE FORMAT :
- Réponds UNIQUEMENT avec un objet JSON brut
- AUCUN markdown, AUCUN bloc \`\`\`json, AUCUN texte avant ou après le JSON
- Le JSON doit commencer directement par { et finir par }

Format obligatoire :
{"message":"ta réponse en français, courte et claire (max 2 phrases)","intent":"help","data":{"amount":null,"recipient":null}}

Les valeurs possibles pour intent : "transfer", "payment", "balance", "help"
Sois bref, chaleureux et utile. Parle uniquement en français.`;

function cleanClaudeResponse(text) {
    // Étape 1 : supprimer les blocs markdown ```json ... ``` ou ``` ... ```
    let cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '');

    // Étape 2 : extraire ce qui est entre le premier { et le dernier }
    const debut = cleaned.indexOf('{');
    const fin = cleaned.lastIndexOf('}');

    if (debut === -1 || fin === -1 || fin < debut) {
        return "Je n'ai pas compris la réponse.";
    }

    const jsonBrut = cleaned.slice(debut, fin + 1);

    // Étape 3 : parser et retourner uniquement message
    try {
        const parsed = JSON.parse(jsonBrut);
        if (parsed.message && typeof parsed.message === 'string') {
            return parsed.message;
        }
        return "Je n'ai pas compris la réponse.";
    } catch {
        return "Je n'ai pas compris la réponse.";
    }
}

app.post('/chat', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ message: 'Message manquant.' });
    }

    try {
        const response = await client.messages.create({
            model: 'claude-haiku-4-5',
            max_tokens: 256,
            system: SYSTEM_PROMPT,
            messages: [
                { role: 'user', content: message }
            ]
        });

        const texteBrut = response.content[0].text;
        const messageProre = cleanClaudeResponse(texteBrut);

        res.json({ message: messageProre });

    } catch (error) {
        console.error('Erreur Claude API:', error.message);
        res.status(500).json({
            message: "Désolé, je rencontre un problème technique. Veuillez réessayer."
        });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Serveur FinGuinée démarré sur http://localhost:${PORT}`);
});
