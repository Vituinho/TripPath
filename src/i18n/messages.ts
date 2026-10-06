import type { Locale } from "./locale";

const ptBR: Record<string, string> = {
  "Skip to content": "Pular para o conteúdo",
  "Main navigation": "Navegação principal",
  Explore: "Explorar",
  "By budget": "Por orçamento",
  Routes: "Roteiros",
  "Plan a trip": "Planejar viagem",
  "My trips": "Minhas viagens",
  "Start planning": "Começar a planejar",
  "Select language": "Selecionar idioma",
  "Toggle color theme": "Alternar tema de cores",
  "Your profile": "Seu perfil",
  "Your space": "Seu espaço",
  "TripPath home": "Página inicial do TripPath",
  "Open navigation": "Abrir navegação",
  "Close navigation": "Fechar navegação",
  "A space for your next escape": "Um espaço para sua próxima viagem",
  "Your drafts are saved on this device. Account sign-in will arrive with live booking integrations.":
    "Seus rascunhos ficam salvos neste dispositivo. O acesso à conta chegará com as integrações de reservas.",
  "View my trips →": "Ver minhas viagens →",
  "A little planning. A world of possibilities.":
    "Um pouco de planejamento. Um mundo de possibilidades.",
  "Image credits": "Créditos das imagens",
  "Made for the journey · {year}": "Feito para a viagem · {year}",
  "TripPath — Your trip. Your path. Your budget.":
    "TripPath — Sua viagem. Seu caminho. Seu orçamento.",
  "Discover global destinations for every budget, with a clear route, instant cost estimates, and room for the unexpected.":
    "Descubra destinos pelo mundo para todos os orçamentos, com roteiros claros, estimativas de custo e espaço para o inesperado.",
  "TripPath is getting ready.": "O TripPath está sendo preparado.",
  "The database is connected, but the destination catalog has not been seeded yet. Run npm run db:seed, then reload this page.":
    "O banco de dados está conectado, mas o catálogo de destinos ainda não foi carregado. Execute npm run db:seed e atualize esta página.",
  "Development catalog · PostgreSQL unavailable. Set DATABASE_URL and run migrations and seed.":
    "Catálogo de desenvolvimento · PostgreSQL indisponível. Configure DATABASE_URL e execute as migrações e a carga inicial.",
  "GO SOMEWHERE": "VÁ PARA ALGUM LUGAR",
  "Plan smarter. Travel further.": "Planeje melhor. Vá mais longe.",
  "Your trip. Your path. Your budget.":
    "Sua viagem. Seu caminho. Seu orçamento.",
  "Find your next destination": "Encontre seu próximo destino",
  "Explore the world": "Explore o mundo",
  "Build your trip": "Monte sua viagem",
  "Get started": "Começar",
  "Compare trips": "Comparar viagens",
  "Destination image credits": "Créditos das imagens dos destinos",
  "IMAGE SOURCES": "FONTES DAS IMAGENS",
  "TripPath city photography comes from Wikimedia Commons. Each entry lists the source file, creator, and license for that destination.":
    "As fotos das cidades do TripPath vêm do Wikimedia Commons. Cada item informa o arquivo de origem, o autor e a licença da imagem.",
  "View {city}, {country}": "Ver {city}, {country}",
  "Photo by {author}": "Foto de {author}",
  "creator not listed": "autor não informado",
  "Source file ↗": "Arquivo de origem ↗",
  "Image details will appear after the catalog is seeded.":
    "Os detalhes da imagem aparecerão após carregar o catálogo.",
  "days suggested": "dias sugeridos",
  "Local currency": "Moeda local",
  "planning estimates": "estimativas de planejamento",
  "Plan my {city} trip ↗": "Planejar viagem para {city} ↗",
  "OVERALL TRIP ESTIMATE": "ESTIMATIVA TOTAL DA VIAGEM",
  "days · {travelers} travelers · {style} · from {origin}":
    "dias · {travelers} viajantes · {style} · saindo de {origin}",
  "Change my budget & preferences →": "Alterar orçamento e preferências →",
  "Make it your kind of stay.": "Faça a viagem do seu jeito.",
  "Leave room for these moments.": "Reserve espaço para estes momentos.",
  "Daily ground estimate": "Estimativa diária em terra",
  "Free admission": "Entrada gratuita",
  days: "dias",
  countries: "países",
  country: "país",
  "Budget estimate": "Estimativa econômica",
  "days recommended": "dias recomendados",
  "Find your way to": "ENCONTRE SEU CAMINHO ATÉ",
  "Your trip is ready to take shape.":
    "Sua viagem está pronta para ganhar forma.",
  "Compare route ideas, budgets, and travel styles.":
    "Compare ideias de roteiros, orçamentos e estilos de viagem.",
  "Image sources": "Fontes das imagens",
  "LESS GUESSWORK. MORE GETTING THERE.": "MENOS DÚVIDAS. MAIS CAMINHO.",
  "Your trip.": "Sua viagem.",
  "Your path.": "Seu caminho.",
  "Your budget.": "Seu orçamento.",
  "That trip you keep thinking about?":
    "Aquela viagem que não sai da sua cabeça?",
  "Let’s turn it into a plan that feels like you.":
    "Vamos transformar essa ideia em um plano com a sua cara.",
  "Build a trip for me": "Monte uma viagem para mim",
  "Build my own trip": "Vou montar minha viagem",
  "One journey. Every detail connected.": "Uma viagem. Cada detalhe conectado.",
  "Real possibilities. Clear estimates. Your decisions.":
    "Possibilidades reais. Estimativas claras. Suas escolhas.",
  "that stays with you.": "que fica na memória.",
  "A little Spanish sunshine": "Um pouco de sol espanhol",
  "days · 3 cities · a thousand possibilities":
    "dias · 3 cidades · mil possibilidades",
  "{days} days · 3 cities · a thousand possibilities":
    "{days} dias · 3 cidades · mil possibilidades",
  "Your kind of trip": "A sua viagem",
  "Estimated total": "Total estimado",
  "under budget": "abaixo do orçamento",
  "Built around a {amount} budget": "Com orçamento de {amount}",
  "Make it yours": "Deixe do seu jeito",
  "Know your costs as you go": "Acompanhe seus custos",
  "One trip, multiple countries": "Uma viagem, vários países",
  "Change anything, anytime": "Mude o que quiser, quando quiser",
  "No booking commitment": "Sem compromisso de reserva",
  "A PLACE TO START": "UM BOM COMEÇO",
  "Where’s calling you?": "Qual destino está chamando?",
  "Pick a place. We’ll help you connect the dots.":
    "Escolha um lugar. A gente ajuda a ligar os pontos.",
  "Explore all destinations": "Explore todos os destinos",
  "GOOD ROUTES. GREAT STORIES.": "BONS ROTEIROS. GRANDES HISTÓRIAS.",
  "A few paths worth taking.": "Alguns caminhos que valem a viagem.",
  "A starting point for your next “remember when”.":
    "Um começo para a próxima história que você vai contar.",
  "Find your route": "Encontre seu roteiro",
  "Illustrative travel estimates in your display currency. Flights included. Your final choices shape the total.":
    "Estimativas ilustrativas na moeda escolhida, com voos incluídos. Suas escolhas definem o total.",
  "FROM SOMEDAY TO LET’S GO": "DO “UM DIA” AO “VAMOS”",
  "A great trip starts": "Uma grande viagem começa",
  "with a clear path.": "com um caminho claro.",
  "No twenty open tabs. No mystery total.":
    "Sem vinte abas abertas. Sem total misterioso.",
  "Just a plan that grows with your ideas.":
    "Só um plano que cresce com as suas ideias.",
  "Let’s get you somewhere": "Vamos tirar essa viagem do papel",
  "Start with your kind of trip": "Comece pelo seu estilo de viagem",
  "Tell us your budget and interests, or choose your own destinations.":
    "Conte seu orçamento e seus interesses ou escolha seus próprios destinos.",
  "Make the little decisions": "Escolha cada detalhe",
  "Add a city, stay another day, find that must-see spot. See every cost change.":
    "Inclua uma cidade, fique mais um dia, escolha o lugar imperdível. Veja cada custo mudar.",
  "Leave with a plan, not a guess": "Saia com um plano, não um palpite",
  "Fine-tune your budget and save a daily itinerary you can come back to.":
    "Ajuste seu orçamento e salve um roteiro diário para consultar depois.",
  "THE WORLD ISN’T GOING TO EXPLORE ITSELF":
    "O MUNDO NÃO VAI SE EXPLORAR SOZINHO",
  "Your next chapter starts here.": "Seu próximo capítulo começa aqui.",
  "Pick a direction. We’ll figure out the details together.":
    "Escolha um rumo. A gente planeja os detalhes com você.",
  "Plan my next trip": "Planejar minha próxima viagem",
  "THE WORLD IS OPEN": "O MUNDO ESTÁ ABERTO",
  "Explore by region.": "Explore por região.",
  "Start close to home, or follow a whole new horizon.":
    "Comece por perto ou siga um horizonte novo.",
  "Explore the world ↗": "Explore o mundo ↗",
  "A CLEAR STARTING POINT": "UM BOM PONTO DE PARTIDA",
  "How far can your budget take you?":
    "Até onde seu orçamento pode levar você?",
  "Tell us your starting point. Discover your possibilities.":
    "Diga de onde você vai sair e descubra suas possibilidades.",
  "Find trips ↗": "Encontrar viagens ↗",
  "Estimated ranges, including flights. Your choices shape the final cost.":
    "Faixas estimadas, incluindo voos. Suas escolhas definem o custo final.",
  "For under {amount}": "Por menos de {amount}",
  "Explore by budget": "Explore por orçamento",
  "Overall cost levels, with suggested styles and trip lengths to explore each range. Price is a planning constraint, never a quality ranking.":
    "Faixas de custo total com estilos e durações sugeridos. Preço ajuda no planejamento, não mede a qualidade da viagem.",
  "Travel for less · affordable picks":
    "Viaje gastando menos · destinos em conta",
  "BIG MEMORIES, SMALLER TOTALS": "GRANDES MEMÓRIAS, MENOR CUSTO",
  "Cheap international trips": "Viagens internacionais econômicas",
  "YOUR NEXT CHAPTER, ACROSS A BORDER":
    "SEU PRÓXIMO CAPÍTULO, ALÉM DA FRONTEIRA",
  "Premium journeys": "Viagens premium",
  "ROOM FOR SOMETHING SPECIAL": "ESPAÇO PARA ALGO ESPECIAL",
  "Find more paths ↗": "Encontrar mais caminhos ↗",
  "Illustrative ranges for {days} days, one traveler, {style}, from São Paulo. Recalculate for your origin and plans.":
    "Faixas ilustrativas para {days} dias, uma pessoa, estilo {style}, saindo de São Paulo. Recalcule para sua origem e seus planos.",
  "FIND YOUR WAY TO": "ENCONTRE SEU CAMINHO ATÉ",
  "From {amount} / day": "A partir de {amount} / dia",
  "{days} days recommended": "{days} dias recomendados",
  "/ day · Budget estimate": "/ dia · estimativa econômica",
  "Built around a": "Com orçamento de",
  budget: "orçamento",
  "For under": "Por menos de",
  "One city, more time to explore": "Uma cidade, mais tempo para explorar",
  "Estimated total · {count} traveler": "Total estimado · {count} viajante",
  "Estimated total · {count} travelers": "Total estimado · {count} viajantes",
  "Suggested:": "Sugerido:",
  "Find your next chapter": "Encontre seu próximo capítulo",
  "Places for “{query}”": "Lugares para “{query}”",
  "destinations · estimates for {days} days, {travelers} traveler, {style}, from {origin}":
    "destinos · estimativas para {days} dias, {travelers} viajante, {style}, saindo de {origin}",
  "Price levels use the full estimated trip cost. Daily ranges exclude arrival and return flights. Estimates include an allowance for attractions and regional travel. Prices are stored in BRL and shown in your display currency.":
    "As faixas consideram o custo estimado total. Os valores diários não incluem voos. As estimativas reservam parte do orçamento para atrações e transporte regional. Os preços são armazenados em BRL e exibidos na moeda escolhida.",
  "A different path might fit.": "Outro caminho pode funcionar melhor.",
  "Try a shorter stay, another origin, a wider budget, or fewer filters.":
    "Tente uma estadia mais curta, outra origem, um orçamento maior ou menos filtros.",
  "Countries to explore": "Países para explorar",
  "Routes with these places": "Roteiros com estes destinos",
};

const es: Record<string, string> = {
  "Skip to content": "Saltar al contenido",
  "Main navigation": "Navegación principal",
  Explore: "Explorar",
  "By budget": "Por presupuesto",
  Routes: "Rutas",
  "Plan a trip": "Planear viaje",
  "My trips": "Mis viajes",
  "Start planning": "Empezar a planear",
  "Select language": "Seleccionar idioma",
  "Toggle color theme": "Cambiar tema de color",
  "Your profile": "Tu perfil",
  "Your space": "Tu espacio",
  "TripPath home": "Inicio de TripPath",
  "Open navigation": "Abrir navegación",
  "Close navigation": "Cerrar navegación",
  "A space for your next escape": "Un espacio para tu próxima escapada",
  "Your drafts are saved on this device. Account sign-in will arrive with live booking integrations.":
    "Tus borradores se guardan en este dispositivo. El acceso a la cuenta llegará con las integraciones de reservas.",
  "View my trips →": "Ver mis viajes →",
  "A little planning. A world of possibilities.":
    "Un poco de planificación. Un mundo de posibilidades.",
  "Image credits": "Créditos de imágenes",
  "Made for the journey · {year}": "Hecho para el viaje · {year}",
  "TripPath — Your trip. Your path. Your budget.":
    "TripPath — Tu viaje. Tu camino. Tu presupuesto.",
  "Discover global destinations for every budget, with a clear route, instant cost estimates, and room for the unexpected.":
    "Descubre destinos de todo el mundo para cada presupuesto, con rutas claras, estimaciones de costos y espacio para lo inesperado.",
  "TripPath is getting ready.": "TripPath se está preparando.",
  "The database is connected, but the destination catalog has not been seeded yet. Run npm run db:seed, then reload this page.":
    "La base de datos está conectada, pero el catálogo de destinos aún no se ha cargado. Ejecuta npm run db:seed y vuelve a cargar esta página.",
  "Development catalog · PostgreSQL unavailable. Set DATABASE_URL and run migrations and seed.":
    "Catálogo de desarrollo · PostgreSQL no disponible. Configura DATABASE_URL y ejecuta las migraciones y la carga inicial.",
  "One journey. Every detail connected.": "Un viaje. Cada detalle conectado.",
  "Real possibilities. Clear estimates. Your decisions.":
    "Posibilidades reales. Estimaciones claras. Tus decisiones.",
  "GO SOMEWHERE": "VE A ALGÚN LUGAR",
  "Plan smarter. Travel further.": "Planea mejor. Llega más lejos.",
  "Your trip. Your path. Your budget.": "Tu viaje. Tu camino. Tu presupuesto.",
  "Find your next destination": "Encuentra tu próximo destino",
  "Explore the world": "Explora el mundo",
  "Build your trip": "Diseña tu viaje",
  "Get started": "Empezar",
  "Compare trips": "Comparar viajes",
  "Destination image credits": "Créditos de imágenes de destinos",
  "IMAGE SOURCES": "FUENTES DE IMÁGENES",
  "TripPath city photography comes from Wikimedia Commons. Each entry lists the source file, creator, and license for that destination.":
    "Las fotografías de ciudades de TripPath provienen de Wikimedia Commons. Cada entrada indica el archivo de origen, el autor y la licencia.",
  "View {city}, {country}": "Ver {city}, {country}",
  "Photo by {author}": "Foto de {author}",
  "creator not listed": "autor no indicado",
  "Source file ↗": "Archivo de origen ↗",
  "Image details will appear after the catalog is seeded.":
    "Los detalles de la imagen aparecerán después de cargar el catálogo.",
  "days suggested": "días recomendados",
  "Local currency": "Moneda local",
  "planning estimates": "estimaciones de planificación",
  "Plan my {city} trip ↗": "Planear viaje a {city} ↗",
  "OVERALL TRIP ESTIMATE": "ESTIMACIÓN TOTAL DEL VIAJE",
  "days · {travelers} travelers · {style} · from {origin}":
    "días · {travelers} viajeros · {style} · desde {origin}",
  "Change my budget & preferences →": "Cambiar presupuesto y preferencias →",
  "Make it your kind of stay.": "Disfruta la estancia a tu manera.",
  "Leave room for these moments.": "Reserva tiempo para estos momentos.",
  "Daily ground estimate": "Estimación diaria en destino",
  "Free admission": "Entrada gratuita",
  days: "días",
  countries: "países",
  country: "país",
  "Budget estimate": "Estimación económica",
  "days recommended": "días recomendados",
  "Find your way to": "ENCUENTRA TU CAMINO A",
  "Your trip is ready to take shape.": "Tu viaje está listo para tomar forma.",
  "Compare route ideas, budgets, and travel styles.":
    "Compara ideas de rutas, presupuestos y estilos de viaje.",
  "Image sources": "Fuentes de imágenes",
  "LESS GUESSWORK. MORE GETTING THERE.": "MENOS DUDAS. MÁS CAMINO.",
  "Your trip.": "Tu viaje.",
  "Your path.": "Tu camino.",
  "Your budget.": "Tu presupuesto.",
  "That trip you keep thinking about?": "¿Ese viaje que no dejas de imaginar?",
  "Let’s turn it into a plan that feels like you.":
    "Convirtámoslo en un plan hecho a tu manera.",
  "Build a trip for me": "Diseña un viaje para mí",
  "Build my own trip": "Diseñar mi propio viaje",
  "that stays with you.": "que recordarás siempre.",
  "A little Spanish sunshine": "Un poco de sol español",
  "days · 3 cities · a thousand possibilities":
    "días · 3 ciudades · mil posibilidades",
  "{days} days · 3 cities · a thousand possibilities":
    "{days} días · 3 ciudades · mil posibilidades",
  "Your kind of trip": "Tu tipo de viaje",
  "Estimated total": "Total estimado",
  "under budget": "por debajo del presupuesto",
  "Built around a {amount} budget": "Con un presupuesto de {amount}",
  "Make it yours": "Hazlo a tu manera",
  "Know your costs as you go": "Controla tus gastos sobre la marcha",
  "One trip, multiple countries": "Un viaje, varios países",
  "Change anything, anytime": "Cambia lo que quieras, cuando quieras",
  "No booking commitment": "Sin compromiso de reserva",
  "A PLACE TO START": "UN BUEN COMIENZO",
  "Where’s calling you?": "¿Qué destino te llama?",
  "Pick a place. We’ll help you connect the dots.":
    "Elige un lugar. Te ayudaremos a conectar los puntos.",
  "Explore all destinations": "Explorar todos los destinos",
  "GOOD ROUTES. GREAT STORIES.": "BUENAS RUTAS. GRANDES HISTORIAS.",
  "A few paths worth taking.": "Algunos caminos que merecen la pena.",
  "A starting point for your next “remember when”.":
    "Un comienzo para tu próxima historia inolvidable.",
  "Find your route": "Encuentra tu ruta",
  "Illustrative travel estimates in your display currency. Flights included. Your final choices shape the total.":
    "Estimaciones orientativas en la moneda elegida, con vuelos incluidos. Tus decisiones determinan el total.",
  "FROM SOMEDAY TO LET’S GO": "DEL “ALGÚN DÍA” AL “VAMOS”",
  "A great trip starts": "Un gran viaje comienza",
  "with a clear path.": "con un camino claro.",
  "No twenty open tabs. No mystery total.":
    "Sin veinte pestañas abiertas. Sin un total misterioso.",
  "Just a plan that grows with your ideas.":
    "Solo un plan que crece con tus ideas.",
  "Let’s get you somewhere": "Vamos a ponerte en camino",
  "Start with your kind of trip": "Empieza por tu estilo de viaje",
  "Tell us your budget and interests, or choose your own destinations.":
    "Cuéntanos tu presupuesto e intereses o elige tus propios destinos.",
  "Make the little decisions": "Toma las pequeñas decisiones",
  "Add a city, stay another day, find that must-see spot. See every cost change.":
    "Añade una ciudad, quédate un día más, encuentra ese lugar imprescindible. Mira cómo cambia cada costo.",
  "Leave with a plan, not a guess": "Sal con un plan, no con una suposición",
  "Fine-tune your budget and save a daily itinerary you can come back to.":
    "Ajusta tu presupuesto y guarda un itinerario diario para volver a consultarlo.",
  "THE WORLD ISN’T GOING TO EXPLORE ITSELF":
    "EL MUNDO NO SE VA A EXPLORAR SOLO",
  "Your next chapter starts here.": "Tu próximo capítulo empieza aquí.",
  "Pick a direction. We’ll figure out the details together.":
    "Elige un rumbo. Planearemos los detalles contigo.",
  "Plan my next trip": "Planear mi próximo viaje",
  "THE WORLD IS OPEN": "EL MUNDO ESTÁ ABIERTO",
  "Explore by region.": "Explora por región.",
  "Start close to home, or follow a whole new horizon.":
    "Empieza cerca de casa o sigue un horizonte nuevo.",
  "Explore the world ↗": "Explora el mundo ↗",
  "A CLEAR STARTING POINT": "UN BUEN PUNTO DE PARTIDA",
  "How far can your budget take you?": "¿Hasta dónde te lleva tu presupuesto?",
  "Tell us your starting point. Discover your possibilities.":
    "Dinos desde dónde sales y descubre tus posibilidades.",
  "Find trips ↗": "Encontrar viajes ↗",
  "Estimated ranges, including flights. Your choices shape the final cost.":
    "Rangos estimados, con vuelos incluidos. Tus decisiones definen el costo final.",
  "For under {amount}": "Por menos de {amount}",
  "Explore by budget": "Explorar por presupuesto",
  "Overall cost levels, with suggested styles and trip lengths to explore each range. Price is a planning constraint, never a quality ranking.":
    "Rangos de costo total con estilos y duraciones sugeridos. El precio ayuda a planificar, pero no mide la calidad del viaje.",
  "Travel for less · affordable picks":
    "Viaja gastando menos · destinos económicos",
  "BIG MEMORIES, SMALLER TOTALS": "GRANDES RECUERDOS, MENOR COSTO",
  "Cheap international trips": "Viajes internacionales económicos",
  "YOUR NEXT CHAPTER, ACROSS A BORDER":
    "TU PRÓXIMO CAPÍTULO, AL OTRO LADO DE LA FRONTERA",
  "Premium journeys": "Viajes prémium",
  "ROOM FOR SOMETHING SPECIAL": "ESPACIO PARA ALGO ESPECIAL",
  "Find more paths ↗": "Encontrar más caminos ↗",
  "Illustrative ranges for {days} days, one traveler, {style}, from São Paulo. Recalculate for your origin and plans.":
    "Rangos orientativos para {days} días, una persona, estilo {style}, desde São Paulo. Recalcula según tu origen y tus planes.",
  "FIND YOUR WAY TO": "ENCUENTRA TU CAMINO A",
  "From {amount} / day": "Desde {amount} / día",
  "{days} days recommended": "{days} días recomendados",
  "/ day · Budget estimate": "/ día · estimación económica",
  "Built around a": "Con un presupuesto de",
  budget: "presupuesto",
  "For under": "Por menos de",
  "One city, more time to explore": "Una ciudad, más tiempo para explorar",
  "Estimated total · {count} traveler": "Total estimado · {count} viajero",
  "Estimated total · {count} travelers": "Total estimado · {count} viajeros",
  "Suggested:": "Sugerido:",
  "Find your next chapter": "Encuentra tu próximo capítulo",
  "Places for “{query}”": "Lugares para “{query}”",
  "destinations · estimates for {days} days, {travelers} traveler, {style}, from {origin}":
    "destinos · estimaciones para {days} días, {travelers} viajero, {style}, desde {origin}",
  "Price levels use the full estimated trip cost. Daily ranges exclude arrival and return flights. Estimates include an allowance for attractions and regional travel. Prices are stored in BRL and shown in your display currency.":
    "Los rangos consideran el costo estimado total. Los valores diarios no incluyen vuelos. Las estimaciones reservan parte del presupuesto para atracciones y transporte regional. Los precios se almacenan en BRL y se muestran en la moneda elegida.",
  "A different path might fit.": "Quizá te convenga otro camino.",
  "Try a shorter stay, another origin, a wider budget, or fewer filters.":
    "Prueba una estancia más corta, otro origen, un presupuesto mayor o menos filtros.",
  "Countries to explore": "Países para explorar",
  "Routes with these places": "Rutas con estos destinos",
};

const ptBRMore: Record<string, string> = {
  "Medinas, ancient wonders, city kitchens, and Indian Ocean shores. Find a journey as varied as the continent itself.":
    "Medinas, maravilhas antigas, cozinhas urbanas e praias do Índico. Descubra uma viagem tão diversa quanto o próprio continente.",
  "Street-food mornings, mountain trails, and neon-lit nights. Discover affordable daily adventures and compare the cost of getting there.":
    "Manhãs de comida de rua, trilhas nas montanhas e noites iluminadas por néon. Descubra aventuras econômicas e compare o custo para chegar lá.",
  "Big landscapes, welcoming neighborhoods, and great adventures closer to home. Your budget can go a long way here.":
    "Paisagens grandiosas, bairros acolhedores e grandes aventuras mais perto de casa. Aqui seu orçamento rende bastante.",
  "Mexico's markets, Canadian mountain days, and iconic American cities. Explore distinct destinations with distinct budgets.":
    "Mercados mexicanos, montanhas canadenses e cidades icônicas dos Estados Unidos. Explore destinos diversos e seus diferentes custos.",
  "Connect great cities by rail, find a Balkan bargain, or follow the Alps. There is a European path for every kind of budget.":
    "Conecte grandes cidades de trem, encontre boas ofertas nos Bálcãs ou siga pelos Alpes. Há um roteiro europeu para cada orçamento.",
  "road trip": "viagem de carro",
  Africa: "África",
  Asia: "Ásia",
  "South America": "América do Sul",
  "North America": "América do Norte",
  Europe: "Europa",
  Oceania: "Oceania",
  "Two countries, one great story": "Dois países, uma grande história",
  "The art of Italian living": "A arte de viver à italiana",
  "Take the scenic route": "Escolha o caminho mais bonito",
  "From tapas to the Alps": "Das tapas aos Alpes",
  "More memories, less spend": "Mais lembranças, menos gastos",
  "A tale of three cities": "Uma história de três cidades",
  Destination: "Destino",
  "the world": "o mundo",
  "Explore {region}": "Explore {region}",
  "{region}, your way.": "{region} do seu jeito.",
  "EXPLORE THE WORLD": "EXPLORE O MUNDO",
  EXPLORE: "EXPLORE",
  "{cities} cities · {countries} countries · suggested regional journey: {min}–{max} days":
    "{cities} cidades · {countries} países · roteiro regional sugerido: {min}–{max} dias",
  "Find trips under": "Encontre viagens por menos de",
  "{count} paths to discover": "{count} caminhos para descobrir",
  "Current estimates: {days} days · {travelers} travelers · {style} · from {origin}. Flights included in total ranges.":
    "Estimativas atuais: {days} dias · {travelers} viajantes · {style} · saindo de {origin}. As faixas totais incluem voos.",
  "Widen your horizons.": "Amplie seus horizontes.",
  "Adjust the filters to find more destinations in {region}.":
    "Ajuste os filtros para encontrar mais destinos em {region}.",
  "Cheapest destinations": "Destinos mais econômicos",
  "Popular destinations · varied experiences":
    "Destinos populares · experiências variadas",
  "Premium destinations · room to splurge":
    "Destinos premium · para gastar um pouco mais",
  "Regional selections for your origin, duration, travelers and style. Price describes spending, not the quality of your journey.":
    "Seleções regionais de acordo com sua origem, duração, número de viajantes e estilo. O preço indica os gastos, não a qualidade da viagem.",
  "Countries in {region}": "Países em {region}",
  "Suggested routes": "Roteiros sugeridos",
  "Choose a city and build your own regional route →":
    "Escolha uma cidade e monte seu próprio roteiro regional →",
  "Daily estimate · all travelers": "Estimativa diária · todos os viajantes",
  "Suggested stay": "Estadia sugerida",
  "{days} days · {travelers} travelers · flights included":
    "{days} dias · {travelers} viajantes · voos incluídos",
  "from {origin} · {style}": "saindo de {origin} · {style}",
  "Up to {days} days within this budget · capped at 30":
    "Até {days} dias dentro deste orçamento · limite de 30",
  "Explore {city}": "Explore {city}",
  Origin: "Origem",
  "Budget · BRL": "Orçamento · BRL",
  "Trip duration": "Duração da viagem",
  Travelers: "Viajantes",
  "Travel style": "Estilo de viagem",
  "World regions": "Regiões do mundo",
  All: "Todas",
  "Overall trip price levels": "Faixas de preço da viagem",
  "Search places and routes": "Buscar destinos e roteiros",
  "Bangkok, Cheap Europe, Beach…": "Bangkok, Europa econômica, praia…",
  Country: "País",
  "All countries": "Todos os países",
  "Sort by": "Ordenar por",
  "Price levels & interests": "Faixas de preço e interesses",
  "in this region": "nesta região",
  "Overall trip cost · price is a filter, not a quality score":
    "Custo total da viagem · preço é um filtro, não uma nota de qualidade",
  "Your interests": "Seus interesses",
  "Upper estimate within my budget":
    "Estimativa máxima dentro do meu orçamento",
  "International trips only": "Somente viagens internacionais",
  "Find my destinations": "Encontrar destinos",
  "Reset filters": "Limpar filtros",
  "Where can my budget take me?": "Até onde meu orçamento pode me levar?",
  "Destination pages": "Páginas de destinos",
  Previous: "Anterior",
  "Page {page} of {pages}": "Página {page} de {pages}",
  "Next 12 destinations": "Próximos 12 destinos",
  "{cities} cities. {regions} regions. A path for every budget.":
    "{cities} cidades. {regions} regiões. Um caminho para cada orçamento.",
  "{count} destinations · estimates for {days} days, {travelers} travelers, {style}, from {origin}":
    "{count} destinos · estimativas para {days} dias, {travelers} viajantes, {style}, saindo de {origin}",
  "Where can I travel with my budget?":
    "Para onde posso viajar com meu orçamento?",
  "TRAVEL FOR LESS. EXPERIENCE MORE.": "GASTE MENOS. VIVA MAIS.",
  "Where can I travel": "Para onde posso viajar",
  "with my budget?": "com meu orçamento?",
  "Find a journey that starts with what you want to spend.":
    "Encontre uma viagem que comece pelo valor que você quer gastar.",
  "Find affordable trips ↗": "Encontrar viagens econômicas ↗",
  "Find the longest stay within my budget →":
    "Encontrar a estadia mais longa dentro do meu orçamento →",
  "{count} destinations have an estimated upper range within":
    "{count} destinos têm uma estimativa máxima dentro de",
  "Calculated for": "Calculado para",
  "each destination’s longest stay within 30":
    "a estadia mais longa de até 30 dias em cada destino",
  "days, {travelers} travelers, {style}, from {origin}. Flights, room sharing, food, local transport, attractions, regional travel, insurance and miscellaneous costs are included. Ranges allow for variation in seeded flight and ground estimates; they are planning guidance, not booking offers.":
    "dias, {travelers} viajantes, estilo {style}, saindo de {origin}. Os valores incluem voos, hospedagem compartilhada, alimentação, transporte local, atrações, deslocamentos regionais, seguro e outros custos. As faixas consideram variações nas estimativas de voos e gastos locais; são referências de planejamento, não ofertas de reserva.",
  "Make your budget last longer": "Faça seu orçamento render mais",
  "Best trips on a budget": "Melhores viagens econômicas",
  "Daily cost is separate from the total cost to reach the destination. Compare both before choosing your path.":
    "O custo diário é separado do custo total para chegar ao destino. Compare os dois antes de escolher seu caminho.",
  "A small change opens new paths.": "Uma pequena mudança abre novos caminhos.",
  "Try fewer days, a different origin, or a higher budget. You can also create a custom route.":
    "Tente reduzir os dias, mudar a origem ou aumentar o orçamento. Você também pode criar um roteiro personalizado.",
  "Build my own trip ↗": "Vou montar minha viagem ↗",
  "A little more room in the budget": "Um pouco mais de espaço no orçamento",
  "These ranges overlap your budget, but their upper estimate exceeds it. Shortening the stay or changing the style may help.":
    "Essas faixas se sobrepõem ao seu orçamento, mas a estimativa máxima o ultrapassa. Uma estadia mais curta ou outro estilo pode ajudar.",
  "Explore every destination and price level →":
    "Explore destinos e faixas de preço →",
  "A world of connected journeys.": "Um mundo de viagens conectadas.",
  "Affordable adventures, city stories and premium paths across five regions.":
    "Aventuras econômicas, histórias urbanas e roteiros premium por cinco regiões.",
  "{count} routes for your kind of trip":
    "{count} roteiros para o seu estilo de viagem",
  "Route totals include flights from {origin}, transport between cities and daily spending for {travelers} travelers over {days} days in {style} style. The builder lets you customize every stop.":
    "Os totais incluem voos saindo de {origin}, transporte entre cidades e gastos diários para {travelers} viajantes por {days} dias no estilo {style}. Você pode personalizar cada parada no planejador.",
  "Give your route a little more room.": "Dê mais espaço ao seu roteiro.",
  "Try more days, fewer filters, or a custom itinerary.":
    "Tente adicionar dias, remover filtros ou criar um roteiro personalizado.",
  "Build my own route ↗": "Vou montar meu próprio roteiro ↗",
  "Next routes →": "Próximos roteiros →",
  "Sources, creators, and license details for TripPath destination photography.":
    "Fontes, autores e licenças das fotografias de destinos do TripPath.",
  "TripPath city photography comes from Wikimedia Commons. Each entry lists the source file, creator, and license for that destination.":
    "As fotos das cidades do TripPath vêm do Wikimedia Commons. Cada item informa o arquivo de origem, o autor e a licença da imagem.",
  "Public domain": "Domínio público",
  "FOLLOW YOUR CURIOSITY": "SIGA SUA CURIOSIDADE",
  "ONE COUNTRY. MANY POSSIBILITIES.": "UM PAÍS. MUITAS POSSIBILIDADES.",
  "Find your favorite cities.": "Encontre suas cidades favoritas.",
  "Select a city to start planning":
    "Escolha uma cidade para começar a planejar",
  "Ways to explore {country}": "Formas de explorar {country}",
  "A week, your way": "Uma semana do seu jeito",
  "Spend {days} days in {city}, then leave time for neighborhood walks and day trips.":
    "Passe {days} dias em {city} e reserve tempo para passeios pelos bairros e bate-voltas.",
  "Create your route": "Criar seu roteiro",
  "YOUR TRAVEL STYLE": "SEU ESTILO DE VIAGEM",
  Budget: "Econômico",
  Comfort: "Conforto",
  Premium: "Premium",
  "Simple rooms, local food, and public transport.":
    "Hospedagens simples, comida local e transporte público.",
  "Well-located hotels, sit-down meals, and flexible days.":
    "Hotéis bem localizados, refeições à mesa e dias flexíveis.",
  "Elevated stays, special dining, and extra convenience.":
    "Hospedagens especiais, restaurantes selecionados e mais comodidade.",
  day: "dia",
  "{currency} locally · planning estimates":
    "{currency} local · estimativas de planejamento",
  "Cities across {country}": "Cidades por {country}",
  "Sample in {city} · flights extra": "Exemplo em {city} · voos à parte",
  "Plan my {city} trip ↗": "Planejar viagem para {city} ↗",
  "{min}–{max} days suggested": "{min}–{max} dias sugeridos",
  "{days} minutes": "{days} minutos",
  "Find your way around {city}": "Explore {city}",
  "Daily ground spending: {low}–{high} for all travelers.":
    "Gastos diários no destino: {low}–{high} para todos os viajantes.",
  "for all travelers.": "para todos os viajantes.",
  "Illustrative estimates include an attraction and regional travel allowance. The builder replaces these allowances with your selected tickets and actual chosen route segments; optional activities may change the total.":
    "As estimativas incluem valores previstos para atrações e transporte regional. O planejador substitui essas previsões pelos ingressos e trechos escolhidos; atividades opcionais podem alterar o total.",
  "Daily ground estimate:": "Estimativa diária no destino:",
  "Plan in {style} style ↗": "Planejar no estilo {style} ↗",
  "Explore all destinations": "Explorar todos os destinos",
  "Image sources": "Fontes das imagens",
};

const esMore: Record<string, string> = {
  "Medinas, ancient wonders, city kitchens, and Indian Ocean shores. Find a journey as varied as the continent itself.":
    "Medinas, maravillas antiguas, cocinas urbanas y costas del Índico. Encuentra un viaje tan diverso como el continente.",
  "Street-food mornings, mountain trails, and neon-lit nights. Discover affordable daily adventures and compare the cost of getting there.":
    "Mañanas de comida callejera, senderos de montaña y noches iluminadas con neón. Descubre aventuras económicas y compara cuánto cuesta llegar.",
  "Big landscapes, welcoming neighborhoods, and great adventures closer to home. Your budget can go a long way here.":
    "Grandes paisajes, barrios acogedores y aventuras cerca de casa. Aquí tu presupuesto rinde mucho.",
  "Mexico's markets, Canadian mountain days, and iconic American cities. Explore distinct destinations with distinct budgets.":
    "Mercados mexicanos, montañas canadienses y ciudades emblemáticas de Estados Unidos. Explora destinos distintos y sus presupuestos.",
  "Connect great cities by rail, find a Balkan bargain, or follow the Alps. There is a European path for every kind of budget.":
    "Conecta grandes ciudades en tren, encuentra ofertas en los Balcanes o recorre los Alpes. Hay una ruta europea para cada presupuesto.",
  "road trip": "viaje por carretera",
  Africa: "África",
  Asia: "Asia",
  "South America": "América del Sur",
  "North America": "América del Norte",
  Europe: "Europa",
  Oceania: "Oceanía",
  "Two countries, one great story": "Dos países, una gran historia",
  "The art of Italian living": "El arte de vivir a la italiana",
  "Take the scenic route": "Elige la ruta panorámica",
  "From tapas to the Alps": "De las tapas a los Alpes",
  "More memories, less spend": "Más recuerdos, menos gastos",
  "A tale of three cities": "La historia de tres ciudades",
  Destination: "Destino",
  "the world": "el mundo",
  "Explore {region}": "Explora {region}",
  "{region}, your way.": "{region} a tu manera.",
  "EXPLORE THE WORLD": "EXPLORA EL MUNDO",
  EXPLORE: "EXPLORA",
  "{cities} cities · {countries} countries · suggested regional journey: {min}–{max} days":
    "{cities} ciudades · {countries} países · viaje regional sugerido: {min}–{max} días",
  "Find trips under": "Encuentra viajes por menos de",
  "{count} paths to discover": "{count} caminos por descubrir",
  "Current estimates: {days} days · {travelers} travelers · {style} · from {origin}. Flights included in total ranges.":
    "Estimaciones actuales: {days} días · {travelers} viajeros · {style} · desde {origin}. Los rangos totales incluyen vuelos.",
  "Widen your horizons.": "Amplía tus horizontes.",
  "Adjust the filters to find more destinations in {region}.":
    "Ajusta los filtros para encontrar más destinos en {region}.",
  "Cheapest destinations": "Destinos más económicos",
  "Popular destinations · varied experiences":
    "Destinos populares · experiencias variadas",
  "Premium destinations · room to splurge":
    "Destinos prémium · para darte un gusto",
  "Regional selections for your origin, duration, travelers and style. Price describes spending, not the quality of your journey.":
    "Selecciones regionales según tu origen, duración, viajeros y estilo. El precio indica el gasto, no la calidad del viaje.",
  "Countries in {region}": "Países de {region}",
  "Suggested routes": "Rutas sugeridas",
  "Choose a city and build your own regional route →":
    "Elige una ciudad y crea tu propia ruta regional →",
  "Daily estimate · all travelers": "Estimación diaria · todos los viajeros",
  "Suggested stay": "Estancia recomendada",
  "{days} days · {travelers} travelers · flights included":
    "{days} días · {travelers} viajeros · vuelos incluidos",
  "from {origin} · {style}": "desde {origin} · {style}",
  "Up to {days} days within this budget · capped at 30":
    "Hasta {days} días dentro de este presupuesto · máximo 30",
  "Explore {city}": "Explora {city}",
  Origin: "Origen",
  "Budget · BRL": "Presupuesto · BRL",
  "Trip duration": "Duración del viaje",
  Travelers: "Viajeros",
  "Travel style": "Estilo de viaje",
  "World regions": "Regiones del mundo",
  All: "Todas",
  "Overall trip price levels": "Niveles de precio del viaje",
  "Search places and routes": "Buscar destinos y rutas",
  "Bangkok, Cheap Europe, Beach…": "Bangkok, Europa económica, playa…",
  Country: "País",
  "All countries": "Todos los países",
  "Sort by": "Ordenar por",
  "Price levels & interests": "Niveles de precio e intereses",
  "in this region": "en esta región",
  "Overall trip cost · price is a filter, not a quality score":
    "Costo total del viaje · el precio es un filtro, no una medida de calidad",
  "Your interests": "Tus intereses",
  "Upper estimate within my budget":
    "Estimación máxima dentro de mi presupuesto",
  "International trips only": "Solo viajes internacionales",
  "Find my destinations": "Encontrar destinos",
  "Reset filters": "Restablecer filtros",
  "Where can my budget take me?": "¿Adónde me lleva mi presupuesto?",
  "Destination pages": "Páginas de destinos",
  Previous: "Anterior",
  "Page {page} of {pages}": "Página {page} de {pages}",
  "Next 12 destinations": "Siguientes 12 destinos",
  "{cities} cities. {regions} regions. A path for every budget.":
    "{cities} ciudades. {regions} regiones. Un camino para cada presupuesto.",
  "{count} destinations · estimates for {days} days, {travelers} travelers, {style}, from {origin}":
    "{count} destinos · estimaciones para {days} días, {travelers} viajeros, {style}, desde {origin}",
  "TRAVEL FOR LESS. EXPERIENCE MORE.": "GASTA MENOS. VIVE MÁS.",
  "Where can I travel": "¿Adónde puedo viajar",
  "with my budget?": "con mi presupuesto?",
  "Find a journey that starts with what you want to spend.":
    "Encuentra un viaje que empiece por lo que quieres gastar.",
  "Find affordable trips ↗": "Encontrar viajes económicos ↗",
  "Find the longest stay within my budget →":
    "Encontrar la estancia más larga dentro de mi presupuesto →",
  "{count} destinations have an estimated upper range within":
    "{count} destinos tienen un rango máximo estimado dentro de",
  "Calculated for": "Calculado para",
  "each destination’s longest stay within 30":
    "la estancia más larga de hasta 30 días en cada destino",
  "days, {travelers} travelers, {style}, from {origin}. Flights, room sharing, food, local transport, attractions, regional travel, insurance and miscellaneous costs are included. Ranges allow for variation in seeded flight and ground estimates; they are planning guidance, not booking offers.":
    "días, {travelers} viajeros, estilo {style}, desde {origin}. Se incluyen vuelos, alojamiento compartido, comida, transporte local, atracciones, desplazamientos regionales, seguro y otros gastos. Los rangos contemplan variaciones en las estimaciones de vuelos y gastos locales; son una guía de planificación, no ofertas de reserva.",
  "Make your budget last longer": "Haz que tu presupuesto dure más",
  "Best trips on a budget": "Mejores viajes económicos",
  "Daily cost is separate from the total cost to reach the destination. Compare both before choosing your path.":
    "El costo diario es independiente del costo total de llegar al destino. Compara ambos antes de elegir.",
  "A small change opens new paths.": "Un pequeño cambio abre nuevos caminos.",
  "Try fewer days, a different origin, or a higher budget. You can also create a custom route.":
    "Prueba con menos días, otro origen o un presupuesto mayor. También puedes crear una ruta personalizada.",
  "Build my own trip ↗": "Diseñar mi propio viaje ↗",
  "A little more room in the budget": "Un poco más de margen en el presupuesto",
  "These ranges overlap your budget, but their upper estimate exceeds it. Shortening the stay or changing the style may help.":
    "Estos rangos coinciden con tu presupuesto, pero su estimación máxima lo supera. Una estancia más corta u otro estilo pueden ayudar.",
  "Explore every destination and price level →":
    "Explorar todos los destinos y niveles de precio →",
  "A world of connected journeys.": "Un mundo de viajes conectados.",
  "Affordable adventures, city stories and premium paths across five regions.":
    "Aventuras económicas, historias urbanas y rutas prémium por cinco regiones.",
  "{count} routes for your kind of trip":
    "{count} rutas para tu estilo de viaje",
  "Route totals include flights from {origin}, transport between cities and daily spending for {travelers} travelers over {days} days in {style} style. The builder lets you customize every stop.":
    "Los totales incluyen vuelos desde {origin}, transporte entre ciudades y gastos diarios para {travelers} viajeros durante {days} días con estilo {style}. Puedes personalizar cada parada.",
  "Give your route a little more room.":
    "Dale un poco más de margen a tu ruta.",
  "Try more days, fewer filters, or a custom itinerary.":
    "Prueba con más días, menos filtros o un itinerario personalizado.",
  "Build my own route ↗": "Diseñar mi propia ruta ↗",
  "Next routes →": "Siguientes rutas →",
  "Sources, creators, and license details for TripPath destination photography.":
    "Fuentes, autores y licencias de las fotografías de destinos de TripPath.",
  "TripPath city photography comes from Wikimedia Commons. Each entry lists the source file, creator, and license for that destination.":
    "Las fotos de ciudades de TripPath provienen de Wikimedia Commons. Cada entrada indica el archivo de origen, el autor y la licencia.",
  "Public domain": "Dominio público",
  "FOLLOW YOUR CURIOSITY": "SIGUE TU CURIOSIDAD",
  "ONE COUNTRY. MANY POSSIBILITIES.": "UN PAÍS. MUCHAS POSIBILIDADES.",
  "Find your favorite cities.": "Encuentra tus ciudades favoritas.",
  "Select a city to start planning": "Elige una ciudad para empezar a planear",
  "Ways to explore {country}": "Formas de explorar {country}",
  "A week, your way": "Una semana a tu manera",
  "Spend {days} days in {city}, then leave time for neighborhood walks and day trips.":
    "Pasa {days} días en {city} y reserva tiempo para pasear por los barrios y hacer excursiones.",
  "Create your route": "Crear tu ruta",
  "YOUR TRAVEL STYLE": "TU ESTILO DE VIAJE",
  Budget: "Económico",
  Comfort: "Cómodo",
  Premium: "Prémium",
  "Simple rooms, local food, and public transport.":
    "Alojamientos sencillos, comida local y transporte público.",
  "Well-located hotels, sit-down meals, and flexible days.":
    "Hoteles bien ubicados, comidas en restaurantes y días flexibles.",
  "Elevated stays, special dining, and extra convenience.":
    "Alojamientos especiales, restaurantes selectos y más comodidad.",
  day: "día",
  "{currency} locally · planning estimates":
    "{currency} local · estimaciones de planificación",
  "Cities across {country}": "Ciudades de {country}",
  "Sample in {city} · flights extra": "Ejemplo en {city} · vuelos aparte",
  "Plan my {city} trip ↗": "Planear viaje a {city} ↗",
  "{min}–{max} days suggested": "{min}–{max} días recomendados",
  "{days} minutes": "{days} minutos",
  "Find your way around {city}": "Explora {city}",
  "Daily ground spending: {low}–{high} for all travelers.":
    "Gastos diarios en destino: {low}–{high} para todos los viajeros.",
  "for all travelers.": "para todos los viajeros.",
  "Illustrative estimates include an attraction and regional travel allowance. The builder replaces these allowances with your selected tickets and actual chosen route segments; optional activities may change the total.":
    "Las estimaciones incluyen una previsión para atracciones y transporte regional. El planificador sustituye esa previsión por las entradas y los trayectos que elijas; las actividades opcionales pueden cambiar el total.",
  "Daily ground estimate:": "Estimación diaria en destino:",
  "Plan in {style} style ↗": "Planear con estilo {style} ↗",
  "Image sources": "Fuentes de imágenes",
};

const ptBRBuilder: Record<string, string> = {
  Flights: "Voos",
  "Intercity transport": "Transporte entre cidades",
  "Local transport": "Transporte local",
  "Food & cafés": "Comida e cafés",
  Insurance: "Seguro",
  Miscellaneous: "Outros gastos",
  Attractions: "Atrações",
  "Live trip budget": "Orçamento da viagem em tempo real",
  "Your trip, in numbers.": "Sua viagem em números.",
  "ESTIMATED TOTAL · {count} {travelers}":
    "TOTAL ESTIMADO · {count} {travelers}",
  TRAVELER: "VIAJANTE",
  TRAVELERS: "VIAJANTES",
  "of your {amount} budget": "do seu orçamento de {amount}",
  "Budget used": "Orçamento utilizado",
  "Room for more memories": "Espaço para mais lembranças",
  "Find ways to save": "Encontrar formas de economizar",
  "Price sources are shown above; reference quotes are not reservations. Rooms shared by up to 2 travelers. {nights} paid nights. Insurance: {insurance} and miscellaneous: {miscellaneous}":
    "As fontes de preço aparecem acima; cotações de referência não são reservas. Quartos compartilhados por até 2 viajantes. {nights} noites pagas. Seguro: {insurance} e outros gastos: {miscellaneous}",
  "per person/day on average, based on your cities. Tickets follow your selected attractions; regional allowances shown in discovery are replaced by your route segments here.":
    "por pessoa/dia, em média, com base nas cidades escolhidas. Os ingressos seguem as atrações selecionadas; aqui, os valores previstos para transporte regional são substituídos pelos trechos do roteiro.",
  left: "restantes",
  "View budget": "Ver orçamento",
  "Hide map": "Ocultar mapa",
  "Show destination map": "Mostrar mapa do destino",
  "Loading interactive map…": "Carregando mapa interativo…",
  "The map could not be loaded. Your route and budget are still available.":
    "Não foi possível carregar o mapa. Seu roteiro e orçamento continuam disponíveis.",
  "Reordered your route": "Roteiro reordenado",
  "Could not save your trip.": "Não foi possível salvar sua viagem.",
  "Trip saved on this device and synced to the database.":
    "Viagem salva neste dispositivo e sincronizada com o banco de dados.",
  "Trip saved on this device. Find it in My trips.":
    "Viagem salva neste dispositivo. Encontre-a em Minhas viagens.",
  Very: "Muito",
  Cheap: "Barato",
  "Very Cheap": "Muito barato",
  Medium: "Médio",
  "Medium Expensive": "Médio-alto",
  Expensive: "Caro",
  "Very Expensive": "Muito caro",
  "Hyper Expensive": "Extremamente caro",
  Recommended: "Recomendado",
  "Lowest total cost": "Menor custo total",
  "Lowest daily cost": "Menor custo diário",
  "Highest total cost": "Maior custo total",
  "Shortest flight / travel": "Menor tempo de voo / deslocamento",
  "Longest trip within budget": "Viagem mais longa dentro do orçamento",
  nature: "natureza",
  history: "história",
  food: "gastronomia",
  beaches: "praias",
  nightlife: "vida noturna",
  shopping: "compras",
  architecture: "arquitetura",
  museums: "museus",
  adventure: "aventura",
  mountains: "montanhas",
  culture: "cultura",
  "road-trip": "viagem de carro",
  relaxation: "relaxamento",
  "Getting your trip ready…": "Preparando sua viagem…",
  "This path is still waiting.": "Este caminho está esperando por você.",
  "This trip isn’t available on this device. Create a new journey or open one from My trips.":
    "Esta viagem não está disponível neste dispositivo. Crie uma nova ou abra uma viagem em Minhas viagens.",
  "Go to my trips": "Ir para minhas viagens",
  "Your route": "Seu roteiro",
  Overview: "Visão geral",
  Itinerary: "Itinerário",
  Map: "Mapa",
  Hotels: "Hospedagem",
  Transport: "Transporte",
  "Where to next?": "Qual será a próxima parada?",
  "Every stop shows exactly what it adds to your trip.":
    "Cada parada mostra exatamente o que acrescenta à viagem.",
  "View route ({count})": "Ver roteiro ({count})",
  "Search destinations": "Buscar destinos",
  "Search cities or interests…": "Buscar cidades ou interesses…",
  "Filter country": "Filtrar país",
  "Style for new destinations": "Estilo para novos destinos",
  "Default style updated": "Estilo padrão atualizado",
  "City styles can be customized individually.":
    "Você pode personalizar o estilo de cada cidade.",
  "Already part of your journey": "Já faz parte da viagem",
  "In your trip": "Na sua viagem",
  "Add {city}": "Adicionar {city}",
  "Added {city}": "{city} adicionado(a)",
  "Loading destinations…": "Carregando destinos…",
  "No destinations match. Try a different country or search.":
    "Nenhum destino encontrado. Tente outro país ou termo de busca.",
  "Builder destination pages": "Páginas de destinos do planejador",
  "Next destinations →": "Próximos destinos →",
  "YOUR NEXT CHAPTER / TRIP BUILDER":
    "SEU PRÓXIMO CAPÍTULO / PLANEJADOR DE VIAGEM",
  "Trip name": "Nome da viagem",
  "My next adventure": "Minha próxima aventura",
  "Your saved trip, with room for new ideas.":
    "Sua viagem salva, pronta para receber novas ideias.",
  "Follow your curiosity. Keep your budget in view.":
    "Siga sua curiosidade sem perder seu orçamento de vista.",
  "Changes pending…": "Alterações pendentes…",
  "Saving…": "Salvando…",
  Saved: "Salvo",
  "Saved on device": "Salvo no dispositivo",
  "Save failed · retry": "Falha ao salvar · tentar novamente",
  "Local draft": "Rascunho local",
  "Save trip": "Salvar viagem",
  "My trips →": "Minhas viagens →",
  "Checking prices…": "Consultando preços…",
  "Flying from": "Saindo de",
  "Changed departure city": "Cidade de partida alterada",
  "Departure date": "Data de partida",
  "Dates updated": "Datas atualizadas",
  "Updated traveler count": "Número de viajantes atualizado",
  "Budget updated": "Orçamento atualizado",
  "Trip sections": "Seções da viagem",
  "Add cities": "Adicionar cidades",
  Optimize: "Otimizar",
  "Your path starts with a place.": "Seu caminho começa com um destino.",
  "Add a destination to see your route, daily plans, and costs come together.":
    "Adicione um destino para reunir roteiro, planos diários e custos.",
  "Discover cities": "Descobrir cidades",
  "Your route. Your rhythm.": "Seu roteiro. Seu ritmo.",
  "Set your days, choose your style, and add the must-sees.":
    "Defina os dias, escolha o estilo e inclua os lugares imperdíveis.",
  "Add a city": "Adicionar cidade",
  "Itinerary pace updated": "Ritmo do itinerário atualizado",
  "See the bigger picture.": "Veja o panorama completo.",
  "Every stop, connected. Reorder cities in Your route.":
    "Todas as paradas conectadas. Reordene as cidades em Seu roteiro.",
  "Moments worth making time for.": "Momentos que merecem espaço na agenda.",
  "Open each city’s must-sees to select paid and free attractions.":
    "Abra os lugares imperdíveis de cada cidade para selecionar atrações pagas e gratuitas.",
  "A little less spend. Just as much trip.":
    "Gaste um pouco menos. Aproveite a viagem por inteiro.",
  "You’re {amount} over budget. Here are some ways to make room.":
    "Você ultrapassou o orçamento em {amount}. Veja como ajustar.",
  "Explore the trade-offs. Apply only the changes that suit you.":
    "Compare as opções e aplique apenas as mudanças que fizerem sentido.",
  "YOU COULD SAVE": "VOCÊ PODE ECONOMIZAR",
  "Could not save a comparison copy on this device.":
    "Não foi possível salvar uma cópia para comparação neste dispositivo.",
  "Compare with another trip": "Comparar com outra viagem",
  "No cost change": "Sem alteração no custo",
  "New total: {amount}": "Novo total: {amount}",
  "Dismiss price update": "Dispensar atualização de preço",
  "Time to explore": "Tempo para explorar",
  "One less day in {city}": "Um dia a menos em {city}",
  "Reduce days in {city}": "Reduzir dias em {city}",
  "Another day in {city}": "Mais um dia em {city}",
  "Add a day in {city}": "Adicionar um dia em {city}",
  "Travel style in {city}": "Estilo de viagem em {city}",
  "{city}: {style} style": "{city}: estilo {style}",
  "Make room for the must-sees · {count} selected":
    "Reserve espaço para os imperdíveis · {count} selecionados",
  Removed: "Removido",
  Added: "Adicionado",
  "{action} {attraction}": "{action}: {attraction}",
  "{amount} ticket": "Ingresso: {amount}",
  "local transfer / person": "deslocamento local / pessoa",
  "Your path, on the map.": "Seu roteiro no mapa.",
  "Select a stop to explore its surroundings.":
    "Escolha uma parada para explorar os arredores.",
  "Fit whole route": "Enquadrar roteiro completo",
  "{days} days · {cities} cities": "{days} dias · {cities} cidades",
  "ESTIMATED TRIP COST": "CUSTO ESTIMADO DA VIAGEM",
  "OVER YOUR BUDGET": "ACIMA DO ORÇAMENTO",
  "BUDGET REMAINING": "SALDO DO ORÇAMENTO",
  "TIME TO MAKE MEMORIES": "TEMPO PARA CRIAR MEMÓRIAS",
  "{count} travelers": "{count} viajantes",
  "{pace} pace": "ritmo {pace}",
  stays: "hospedagens",
  attractions: "atrações",
  "The journey ahead.": "A jornada pela frente.",
  "{days} days · {style} · {count} attractions":
    "{days} dias · {style} · {count} atrações",
  to: "para",
  person: "pessoa",
  "Starting from {origin}": "Saindo de {origin}",
  "A plan for each day.": "Um plano para cada dia.",
  "Selected attractions, visit times, and a little breathing room.":
    "Atrações escolhidas, horários e um tempinho livre.",
  "There isn’t enough time for {attractions}. Add a day or reduce selected attractions.":
    "Não há tempo suficiente para {attractions}. Adicione um dia ou reduza as atrações.",
  "Day {day} · {city}": "Dia {day} · {city}",
  "Dates are flexible": "As datas são flexíveis",
  "View {city} on map →": "Ver {city} no mapa →",
  "{minutes} min": "{minutes} min",
  "selected attraction": "atração selecionada",
  "flexible time": "tempo livre",
  "A suggested schedule, not a reservation. Confirm opening hours and availability before traveling.":
    "Uma sugestão de roteiro, não uma reserva. Confirme horários e disponibilidade antes da viagem.",
  "Connect the dots.": "Conecte os pontos.",
  "Choose how you move. Prices below are per traveler.":
    "Escolha como se deslocar. Os preços abaixo são por viajante.",
  "return from": "retorno de",
  "International flights · outbound + return":
    "Voos internacionais · ida e volta",
  Train: "Trem",
  Flight: "Avião",
  Bus: "Ônibus",
  selected: "selecionado",
  "seeded estimate": "estimativa do catálogo",
  "A place to land.": "Um lugar para descansar.",
  "Accommodation allowances by city. Choose a style in Your route to adjust.":
    "Estimativa de hospedagem por cidade. Escolha um estilo em Seu roteiro para ajustar.",
  "Simple private room / guesthouse": "Quarto privativo simples / pousada",
  "Well-located midrange hotel": "Hotel intermediário bem localizado",
  "Upscale boutique hotel": "Hotel boutique sofisticado",
  "{rooms} rooms × {nights} nights × {amount}":
    "{rooms} quartos × {nights} noites × {amount}",
  "View {name} →": "Ver {name} →",
  "Accommodation profiles are estimates unless a live or cached hotel quote is shown. Confirm availability before reserving.":
    "Os valores de hospedagem são estimativas, a menos que haja uma cotação atual ou salva. Confirme a disponibilidade antes de reservar.",
  "Make time for a good meal.": "Reserve um tempo para uma boa refeição.",
  "Daily allowances for meals, snacks, and café stops.":
    "Previsão diária para refeições, lanches e paradas em cafés.",
  "Market lunches, bakeries, and casual local dinners.":
    "Almoços em mercados, padarias e jantares locais informais.",
  "Neighborhood restaurants, café breaks, and relaxed dinners.":
    "Restaurantes de bairro, pausas para café e jantares tranquilos.",
  "Specialty cafés, upscale dining, and a little indulgence.":
    "Cafés especiais, restaurantes sofisticados e alguns mimos.",
  "{rate} × {days} days × {travelers} travelers":
    "{rate} × {days} dias × {travelers} viajantes",
  "Every part of your budget.": "Cada parte do seu orçamento.",
  "Your estimates include {travelers} travelers and {nights} accommodation nights.":
    "As estimativas incluem {travelers} viajantes e {nights} noites de hospedagem.",
  "Total estimate": "Estimativa total",
  "Your budget": "Seu orçamento",
  Remaining: "Restante",
  "Over budget": "Acima do orçamento",
  "Could not sync trips.": "Não foi possível sincronizar as viagens.",
  Duration: "Duração",
  Countries: "Países",
  Cities: "Cidades",
  Accommodation: "Hospedagem",
  "Travel time": "Tempo de deslocamento",
  "Average / day": "Média / dia",
  "Budget remaining": "Saldo do orçamento",
  "Travel dates": "Datas da viagem",
  "Over by": "Acima em",
  "{count} selected": "{count} selecionados",
  "{duration} between cities": "{duration} entre cidades",
  "{count} · from {origin}": "{count} · saindo de {origin}",
  Flexible: "Flexível",
  "DIFFERENT PATHS. YOUR DECISION.": "CAMINHOS DIFERENTES. SUA ESCOLHA.",
  "See your trips side by side.": "Compare suas viagens lado a lado.",
  "Compare the places, pace, and prices. Choose what fits the journey you want.":
    "Compare destinos, ritmo e preços. Escolha o que combina com a viagem que você quer.",
  "{count} of 3 trips selected": "{count} de 3 viagens selecionadas",
  "Choose trips from my library": "Escolher viagens da minha lista",
  "Choose at least two saved trips to compare. You can also compare generated suggestions on Plan a trip.":
    "Escolha pelo menos duas viagens salvas para comparar. Você também pode comparar sugestões em Planejar viagem.",
  "Trip cost and itinerary comparison": "Comparação de custos e roteiros",
  "Your possibilities": "Suas possibilidades",
  "Open trip": "Abrir viagem",
  "YOUR IDEAS, GOING PLACES": "SUAS IDEIAS, GANHANDO O MUNDO",
  "Trips to look forward to.": "Viagens para sonhar acordado.",
  "Saved drafts, future adventures, and paths you can keep shaping.":
    "Rascunhos salvos, próximas aventuras e caminhos que você pode continuar moldando.",
  "Plan another trip": "Planejar outra viagem",
  "Select 2 or 3 trips to see their differences.":
    "Selecione 2 ou 3 viagens para ver as diferenças.",
  "Your next adventure belongs here.": "Sua próxima aventura começa aqui.",
  "Plan a trip and save it. Your cities, budget, and daily itinerary will be waiting when you return.":
    "Planeje e salve uma viagem. Suas cidades, seu orçamento e seu roteiro diário estarão aqui quando você voltar.",
  "Loading your saved trips…": "Carregando suas viagens salvas…",
  Compare: "Comparar",
  "{days} DAYS · {travelers} TRAVELERS": "{days} DIAS · {travelers} VIAJANTES",
  Draft: "Rascunho",
  "Duplicate {trip}": "Duplicar {trip}",
  "Delete {trip}": "Excluir {trip}",
  "Delete {trip}?": "Excluir {trip}?",
  "This removes the trip from your device and the connected database.":
    "Isso removerá a viagem do seu dispositivo e do banco de dados conectado.",
  "Keep trip": "Manter viagem",
  "Deleting…": "Excluindo…",
  copy: "cópia",
  "A fresh copy is ready to make your own.":
    "Uma nova cópia está pronta para você personalizar.",
  "Could not duplicate trip.": "Não foi possível duplicar a viagem.",
  "Trip deleted.": "Viagem excluída.",
  "Could not delete trip.": "Não foi possível excluir a viagem.",
  "Choose a trip between 3 and 30 days.":
    "Escolha uma viagem entre 3 e 30 dias.",
  "Suggestions could not be generated. Please retry.":
    "Não foi possível gerar sugestões. Tente novamente.",
  "Suggestions unavailable": "Sugestões indisponíveis",
  "Browser storage isn’t available. Enable it to open and save suggestions.":
    "O armazenamento do navegador está indisponível. Ative-o para abrir e salvar sugestões.",
  "Could not save the comparison on this device.":
    "Não foi possível salvar a comparação neste dispositivo.",
  "LET’S TURN SOMEDAY INTO A PLAN": "VAMOS TRANSFORMAR O “UM DIA” EM PLANO",
  "What does your next trip look like?": "Como será sua próxima viagem?",
  "A few details. A few great routes. A starting point that’s yours to change.":
    "Alguns detalhes. Ótimos roteiros. Um ponto de partida que você pode mudar.",
  "Where are you starting?": "De onde você vai sair?",
  "Trip length · days": "Duração da viagem · dias",
  "Start date · optional": "Data de início · opcional",
  "End date · optional": "Data de término · opcional",
  "Total budget · BRL": "Orçamento total · BRL",
  "For everyone, including flights.": "Para todos, incluindo voos.",
  "Your kind of pace": "Seu ritmo de viagem",
  Relaxed: "Tranquilo",
  Balanced: "Equilibrado",
  Fast: "Intenso",
  "What draws you in?": "O que desperta seu interesse?",
  "Where in the world?": "Que parte do mundo?",
  "Optional · leave open to possibilities": "Opcional · deixe em aberto",
  Region: "Região",
  "All regions": "Todas as regiões",
  "Find my possible paths": "Encontrar opções de roteiro",
  "Finding your possible paths…": "Buscando opções de roteiro…",
  "Prefer to start with a blank map?": "Prefere começar com o mapa em branco?",
  "Build my own trip →": "Vou montar minha viagem →",
  "A LITTLE STRUCTURE. A LOT OF FREEDOM.":
    "UM POUCO DE ESTRUTURA. MUITA LIBERDADE.",
  "A plan that leaves room for you.": "Um plano que deixa espaço para você.",
  "These are starting points, not packages. You can change every city, day, and little detail.":
    "Estes são pontos de partida, não pacotes fechados. Você pode mudar cada cidade, dia e detalhe.",
  "Clear costs, including flights": "Custos claros, incluindo voos",
  "Thoughtful multi-city routes": "Roteiros multicidades bem planejados",
  "Your interests set the direction": "Seus interesses dão o rumo",
  "Colorful Lisbon streets": "Ruas coloridas de Lisboa",
  "Built with curated seed data and transparent pricing rules. No live bookings or paid APIs.":
    "Feito com dados selecionados e regras de preços transparentes. Sem reservas ao vivo ou APIs pagas.",
  "A FEW WAYS YOUR STORY COULD GO": "ALGUNS CAMINHOS PARA SUA HISTÓRIA",
  "Your possible paths.": "Seus caminhos possíveis.",
  "Open one to make it yours, or select two or three to compare.":
    "Abra uma opção para personalizá-la ou selecione duas ou três para comparar.",
  "Compare ({count}/3)": "Comparar ({count}/3)",
  "Compare {trip}": "Comparar {trip}",
  under: "abaixo do",
  over: "acima do",
  "Make this trip mine": "Quero esta viagem",
  "A brief detour.": "Um pequeno desvio.",
  "This page couldn’t load. If PostgreSQL is unavailable, start it and run migrations and seed. Your saved device copies are kept locally.":
    "Esta página não carregou. Se o PostgreSQL estiver indisponível, inicie-o e execute as migrações e a carga inicial. Suas cópias salvas no dispositivo continuam aqui.",
  "Open saved trips": "Abrir viagens salvas",
  "Try again": "Tentar novamente",
  "A little off the beaten path.": "Um pequeno desvio pelo caminho.",
  "We couldn’t find that page. There are plenty of other places to explore.":
    "Não encontramos essa página. Há muitos outros lugares para explorar.",
  "Explore destinations": "Explorar destinos",
  "Loading page": "Carregando página",
  "Finding your next path…": "Encontrando seu próximo caminho…",
  "Loading possibilities…": "Carregando possibilidades…",
  "Opening your trip…": "Abrindo sua viagem…",
  "Loading trips…": "Carregando viagens…",
  "Loading your possibilities…": "Carregando suas possibilidades…",
  "Destinations could not be loaded. Check the database and retry.":
    "Não foi possível carregar os destinos. Verifique o banco de dados e tente novamente.",
  Retry: "Tentar novamente",
  "Loading your destinations…": "Carregando seus destinos…",
  "Connection unavailable · showing previously loaded destinations and estimates. Changes are kept on this device.":
    "Sem conexão · exibindo destinos e estimativas carregados anteriormente. As alterações ficam salvas neste dispositivo.",
  "Display currency": "Moeda de exibição",
  Live: "Ao vivo",
  Cached: "Em cache",
  Estimated: "Estimado",
  Mixed: "Misto",
  stale: "desatualizado",
  "no verified update date": "sem data de atualização confirmada",
  "{provider} · {source} · rates as of {updated}. Display conversion only; your saved budget remains BRL.":
    "{provider} · {source} · taxas de câmbio em {updated}. Conversão apenas para exibição; seu orçamento salvo permanece em BRL.",
  "{label} price source": "Origem do preço: {label}",
  "{days} days recommended": "{days} dias recomendados",
  "Move {city} earlier": "Mover {city} para antes",
  "Move {city} later": "Mover {city} para depois",
  "Remove {city}": "Remover {city}",
  "{minutes} minutes": "{minutes} minutos",
};

const esBuilder: Record<string, string> = {
  Flights: "Vuelos",
  "Intercity transport": "Transporte entre ciudades",
  "Local transport": "Transporte local",
  "Food & cafés": "Comida y cafés",
  Insurance: "Seguro",
  Miscellaneous: "Otros gastos",
  Attractions: "Atracciones",
  "Live trip budget": "Presupuesto del viaje en tiempo real",
  "Your trip, in numbers.": "Tu viaje, en cifras.",
  "ESTIMATED TOTAL · {count} {travelers}":
    "TOTAL ESTIMADO · {count} {travelers}",
  TRAVELER: "VIAJERO",
  TRAVELERS: "VIAJEROS",
  "of your {amount} budget": "de tu presupuesto de {amount}",
  "Budget used": "Presupuesto utilizado",
  "Room for more memories": "Espacio para más recuerdos",
  "Find ways to save": "Buscar formas de ahorrar",
  "Price sources are shown above; reference quotes are not reservations. Rooms shared by up to 2 travelers. {nights} paid nights. Insurance: {insurance} and miscellaneous: {miscellaneous}":
    "Las fuentes de precios aparecen arriba; las cotizaciones de referencia no son reservas. Habitaciones compartidas por hasta 2 viajeros. {nights} noches pagadas. Seguro: {insurance} y otros gastos: {miscellaneous}",
  "per person/day on average, based on your cities. Tickets follow your selected attractions; regional allowances shown in discovery are replaced by your route segments here.":
    "por persona/día en promedio, según las ciudades elegidas. Las entradas corresponden a las atracciones seleccionadas; aquí, las previsiones de transporte regional se sustituyen por los trayectos de tu ruta.",
  left: "restantes",
  "View budget": "Ver presupuesto",
  "Hide map": "Ocultar mapa",
  "Show destination map": "Mostrar mapa del destino",
  "Loading interactive map…": "Cargando mapa interactivo…",
  "The map could not be loaded. Your route and budget are still available.":
    "No se pudo cargar el mapa. Tu ruta y presupuesto siguen disponibles.",
  "Reordered your route": "Ruta reordenada",
  "Could not save your trip.": "No se pudo guardar el viaje.",
  "Trip saved on this device and synced to the database.":
    "Viaje guardado en este dispositivo y sincronizado con la base de datos.",
  "Trip saved on this device. Find it in My trips.":
    "Viaje guardado en este dispositivo. Encuéntralo en Mis viajes.",
  "Very Cheap": "Muy barato",
  Cheap: "Económico",
  Medium: "Medio",
  "Medium Expensive": "Medio-alto",
  Expensive: "Caro",
  "Very Expensive": "Muy caro",
  "Hyper Expensive": "Extremadamente caro",
  Recommended: "Recomendado",
  "Lowest total cost": "Menor costo total",
  "Lowest daily cost": "Menor costo diario",
  "Highest total cost": "Mayor costo total",
  "Shortest flight / travel": "Menor tiempo de vuelo / traslado",
  "Longest trip within budget": "Viaje más largo dentro del presupuesto",
  nature: "naturaleza",
  history: "historia",
  food: "gastronomía",
  beaches: "playas",
  nightlife: "vida nocturna",
  shopping: "compras",
  architecture: "arquitectura",
  museums: "museos",
  adventure: "aventura",
  mountains: "montañas",
  culture: "cultura",
  "road-trip": "viaje por carretera",
  relaxation: "relajación",
  "Getting your trip ready…": "Preparando tu viaje…",
  "This path is still waiting.": "Este camino te está esperando.",
  "This trip isn’t available on this device. Create a new journey or open one from My trips.":
    "Este viaje no está disponible en este dispositivo. Crea uno nuevo o abre uno desde Mis viajes.",
  "Go to my trips": "Ir a mis viajes",
  "Your route": "Tu ruta",
  Overview: "Resumen",
  Itinerary: "Itinerario",
  Map: "Mapa",
  Hotels: "Alojamiento",
  Transport: "Transporte",
  "Where to next?": "¿Cuál es la próxima parada?",
  "Every stop shows exactly what it adds to your trip.":
    "Cada parada muestra exactamente lo que aporta al viaje.",
  "View route ({count})": "Ver ruta ({count})",
  "Search destinations": "Buscar destinos",
  "Search cities or interests…": "Buscar ciudades o intereses…",
  "Filter country": "Filtrar país",
  "Style for new destinations": "Estilo para nuevos destinos",
  "Default style updated": "Estilo predeterminado actualizado",
  "City styles can be customized individually.":
    "Puedes personalizar el estilo de cada ciudad.",
  "Already part of your journey": "Ya forma parte del viaje",
  "In your trip": "En tu viaje",
  "Add {city}": "Añadir {city}",
  "Added {city}": "Añadido: {city}",
  "Loading destinations…": "Cargando destinos…",
  "No destinations match. Try a different country or search.":
    "No hay destinos coincidentes. Prueba con otro país o búsqueda.",
  "Builder destination pages": "Páginas de destinos del planificador",
  "Next destinations →": "Siguientes destinos →",
  "YOUR NEXT CHAPTER / TRIP BUILDER":
    "TU PRÓXIMO CAPÍTULO / PLANIFICADOR DE VIAJES",
  "Trip name": "Nombre del viaje",
  "My next adventure": "Mi próxima aventura",
  "Your saved trip, with room for new ideas.":
    "Tu viaje guardado, listo para nuevas ideas.",
  "Follow your curiosity. Keep your budget in view.":
    "Sigue tu curiosidad sin perder de vista tu presupuesto.",
  "Changes pending…": "Cambios pendientes…",
  "Saving…": "Guardando…",
  Saved: "Guardado",
  "Saved on device": "Guardado en el dispositivo",
  "Save failed · retry": "Error al guardar · reintentar",
  "Local draft": "Borrador local",
  "Save trip": "Guardar viaje",
  "My trips →": "Mis viajes →",
  "Checking prices…": "Consultando precios…",
  "Flying from": "Vuelo desde",
  "Changed departure city": "Ciudad de salida cambiada",
  "Departure date": "Fecha de salida",
  "Dates updated": "Fechas actualizadas",
  "Updated traveler count": "Número de viajeros actualizado",
  "Budget updated": "Presupuesto actualizado",
  "Trip sections": "Secciones del viaje",
  "Add cities": "Añadir ciudades",
  Optimize: "Optimizar",
  "Your path starts with a place.": "Tu camino empieza con un destino.",
  "Add a destination to see your route, daily plans, and costs come together.":
    "Añade un destino para reunir tu ruta, planes diarios y costos.",
  "Discover cities": "Descubrir ciudades",
  "Your route. Your rhythm.": "Tu ruta. Tu ritmo.",
  "Set your days, choose your style, and add the must-sees.":
    "Define los días, elige tu estilo y añade los lugares imprescindibles.",
  "Add a city": "Añadir una ciudad",
  "Itinerary pace updated": "Ritmo del itinerario actualizado",
  "See the bigger picture.": "Mira el panorama completo.",
  "Every stop, connected. Reorder cities in Your route.":
    "Todas las paradas conectadas. Reordena las ciudades en Tu ruta.",
  "Moments worth making time for.": "Momentos que merecen un espacio.",
  "Open each city’s must-sees to select paid and free attractions.":
    "Abre los lugares imprescindibles de cada ciudad para elegir atracciones gratuitas y de pago.",
  "A little less spend. Just as much trip.":
    "Gasta un poco menos. Disfruta igual.",
  "You’re {amount} over budget. Here are some ways to make room.":
    "Superas tu presupuesto por {amount}. Aquí tienes algunas formas de ajustarlo.",
  "Explore the trade-offs. Apply only the changes that suit you.":
    "Compara las opciones y aplica solo los cambios que te convengan.",
  "YOU COULD SAVE": "PODRÍAS AHORRAR",
  "Could not save a comparison copy on this device.":
    "No se pudo guardar una copia para comparar en este dispositivo.",
  "Compare with another trip": "Comparar con otro viaje",
  "No cost change": "Sin cambios en el costo",
  "New total: {amount}": "Nuevo total: {amount}",
  "Dismiss price update": "Cerrar actualización de precio",
  "Time to explore": "Tiempo para explorar",
  "One less day in {city}": "Un día menos en {city}",
  "Reduce days in {city}": "Reducir días en {city}",
  "Another day in {city}": "Un día más en {city}",
  "Add a day in {city}": "Añadir un día en {city}",
  "Travel style in {city}": "Estilo de viaje en {city}",
  "{city}: {style} style": "{city}: estilo {style}",
  "Make room for the must-sees · {count} selected":
    "Reserva tiempo para lo imprescindible · {count} seleccionados",
  Removed: "Quitado",
  Added: "Añadido",
  "{action} {attraction}": "{action}: {attraction}",
  "{amount} ticket": "Entrada: {amount}",
  "local transfer / person": "traslado local / persona",
  "Your path, on the map.": "Tu ruta en el mapa.",
  "Select a stop to explore its surroundings.":
    "Elige una parada para explorar sus alrededores.",
  "Fit whole route": "Ver toda la ruta",
  "{days} days · {cities} cities": "{days} días · {cities} ciudades",
  "ESTIMATED TRIP COST": "COSTO ESTIMADO DEL VIAJE",
  "OVER YOUR BUDGET": "POR ENCIMA DEL PRESUPUESTO",
  "BUDGET REMAINING": "PRESUPUESTO RESTANTE",
  "TIME TO MAKE MEMORIES": "TIEMPO PARA CREAR RECUERDOS",
  "{count} travelers": "{count} viajeros",
  "{pace} pace": "ritmo {pace}",
  stays: "estancias",
  attractions: "atracciones",
  "The journey ahead.": "El viaje que viene.",
  "{days} days · {style} · {count} attractions":
    "{days} días · {style} · {count} atracciones",
  to: "a",
  person: "persona",
  "Starting from {origin}": "Salida desde {origin}",
  "A plan for each day.": "Un plan para cada día.",
  "Selected attractions, visit times, and a little breathing room.":
    "Atracciones elegidas, horarios y algo de tiempo libre.",
  "There isn’t enough time for {attractions}. Add a day or reduce selected attractions.":
    "No hay tiempo suficiente para {attractions}. Añade un día o reduce las atracciones.",
  "Day {day} · {city}": "Día {day} · {city}",
  "Dates are flexible": "Fechas flexibles",
  "View {city} on map →": "Ver {city} en el mapa →",
  "{minutes} min": "{minutes} min",
  "selected attraction": "atracción elegida",
  "flexible time": "tiempo flexible",
  "A suggested schedule, not a reservation. Confirm opening hours and availability before traveling.":
    "Es un itinerario sugerido, no una reserva. Confirma los horarios y la disponibilidad antes de viajar.",
  "Connect the dots.": "Conecta los puntos.",
  "Choose how you move. Prices below are per traveler.":
    "Elige cómo desplazarte. Los precios son por viajero.",
  "return from": "regreso desde",
  "International flights · outbound + return":
    "Vuelos internacionales · ida y vuelta",
  Train: "Tren",
  Flight: "Avión",
  Bus: "Autobús",
  selected: "seleccionado",
  "seeded estimate": "estimación del catálogo",
  "A place to land.": "Un lugar para descansar.",
  "Accommodation allowances by city. Choose a style in Your route to adjust.":
    "Estimación de alojamiento por ciudad. Elige un estilo en Tu ruta para cambiarla.",
  "Simple private room / guesthouse": "Habitación privada sencilla / pensión",
  "Well-located midrange hotel": "Hotel de gama media bien ubicado",
  "Upscale boutique hotel": "Hotel boutique exclusivo",
  "{rooms} rooms × {nights} nights × {amount}":
    "{rooms} habitaciones × {nights} noches × {amount}",
  "View {name} →": "Ver {name} →",
  "Accommodation profiles are estimates unless a live or cached hotel quote is shown. Confirm availability before reserving.":
    "Los perfiles de alojamiento son estimaciones, salvo que se muestre una cotización actual o guardada. Confirma la disponibilidad antes de reservar.",
  "Make time for a good meal.": "Reserva tiempo para una buena comida.",
  "Daily allowances for meals, snacks, and café stops.":
    "Estimación diaria para comidas, aperitivos y cafés.",
  "Market lunches, bakeries, and casual local dinners.":
    "Almuerzos de mercado, panaderías y cenas locales informales.",
  "Neighborhood restaurants, café breaks, and relaxed dinners.":
    "Restaurantes de barrio, pausas para café y cenas tranquilas.",
  "Specialty cafés, upscale dining, and a little indulgence.":
    "Cafeterías especiales, restaurantes selectos y algún capricho.",
  "{rate} × {days} days × {travelers} travelers":
    "{rate} × {days} días × {travelers} viajeros",
  "Every part of your budget.": "Cada parte de tu presupuesto.",
  "Your estimates include {travelers} travelers and {nights} accommodation nights.":
    "Las estimaciones incluyen {travelers} viajeros y {nights} noches de alojamiento.",
  "Total estimate": "Estimación total",
  "Your budget": "Tu presupuesto",
  Remaining: "Restante",
  "Over budget": "Por encima del presupuesto",
  "Could not sync trips.": "No se pudieron sincronizar los viajes.",
  Duration: "Duración",
  Countries: "Países",
  Cities: "Ciudades",
  Accommodation: "Alojamiento",
  "Travel time": "Tiempo de traslado",
  "Average / day": "Promedio / día",
  "Budget remaining": "Presupuesto restante",
  "Travel dates": "Fechas del viaje",
  "Over by": "Por encima en",
  "{count} selected": "{count} seleccionados",
  "{duration} between cities": "{duration} entre ciudades",
  "{count} · from {origin}": "{count} · desde {origin}",
  Flexible: "Flexible",
  "DIFFERENT PATHS. YOUR DECISION.": "CAMINOS DISTINTOS. TU DECISIÓN.",
  "See your trips side by side.": "Compara tus viajes lado a lado.",
  "Compare the places, pace, and prices. Choose what fits the journey you want.":
    "Compara destinos, ritmo y precios. Elige lo que encaje con el viaje que quieres.",
  "{count} of 3 trips selected": "{count} de 3 viajes seleccionados",
  "Choose trips from my library": "Elegir viajes de mi lista",
  "Choose at least two saved trips to compare. You can also compare generated suggestions on Plan a trip.":
    "Elige al menos dos viajes guardados para compararlos. También puedes comparar sugerencias en Planear viaje.",
  "Trip cost and itinerary comparison": "Comparación de costos e itinerarios",
  "Your possibilities": "Tus posibilidades",
  "Open trip": "Abrir viaje",
  "YOUR IDEAS, GOING PLACES": "TUS IDEAS, EN MARCHA",
  "Trips to look forward to.": "Viajes que te ilusionan.",
  "Saved drafts, future adventures, and paths you can keep shaping.":
    "Borradores guardados, próximas aventuras y rutas que puedes seguir ajustando.",
  "Plan another trip": "Planear otro viaje",
  "Select 2 or 3 trips to see their differences.":
    "Selecciona 2 o 3 viajes para ver sus diferencias.",
  "Your next adventure belongs here.": "Tu próxima aventura empieza aquí.",
  "Plan a trip and save it. Your cities, budget, and daily itinerary will be waiting when you return.":
    "Planea un viaje y guárdalo. Tus ciudades, presupuesto e itinerario estarán aquí cuando vuelvas.",
  "Loading your saved trips…": "Cargando tus viajes guardados…",
  Compare: "Comparar",
  "{days} DAYS · {travelers} TRAVELERS": "{days} DÍAS · {travelers} VIAJEROS",
  Draft: "Borrador",
  "Duplicate {trip}": "Duplicar {trip}",
  "Delete {trip}": "Eliminar {trip}",
  "Delete {trip}?": "¿Eliminar {trip}?",
  "This removes the trip from your device and the connected database.":
    "Esto eliminará el viaje de tu dispositivo y de la base de datos conectada.",
  "Keep trip": "Conservar viaje",
  "Deleting…": "Eliminando…",
  copy: "copia",
  "A fresh copy is ready to make your own.":
    "Tienes una copia nueva lista para personalizar.",
  "Could not duplicate trip.": "No se pudo duplicar el viaje.",
  "Trip deleted.": "Viaje eliminado.",
  "Could not delete trip.": "No se pudo eliminar el viaje.",
  "Choose a trip between 3 and 30 days.":
    "Elige un viaje de entre 3 y 30 días.",
  "Suggestions could not be generated. Please retry.":
    "No se pudieron generar sugerencias. Inténtalo de nuevo.",
  "Suggestions unavailable": "Sugerencias no disponibles",
  "Browser storage isn’t available. Enable it to open and save suggestions.":
    "El almacenamiento del navegador no está disponible. Actívalo para abrir y guardar sugerencias.",
  "Could not save the comparison on this device.":
    "No se pudo guardar la comparación en este dispositivo.",
  "LET’S TURN SOMEDAY INTO A PLAN": "CONVIRTAMOS EL “ALGÚN DÍA” EN UN PLAN",
  "What does your next trip look like?": "¿Cómo será tu próximo viaje?",
  "A few details. A few great routes. A starting point that’s yours to change.":
    "Unos detalles. Rutas estupendas. Un punto de partida que puedes cambiar.",
  "Where are you starting?": "¿Desde dónde sales?",
  "Trip length · days": "Duración del viaje · días",
  "Start date · optional": "Fecha de inicio · opcional",
  "End date · optional": "Fecha de fin · opcional",
  "Total budget · BRL": "Presupuesto total · BRL",
  "For everyone, including flights.": "Para todos, incluidos los vuelos.",
  "Your kind of pace": "Tu ritmo de viaje",
  Relaxed: "Tranquilo",
  Balanced: "Equilibrado",
  Fast: "Intenso",
  "What draws you in?": "¿Qué te interesa?",
  "Where in the world?": "¿Qué parte del mundo?",
  "Optional · leave open to possibilities":
    "Opcional · déjalo abierto a nuevas opciones",
  Region: "Región",
  "All regions": "Todas las regiones",
  "Find my possible paths": "Encontrar rutas posibles",
  "Finding your possible paths…": "Buscando rutas posibles…",
  "Prefer to start with a blank map?":
    "¿Prefieres empezar con el mapa en blanco?",
  "Build my own trip →": "Diseñar mi propio viaje →",
  "A LITTLE STRUCTURE. A LOT OF FREEDOM.":
    "UN POCO DE ESTRUCTURA. MUCHA LIBERTAD.",
  "A plan that leaves room for you.": "Un plan que deja espacio para ti.",
  "These are starting points, not packages. You can change every city, day, and little detail.":
    "Son puntos de partida, no paquetes. Puedes cambiar cada ciudad, día y detalle.",
  "Clear costs, including flights": "Costos claros, incluidos los vuelos",
  "Thoughtful multi-city routes": "Rutas por varias ciudades bien pensadas",
  "Your interests set the direction": "Tus intereses marcan el rumbo",
  "Colorful Lisbon streets": "Calles coloridas de Lisboa",
  "Built with curated seed data and transparent pricing rules. No live bookings or paid APIs.":
    "Creado con datos seleccionados y reglas de precios transparentes. Sin reservas en vivo ni API de pago.",
  "A FEW WAYS YOUR STORY COULD GO": "ALGUNAS OPCIONES PARA TU HISTORIA",
  "Your possible paths.": "Tus rutas posibles.",
  "Open one to make it yours, or select two or three to compare.":
    "Abre una para personalizarla o elige dos o tres para compararlas.",
  "Compare ({count}/3)": "Comparar ({count}/3)",
  "Compare {trip}": "Comparar {trip}",
  under: "por debajo del",
  over: "por encima del",
  "Make this trip mine": "Quiero este viaje",
  "A brief detour.": "Un pequeño desvío.",
  "This page couldn’t load. If PostgreSQL is unavailable, start it and run migrations and seed. Your saved device copies are kept locally.":
    "No se pudo cargar esta página. Si PostgreSQL no está disponible, inícialo y ejecuta las migraciones y la carga inicial. Tus copias guardadas siguen en el dispositivo.",
  "Open saved trips": "Abrir viajes guardados",
  "Try again": "Intentar de nuevo",
  "A little off the beaten path.": "Un pequeño desvío del camino.",
  "We couldn’t find that page. There are plenty of other places to explore.":
    "No encontramos esa página. Hay muchos otros lugares por explorar.",
  "Explore destinations": "Explorar destinos",
  "Loading page": "Cargando página",
  "Finding your next path…": "Buscando tu próximo camino…",
  "Loading possibilities…": "Cargando opciones…",
  "Opening your trip…": "Abriendo tu viaje…",
  "Loading trips…": "Cargando viajes…",
  "Loading your possibilities…": "Cargando tus opciones…",
  "Destinations could not be loaded. Check the database and retry.":
    "No se pudieron cargar los destinos. Revisa la base de datos e inténtalo de nuevo.",
  Retry: "Reintentar",
  "Loading your destinations…": "Cargando tus destinos…",
  "Connection unavailable · showing previously loaded destinations and estimates. Changes are kept on this device.":
    "Conexión no disponible · mostramos destinos y estimaciones cargados anteriormente. Los cambios se guardan en este dispositivo.",
  "Display currency": "Moneda de visualización",
  Live: "En vivo",
  Cached: "En caché",
  Estimated: "Estimado",
  Mixed: "Mixto",
  stale: "desactualizado",
  "no verified update date": "sin fecha de actualización verificada",
  "{provider} · {source} · rates as of {updated}. Display conversion only; your saved budget remains BRL.":
    "{provider} · {source} · tipos de cambio a fecha de {updated}. Solo conversión de visualización; el presupuesto guardado sigue en BRL.",
  "{label} price source": "Fuente del precio: {label}",
  "{days} days recommended": "{days} días recomendados",
  "Move {city} earlier": "Mover {city} antes",
  "Move {city} later": "Mover {city} después",
  "Remove {city}": "Quitar {city}",
  "{minutes} minutes": "{minutes} minutos",
};

const dictionaries: Partial<Record<Locale, Record<string, string>>> = {
  "pt-BR": { ...ptBR, ...ptBRMore, ...ptBRBuilder },
  es: { ...es, ...esMore, ...esBuilder },
};

export function translate(
  locale: Locale,
  message: string,
  values: Record<string, string | number> = {},
): string {
  const template = dictionaries[locale]?.[message] ?? message;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? `{${key}}`),
  );
}
