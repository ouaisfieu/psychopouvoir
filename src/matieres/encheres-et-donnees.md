---
title: "Enchères en temps réel et fuite des données"
nav: Enchères et données
ordre: 2
chapo: "À chaque page chargée, votre profil est mis aux enchères en quelques millisecondes. Le résultat est autant une passoire qu'une machine de précision."
voir: [/matieres/economie-publicitaire/, /matieres/droit-europeen/, /cas/cambridge-analytica/]
---
::: essentiel
- 178 000 milliards de diffusions de données par an aux États-Unis et en Europe, selon l'ICCL (2022).
- Moins de la moitié des dépenses programmatiques suivies par les annonceurs américains atteignent des impressions de qualité.
- Personne ne peut contrôler ce que deviennent les données une fois diffusées, de l'aveu même de la documentation du secteur.
:::

## Le *Real-Time Bidding*

La couche la plus intrusive de cette mécanique est celle des enchères en temps réel (*Real-Time Bidding*, RTB), qui mettent l'attention d'un utilisateur aux enchères en millisecondes à chaque chargement de page ou d'application. Dans son rapport *The Biggest Data Breach* (2022), l'Irish Council for Civil Liberties (ICCL), sous l'impulsion du Dr Johnny Ryan, évalue l'industrie RTB américano-européenne à plus de 117 milliards USD (en 2021) et documente 178 000 milliards (178 T) de diffusions de données personnelles par an[@real-time-bidding-rtb-ad-auctions-iccl] : 107 T par an aux États-Unis (294 milliards par jour, 747 expositions quotidiennes par personne) et 71 T par an en Europe (197 milliards par jour, 376 expositions quotidiennes par personne)[@the-biggest-data-breach-enrique-dans].

En Allemagne, les données d'activité d'un internaute sont diffusées environ une fois par minute (19,6 millions de diffusions Google par minute en ligne)[@the-biggest-data-breach-enrique-dans]. Précision essentielle : ces chiffres comptabilisent des *paquets de données diffusés* aux enchérisseurs potentiels, non des publicités effectivement affichées[@the-biggest-data-breach-enrique-dans].

Une incohérence arithmétique mérite en outre d'être signalée dans le résumé de l'ICCL : celui-ci écrit que les Américains sont exposés « 57 % plus souvent » que les Européens, alors que le ratio direct entre 747 et 376 diffusions quotidiennes individuelles équivaut à +98,7 %, celui des volumes annuels agrégés (107 T / 71 T) à +50,7 %, et celui des volumes quotidiens arrondis (294 / 197) à +49,2 %[@the-biggest-data-breach-enrique-dans].

Ce protocole diffuse sans contrôle technique ce que l'individu consulte — y compris dans des taxonomies sensibles (sexualité, politique, ethnicité) — ainsi que sa géolocalisation réelle[@real-time-bidding-rtb-ad-auctions-iccl]. Google transmet ces données RTB à 1 058 entreprises en Europe et 4 698 aux États-Unis (pour respectivement 42 milliards de diffusions quotidiennes en Europe et 31 milliards aux États-Unis), tandis que Microsoft (Xandr) autorise jusqu'à 1 647 sociétés tierces[@real-time-bidding-rtb-ad-auctions-iccl].

Le rapport documente jusqu'à la revente de flux RTB permettant d'identifier des victimes présumées d'agressions sexuelles[@the-biggest-data-breach-enrique-dans]. La faille structurelle figure dans la documentation même d'IAB Europe (pubvendors.json v1), qui reconnaît qu'« il n'existe aucun moyen technique de limiter la façon dont les données sont utilisées après leur réception » — alors que les fenêtres de consentement TCF (*Transparency and Consent Framework*) couvrent 80 % de l'internet européen[@real-time-bidding-rtb-ad-auctions-iccl].

## La riposte juridique

La riposte juridique engagée par Johnny Ryan (lanceur d'alerte dès 2017, plaignant formel en septembre 2018) a progressivement fissuré ce dispositif[@real-time-bidding-rtb-ad-auctions-iccl]. Le 2 février 2022, 28 autorités européennes de protection des données jugent le système de consentement TCF d'IAB Europe illégal au regard du RGPD, ouvrant une séquence devant la Cour des marchés de Bruxelles (avec renvoi préjudiciel à la CJUE) et un recours contre l'inaction de la DPC irlandaise (mars 2022)[@real-time-bidding-rtb-ad-auctions-iccl]. Aux États-Unis, la FTC ordonne au courtier Mobilewalla de cesser la collecte de données RTB, avant une plainte ICCL/EPIC contre Google (16 janvier 2025) invoquant la nouvelle législation de sécurité nationale sur les données[@real-time-bidding-rtb-ad-auctions-iccl].

En Europe, une décision du 14 mai 2025 confirme que la publicité fondée sur le pistage et le TCF de Google, Microsoft, Amazon ou X n'a pas de base légale, nourrissant ensuite la contestation des bandeaux « Pay or OK » (octobre 2025)[@real-time-bidding-archives-irish-council]. Le 28 septembre 2026, l'ICCL obtient encore un précédent procédural dans l'affaire *ICCL v. Microsoft*, redéfinissant les moyens de défense des géants technologiques face aux actions collectives RGPD à l'échelle de l'UE[@real-time-bidding-archives-irish-council].

## Le rendement réel de la publicité automatisée

L'achat automatisé d'espaces (*programmatic advertising*) constitue la tuyauterie opérationnelle de cette économie. Sur les deux seuls grands marchés couverts par des relevés interprofessionnels primaires, les revenus programmatiques américains atteignent 162,4 milliards USD en 2025 (+20,5 %, soit 27,6 milliards USD de nouvelles dépenses, sur un total internet américain de 294,6 milliards USD, rapport IAB/PwC d'avril 2026)[@programmatic-advertising-statistics-2026].

En Europe (30 marchés nationaux), les dépenses numériques s'élèvent à 131,1 milliards EUR en 2025 (+10,5 % nominal, +9,4 % réel), dont 34,0 milliards EUR en vidéo (+19,6 %, dépassant pour la première fois la moitié du *display*) et 13,3 milliards EUR en *retail media* (+16,7 %) ; la vidéo programmatique y atteint environ 9,8 milliards EUR (+19,8 %) tandis que le *display* programmatique hors vidéo recule de 1,2 % à environ 5,9 milliards EUR (IAB Europe *AdEx Benchmark*, juillet 2026)[@programmatic-advertising-statistics-2026].

Une vigilance statistique rigoureuse s'impose sur les totaux mondiaux fréquemment répétés : aucune source primaire gratuite ne publie de total mondial consolidé vérifiable du marché programmatique[@programmatic-advertising-statistics-2026]. Les chiffres en circulation proviennent de prévisions de cabinets privés ou de blogs sectoriels — 725 milliards USD en 2026 (+18 % contre 614 milliards en 2025) dans une prévision attribuée à eMarketer[@40-programmatic-advertising-statistics-for], 720 milliards USD en 2026 (projection à 1,17 trillion en 2031) selon Mordor Intelligence[@programmatic-advertisement-market-size], ou 890 milliards USD sur le site Renascent Solutions[@the-state-of-programmatic-advertising-in].

De même, les affirmations courantes selon lesquelles « 90 % du *display* mondial » serait programmatique ou « 8,7 % (71 milliards USD) » seraient perdus en fraude ne sont pas traçables vers les sources primaires citées : au Royaume-Uni, l'IAB mesure 78 % du *display* acheté en programmatique au S1 2025, et le consortium TAG mesurait 9,96 % de trafic invalide mixte *avant* filtrage en 2023 pour 979 millions USD de pertes américaines réelles *après* filtrage[@programmatic-advertising-statistics-2026].

Les audits empiriques de l'Association of National Advertisers (ANA) révèlent néanmoins un rendement attentionnel profondément dégradé : seuls 43,3 % (T1 2026) à 45,1 % (T2 2026, via Fiducia) des dépenses programmatiques suivies atteignent des impressions propres ou de qualité, et l'ANA évalue encore à 26,8 milliards USD la valeur média mondiale perdue chaque année en inefficacités (T2 2025)[@programmatic-advertising-statistics-2026]. La visibilité mondiale des publicités mesurée par Integral Ad Science (juillet 2026, sur plus de 300 milliards d'interactions quotidiennes) atteint 67,9 % en *display* et 79,7 % en vidéo[@programmatic-advertising-statistics-2026].

L'arbitrage entre volume bon marché et attention réelle se lit dans le *TrueCPM* publié par l'ANA (T2 2026) : les annonceurs les plus performants paient un CPM nominal plus élevé (7,90 $ contre 6,55 $) mais un *TrueCPM* inférieur (11,94 $ contre 13,80 $)[@programmatic-advertising-statistics-2026-2]. Dans ce contexte, près de 88 % des dépenses suivies par l'ANA transitent désormais par des places de marché privées (PMP, CPM moyen 7,15 $ contre 4,41 $ sur le marché ouvert au T2 2025), tandis que la part médiane consacrée aux sites *made-for-advertising* (MFA) recule à 0,8 % au T2 2025 — tout en grimpant jusqu'à 28,7 % dans le quartile le moins discipliné[@programmatic-advertising-statistics-2026].

L'écosystème évolue parallèlement vers l'exécution agentique (lancement de *Magnite Orchestration* en juin 2026) sous pression concurrentielle, à la suite de la décision de la Commission européenne de mars 2026 visant Google sur l'intermédiation *display* programmatique[@programmatic-advertisement-market-size].

::: nuance
**Ce que cela change pour le concept.** Un système où plus de la moitié de l'argent se perd n'est pas un système de contrôle parfait des esprits. La surveillance est massive et avérée, l'efficacité persuasive l'est beaucoup moins. Les deux constats doivent être tenus ensemble.
:::
