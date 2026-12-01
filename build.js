
const command = {
    name: 'action',
    description: 'Perform an action on someone!',
    options: [
        {
            type: 3,
            name: 'action',
            description: 'Choose an action',
            required: true,
            choices: [
                { name: 'Pancake 🥞', value: 'pancake' },
                { name: 'Hug 🫂', value: 'hug' },
                { name: 'High Five 🖐️', value: 'highfive' },
                { name: 'Bonk 🔨', value: 'bonk' }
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
