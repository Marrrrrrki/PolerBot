
const fs = require('fs');
const path = require('path');

const commandsPath = path.join(__dirname, 'commands');

const commands = fs.readdirSync(commandsPath)
    .filter(file => file.endsWith('.js'))
    .map(file => require(path.join(commandsPath, file)));

module.exports = { commands };
