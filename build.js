
const fs = require('fs');
const path = require('path');

const actions = [];

const actionsPath = path.join(__dirname, 'commands', 'action');

for (const file of fs.readdirSync(actionsPath)) {
    if (!file.endsWith('.js')) continue;

    const action = require(path.join(actionsPath, file));
    actions.push(action);
}

const command = {
    name: 'action',
    description: 'Perform an action on someone!',
    options: actions.map(action => ({
        type: 1,
        name: action.name,
        description: action.description,
        options: action.options || []
    })),
    integration_types: [1],
    contexts: [0, 1, 2]
};

module.exports = { command, actions };
