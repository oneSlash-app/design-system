// A small built-in emoji set with names written by hand, for EmojiPicker.
// Every emoji is from Unicode 12.0 (2019) or older, one code point (or one plus U+FE0F), with no skin tone
// and no joined sequence, so every supported system draws it as one glyph. An app can pass its own groups.
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var e = function (char, name, keywords) {
    if (keywords === void 0) { keywords = []; }
    return ({ char: char, name: name, keywords: keywords });
};
// The six people react with most, the same as the quick pick in the reactions case
export var quickEmoji = [
    e('👍', 'Thumbs up', ['yes', 'agree', 'like', 'approve', '+1']),
    e('❤️', 'Heart', ['love', 'red']),
    e('😂', 'Tears of joy', ['laugh', 'funny', 'lol']),
    e('🎉', 'Party popper', ['celebrate', 'congrats', 'tada']),
    e('👀', 'Eyes', ['look', 'watching', 'seen']),
    e('🚀', 'Rocket', ['launch', 'ship', 'fast']),
];
var thumbsUp = quickEmoji[0], heart = quickEmoji[1], tearsOfJoy = quickEmoji[2], partyPopper = quickEmoji[3], eyes = quickEmoji[4], rocket = quickEmoji[5];
export var emojiGroups = [
    {
        id: 'faces',
        label: 'Faces',
        emojis: [
            e('😀', 'Grinning face', ['smile', 'happy']),
            e('😄', 'Big smile', ['happy', 'grin']),
            tearsOfJoy,
            e('🙂', 'Slight smile', ['happy', 'fine']),
            e('😉', 'Wink', ['joke']),
            e('😊', 'Blush', ['happy', 'smile']),
            e('😍', 'Heart eyes', ['love']),
            e('🥰', 'Smiling face with hearts', ['love', 'adore']),
            e('😎', 'Cool', ['sunglasses']),
            e('🤔', 'Thinking', ['hmm', 'wonder']),
            e('😅', 'Nervous laugh', ['sweat', 'phew']),
            e('😮', 'Surprised', ['wow', 'oh']),
            e('😢', 'Crying', ['sad', 'tear']),
            e('😴', 'Sleeping', ['tired', 'sleep']),
            eyes,
            e('🤯', 'Mind blown', ['shocked', 'wow']),
        ],
    },
    {
        id: 'hands',
        label: 'Hands',
        emojis: [
            thumbsUp,
            e('👎', 'Thumbs down', ['no', 'disagree', 'dislike', '-1']),
            e('👏', 'Clap', ['applause', 'bravo']),
            e('🙌', 'Raised hands', ['hooray', 'celebrate']),
            e('🙏', 'Folded hands', ['please', 'thanks', 'pray']),
            e('👋', 'Wave', ['hello', 'hi', 'bye']),
            e('👌', 'OK hand', ['okay', 'fine']),
            e('✌️', 'Victory hand', ['peace']),
            e('🤞', 'Crossed fingers', ['luck', 'hope']),
            e('💪', 'Flexed biceps', ['strong', 'muscle']),
            e('👊', 'Fist bump', ['punch']),
            e('🤝', 'Handshake', ['deal', 'agree']),
            e('👉', 'Pointing right', ['this', 'next']),
            e('👆', 'Pointing up', ['this', 'above']),
            e('✋', 'Raised hand', ['stop', 'high five']),
            e('🤙', 'Call me', ['phone', 'shaka']),
        ],
    },
    {
        id: 'symbols',
        label: 'Hearts and symbols',
        emojis: [
            heart,
            e('🧡', 'Orange heart', ['love']),
            e('💛', 'Yellow heart', ['love']),
            e('💚', 'Green heart', ['love']),
            e('💙', 'Blue heart', ['love']),
            e('💜', 'Purple heart', ['love']),
            e('🖤', 'Black heart', ['love']),
            e('💯', 'Hundred points', ['perfect', '100']),
            e('✅', 'Check mark', ['done', 'yes', 'complete']),
            e('❌', 'Cross mark', ['no', 'wrong']),
            e('❗', 'Exclamation mark', ['important', 'alert']),
            e('❓', 'Question mark', ['question', 'unsure']),
            e('⭐', 'Star', ['favorite']),
            e('✨', 'Sparkles', ['new', 'shiny']),
            e('🔥', 'Fire', ['hot', 'lit']),
            e('⚡', 'Lightning', ['fast', 'power', 'zap']),
        ],
    },
    {
        id: 'work',
        label: 'Work',
        emojis: [
            e('💻', 'Laptop', ['computer', 'code']),
            e('📅', 'Calendar', ['date', 'schedule']),
            e('📌', 'Pin', ['pushpin', 'important']),
            e('📎', 'Paperclip', ['attach', 'file']),
            e('📝', 'Note', ['memo', 'write']),
            e('📊', 'Bar chart', ['stats', 'data']),
            e('📈', 'Chart going up', ['growth', 'up', 'trend']),
            e('💡', 'Light bulb', ['idea']),
            e('🔍', 'Magnifying glass', ['search', 'look']),
            e('🔒', 'Lock', ['private', 'secure']),
            e('📣', 'Megaphone', ['announce', 'news']),
            e('📦', 'Package', ['box', 'release', 'ship']),
            e('🐛', 'Bug', ['issue', 'error']),
            e('⏰', 'Alarm clock', ['deadline', 'time']),
            e('💬', 'Speech bubble', ['comment', 'chat']),
            e('📧', 'Email', ['mail', 'message']),
        ],
    },
    {
        id: 'celebration',
        label: 'Celebration',
        emojis: [
            partyPopper,
            e('🎊', 'Confetti ball', ['celebrate', 'party']),
            e('🥳', 'Partying face', ['party', 'birthday']),
            e('🎂', 'Birthday cake', ['birthday', 'cake']),
            e('🎁', 'Gift', ['present', 'birthday']),
            e('🎈', 'Balloon', ['party', 'birthday']),
            e('🏆', 'Trophy', ['win', 'winner', 'award']),
            e('🥇', 'Gold medal', ['first', 'win']),
            rocket,
            e('🌟', 'Glowing star', ['shine', 'star']),
            e('🍾', 'Champagne', ['celebrate', 'bottle']),
            e('🥂', 'Cheers', ['toast', 'drink']),
            e('🎯', 'Bullseye', ['target', 'goal']),
            e('🏁', 'Finish flag', ['finish', 'done', 'race']),
            e('🎶', 'Music', ['notes', 'song']),
            e('👑', 'Crown', ['king', 'queen', 'best']),
        ],
    },
    {
        id: 'nature',
        label: 'Nature and food',
        emojis: [
            e('☀️', 'Sun', ['sunny', 'weather']),
            e('🌈', 'Rainbow', ['weather']),
            e('❄️', 'Snowflake', ['snow', 'cold', 'winter']),
            e('🌱', 'Seedling', ['grow', 'plant', 'new']),
            e('🌸', 'Cherry blossom', ['flower', 'spring']),
            e('🌻', 'Sunflower', ['flower', 'summer']),
            e('🍀', 'Four leaf clover', ['luck', 'lucky']),
            e('🌲', 'Tree', ['evergreen', 'forest']),
            e('🐶', 'Dog', ['puppy', 'pet']),
            e('🐱', 'Cat', ['kitten', 'pet']),
            e('🍕', 'Pizza', ['food', 'lunch']),
            e('🍔', 'Burger', ['food', 'lunch']),
            e('🍩', 'Donut', ['doughnut', 'food', 'sweet']),
            e('🍎', 'Apple', ['fruit', 'food']),
            e('☕', 'Coffee', ['tea', 'drink', 'break']),
            e('🍪', 'Cookie', ['food', 'sweet']),
        ],
    },
];
// The emoji whose name or a keyword has a word starting with the query, ignoring case, each once.
// An empty query matches every emoji.
export function searchEmoji(groups, query) {
    var q = query.trim().toLowerCase();
    var seen = new Set();
    var found = [];
    for (var _i = 0, groups_1 = groups; _i < groups_1.length; _i++) {
        var group = groups_1[_i];
        for (var _a = 0, _b = group.emojis; _a < _b.length; _a++) {
            var emoji = _b[_a];
            if (seen.has(emoji.char))
                continue;
            var words = __spreadArray([emoji.name], emoji.keywords, true).flatMap(function (w) { return w.toLowerCase().split(/\s+/); });
            var match = !q || emoji.name.toLowerCase().startsWith(q) || emoji.keywords.some(function (k) { return k.toLowerCase().startsWith(q); }) || words.some(function (w) { return w.startsWith(q); });
            if (!match)
                continue;
            seen.add(emoji.char);
            found.push(emoji);
        }
    }
    return found;
}
