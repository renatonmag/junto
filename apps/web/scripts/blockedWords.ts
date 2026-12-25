// Words that are never suggested, on top of those in the lists that loadDictionary.ts downloads.
// People can still type them

/** Matched against words without accents. */
export const BLOCKED_PATTERNS = [
  // English
  /fuck|nigg(?!l|ard)|faggot|bitch|bullshit|dipshit|horseshit|whore|asshole|dickhead|cocksuck|^wank|jizz|dildo|masturbat|ejaculat|^p(?:a)?edo(?:phil|$)/,
  /^(?:arse|fag|spic|kike|chink|gook|wog|dyke|coon|darky|darkie|wetback|gypo|tard|retard|shit|cunt|slut|prick|tit|twat|turd|piss|crap|cock|dick|pussy|boob|boner|bugger|bastard|damn|goddamn|hooker|porn|rape|rapist|raping|molest|incest|orgasm|penis|vagina|anus|anal|semen|clit|nipple|skank|slag|homo|tranny|shemale|sodom|nude|naked|horny|kinky|sex)(?:s|es|d|ed|r|er|ers|ing|y|ies|ty|ting|ted|al|ally)?$/,
  // Portuguese
  /caralh|boquete|punhet|siriric|xoxot|xochot|bucet|bocet|^piroc|^viad(?!ut)|^putaria|^putinh|vagabund|arrombad|estupr|masturba|ejacul|cuzao|cuzinho|^bund(?:a|ao|inha|uda|udo)s?$|^cagad|^cagao|pornogra|chupad|esporr|escrot|desgracad|retardad|^sapata(?:o|ona)|^traveco|^bichona|^bichinha|boiol|baitol|pedofil/,
  /^(?:fod(?!d)|mij|peid|meretri|prostitut|rapariga)/,
  /^(?:trep|goz|broch|cag)(?:a|o|ar|ou|ei|uei|ando|am|ada|ado|adas|ados|ante)$/,
  /^(?:bosta|merda|puta|puto|porra|cacete|corno|corna|cu|pica|rola|xana|xota|xereca|perereca|teta|vadia|vadio|piranha|crioulo|crioula|mongoloide|debiloide|imbecil|idiota|otario|otaria|babaca|tesao|tesuda|tesudo|gostosona|nua|nu|pelado|sexo|sexual|bicha|veado|veada)s?$/
]

/** Harmless words, or people's identities, that the downloaded lists block. */
export const ALLOWED_WORDS = [
  'amador', 'aranha', 'ariano', 'bissexual', 'burro', 'cerveja', 'comer', 'consolo', 'hardcore', 'heterosexual', 'homosexual',
  'inferno', 'lésbica', 'mama', 'pelada', 'saco', 'torneira', 'domination', 'swinger', 'snowballing'
]

/** Ordinary in Portuguese, but offensive in English. */
export const ALLOWED_PORTUGUESE_WORDS = ['negro', 'negra', 'negros', 'negras']
