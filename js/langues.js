/* Une ligne par phrase : français|anglais|espagnol|allemand|portugais. Traductions à faire relire. */
const PHRASES=`Bonjour|Hello|Hola|Guten Tag|Bom dia
Bonsoir|Good evening|Buenas noches|Guten Abend|Boa noite
Vous êtes chez vous jusqu'au {x}, {h}.|The place is yours until {x}, {h}.|Está en su casa hasta el {x}, {h}.|Die Unterkunft gehört Ihnen bis {x}, {h}.|A casa é sua até {x}, {h}.
Tout ce qu'il faut savoir sur votre logement est ici.|Everything you need to know about your home is here.|Aquí está todo lo que necesita saber sobre su vivienda.|Alles Wissenswerte über Ihre Wohnung finden Sie hier.|Tudo o que precisa de saber sobre a sua casa está aqui.
Bienvenue.|Welcome.|Bienvenido.|Willkommen.|Boas-vindas.
Que cherchez-vous ?|What are you looking for?|¿Qué busca?|Was suchen Sie?|O que procura?
Souvent demandé|Often asked for|Lo más buscado|Häufig gesucht|Mais procurados
Copier|Copy|Copiar|Kopieren|Copiar
Mot de passe copié|Password copied|Contraseña copiada|Passwort kopiert|Palavra-passe copiada
Mot de passe wifi|Wifi password|Contraseña del wifi|WLAN-Passwort|Palavra-passe do wifi
Bon à savoir|Good to know|Información útil|Gut zu wissen|Bom saber
Voir le plan de la maison|See the house plan|Ver el plano de la casa|Hausplan ansehen|Ver a planta da casa
Le jour du départ|On departure day|El día de salida|Am Abreisetag|No dia da partida
Avant de rendre les clés|Before returning the keys|Antes de devolver las llaves|Vor der Schlüsselübergabe|Antes de devolver as chaves
Tout est fait. Merci, et bonne route !|All done. Thank you, and safe travels!|Todo listo. ¡Gracias y buen viaje!|Alles erledigt. Danke und gute Reise!|Está tudo feito. Obrigado e boa viagem!
Signaler un problème|Report a problem|Avisar de un problema|Ein Problem melden|Comunicar um problema
Sans compte ni installation. Cette page se ferme après votre départ.|No account, nothing to install. This page closes after you leave.|Sin cuenta ni instalación. Esta página se cierra después de su salida.|Ohne Konto und Installation. Diese Seite wird nach Ihrer Abreise geschlossen.|Sem conta nem instalação. Esta página fecha depois da sua partida.
Sans compte ni installation. Cette page se ferme à la fin du bail.|No account, nothing to install. This page closes when the lease ends.|Sin cuenta ni instalación. Esta página se cierra al final del contrato.|Ohne Konto und Installation. Diese Seite wird am Ende des Mietvertrags geschlossen.|Sem conta nem instalação. Esta página fecha no fim do contrato.
Me montrer où c'est|Show me where it is|Mostrarme dónde está|Zeigen, wo es ist|Mostrar onde está
Dans quelle pièce ?|Which room?|¿En qué habitación?|In welchem Raum?|Em que divisão?
Que se passe-t-il ?|What is happening?|¿Qué ocurre?|Was ist passiert?|O que se passa?
L'ampoule est grillée|The light bulb has gone|La bombilla está fundida|Die Glühbirne ist kaputt|A lâmpada está fundida
Une fuite ou une panne de courant ? Regardez d'abord les infos du logement.|A leak or a power cut? Check the home information first.|¿Una fuga o un corte de luz? Mire primero la información de la vivienda.|Wasserleck oder Stromausfall? Sehen Sie zuerst in den Infos zur Unterkunft nach.|Uma fuga ou falta de luz? Veja primeiro as informações da casa.
Envoyer|Send|Enviar|Senden|Enviar
Décrivez le problème en deux mots|Describe the problem in a few words|Describa el problema en pocas palabras|Beschreiben Sie das Problem kurz|Descreva o problema em poucas palavras
Le propriétaire est prévenu|The owner has been told|El propietario está avisado|Der Vermieter ist informiert|O proprietário foi avisado
Demande envoyée|Request sent|Solicitud enviada|Anfrage gesendet|Pedido enviado
Voir côté propriétaire|See the owner's side|Ver lado propietario|Vermieterseite ansehen|Ver lado do proprietário
Il n'y est pas|It isn't there|No está ahí|Es ist nicht da|Não está lá
J'ai trouvé|Found it|Encontrado|Gefunden|Encontrei
Revenir au plan|Back to the plan|Volver al plano|Zurück zum Plan|Voltar à planta
Rien de particulier à savoir dans cette pièce.|Nothing special to know in this room.|Nada especial que saber en esta habitación.|In diesem Raum gibt es nichts Besonderes.|Nada de especial a saber nesta divisão.
« {x} » n'est pas encore noté ici. Le propriétaire peut vous répondre, et l'ajouter pour les suivants.|“{x}” isn't listed here yet. The owner can answer you, and add it for the next guests.|«{x}» todavía no figura aquí. El propietario puede responderle y añadirlo para los siguientes.|„{x}“ ist hier noch nicht eingetragen. Der Vermieter kann Ihnen antworten und es für die nächsten Gäste ergänzen.|«{x}» ainda não consta aqui. O proprietário pode responder e acrescentá-lo para os próximos.
Demander au propriétaire|Ask the owner|Preguntar al propietario|Vermieter fragen|Perguntar ao proprietário
Chercher|Search|Buscar|Suchen|Procurar
Accueil|Home|Inicio|Start|Início
Infos du logement|Home information|Información de la vivienda|Infos zur Unterkunft|Informações da casa
Traduit automatiquement|Translated automatically|Traducido automáticamente|Automatisch übersetzt|Traduzido automaticamente
Votre langue|Your language|Su idioma|Ihre Sprache|A sua língua
Wifi|Wifi|Wifi|WLAN|Wifi
Chauffage et eau chaude|Heating and hot water|Calefacción y agua caliente|Heizung und Warmwasser|Aquecimento e água quente
Disjoncteur|Circuit breaker|Cuadro eléctrico|Sicherungen|Disjuntor
Arrivée d'eau|Water shut-off|Llave de paso|Hauptwasserhahn|Torneira de segurança
Poubelles et tri|Rubbish and recycling|Basura y reciclaje|Müll und Recycling|Lixo e reciclagem
Stationnement|Parking|Aparcamiento|Parken|Estacionamento
Urgences|Emergencies|Emergencias|Notfälle|Emergências
Compteurs|Meters|Contadores|Zähler|Contadores
Grenier|Attic|Desván|Dachboden|Sótão
Chambre|Bedroom|Dormitorio|Schlafzimmer|Quarto
Salle de bain|Bathroom|Baño|Bad|Casa de banho
Bureau|Study|Despacho|Arbeitszimmer|Escritório
Salon|Living room|Salón|Wohnzimmer|Sala
Cuisine|Kitchen|Cocina|Küche|Cozinha
Entrée|Hallway|Entrada|Flur|Entrada
Cave|Cellar|Bodega|Keller|Cave
Garage|Garage|Garaje|Garage|Garagem
Chambre bleue|Blue bedroom|Dormitorio azul|Blaues Zimmer|Quarto azul
Cellier|Pantry|Despensa|Vorrat|Despensa
Terrasse|Terrace|Terraza|Terrasse|Terraço
Sèche-cheveux|Hair dryer|Secador de pelo|Haartrockner|Secador de cabelo
Tiroir sous le lavabo|Drawer under the basin|Cajón bajo el lavabo|Schublade unter dem Waschbecken|Gaveta debaixo do lavatório
Fer à repasser|Iron|Plancha|Bügeleisen|Ferro de engomar
Étagère du haut|Top shelf|Estante de arriba|Oberstes Regal|Prateleira de cima
Tableau électrique|Fuse box|Cuadro de luz|Sicherungskasten|Quadro elétrico
Derrière le tableau bleu|Behind the blue painting|Detrás del cuadro azul|Hinter dem blauen Bild|Atrás do quadro azul
Vanne d'eau|Water valve|Llave del agua|Wasserventil|Válvula da água
Au sol, à gauche|On the floor, left side|En el suelo, a la izquierda|Am Boden links|No chão, à esquerda
Appareil à raclette|Raclette grill|Raclette|Raclettegerät|Aparelho de raclette
Placard au-dessus du four|Cupboard above the oven|Armario encima del horno|Schrank über dem Ofen|Armário por cima do forno
Pastilles lave-vaisselle|Dishwasher tablets|Pastillas para lavavajillas|Spülmaschinentabs|Pastilhas da máquina de lavar loiça
Sous l'évier|Under the sink|Debajo del fregadero|Unter der Spüle|Debaixo do lava-loiça
Thermostat|Thermostat|Termostato|Thermostat|Termóstato
À droite de la porte|To the right of the door|A la derecha de la puerta|Rechts neben der Tür|À direita da porta
Jeux de société|Board games|Juegos de mesa|Brettspiele|Jogos de tabuleiro
Coffre bas|Low chest|Baúl bajo|Niedrige Truhe|Baú baixo
Draps et serviettes|Sheets and towels|Sábanas y toallas|Bettwäsche und Handtücher|Lençóis e toalhas
Armoire, étagère du milieu|Wardrobe, middle shelf|Armario, estante central|Schrank, mittleres Fach|Armário, prateleira do meio
Lit bébé|Baby cot|Cuna|Babybett|Berço
Derrière la porte|Behind the door|Detrás de la puerta|Hinter der Tür|Atrás da porta
Barbecue|Barbecue|Barbacoa|Grill|Churrasqueira
Sous la housse|Under the cover|Bajo la funda|Unter der Abdeckung|Debaixo da capa
Bacs de tri|Recycling bins|Cubos de reciclaje|Mülltonnen|Contentores
À gauche en entrant|On the left as you enter|A la izquierda al entrar|Links beim Eintreten|À esquerda ao entrar
Trousse de secours|First aid kit|Botiquín|Verbandskasten|Kit de primeiros socorros
Armoire à glace|Mirror cabinet|Armario con espejo|Spiegelschrank|Armário com espelho
Couettes et oreillers|Duvets and pillows|Edredones y almohadas|Decken und Kissen|Edredões e almofadas
Coffre en bois|Wooden chest|Baúl de madera|Holztruhe|Baú de madeira
Produits d'entretien|Cleaning products|Productos de limpieza|Putzmittel|Produtos de limpeza
Aspirateur|Vacuum cleaner|Aspiradora|Staubsauger|Aspirador
Placard de l'entrée|Hallway cupboard|Armario de la entrada|Flurschrank|Armário da entrada
Au-dessus de la porte|Above the door|Encima de la puerta|Über der Tür|Por cima da porta
Panier en osier|Wicker basket|Cesta de mimbre|Weidenkorb|Cesto de vime
Cafetière|Coffee maker|Cafetera|Kaffeemaschine|Máquina de café
Plan de travail|Worktop|Encimera|Arbeitsplatte|Bancada
Compteur électrique|Electricity meter|Contador de luz|Stromzähler|Contador da luz
Placard technique|Utility cupboard|Armario técnico|Technikschrank|Armário técnico
Compteur d'eau|Water meter|Contador de agua|Wasserzähler|Contador da água
Trappe sous le lavabo|Hatch under the basin|Trampilla bajo el lavabo|Klappe unter dem Waschbecken|Alçapão debaixo do lavatório
Chaudière|Boiler|Caldera|Heizkessel|Caldeira
Placard du fond|End cupboard|Armario del fondo|Hinterer Schrank|Armário do fundo
Double de la cave|Spare cellar key|Copia de la llave de la bodega|Ersatzschlüssel Keller|Chave suplente da cave
Crochet|Hook|Gancho|Haken|Gancho
Pots de peinture|Paint pots|Botes de pintura|Farbdosen|Latas de tinta
Étagère, une couleur par pièce|Shelf, one colour per room|Estante, un color por habitación|Regal, eine Farbe pro Raum|Prateleira, uma cor por divisão
Notice du four|Oven manual|Manual del horno|Anleitung zum Ofen|Manual do forno
Tiroir du haut|Top drawer|Cajón de arriba|Oberste Schublade|Gaveta de cima
Tournez le thermostat du salon vers la droite. 19 °C le jour, 17 °C la nuit. Comptez une heure pour que la maison se réchauffe.|Turn the living room thermostat to the right. 19 °C by day, 17 °C at night. Allow an hour for the house to warm up.|Gire el termostato del salón hacia la derecha. 19 °C de día, 17 °C de noche. La casa tarda una hora en calentarse.|Drehen Sie den Thermostat im Wohnzimmer nach rechts. 19 °C am Tag, 17 °C in der Nacht. Es dauert etwa eine Stunde, bis das Haus warm ist.|Rode o termóstato da sala para a direita. 19 °C de dia, 17 °C à noite. A casa demora uma hora a aquecer.
Si le courant saute, relevez le bouton qui est tombé. S'il retombe, débranchez le dernier appareil utilisé.|If the power goes out, push the dropped switch back up. If it drops again, unplug the last appliance you used.|Si se va la luz, suba el interruptor que ha bajado. Si vuelve a bajar, desenchufe el último aparato usado.|Bei Stromausfall den gefallenen Schalter wieder hochschieben. Fällt er erneut, das zuletzt benutzte Gerät ausstecken.|Se a luz falhar, levante o interruptor que baixou. Se voltar a baixar, desligue o último aparelho usado.
Bac jaune pour les emballages, bac vert pour le reste. Ramassage le mardi matin, bacs dehors la veille au soir. Le verre va au conteneur, place de l'église.|Yellow bin for packaging, green bin for everything else. Collection on Tuesday morning, put the bins out the evening before. Glass goes to the container on the church square.|Cubo amarillo para envases, cubo verde para el resto. Recogida el martes por la mañana, saque los cubos la noche anterior. El vidrio va al contenedor de la plaza de la iglesia.|Gelbe Tonne für Verpackungen, grüne Tonne für den Rest. Abholung am Dienstagmorgen, Tonnen am Vorabend hinausstellen. Glas kommt in den Container am Kirchplatz.|Contentor amarelo para embalagens, verde para o resto. Recolha na terça de manhã, ponha os contentores na rua na véspera. O vidro vai para o vidrão, no largo da igreja.
Urgences : 112. Trousse de secours dans la salle de bain.|Emergencies: 112. First aid kit in the bathroom.|Emergencias: 112. Botiquín en el baño.|Notruf: 112. Verbandskasten im Bad.|Emergências: 112. Kit de primeiros socorros na casa de banho.
Deux places devant le garage. Ne pas se garer devant le portail du voisin.|Two spaces in front of the garage. Please don't park in front of the neighbour's gate.|Dos plazas delante del garaje. No aparque delante de la puerta del vecino.|Zwei Plätze vor der Garage. Bitte nicht vor dem Tor des Nachbarn parken.|Dois lugares em frente à garagem. Não estacione em frente ao portão do vizinho.
Au-dessus de la porte d'entrée. Relevez le bouton tombé.|Above the front door. Push the dropped switch back up.|Encima de la puerta de entrada. Suba el interruptor que ha bajado.|Über der Eingangstür. Den gefallenen Schalter wieder hochschieben.|Por cima da porta de entrada. Levante o interruptor que baixou.
Local à gauche dans la cour, code affiché dans l'entrée.|Bin room on the left in the courtyard, code displayed in the hallway.|Cuarto a la izquierda en el patio, código expuesto en la entrada.|Müllraum links im Hof, der Code hängt im Flur.|Local à esquerda no pátio, código afixado na entrada.
Électricité : placard technique de l'entrée. Eau : trappe sous le lavabo.|Electricity: utility cupboard in the hallway. Water: hatch under the basin.|Luz: armario técnico de la entrada. Agua: trampilla bajo el lavabo.|Strom: Technikschrank im Flur. Wasser: Klappe unter dem Waschbecken.|Luz: armário técnico da entrada. Água: alçapão debaixo do lavatório.
Chaudière dans le placard de la cuisine. L'entretien a lieu chaque automne, vous serez prévenu.|The boiler is in the kitchen cupboard. It is serviced every autumn, you will be told beforehand.|La caldera está en el armario de la cocina. La revisión es cada otoño, se le avisará.|Der Heizkessel steht im Küchenschrank. Er wird jeden Herbst gewartet, Sie werden vorher informiert.|A caldeira está no armário da cozinha. A manutenção é feita todos os outonos, será avisado.
Dans le placard technique, au-dessus du compteur.|In the utility cupboard, above the meter.|En el armario técnico, encima del contador.|Im Technikschrank, über dem Zähler.|No armário técnico, por cima do contador.
Sous le lavabo de la salle de bain, derrière la trappe.|Under the bathroom basin, behind the hatch.|Bajo el lavabo del baño, detrás de la trampilla.|Unter dem Waschbecken im Bad, hinter der Klappe.|Debaixo do lavatório da casa de banho, atrás do alçapão.
Local au rez-de-chaussée. Encombrants sur rendez-vous.|Bin room on the ground floor. Bulky items by appointment.|Cuarto en la planta baja. Muebles y trastos con cita previa.|Müllraum im Erdgeschoss. Sperrmüll nach Terminvereinbarung.|Local no rés do chão. Objetos volumosos por marcação.
Urgences : 112. Une fuite ? Coupez l'eau, puis prévenez-nous depuis cette page.|Emergencies: 112. A leak? Turn off the water, then tell us from this page.|Emergencias: 112. ¿Una fuga? Cierre el agua y avísenos desde esta página.|Notruf: 112. Ein Leck? Wasser abdrehen, dann über diese Seite Bescheid geben.|Emergências: 112. Uma fuga? Feche a água e avise-nos nesta página.
Fermer les volets|Close the shutters|Cerrar las persianas|Fensterläden schließen|Fechar as portadas
Baisser le chauffage à 17 °C|Turn the heating down to 17 °C|Bajar la calefacción a 17 °C|Heizung auf 17 °C stellen|Baixar o aquecimento para 17 °C
Vider le lave-vaisselle|Empty the dishwasher|Vaciar el lavavajillas|Spülmaschine ausräumen|Esvaziar a máquina da loiça
Remettre la clé dans la boîte|Put the key back in the box|Dejar la llave en la caja|Schlüssel in den Kasten zurücklegen|Colocar a chave na caixa
Relever les compteurs ensemble|Read the meters together|Leer los contadores juntos|Zähler gemeinsam ablesen|Ler os contadores em conjunto
Reboucher les trous|Fill the holes in the walls|Tapar los agujeros|Bohrlöcher verschließen|Tapar os buracos
Rendre toutes les clés|Return all the keys|Devolver todas las llaves|Alle Schlüssel zurückgeben|Devolver todas as chaves
Ouvrez l'arrivée de gaz sous la housse|Open the gas valve under the cover|Abra el gas bajo la funda|Gasventil unter der Abdeckung öffnen|Abra o gás debaixo da capa
Appuyez sur le bouton noir en tournant|Press the black button while turning|Pulse el botón negro mientras gira|Schwarzen Knopf drücken und drehen|Carregue no botão preto enquanto roda
Refermez le gaz après usage|Close the gas after use|Cierre el gas después de usarlo|Gas nach Gebrauch schließen|Feche o gás depois de usar
Laissez chauffer 10 minutes|Let it heat up for 10 minutes|Deje calentar 10 minutos|10 Minuten vorheizen|Deixe aquecer 10 minutos
Les poêlons se lavent à la main|Wash the small pans by hand|Las sartencitas se lavan a mano|Pfännchen von Hand spülen|As frigideiras lavam-se à mão
Vérifiez que la pression est entre 1 et 1,5|Check that the pressure is between 1 and 1.5|Compruebe que la presión esté entre 1 y 1,5|Prüfen, ob der Druck zwischen 1 und 1,5 liegt|Verifique se a pressão está entre 1 e 1,5
Si elle est trop basse, ouvrez le robinet bleu quelques secondes|If it is too low, open the blue tap for a few seconds|Si es demasiado baja, abra la llave azul unos segundos|Ist er zu niedrig, den blauen Hahn einige Sekunden öffnen|Se estiver baixa, abra a torneira azul alguns segundos
Vos logements|Your homes|Sus viviendas|Ihre Unterkünfte|As suas casas
Aujourd'hui|Today|Hoy|Heute|Hoje
À venir|Coming up|Próximamente|Demnächst|A seguir
À finir avant {x}|Finish before {x}|Terminar antes de las {x}|Fertig bis {x}|Terminar antes das {x}
Prochaine arrivée {x}|Next arrival {x}|Próxima llegada {x}|Nächste Anreise {x}|Próxima chegada {x}
Commencer|Start|Empezar|Beginnen|Começar
Continuer|Continue|Continuar|Weiter|Continuar
Terminé|Done|Terminado|Fertig|Terminado
{x} sur {y}|{x} of {y}|{x} de {y}|{x} von {y}|{x} de {y}
Tâches par pièce|Tasks by room|Tareas por habitación|Aufgaben nach Raum|Tarefas por divisão
Le logement est prêt|The home is ready|La vivienda está lista|Die Unterkunft ist fertig|A casa está pronta
Il reste {x} tâches|{x} tasks left|Quedan {x} tareas|Noch {x} Aufgaben|Faltam {x} tarefas
C'est noté, le propriétaire est prévenu|Noted, the owner has been told|Anotado, el propietario está avisado|Notiert, der Vermieter ist informiert|Registado, o proprietário foi avisado
Où sont les choses ?|Where are things?|¿Dónde están las cosas?|Wo ist was?|Onde estão as coisas?
Votre accès est personnel. Vous ne voyez ni le nom des locataires ni les objets privés.|This access is personal. You cannot see guests' names or private items.|Su acceso es personal. No ve los nombres de los huéspedes ni los objetos privados.|Dieser Zugang ist persönlich. Namen der Gäste und private Gegenstände sehen Sie nicht.|O seu acesso é pessoal. Não vê o nome dos hóspedes nem os objetos privados.
Personne n'est prévu aujourd'hui.|Nothing planned today.|Nada previsto hoy.|Heute ist nichts geplant.|Nada previsto para hoje.
Changer les draps|Change the sheets|Cambiar las sábanas|Bettwäsche wechseln|Mudar os lençóis
Aérer dix minutes|Air the room for ten minutes|Ventilar diez minutos|Zehn Minuten lüften|Arejar dez minutos
Nettoyer la douche et le lavabo|Clean the shower and basin|Limpiar la ducha y el lavabo|Dusche und Waschbecken putzen|Limpar o duche e o lavatório
Mettre deux serviettes par personne|Leave two towels per person|Poner dos toallas por persona|Zwei Handtücher pro Person bereitlegen|Pôr duas toalhas por pessoa
Remplacer le papier toilette|Replace the toilet paper|Reponer el papel higiénico|Toilettenpapier auffüllen|Repor o papel higiénico
Vider le réfrigérateur|Empty the fridge|Vaciar la nevera|Kühlschrank leeren|Esvaziar o frigorífico
Nettoyer le plan de travail et les plaques|Clean the worktop and hob|Limpiar la encimera y la placa|Arbeitsplatte und Kochfeld putzen|Limpar a bancada e a placa
Sortir les poubelles|Take the rubbish out|Sacar la basura|Müll hinausbringen|Levar o lixo
Passer l'aspirateur|Vacuum|Pasar la aspiradora|Staubsaugen|Aspirar
Vérifier qu'il ne manque aucun jeu|Check that no game is missing|Comprobar que no falte ningún juego|Prüfen, ob alle Spiele da sind|Verificar se não falta nenhum jogo
Laver le sol|Mop the floor|Fregar el suelo|Boden wischen|Lavar o chão
Assiettes et bols|Plates and bowls|Platos y cuencos|Teller und Schüsseln|Pratos e tigelas
Verres et tasses|Glasses and mugs|Vasos y tazas|Gläser und Tassen|Copos e chávenas
Couverts|Cutlery|Cubiertos|Besteck|Talheres
Plats et saladiers|Dishes and salad bowls|Fuentes y ensaladeras|Auflaufformen und Salatschüsseln|Travessas e saladeiras
Café, thé et épices|Coffee, tea and spices|Café, té y especias|Kaffee, Tee und Gewürze|Café, chá e especiarias
Torchons|Tea towels|Paños de cocina|Geschirrtücher|Panos de cozinha
Placard du bas|Lower cupboard|Armario de abajo|Unterschrank|Armário de baixo
Premier tiroir|Top drawer|Primer cajón|Oberste Schublade|Primeira gaveta
Plan de travail|Worktop|Encimera|Arbeitsplatte|Bancada da cozinha
Derrière la porte|Behind the door|Detrás de la puerta|Hinter der Tür|Atrás da porta
Tire-bouchon|Corkscrew|Sacacorchos|Korkenzieher|Saca-rolhas
Sèche-linge|Tumble dryer|Secadora|Wäschetrockner|Máquina de secar roupa
Bouilloire|Kettle|Hervidor|Wasserkocher|Chaleira
Ventilateur|Fan|Ventilador|Ventilator|Ventoinha
Rallonge|Extension lead|Alargador|Verlängerungskabel|Extensão
Parapluie|Umbrella|Paraguas|Regenschirm|Guarda-chuva
Balai|Broom|Escoba|Besen|Vassoura
Voici les informations utiles pour votre intervention.|Here is the information you need for your visit.|Aquí tiene la información útil para su intervención.|Hier finden Sie die Informationen für Ihren Einsatz.|Aqui estão as informações úteis para a sua intervenção.
Votre code à quatre chiffres|Your four-digit code|Su código de cuatro cifras|Ihr vierstelliger Code|O seu código de quatro algarismos
Le propriétaire vous l'a donné avec le lien.|The owner gave it to you with the link.|El propietario se lo dio con el enlace.|Der Vermieter hat ihn Ihnen mit dem Link gegeben.|O proprietário deu-lho com o link.
Ouvrir|Open|Abrir|Öffnen|Abrir
Ce code n'est pas le bon|This code is not correct|Este código no es correcto|Dieser Code ist falsch|Este código não está correto
Trop d'essais. Réessayez dans quinze minutes.|Too many attempts. Try again in fifteen minutes.|Demasiados intentos. Vuelva a intentarlo en quince minutos.|Zu viele Versuche. Bitte in fünfzehn Minuten erneut versuchen.|Demasiadas tentativas. Tente de novo dentro de quinze minutos.
Ce lien n'est plus ouvert|This link is no longer open|Este enlace ya no está abierto|Dieser Link ist nicht mehr aktiv|Este link já não está aberto
Demandez un nouveau lien au propriétaire.|Ask the owner for a new link.|Pida un nuevo enlace al propietario.|Bitten Sie den Vermieter um einen neuen Link.|Peça um novo link ao proprietário.
Pas de réseau. Voici les dernières informations reçues.|No connection. This is the latest information received.|Sin conexión. Esta es la última información recibida.|Keine Verbindung. Das sind die zuletzt empfangenen Informationen.|Sem rede. Estas são as últimas informações recebidas.
Pas de réseau, réessayez dans un instant|No connection, try again in a moment|Sin conexión, vuelva a intentarlo en un momento|Keine Verbindung, bitte gleich noch einmal versuchen|Sem rede, tente de novo daqui a pouco
Réessayer|Try again|Reintentar|Erneut versuchen|Tentar de novo
Traduire avec Google|Translate with Google|Traducir con Google|Mit Google übersetzen|Traduzir com o Google
Vous avez déjà envoyé beaucoup de demandes aujourd'hui|You have already sent many requests today|Ya ha enviado muchas solicitudes hoy|Sie haben heute schon viele Anfragen gesendet|Já enviou muitos pedidos hoje
Enfant|Children|Niños|Kinderzimmer|Crianças
Buanderie|Laundry room|Lavadero|Waschküche|Lavandaria
Dressing|Dressing room|Vestidor|Ankleidezimmer|Closet
Toilettes|Toilet|Aseo|Toilette|Casa de banho
Salle de jeux|Games room|Sala de juegos|Spielzimmer|Sala de jogos
Atelier|Workshop|Taller|Werkstatt|Oficina
Abri de jardin|Garden shed|Cobertizo|Gartenhaus|Abrigo de jardim
Box internet|Internet router|Router de internet|Internetrouter|Router de internet
Extincteur|Fire extinguisher|Extintor|Feuerlöscher|Extintor
Boîte à clés|Key box|Caja de llaves|Schlüsselkasten|Caixa de chaves
Grille-pain|Toaster|Tostadora|Toaster|Torradeira
Micro-ondes|Microwave|Microondas|Mikrowelle|Micro-ondas
Casseroles et poêles|Pots and pans|Ollas y sartenes|Töpfe und Pfannen|Panelas e frigideiras
Chaise haute|High chair|Trona|Hochstuhl|Cadeira alta
Lave-linge|Washing machine|Lavadora|Waschmaschine|Máquina de lavar roupa
Étendoir|Drying rack|Tendedero|Wäscheständer|Estendal
Sacs-poubelle|Bin bags|Bolsas de basura|Müllbeutel|Sacos do lixo
Papier toilette|Toilet paper|Papel higiénico|Toilettenpapier|Papel higiénico
Chauffage d'appoint|Portable heater|Calefactor|Heizlüfter|Aquecedor portátil
Ampoules de rechange|Spare light bulbs|Bombillas de repuesto|Ersatzglühbirnen|Lâmpadas de reserva
Télécommande|Remote control|Mando a distancia|Fernbedienung|Comando
Barrière d'escalier|Stair gate|Barrera de escalera|Treppengitter|Barreira de escada
Livres et guides|Books and guides|Libros y guías|Bücher und Reiseführer|Livros e guias
Parasol|Parasol|Sombrilla|Sonnenschirm|Guarda-sol
Serviettes de plage|Beach towels|Toallas de playa|Strandtücher|Toalhas de praia
Vélos|Bikes|Bicicletas|Fahrräder|Bicicletas
Luges et raquettes|Sledges and snowshoes|Trineos y raquetas de nieve|Schlitten und Schneeschuhe|Trenós e raquetes de neve
Bois de cheminée|Firewood|Leña|Kaminholz|Lenha
Table de nuit|Bedside table|Mesita de noche|Nachttisch|Mesa de cabeceira
Haut de l'armoire|Top of the wardrobe|Parte alta del armario|Oben im Schrank|Parte de cima do armário
Sous le lit|Under the bed|Debajo de la cama|Unter dem Bett|Debaixo da cama
Sous le lavabo|Under the washbasin|Debajo del lavabo|Unter dem Waschbecken|Debaixo do lavatório
Armoire à pharmacie|Medicine cabinet|Botiquín|Medizinschrank|Armário de medicamentos
Panier|Basket|Cesta|Korb|Cesto
Étagère|Shelf|Estante|Regal|Prateleira
Classeur|Binder|Archivador|Ordner|Arquivador
Meuble télé|TV unit|Mueble de la tele|Fernsehschrank|Móvel da televisão
Bibliothèque|Bookcase|Librería|Bücherregal|Estante de livros
Commode|Chest of drawers|Cómoda|Kommode|Cómoda
Placard du haut|Upper cupboard|Armario de arriba|Oberschrank|Armário de cima
Tiroir à bazar|Odds and ends drawer|Cajón de sastre|Krimskramsschublade|Gaveta das miudezas
Vide-poche|Key tray|Vaciabolsillos|Schlüsselschale|Taça das chaves
Meuble à chaussures|Shoe cabinet|Zapatero|Schuhschrank|Sapateira
Porte-manteau|Coat rack|Perchero|Garderobe|Cabide
Étagère du bas|Bottom shelf|Estante de abajo|Unteres Regal|Prateleira de baixo
Casier|Compartment|Casillero|Fach|Compartimento
Bac en plastique|Plastic box|Caja de plástico|Plastikbox|Caixa de plástico
Établi|Workbench|Banco de trabajo|Werkbank|Bancada
Mur à outils|Tool wall|Panel de herramientas|Werkzeugwand|Painel de ferramentas
Au-dessus de la machine|Above the machine|Encima de la máquina|Über der Maschine|Por cima da máquina
Placard|Cupboard|Armario|Schrank|Armário
Coffre à jouets|Toy box|Baúl de juguetes|Spielzeugkiste|Baú dos brinquedos
Carton du fond|Box at the back|Caja del fondo|Karton ganz hinten|Caixa do fundo
Malle|Trunk|Baúl|Truhe|Baú
Sous la fenêtre|Under the window|Debajo de la ventana|Unter dem Fenster|Debaixo da janela
Penderie|Wardrobe rail|Barra del armario|Kleiderstange|Varão do roupeiro
Boîte à chaussures|Shoe box|Caja de zapatos|Schuhkarton|Caixa de sapatos
Petit placard|Small cupboard|Armario pequeño|Kleiner Schrank|Armário pequeno
Sur l'étagère|On the shelf|En el estante|Auf dem Regal|Na prateleira
Étagère à jeux|Games shelf|Estante de los juegos|Spieleregal|Prateleira dos jogos
Coffre|Chest|Baúl|Truhe|Baú
Sous la table|Under the table|Debajo de la mesa|Unter dem Tisch|Debaixo da mesa
Tiroir à vis|Screw drawer|Cajón de los tornillos|Schraubenschublade|Gaveta dos parafusos
Bac à légumes|Vegetable box|Cajón de verduras|Gemüsekiste|Caixa dos legumes
Coffre de jardin|Garden chest|Baúl de jardín|Gartentruhe|Baú de jardim
Jardinière|Planter|Jardinera|Blumenkasten|Floreira
Au fond|At the back|Al fondo|Ganz hinten|Ao fundo
Crochets|Hooks|Ganchos|Haken|Ganchos
Bonjour, voici tout ce qu'il faut savoir sur {y} :|Hello, here is everything you need to know about {y}:|Hola. Aquí tiene todo lo que hay que saber sobre {y}:|Hallo, hier finden Sie alles Wissenswerte zu {y}:|Olá. Aqui está tudo o que precisa de saber sobre {y}:
Bonjour {x}, voici tout ce qu'il faut savoir sur {y} :|Hello {x}, here is everything you need to know about {y}:|Hola, {x}. Aquí tiene todo lo que hay que saber sobre {y}:|Hallo {x}, hier finden Sie alles Wissenswerte zu {y}:|Olá, {x}. Aqui está tudo o que precisa de saber sobre {y}:`;
/* ---- langues : le français est la source, une ligne par phrase ---- */
const LANGUES={fr:['Français','fr-FR'],en:['English','en-GB'],es:['Español','es-ES'],de:['Deutsch','de-DE'],pt:['Português','pt-PT']};
const TR={};PHRASES.split('\n').forEach(l=>{const[f,...r]=l.split('|');if(r.length)TR[f]=r});
let LG='fr';
const t=(s,v)=>{const i=['en','es','de','pt'].indexOf(LG);let r=s;if(i>=0&&TR[s])r=TR[s][i];if(v)for(const k in v)r=r.replace('{'+k+'}',v[k]);return r};
const enFr=q=>{const p=q.trim().toLowerCase();for(const f in TR)if(TR[f].some(x=>x.toLowerCase()===p))return f;return null};
