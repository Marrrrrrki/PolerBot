
const pancake = require('./action/pancake');

const actions = [
    pancake
];

const command = {
    name: 'action',
    description: 'Perform an action on someone!',

    options: actions.map(action => ({
        type: 1,
        name: action.name,
        description: action.description,
        options: action.options
    })),

    integration_types: [1],
    contexts: [0, 1, 2]
};

module.exports = {
    command,
    actions
};
