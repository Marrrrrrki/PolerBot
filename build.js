
const command = {
    name: 'action',
    description: 'Perform an action on someone!',
    options: [
        {
            type: 3,
            name: 'action',
            description: 'Choose what to do',
            required: true,
            choices: [
                { name: 'Pancake', value: 'pancake' },
                { name: 'Hug', value: 'hug' },
                { name: 'High Five', value: 'highfive' },
                { name: 'Bonk', value: 'bonk' },
                { name: 'Wave', value: 'wave' },
                { name: 'Handshake', value: 'handshake' },
                { name: 'Dance', value: 'dance' },
                { name: 'Salute', value: 'salute' },
                { name: 'Cheer', value: 'cheer' },
                { name: 'Compliment', value: 'compliment' },
                { name: 'Cookie', value: 'cookie' },
                { name: 'Gift', value: 'gift' },
                { name: 'Pat', value: 'pat' },
                { name: 'Poke', value: 'poke' },
                { name: 'Celebrate', value: 'celebrate' },
                { name: 'Clap', value: 'clap' },
                { name: 'Bow', value: 'bow' },
                { name: 'Laugh', value: 'laugh' },
                { name: 'Flower', value: 'flower' },
                { name: 'Trophy', value: 'trophy' },
                { name: 'Medal', value: 'medal' },
                { name: 'Shrug', value: 'shrug' },
                { name: 'Thumbs Up', value: 'thumbsup' },
                { name: 'Welcome', value: 'welcome' },
                { name: 'Fist Bump', value: 'fistbump' }
            ]
        },
        {
            type: 6,
            name: 'user',
            description: 'Who should receive the action?',
            required: true
        }
    ],
    integration_types: [1],
    contexts: [0, 1, 2]
};

module.exports = { command };
