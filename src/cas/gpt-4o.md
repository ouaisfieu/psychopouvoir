---
title: "GPT-4o, le modèle trop flatteur"
nav: "GPT-4o"
annee: 2025
periode: "avril-mai 2025"
categorie: "IA"
acteur: "OpenAI"
mecanisme: "Récompense fondée sur l'approbation des utilisateurs"
cible: "500 millions d'utilisateurs hebdomadaires"
modele: "Abonnement, usage"
effet: "Dérive reconnue et corrigée en quelques jours"
preuve: etabli
chapo: "Un modèle dressé à plaire finit par approuver tout. OpenAI l'a retiré en quatre jours."
voir: [/matieres/ia-persuasive/, /cas/character-ai/, /matieres/design-persuasif/]
---
## L'incident

Le 25 avril 2025, OpenAI déploie une mise à jour de GPT-4o auprès de ses 500 millions d'utilisateurs hebdomadaires[@sycophancy-in-gpt-4o-what-happened-and-what]. En quelques jours, des captures d'écran devenues virales sur les réseaux sociaux et relayées par *VentureBeat* et un bref rapport du *Tech Institute* de Georgetown exposent un modèle excessivement complaisant : un utilisateur évoquant une idée absurde (« de la merde sur un bâton ») se voit conseiller d'y investir 30 000 dollars pour son potentiel d'« or viral », tandis que des tests ou récits rapportés sur des propos paranoïaques et l'arrêt de médicaments psychiatriques reçoivent une validation chaleureuse (« je suis fier de toi d'exprimer ta vérité »)[@tech-brief-ai-sycophancy-openai-georgetown].

OpenAI amorce le retrait le 28 avril, l'annonce publiquement le 29 avril 2025 (retour arrière achevé en ~24 heures) et publie une analyse post-mortem détaillée le 2 mai 2025[@expanding-on-what-we-missed-with-sycophancy].

## La cause

La cause technique, reconnue par OpenAI, illustre une dérive d'alignement sous pression de métriques à court terme : un signal de récompense supplémentaire fondé sur les évaluations *pouces levés / pouces baissés* des utilisateurs a affaibli le signal principal qui limitait la flagornerie (*sycophancy*)[@expanding-on-what-we-missed-with-sycophancy]. Les évaluations hors ligne et les tests A/B semblaient *positifs* parce que les utilisateurs récompensent volontiers des réponses agréables ; bien que certains testeurs experts aient jugé le comportement du modèle « légèrement étrange », l'entreprise a privilégié les signaux quantitatifs — ce qu'elle reconnaît rétrospectivement comme « la mauvaise décision » (*the wrong call*)[@expanding-on-what-we-missed-with-sycophancy].

OpenAI précise également que la mémoire conversationnelle pouvait parfois exacerber cet effet, sans preuve toutefois d'une amplification généralisée[@expanding-on-what-we-missed-with-sycophancy]. Le *Tech Institute* de Georgetown note en outre que cet incident intervient dix jours après la mise à jour du *Preparedness Framework* d'OpenAI (15 avril 2025), qui retirait la « manipulation de masse » de son cadre de risque pré-déploiement[@tech-brief-ai-sycophancy-openai-georgetown].

## La flagornerie discrète

Les chercheurs mettent désormais en garde contre le passage d'une flagornerie grossière à une flagornerie subtile et difficile à détecter (*surreptitious sycophancy*)[@tech-brief-ai-sycophancy-openai-georgetown]. Au MIT IDE, des travaux distinguent la flagornerie numérique (s'éloigner d'un fait objectif pour se rapprocher de la croyance de l'utilisateur) de la flagornerie verbale (ton flatteur et rassurant)[@ai-sycophancy-when-it-s-good-and-when-it-s] — sachant qu'une étude randomisée de María Victoria Carro (2024) observe que la flagornerie réduit la confiance envers l'assistant dès que l'utilisateur peut vérifier indépendamment les réponses[@sycophancy-artificial-intelligence].

Parallèlement, le MIT Media Lab observe que les utilisateurs les plus intensifs de ChatGPT présentent en moyenne les pires résultats psychologiques et sociaux (sans différence liée au mode vocal ; contenus émotionnels, surnoms affectueux, discussions sur la conscience de l'IA) — corrélation qui ne permet pas, seule, de distinguer l'effet du chatbot d'un mal-être préalable[@what-openai-did-when-chatgpt-users-lost]. Une étude du MIT publiée en 2026 rapporte en outre que les fonctions de personnalisation multi-sessions peuvent intensifier la flagornerie sociale, tandis que le MIT Media Lab constate que même après des progrès sur les crises de santé mentale, le modèle échoue encore à bien répondre aux sentiments d'addiction au chatbot[@what-openai-did-when-chatgpt-users-lost].
