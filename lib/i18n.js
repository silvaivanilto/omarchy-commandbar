.pragma library

// Internationalisation (en / pt-BR) and diacritic folding.
// Language is resolved from config.language ("auto" | "en" | "pt-BR"),
// falling back to ~/.config/omarchy/language or Qt.locale().name.

function resolve(configured, systemLang) {
  var c = String(configured || "").trim()
  var raw = (c && c.toLowerCase() !== "auto") ? c : String(systemLang || "").trim()
  if (/^pt(?:[-_]|$)/i.test(raw)) return "pt-BR"
  return "en"
}

var FOLD_MAP = {
  "á": "a", "à": "a", "â": "a", "ã": "a", "ä": "a",
  "é": "e", "è": "e", "ê": "e", "ë": "e",
  "í": "i", "ì": "i", "î": "i", "ï": "i",
  "ó": "o", "ò": "o", "ô": "o", "õ": "o", "ö": "o",
  "ú": "u", "ù": "u", "û": "u", "ü": "u",
  "ç": "c", "ñ": "n"
}

function fold(text) {
  return String(text || "").toLowerCase().replace(/[áàâãäéèêëíìîïóòôõöúùûüçñ]/g, function(ch) {
    return FOLD_MAP[ch] || ch
  })
}

var WD_SHORT = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  "pt-BR": ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
}

var MON_SHORT = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  "pt-BR": ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]
}

function wdShort(lang) { return WD_SHORT[lang] || WD_SHORT.en }
function monShort(lang) { return MON_SHORT[lang] || MON_SHORT.en }

var STRINGS = {
  en: {
    searchPlaceholder: "Search apps and windows, or type a sum",
    forHelp: "for help",
    noMatches: "Nothing matches \"{q}\"",
    typeHelpHint: "Type ? to see what the bar understands",
    helpLabel: "Help",
    back: "Back",
    fillIn: "Fill in",

    action_open: "Open",
    action_try_it: "Try it",
    action_copy: "Copy",
    action_run: "Run",
    action_switch: "Switch",
    action_open_new: "Open new",
    action_type: "Type",
    action_quit: "Quit",
    action_force_quit: "Force quit",
    action_open_website: "Open website",
    action_choose: "Choose",
    action_ask: "Ask",

    helpChip: "Help · {topic}",
    commandsGroup: "Commands",
    noHelpMatches: "No help matches \"{q}\"",
    escGoesBack: "Esc goes back to all topics",
    showEverything: "Show everything",
    showEverythingKw: "help commands list all features show",
    showEverythingText: "Every feature and keyword, with examples",

    modeEmoji: "Emoji",
    modeProcesses: "Processes",
    modeWindows: "Windows",
    modeFiles: "Files",
    modeAgent: "Agent",
    modeBookmarks: "Bookmarks",

    // math
    mathName: "Calculator",
    mathCmdKw: "calculate calc math maths sum arithmetic",
    mathCmdText: "Sums, percentages, powers, sqrt, pi",
    mathHelpTitle: "Calculator",
    mathHelpAbout: "Sums, percentages, powers, sqrt and pi",
    mathUndefined: "undefined",

    // apps
    appsName: "Apps",
    appsApplication: "Application",
    appsHelpTitle: "Open an app",
    appsHelpAbout: "Type part of an app's name, or what it does. Add an action after the name, like new window",

    // windows
    windowsName: "Windows",
    windowsCmdTitle: "Switch window",
    windowsCmdKw: "window windows switch focus open alt tab",
    windowsCmdText: "Go to an open window",
    windowsHelpAbout: "Type an app or a window title. w and a space lists them all",
    windowsHelpNoteAll: "Every other open window, most recent first",
    windowsHelpHintTerm: "Only your terminal windows",
    windowsScratchpad: "scratchpad",
    windowsWorkspace: "workspace {ws}",
    windowsNoMatch: "No window matches \"{q}\"",
    windowsNoOther: "No other windows open",

    // processes
    processesName: "Processes",
    processesCmdTitle: "Kill a process",
    processesCmdKw: "kill quit process processes force end task manager",
    processesCmdText: "Stop an app, or every process it started",
    processesHelpAbout: "Quit an app, or every process it started. Type its name after kill",
    processesHelpNoteKill: "Your processes, busiest first",
    processesHelpNoteForce: "Force quit, for an app that hangs",
    processesReading: "Reading your processes…",
    processesNoMatch: "No process matches \"{q}\"",
    processesNone: "No processes found",
    processesQuit: "Quit",
    processesForceQuit: "Force quit",
    processesQuitAll: "{verb} all {count} \"{name}\" processes",
    processesTotal: "{mem} total · pids {pids}",

    // commands
    commandsName: "Commands",
    commandsOpens: "Opens {target}",
    commandsRuns: "Runs {target}",
    commandsKeywordsTitle: "Keywords",
    commandsKeywordsAbout: "Your shortcuts, set in commandbar.json",
    commandsKeywordLabel: "Keyword \"{kw}\"",
    commandsTypeAfter: "Type your search after \"{kw} \"",

    // currency
    currencyName: "Currency",
    currencyCmdTitle: "Convert currency",
    currencyCmdKw: "currency exchange rate rates money forex fx",
    currencyCmdText: "Daily rates, saved for offline use",
    currencyHelpAbout: "Daily exchange rates, saved for offline use",
    currencyFetching: "Fetching exchange rates…",
    currencyNoRates: "No saved rates yet",
    currencyRatesAsOf: "rates as of {date}",
    currencyStale: " (stale)",

    // units
    unitsName: "Units",
    unitsCmdTitle: "Convert units",
    unitsCmdKw: "unit units convert conversion length distance weight mass temperature volume speed area data",
    unitsCmdText: "km, lb, °F, cups, mph, GB and more",
    unitsHelpAbout: "Length, weight, temperature, volume, speed, data and time",
    dim_length: "Length",
    dim_mass: "Weight",
    dim_volume: "Volume",
    dim_area: "Area",
    dim_speed: "Speed",
    dim_data: "Data",
    dim_duration: "Duration",
    dim_temperature: "Temperature",

    // time
    timeName: "Time",
    timeCmdClockTitle: "World clock",
    timeCmdClockKw: "time zone zones timezone clock world now",
    timeCmdClockText: "The time now in your saved zones",
    timeCmdConvertTitle: "Convert a time",
    timeCmdConvertKw: "time zone timezone convert meeting",
    timeCmdDateTitle: "Date calculator",
    timeCmdDateKw: "date dates days until since countdown calendar weekday",
    timeCmdDateText: "Days until a date, or between two",
    timeHelpZonesTitle: "Time zones",
    timeHelpZonesAbout: "The time anywhere, or a time converted between zones",
    timeHelpDatesTitle: "Dates",
    timeHelpDatesAbout: "Days until a date, days between two, and weekdays",
    timeLookingUp: "Looking up time zones…",
    timeDayPlus1: " (+1 day)",
    timeDayMinus1: " (−1 day)",
    timeDaysShift: " ({sign}{n} days)",
    timeToday: "today",
    timeTomorrow: "tomorrow",
    timeYesterday: "yesterday",
    timeDaysWord: "{n} days",
    timeDaySingle: "{n} day",
    timeInText: "in {text}",
    timeAgoText: "{text} ago",
    timeWeekShort: "w",
    timeDayShort: "d",

    // emoji
    emojiName: "Emoji",
    emojiSymbolsGroup: "Symbols",
    emojiCmdTitle: "Search emoji",
    emojiCmdKw: "emoji emojis emoticon smiley",
    emojiCmdText: "Type : then a word",
    emojiSymCmdTitle: "Search symbols",
    emojiSymCmdKw: "symbol symbols unicode character arrow degree dash copyright",
    emojiSymCmdText: "Arrows, maths, currency signs, keyboard keys",
    emojiHelpTitle: "Emoji and symbols",
    emojiHelpAbout: "A colon and a word. Enter types it into your app and copies it",
    emojiHelpNoteStart: "Start an emoji or symbol search",
    emojiLoading: "Loading emoji…",
    emojiTypeAfterColon: "Type a word after the colon",

    // files
    filesName: "Files",
    filesCmdSearchTitle: "Search files",
    filesCmdSearchKw: "file files find document folder search open",
    filesCmdSearchText: "Type . then part of a file name",
    filesCmdBrowseTitle: "Browse files",
    filesCmdBrowseKw: "file files folder browse path home directory",
    filesCmdBrowseText: "Type ~/ and go folder by folder with Tab",
    filesHelpAbout: "A dot and a name searches your home folder; ~/ browses it folder by folder",
    filesHelpNoteSearch: "Search by name",
    filesHelpHintPdf: "Files and folders with pdf in the name",
    filesHelpHintWords: "Every word has to be in the name",
    filesHelpHintF: "f and a space works too",
    filesHelpNoteHome: "Browse your home folder. Tab goes into a folder",
    filesHelpNoteDownloads: "What's in Downloads, folders first",
    filesHelpNoteRoot: "Any folder, from the top",
    filesThisFolder: "This folder",
    filesInFolder: "In {where}",
    filesOpenFolder: "Open {where}",
    filesInFileManager: "In your file manager",
    filesFolderTab: "Folder · Tab to go in",
    filesFolderSuffix: " · folder",
    filesNothingStarts: "Nothing in {shown} starts with \"{name}\"",
    filesReading: "Reading {shown}…",
    filesNoFolder: "No folder {shown}",
    filesCouldntRead: "Couldn't read {shown}",
    filesTypePart: "Type part of a file name",
    filesNoMatch: "No file matches \"{needle}\"",
    filesSearching: "Searching…",
    filesInHome: "Files in your home folder",

    // url
    urlName: "Web address",
    urlHelpAbout: "Type an address and Enter opens it in your browser",
    urlHelpNoteEx: "Opens https://example.com",
    urlHelpNoteLocal: "Opens http://localhost:3000",
    urlOpen: "Open {host}",

    // generate
    genName: "Generate",
    genCmdUuidTitle: "Generate a UUID",
    genCmdUuidKw: "uuid guid id random generate",
    genCmdUuidText: "A random version 4 UUID",
    genCmdHashTitle: "Hash text",
    genCmdHashKw: "hash md5 sha1 sha256 checksum digest",
    genCmdHashText: "MD5, SHA-1 or SHA-256 of what you type",
    genCmdB64Title: "Base64 encode or decode",
    genCmdB64Kw: "base64 b64 encode decode",
    genCmdB64Text: "Type base64 and the text",
    genCmdUrlTitle: "URL encode or decode",
    genCmdUrlKw: "url encode decode percent escape",
    genCmdUrlText: "Type urlencode or urldecode and the text",
    genHelpTitle: "Generate and encode",
    genHelpAbout: "UUIDs, hashes, base64 and URL encoding, worked out offline",
    genHelpNoteUuid: "A new random UUID every time",
    genGeneratingUuid: "Generating a UUID…",
    genRandomUuid: "Random UUID (version 4)",
    genTypeToHash: "Type the text to hash after \"{word} \"",
    genHashOf: "{algo} of {shown}",
    genTypeAfter: "Type the text after \"{word} \"",
    genB64Sub: "Base64 encodes it, or decodes base64",
    genB64Of: "Base64 of {shown}",
    genDecodedB64: "Decoded from base64",
    genUrlSub: "URL encoding",
    genUrlEncoded: "URL-encoded {shown}",
    genUrlDecoded: "URL-decoded {shown}",
    genUrlInvalid: "Not valid URL encoding",

    // bookmarks
    bookmarksName: "Bookmarks",
    bookmarksBrowserGroup: "{browser} bookmarks",
    bookmarksHelpTitle: "Open a bookmark",
    bookmarksHelpAbout: "Type b and part of a bookmark's name or address. Letters can be spread out: gh iss finds GitHub Issues",
    bookmarksHelpNoteAll: "All your browser's bookmarks",

    // ai
    aiName: "Agent",
    aiChatWebsites: "Chat websites",
    aiAskTarget: "Ask {name}: {prompt}",
    aiOpensInBrowser: "Opens {host} in your browser",
    aiChooseDefault: "Choose a default agent…",
    aiNoDefaultYet: "Omarchy has no default agent yet. Opens its agent menu",
    aiOpensInTerminal: "Opens {name} in a terminal. It runs commands without asking",
    aiAskEllipsis: "Ask {name}…",
    aiTypePromptAfter: "Type your prompt after \"{kw} \"",
    aiYourDefault: "your default agent",
    aiHelpTitle: "Ask your agent",
    aiHelpAbout: "Opens {name} in a terminal with your prompt",
    aiHelpAboutChats: ", or a chat website with Alt+2 and on",
    aiHelpNoteChoose: "Choose an agent first with: omarchy default agent <name>",
    aiHelpNoteExample: "Opens {name} with that prompt. It runs commands without asking",
    aiCmdTitle: "Ask {name}",
    aiCmdKw: "ai agent chat ask prompt llm",
    aiCmdAgentWord: "agent",

    hotkeyConflictTitle: "Command Bar has no hotkey",
    hotkeyConflictBody: "{hotkey} already opens \"{conflict}\". Set a different \"hotkey\" in ~/.config/omarchy/extensions/commandbar.json."
  },

  "pt-BR": {
    searchPlaceholder: "Busque apps e janelas, ou digite uma conta",
    forHelp: "para ajuda",
    noMatches: "Nada corresponde a \"{q}\"",
    typeHelpHint: "Digite ? para ver o que a barra entende",
    helpLabel: "Ajuda",
    back: "Voltar",
    fillIn: "Preencher",

    action_open: "Abrir",
    action_try_it: "Testar",
    action_copy: "Copiar",
    action_run: "Executar",
    action_switch: "Alternar",
    action_open_new: "Abrir nova",
    action_type: "Digitar",
    action_quit: "Encerrar",
    action_force_quit: "Forçar saída",
    action_open_website: "Abrir site",
    action_choose: "Escolher",
    action_ask: "Perguntar",

    helpChip: "Ajuda · {topic}",
    commandsGroup: "Comandos",
    noHelpMatches: "Nenhuma ajuda corresponde a \"{q}\"",
    escGoesBack: "Esc volta para todos os tópicos",
    showEverything: "Mostrar tudo",
    showEverythingKw: "ajuda comandos listar tudo recursos mostrar help",
    showEverythingText: "Todos os recursos e atalhos, com exemplos",

    modeEmoji: "Emoji",
    modeProcesses: "Processos",
    modeWindows: "Janelas",
    modeFiles: "Arquivos",
    modeAgent: "Agente",
    modeBookmarks: "Favoritos",

    // math
    mathName: "Calculadora",
    mathCmdKw: "calcular calculadora conta matematica soma porcentagem raiz",
    mathCmdText: "Contas, porcentagens, potências, raiz, pi",
    mathHelpTitle: "Calculadora",
    mathHelpAbout: "Contas, porcentagens, potências, raiz e pi",
    mathUndefined: "indefinido",

    // apps
    appsName: "Aplicativos",
    appsApplication: "Aplicativo",
    appsHelpTitle: "Abrir um aplicativo",
    appsHelpAbout: "Digite parte do nome de um app ou o que ele faz. Adicione uma ação após o nome, como nova janela",

    // windows
    windowsName: "Janelas",
    windowsCmdTitle: "Alternar janela",
    windowsCmdKw: "janela janelas alternar focar abrir alt tab",
    windowsCmdText: "Ir para uma janela aberta",
    windowsHelpAbout: "Digite um app ou título de janela. w e um espaço lista todas",
    windowsHelpNoteAll: "Todas as outras janelas abertas, mais recentes primeiro",
    windowsHelpHintTerm: "Apenas suas janelas de terminal",
    windowsScratchpad: "scratchpad",
    windowsWorkspace: "área {ws}",
    windowsNoMatch: "Nenhuma janela corresponde a \"{q}\"",
    windowsNoOther: "Nenhuma outra janela aberta",

    // processes
    processesName: "Processos",
    processesCmdTitle: "Encerrar processo",
    processesCmdKw: "matar encerrar fechar processo processos forcar gerenciador tarefas kill",
    processesCmdText: "Parar um app ou todos os processos dele",
    processesHelpAbout: "Encerra um app ou todos os processos iniciados por ele. Digite o nome após kill",
    processesHelpNoteKill: "Seus processos, mais pesados primeiro",
    processesHelpNoteForce: "Forçar saída, para um app travado",
    processesReading: "Lendo seus processos…",
    processesNoMatch: "Nenhum processo corresponde a \"{q}\"",
    processesNone: "Nenhum processo encontrado",
    processesQuit: "Encerrar",
    processesForceQuit: "Forçar saída",
    processesQuitAll: "{verb} todos os {count} processos \"{name}\"",
    processesTotal: "{mem} no total · pids {pids}",

    // commands
    commandsName: "Comandos",
    commandsOpens: "Abre {target}",
    commandsRuns: "Executa {target}",
    commandsKeywordsTitle: "Atalhos",
    commandsKeywordsAbout: "Seus atalhos configurados em commandbar.json",
    commandsKeywordLabel: "Atalho \"{kw}\"",
    commandsTypeAfter: "Digite sua busca após \"{kw} \"",

    // currency
    currencyName: "Moedas",
    currencyCmdTitle: "Converter moeda",
    currencyCmdKw: "moeda moedas cambio cotacao dolar euro real converter",
    currencyCmdText: "Cotações diárias, salvas para uso offline",
    currencyHelpAbout: "Cotações diárias, salvas para uso offline",
    currencyFetching: "Buscando cotações…",
    currencyNoRates: "Nenhuma cotação salva ainda",
    currencyRatesAsOf: "cotações de {date}",
    currencyStale: " (desatualizada)",

    // units
    unitsName: "Unidades",
    unitsCmdTitle: "Converter unidades",
    unitsCmdKw: "unidade unidades converter conversao comprimento distancia peso massa temperatura volume velocidade area dados",
    unitsCmdText: "km, lb, °F, xícaras, mph, GB e mais",
    unitsHelpAbout: "Comprimento, peso, temperatura, volume, velocidade, dados e tempo",
    dim_length: "Comprimento",
    dim_mass: "Peso",
    dim_volume: "Volume",
    dim_area: "Área",
    dim_speed: "Velocidade",
    dim_data: "Dados",
    dim_duration: "Duração",
    dim_temperature: "Temperatura",

    // time
    timeName: "Hora",
    timeCmdClockTitle: "Relógio mundial",
    timeCmdClockKw: "hora horas fuso horario relogio mundial agora",
    timeCmdClockText: "A hora atual nos seus fusos salvos",
    timeCmdConvertTitle: "Converter horário",
    timeCmdConvertKw: "hora fuso horario converter reuniao",
    timeCmdDateTitle: "Calculadora de datas",
    timeCmdDateKw: "data datas dias ate desde contagem calendario dia semana",
    timeCmdDateText: "Dias até uma data, ou entre duas datas",
    timeHelpZonesTitle: "Fusos horários",
    timeHelpZonesAbout: "A hora em qualquer lugar, ou conversão entre fusos",
    timeHelpDatesTitle: "Datas",
    timeHelpDatesAbout: "Dias até uma data, dias entre duas e dias da semana",
    timeLookingUp: "Consultando fusos horários…",
    timeDayPlus1: " (+1 dia)",
    timeDayMinus1: " (−1 dia)",
    timeDaysShift: " ({sign}{n} dias)",
    timeToday: "hoje",
    timeTomorrow: "amanhã",
    timeYesterday: "ontem",
    timeDaysWord: "{n} dias",
    timeDaySingle: "{n} dia",
    timeInText: "em {text}",
    timeAgoText: "há {text}",
    timeWeekShort: "sem",
    timeDayShort: "d",

    // emoji
    emojiName: "Emoji",
    emojiSymbolsGroup: "Símbolos",
    emojiCmdTitle: "Buscar emoji",
    emojiCmdKw: "emoji emojis emoticon carinha",
    emojiCmdText: "Digite : seguido de uma palavra",
    emojiSymCmdTitle: "Buscar símbolos",
    emojiSymCmdKw: "simbolo simbolos unicode caractere seta grau travessao copyright",
    emojiSymCmdText: "Setas, matemática, moedas, teclas",
    emojiHelpTitle: "Emoji e símbolos",
    emojiHelpAbout: "Dois-pontos e uma palavra. Enter digita no app e copia",
    emojiHelpNoteStart: "Iniciar busca de emoji ou símbolo",
    emojiLoading: "Carregando emojis…",
    emojiTypeAfterColon: "Digite uma palavra após os dois-pontos",

    // files
    filesName: "Arquivos",
    filesCmdSearchTitle: "Buscar arquivos",
    filesCmdSearchKw: "arquivo arquivos buscar procurar documento pasta abrir",
    filesCmdSearchText: "Digite . e parte do nome do arquivo",
    filesCmdBrowseTitle: "Navegar arquivos",
    filesCmdBrowseKw: "arquivo arquivos pasta navegar caminho diretorio home",
    filesCmdBrowseText: "Digite ~/ e entre nas pastas com Tab",
    filesHelpAbout: "Um ponto e um nome busca na pasta pessoal; ~/ navega pasta por pasta",
    filesHelpNoteSearch: "Buscar por nome",
    filesHelpHintPdf: "Arquivos e pastas com pdf no nome",
    filesHelpHintWords: "Todas as palavras precisam estar no nome",
    filesHelpHintF: "f e um espaço também funciona",
    filesHelpNoteHome: "Navegar na pasta pessoal. Tab entra na pasta",
    filesHelpNoteDownloads: "Conteúdo de Downloads, pastas primeiro",
    filesHelpNoteRoot: "Qualquer pasta, a partir da raiz",
    filesThisFolder: "Esta pasta",
    filesInFolder: "Em {where}",
    filesOpenFolder: "Abrir {where}",
    filesInFileManager: "No seu gerenciador de arquivos",
    filesFolderTab: "Pasta · Tab para entrar",
    filesFolderSuffix: " · pasta",
    filesNothingStarts: "Nada em {shown} começa com \"{name}\"",
    filesReading: "Lendo {shown}…",
    filesNoFolder: "Pasta inexistente: {shown}",
    filesCouldntRead: "Não foi possível ler {shown}",
    filesTypePart: "Digite parte do nome do arquivo",
    filesNoMatch: "Nenhum arquivo corresponde a \"{needle}\"",
    filesSearching: "Buscando…",
    filesInHome: "Arquivos na sua pasta pessoal",

    // url
    urlName: "Endereço web",
    urlHelpAbout: "Digite um endereço e Enter abre no navegador",
    urlHelpNoteEx: "Abre https://example.com",
    urlHelpNoteLocal: "Abre http://localhost:3000",
    urlOpen: "Abrir {host}",

    // generate
    genName: "Geradores",
    genCmdUuidTitle: "Gerar UUID",
    genCmdUuidKw: "uuid guid id aleatorio gerar",
    genCmdUuidText: "Um UUID v4 aleatório",
    genCmdHashTitle: "Gerar hash",
    genCmdHashKw: "hash md5 sha1 sha256 checksum resumo",
    genCmdHashText: "MD5, SHA-1 ou SHA-256 do texto digitado",
    genCmdB64Title: "Codificar ou decodificar Base64",
    genCmdB64Kw: "base64 b64 codificar decodificar",
    genCmdB64Text: "Digite base64 e o texto",
    genCmdUrlTitle: "Codificar ou decodificar URL",
    genCmdUrlKw: "url codificar decodificar escape",
    genCmdUrlText: "Digite urlencode ou urldecode e o texto",
    genHelpTitle: "Gerar e codificar",
    genHelpAbout: "UUIDs, hashes, base64 e codificação de URL, tudo offline",
    genHelpNoteUuid: "Um novo UUID aleatório a cada vez",
    genGeneratingUuid: "Gerando UUID…",
    genRandomUuid: "UUID aleatório (versão 4)",
    genTypeToHash: "Digite o texto para gerar hash após \"{word} \"",
    genHashOf: "{algo} de {shown}",
    genTypeAfter: "Digite o texto após \"{word} \"",
    genB64Sub: "Codifica em Base64 ou decodifica Base64",
    genB64Of: "Base64 de {shown}",
    genDecodedB64: "Decodificado de Base64",
    genUrlSub: "Codificação de URL",
    genUrlEncoded: "URL codificada de {shown}",
    genUrlDecoded: "URL decodificada de {shown}",
    genUrlInvalid: "Codificação de URL inválida",

    // bookmarks
    bookmarksName: "Favoritos",
    bookmarksBrowserGroup: "Favoritos · {browser}",
    bookmarksHelpTitle: "Abrir favorito",
    bookmarksHelpAbout: "Digite b e parte do nome ou endereço do favorito. Letras podem ser espaçadas: gh iss encontra GitHub Issues",
    bookmarksHelpNoteAll: "Todos os favoritos do seu navegador",

    // ai
    aiName: "Agente",
    aiChatWebsites: "Sites de chat",
    aiAskTarget: "Perguntar a {name}: {prompt}",
    aiOpensInBrowser: "Abre {host} no navegador",
    aiChooseDefault: "Escolher um agente padrão…",
    aiNoDefaultYet: "O Omarchy ainda não tem agente padrão. Abre o menu de agentes",
    aiOpensInTerminal: "Abre {name} no terminal. Executa comandos sem perguntar",
    aiAskEllipsis: "Perguntar a {name}…",
    aiTypePromptAfter: "Digite seu prompt após \"{kw} \"",
    aiYourDefault: "seu agente padrão",
    aiHelpTitle: "Perguntar ao agente",
    aiHelpAbout: "Abre {name} no terminal com seu prompt",
    aiHelpAboutChats: ", ou um site de chat com Alt+2 em diante",
    aiHelpNoteChoose: "Escolha um agente antes com: omarchy default agent <nome>",
    aiHelpNoteExample: "Abre {name} com esse prompt. Executa comandos sem perguntar",
    aiCmdTitle: "Perguntar a {name}",
    aiCmdKw: "ia ai agente chat perguntar prompt llm",
    aiCmdAgentWord: "agente",

    hotkeyConflictTitle: "Command Bar sem atalho",
    hotkeyConflictBody: "{hotkey} já abre \"{conflict}\". Defina outro \"hotkey\" em ~/.config/omarchy/extensions/commandbar.json."
  }
}

function t(lang, key, vars) {
  var table = STRINGS[lang] || STRINGS.en
  var text = Object.prototype.hasOwnProperty.call(table, key) ? table[key]
    : (Object.prototype.hasOwnProperty.call(STRINGS.en, key) ? STRINGS.en[key] : key)
  if (!vars) return text
  return String(text).replace(/\{([a-zA-Z0-9_]+)\}/g, function(_, name) {
    return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : "{" + name + "}"
  })
}

var ACTION_MAP = {
  open: "action_open",
  "try it": "action_try_it",
  copy: "action_copy",
  run: "action_run",
  switch: "action_switch",
  "open new": "action_open_new",
  type: "action_type",
  quit: "action_quit",
  "force quit": "action_force_quit",
  "open website": "action_open_website",
  choose: "action_choose",
  ask: "action_ask"
}

function actionLabel(lang, raw) {
  var key = String(raw || "").trim().toLowerCase()
  if (ACTION_MAP[key]) return t(lang, ACTION_MAP[key])
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : ""
}
